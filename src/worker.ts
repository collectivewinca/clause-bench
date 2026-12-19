import { BENCHMARK_DEALS, CLAUSE_DIMENSIONS } from "./data/deals";
import { SAMPLE_CONTRACTS } from "./data/samples";
import { auditContractWithNexusAuto } from "./nexus";

export interface Env {
  FIREWORKS_API_KEY?: string;
  FIREWORKS_BASE_URL?: string;
  ASSETS: Fetcher;
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const rateBuckets = new Map<string, number[]>();

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function errorResponse(message: string, status: number): Response {
  return json({ error: message }, status);
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const hits = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (hits.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, hits);
    return false;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  // shortcut: unbounded map in a long-lived isolate, sweep once it grows large
  if (rateBuckets.size > 5000) {
    for (const [key, times] of rateBuckets) {
      if (!times.some((t) => t > cutoff)) rateBuckets.delete(key);
    }
  }
  return true;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return json({
          ok: true,
          service: "clause-bench",
          nexus_configured: Boolean(env.FIREWORKS_API_KEY),
          deals_count: BENCHMARK_DEALS.length,
          samples_count: SAMPLE_CONTRACTS.length,
        });
      }

      if (url.pathname === "/api/deals" && request.method === "GET") {
        const vertical = url.searchParams.get("vertical")?.toLowerCase();
        const posture = url.searchParams.get("posture")?.toLowerCase();
        const deals = BENCHMARK_DEALS.filter(
          (d) =>
            (!vertical || d.vertical.toLowerCase() === vertical) &&
            (!posture || d.posture.toLowerCase() === posture)
        );
        return json({ deals, dimensions: CLAUSE_DIMENSIONS });
      }

      if (url.pathname === "/api/samples" && request.method === "GET") {
        return json({ samples: SAMPLE_CONTRACTS });
      }

      if (url.pathname === "/api/audit" && request.method === "POST") {
        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for") ??
          "unknown";
        if (!checkRateLimit(ip)) {
          return errorResponse("Rate limit exceeded: 20 requests per 60 seconds", 429);
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return errorResponse("Invalid JSON body", 400);
        }
        const payload = (body && typeof body === "object" ? body : {}) as {
          contract_text?: unknown;
          target_benchmark_id?: unknown;
        };
        const contractText =
          typeof payload.contract_text === "string" ? payload.contract_text.trim() : "";
        if (contractText.length < 80 || contractText.length > 35000) {
          return errorResponse(
            "contract_text must be between 80 and 35000 characters after trimming",
            400
          );
        }

        if (!env.FIREWORKS_API_KEY) {
          return errorResponse("Nexus is not configured (FIREWORKS_API_KEY missing)", 503);
        }

        const result = await auditContractWithNexusAuto({
          apiKey: env.FIREWORKS_API_KEY,
          contractText,
          targetBenchmarkId:
            typeof payload.target_benchmark_id === "string"
              ? payload.target_benchmark_id
              : undefined,
          baseUrl: env.FIREWORKS_BASE_URL,
        });
        return json(result);
      }

      return errorResponse("Not found", 404);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      return errorResponse(message, 502);
    }
  },
} satisfies ExportedHandler<Env>;
