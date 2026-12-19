import {
  BENCHMARK_DEALS,
  CLAUSE_DIMENSIONS,
  type BenchmarkDeal,
  type ClauseDimensionId,
} from "./data/deals";

export interface ClauseAuditItem {
  score: 0 | 1 | 2;
  verdict: string;
  verbatim_quote: string;
  risk_rationale: string;
}

export type OverallRiskLevel = "high_risk" | "medium_risk" | "low_risk";

export interface AuditResult {
  executive_summary: string;
  overall_risk_level: OverallRiskLevel;
  key_loopholes: string[];
  clauses: Record<ClauseDimensionId, ClauseAuditItem>;
}

export interface RedlineSuggestion {
  dimension_id: ClauseDimensionId;
  issue_spotted: string;
  current_clause_or_gap: string;
  replacement_clause: string;
  negotiation_fallback: string;
}

export interface NexusTelemetry {
  wall_time_ms: number;
  served_models: string[];
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  tokens_per_second: number;
}

export interface FullAuditResponse extends AuditResult {
  protection_score: number;
  closest_benchmark: {
    id: string;
    title: string;
    protection_score: number;
    posture: string;
  };
  target_benchmark_id: string;
  target_benchmark_title: string;
  redlines: RedlineSuggestion[];
  negotiation_memo: string;
  telemetry: NexusTelemetry;
}

const DEFAULT_BASE_URL = "https://api.fireworks.ai/inference/v1";
const MODEL = "auto";
const DIMENSION_IDS: ClauseDimensionId[] = CLAUSE_DIMENSIONS.map((d) => d.id);

/** Strip optional markdown code fences and parse the first JSON object in `raw`. */
export function extractJsonObject(raw: string): any {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) {
      throw new Error("Nexus response did not contain a JSON object");
    }
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

export function clampScore(n: unknown): 0 | 1 | 2 {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  const rounded = Math.round(v);
  if (rounded >= 2) return 2;
  if (rounded === 1) return 1;
  return 0;
}

export function computeClosestDeal(
  scores: Record<ClauseDimensionId, 0 | 1 | 2>,
  deals: BenchmarkDeal[]
): BenchmarkDeal {
  if (deals.length === 0) throw new Error("computeClosestDeal: no deals");
  let best = deals[0]!;
  let bestDistance = Infinity;
  for (const deal of deals) {
    let distance = 0;
    for (const id of DIMENSION_IDS) {
      distance += Math.abs(scores[id] - deal.clauses[id].score);
    }
    if (
      distance < bestDistance ||
      (distance === bestDistance && deal.protection_score > best.protection_score)
    ) {
      best = deal;
      bestDistance = distance;
    }
  }
  return best;
}

interface FireworksUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

interface FireworksResponse {
  model?: string;
  usage?: FireworksUsage;
  choices?: Array<{ message?: { content?: string } }>;
}

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

function dimensionBrief(): string {
  return CLAUSE_DIMENSIONS.map(
    (d) => `- ${d.id}: ${d.title} — ${d.question}`
  ).join("\n");
}

function benchmarkBrief(deal: BenchmarkDeal): string {
  return JSON.stringify(
    {
      id: deal.id,
      title: deal.title,
      licensor: deal.licensor,
      licensee: deal.licensee,
      posture: deal.posture,
      protection_score: deal.protection_score,
      clauses: deal.clauses,
    },
    null,
    2
  );
}

