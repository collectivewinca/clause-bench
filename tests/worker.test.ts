import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { type Env } from "../src/worker";

const assets = {
  fetch: async () => new Response("<html>asset</html>", { status: 200 }),
} as unknown as Fetcher;

function makeEnv(overrides: Partial<Env> = {}): Env {
  return { ASSETS: assets, ...overrides };
}

function postAudit(body: unknown): Request {
  return new Request("https://clausebench.test/api/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function fireworksResponse(payload: unknown) {
  return new Response(
    JSON.stringify({
      model: "glm-5p3",
      usage: { prompt_tokens: 120, completion_tokens: 60, total_tokens: 180 },
      choices: [{ message: { content: JSON.stringify(payload) } }],
    }),
    { status: 200 }
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("worker routes", () => {
  it("GET /api/health reports service status and catalog counts", async () => {
    const res = await worker.fetch(new Request("https://clausebench.test/api/health"), makeEnv());
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.ok).toBe(true);
    expect(body.service).toBe("clause-bench");
    expect(body.nexus_configured).toBe(false);
    expect(body.deals_count).toBe(8);
    expect(body.samples_count).toBe(4);
  });

  it("GET /api/health reflects a configured Nexus key", async () => {
    const res = await worker.fetch(
      new Request("https://clausebench.test/api/health"),
      makeEnv({ FIREWORKS_API_KEY: "test-key" })
    );
    const body = (await res.json()) as any;
    expect(body.nexus_configured).toBe(true);
  });

  it("GET /api/deals returns all deals and the 5 clause dimensions", async () => {
    const res = await worker.fetch(new Request("https://clausebench.test/api/deals"), makeEnv());
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.deals).toHaveLength(8);
    expect(body.dimensions).toHaveLength(5);
    expect(body.deals[0].protection_score).toBe(10);
  });

  it("GET /api/deals filters by ?vertical=", async () => {
    const res = await worker.fetch(
      new Request("https://clausebench.test/api/deals?vertical=News%20%26%20Media"),
      makeEnv()
    );
    const body = (await res.json()) as any;
    expect(body.deals).toHaveLength(1);
    expect(body.deals[0].id).toBe("nyt-google-2026-12");
  });

  it("GET /api/deals filters by ?posture=", async () => {
    const res = await worker.fetch(
      new Request(
        "https://clausebench.test/api/deals?posture=MCP%20Ephemeral%20Query%20Only"
      ),
      makeEnv()
    );
    const body = (await res.json()) as any;
    expect(body.deals).toHaveLength(2);
    for (const deal of body.deals) {
      expect(deal.posture).toBe("MCP Ephemeral Query Only");
    }
  });

  it("GET /api/samples returns the four preset contracts", async () => {
    const res = await worker.fetch(new Request("https://clausebench.test/api/samples"), makeEnv());
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.samples).toHaveLength(4);
    expect(body.samples[0].id).toBe("silent-saas-tos");
  });

  it("returns 404 for unknown API routes", async () => {
    const res = await worker.fetch(new Request("https://clausebench.test/api/nope"), makeEnv());
    expect(res.status).toBe(404);
  });

  it("delegates non-API routes to the static asset binding", async () => {
    const res = await worker.fetch(new Request("https://clausebench.test/"), makeEnv());
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("asset");
  });

  it("answers CORS preflight with 204", async () => {
    const res = await worker.fetch(
      new Request("https://clausebench.test/api/audit", { method: "OPTIONS" }),
      makeEnv()
    );
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});

describe("POST /api/audit", () => {
  it("rejects contract_text shorter than 80 characters with 400", async () => {
    const res = await worker.fetch(
      postAudit({ contract_text: "too short" }),
      makeEnv({ FIREWORKS_API_KEY: "test-key" })
    );
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(body.error).toContain("80");
  });

  it("rejects invalid JSON with 400", async () => {
    const res = await worker.fetch(
      new Request("https://clausebench.test/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not-json",
      }),
      makeEnv({ FIREWORKS_API_KEY: "test-key" })
    );
    expect(res.status).toBe(400);
  });

  it("returns 503 when FIREWORKS_API_KEY is missing", async () => {
    const res = await worker.fetch(
      postAudit({ contract_text: "x".repeat(120) }),
      makeEnv()
    );
    expect(res.status).toBe(503);
    const body = (await res.json()) as any;
    expect(body.error).toContain("FIREWORKS_API_KEY");
  });

  it("returns 200 with a full audit when Nexus Auto is mocked", async () => {
    const clauses = {
      third_party_training_ban: { score: 2, verdict: "v1", verbatim_quote: "q1", risk_rationale: "r1" },
      direct_consent_gate: { score: 2, verdict: "v2", verbatim_quote: "q2", risk_rationale: "r2" },
      workflow_ai_carveout: { score: 2, verdict: "v3", verbatim_quote: "q3", risk_rationale: "r3" },
      data_scope_and_retention: { score: 2, verdict: "v4", verbatim_quote: "q4", risk_rationale: "r4" },
      economics_and_audit: { score: 2, verdict: "v5", verbatim_quote: "q5", risk_rationale: "r5" },
    };

    vi.stubGlobal("fetch", async (_url: unknown, init: any) => {
      const body = JSON.parse(init.body);
      const isScoring = String(body.messages[0].content).includes("contract auditor");
      return fireworksResponse(
        isScoring
          ? {
              executive_summary: "All five clauses are strongly protective.",
              overall_risk_level: "low_risk",
              key_loopholes: [],
              clauses,
            }
          : {
              redlines: [
                {
                  dimension_id: "third_party_training_ban",
                  issue_spotted: "Strengthen distillation language.",
                  current_clause_or_gap: "No gap.",
                  replacement_clause: "Licensee shall not distill model weights.",
                  negotiation_fallback: "Accept written consent gate.",
                },
              ],
              negotiation_memo: "Hold the line on training bans.",
            }
      );
    });

    const res = await worker.fetch(
      postAudit({
        contract_text: "x".repeat(120),
        target_benchmark_id: "mls-grid-addendum-2026-08",
      }),
      makeEnv({ FIREWORKS_API_KEY: "test-key" })
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.protection_score).toBe(10);
    expect(body.closest_benchmark.id).toBe("mls-grid-addendum-2026-08");
    expect(body.target_benchmark_id).toBe("mls-grid-addendum-2026-08");
    expect(body.redlines).toHaveLength(1);
    expect(body.negotiation_memo).toBe("Hold the line on training bans.");
    expect(body.telemetry.served_models).toEqual(["glm-5p3"]);
    expect(body.telemetry.total_tokens).toBe(360);
    expect(body.telemetry.tokens_per_second).toBeGreaterThan(0);
  });

  it("surfaces upstream Nexus failures as 502", async () => {
    vi.stubGlobal("fetch", async () => new Response("upstream boom", { status: 500 }));

    const res = await worker.fetch(
      postAudit({ contract_text: "x".repeat(120) }),
      makeEnv({ FIREWORKS_API_KEY: "test-key" })
    );
    expect(res.status).toBe(502);
    const body = (await res.json()) as any;
    expect(body.error).toContain("Nexus request failed");
  });
});