async function callNexus(
  baseUrl: string,
  apiKey: string,
  messages: ChatMessage[],
  fetchImpl: typeof fetch
): Promise<FireworksResponse> {
  const res = await fetchImpl(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      max_tokens: 8192,
      response_format: { type: "json_object" },
      messages,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Nexus request failed (${res.status}): ${detail.slice(0, 300)}`);
  }
  return (await res.json()) as FireworksResponse;
}

function contentOf(res: FireworksResponse): string {
  const content = res.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new Error("Nexus returned an empty message content");
  }
  return content;
}

function normalizeClauses(raw: any): Record<ClauseDimensionId, ClauseAuditItem> {
  const source = raw && typeof raw === "object" ? raw : {};
  const out = {} as Record<ClauseDimensionId, ClauseAuditItem>;
  for (const id of DIMENSION_IDS) {
    const item = source[id] && typeof source[id] === "object" ? source[id] : {};
    out[id] = {
      score: clampScore(item.score),
      verdict: typeof item.verdict === "string" ? item.verdict : "Not addressed",
      verbatim_quote:
        typeof item.verbatim_quote === "string" ? item.verbatim_quote : "",
      risk_rationale:
        typeof item.risk_rationale === "string" ? item.risk_rationale : "",
    };
  }
  return out;
}

function normalizeRisk(value: unknown): OverallRiskLevel {
  return value === "low_risk" || value === "medium_risk" ? value : "high_risk";
}

function normalizeRedlines(raw: any): RedlineSuggestion[] {
  if (!Array.isArray(raw)) return [];
  const out: RedlineSuggestion[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const id = item.dimension_id;
    if (!DIMENSION_IDS.includes(id)) continue;
    out.push({
      dimension_id: id as ClauseDimensionId,
      issue_spotted: typeof item.issue_spotted === "string" ? item.issue_spotted : "",
      current_clause_or_gap:
        typeof item.current_clause_or_gap === "string"
          ? item.current_clause_or_gap
          : "",
      replacement_clause:
        typeof item.replacement_clause === "string" ? item.replacement_clause : "",
      negotiation_fallback:
        typeof item.negotiation_fallback === "string"
          ? item.negotiation_fallback
          : "",
    });
  }
  return out;
}

export async function auditContractWithNexusAuto(opts: {
  apiKey: string;
  contractText: string;
  targetBenchmarkId?: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}): Promise<FullAuditResponse> {
  const baseUrl = (opts.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const fetchImpl = opts.fetchImpl ?? fetch;
  const targetId = opts.targetBenchmarkId || "zillow-ntreis-2026-12";
  const targetBenchmark =
    BENCHMARK_DEALS.find((d) => d.id === targetId) ??
    BENCHMARK_DEALS.find((d) => d.id === "zillow-ntreis-2026-12") ??
    BENCHMARK_DEALS[0]!;

  const scoringMessages: ChatMessage[] = [
    {
      role: "system",
      content:
        "You are ClauseBench Nexus, a vertical AI data-license contract auditor. Score strictly from the contract text. Respond with a single JSON object only.",
    },
    {
      role: "user",
      content: `Score the contract below across these 5 dimensions (use these exact keys):
${dimensionBrief()}

Return JSON with exactly:
{
  "executive_summary": string,
  "overall_risk_level": "high_risk" | "medium_risk" | "low_risk",
  "key_loopholes": string[],
  "clauses": {
    "<dimension_id>": { "score": 0|1|2, "verdict": string, "verbatim_quote": string, "risk_rationale": string }
  }
}
Score 2 = strong licensor control, 1 = partial/negotiated grant, 0 = weak/silent/uncompensated. verbatim_quote must be copied verbatim (max 45 words), or "" if silent. Be crisp: executive_summary max 2 sentences, each verdict max 12 words, each risk_rationale max 2 sentences, key_loopholes max 4 short bullets.

CONTRACT:
"""
${opts.contractText}
"""`,
    },
  ];

  const redlineMessages: ChatMessage[] = [
    {
      role: "system",
      content:
        "You are ClauseBench Nexus, drafting protective redlines for a data licensor. Respond with a single JSON object only.",
    },
    {
      role: "user",
      content: `Compare the contract below against the benchmark deal "${targetBenchmark.title}" and draft protective redlines.

BENCHMARK DEAL:
${benchmarkBrief(targetBenchmark)}

DIMENSIONS:
${dimensionBrief()}

Return JSON with exactly:
{
  "redlines": [
    { "dimension_id": "<one of the 5 dimension ids>", "issue_spotted": string, "current_clause_or_gap": string, "replacement_clause": string, "negotiation_fallback": string }
  ],
  "negotiation_memo": string
}
Include a redline for every dimension scoring below 2 (skip dimensions already clearly at 2 unless a vital tweak applies). Keep each issue_spotted and negotiation_fallback to 1 crisp sentence, current_clause_or_gap max 25 words, replacement_clause max 65 words of contract-ready language, and negotiation_memo max 2 sentences.

CONTRACT:
"""
${opts.contractText}
"""`,
    },
  ];

  const startedAt = Date.now();
  const [scoringRes, redlineRes] = await Promise.all([
    callNexus(baseUrl, opts.apiKey, scoringMessages, fetchImpl),
    callNexus(baseUrl, opts.apiKey, redlineMessages, fetchImpl),
  ]);
  const wall_time_ms = Math.max(Date.now() - startedAt, 1);

  const scoring = extractJsonObject(contentOf(scoringRes));
  const redlineRaw = extractJsonObject(contentOf(redlineRes));

  const served_models = Array.from(
    new Set(
      [scoringRes.model, redlineRes.model].filter(
        (m): m is string => typeof m === "string" && m.length > 0
      )
    )
  );

  let prompt_tokens = 0;
  let completion_tokens = 0;
  let total_tokens = 0;
  for (const res of [scoringRes, redlineRes]) {
    prompt_tokens += Number(res.usage?.prompt_tokens) || 0;
    completion_tokens += Number(res.usage?.completion_tokens) || 0;
    total_tokens += Number(res.usage?.total_tokens) || 0;
  }

  const telemetry: NexusTelemetry = {
    wall_time_ms,
    served_models,
    prompt_tokens,
    completion_tokens,
    total_tokens,
    tokens_per_second: Math.round(
      (completion_tokens / Math.max(wall_time_ms, 1)) * 1000
    ),
  };

  const normalizedClauses = normalizeClauses(scoring.clauses);
  const scoreVector = {} as Record<ClauseDimensionId, 0 | 1 | 2>;
  let protection_score = 0;
  for (const id of DIMENSION_IDS) {
    scoreVector[id] = normalizedClauses[id].score;
    protection_score += normalizedClauses[id].score;
  }
  const closest = computeClosestDeal(scoreVector, BENCHMARK_DEALS);

  return {
    protection_score,
    closest_benchmark: {
      id: closest.id,
      title: closest.title,
      protection_score: closest.protection_score,
      posture: closest.posture,
    },
    executive_summary:
      typeof scoring.executive_summary === "string"
        ? scoring.executive_summary
        : "",
    overall_risk_level: normalizeRisk(scoring.overall_risk_level),
    key_loopholes: Array.isArray(scoring.key_loopholes)
      ? scoring.key_loopholes.filter((x: unknown): x is string => typeof x === "string")
      : [],
    clauses: normalizedClauses,
    target_benchmark_id: targetBenchmark.id,
    target_benchmark_title: targetBenchmark.title,
    redlines: normalizeRedlines(redlineRaw.redlines),
    negotiation_memo:
      typeof redlineRaw.negotiation_memo === "string"
        ? redlineRaw.negotiation_memo
        : "",
    telemetry,
  };
}
