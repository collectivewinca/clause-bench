import { describe, expect, it } from "vitest";
import { BENCHMARK_DEALS } from "../src/data/deals";
import {
  auditContractWithNexusAuto,
  clampScore,
  computeClosestDeal,
  extractJsonObject,
} from "../src/nexus";

const scores = {
  third_party_training_ban: 2,
  direct_consent_gate: 2,
  workflow_ai_carveout: 2,
  data_scope_and_retention: 1,
  economics_and_audit: 2,
} as const;

describe("nexus helpers", () => {
  it("extractJsonObject strips fences and surrounding prose", () => {
    expect(extractJsonObject('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(extractJsonObject('here: {"b":{"c":2}} done')).toEqual({ b: { c: 2 } });
  });

  it("clampScore clamps and rounds", () => {
    expect(clampScore(5)).toBe(2);
    expect(clampScore(1.4)).toBe(1);
    expect(clampScore("2")).toBe(2);
    expect(clampScore("nope")).toBe(0);
  });

  it("computeClosestDeal picks the exact match", () => {
    expect(computeClosestDeal(scores, BENCHMARK_DEALS).id).toBe(
      "zillow-ntreis-2026-12"
    );
  });

  it("computeClosestDeal maps an all-zero contract to the weakest 2026 deal", () => {
    const zero = {
      third_party_training_ban: 0,
      direct_consent_gate: 0,
      workflow_ai_carveout: 0,
      data_scope_and_retention: 0,
      economics_and_audit: 0,
    } as const;
    // NYT × Google (6/10) is the lowest-scoring deal, so it is nearest to an all-zero vector.
    expect(computeClosestDeal(zero, BENCHMARK_DEALS).id).toBe("nyt-google-2026-12");
  });

  it("scores a perfect contract as 10/10 matching the MLS Grid addendum", async () => {
    const perfectClauses = Object.fromEntries(
      [
        "third_party_training_ban",
        "direct_consent_gate",
        "workflow_ai_carveout",
        "data_scope_and_retention",
        "economics_and_audit",
      ].map((id) => [
        id,
        { score: 2, verdict: "strong", verbatim_quote: "q", risk_rationale: "r" },
      ])
    );
    const fakeFetch = (async (_url: any, init: any) => {
      const body = JSON.parse(init.body);
      const isScoring = body.messages[0].content.includes("contract auditor");
      const payload = isScoring
        ? {
            executive_summary: "Gold standard.",
            overall_risk_level: "low_risk",
            key_loopholes: [],
            clauses: perfectClauses,
          }
        : { redlines: [], negotiation_memo: "Keep as-is." };
      return new Response(
        JSON.stringify({
          model: "auto",
          usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
          choices: [{ message: { content: JSON.stringify(payload) } }],
        }),
        { status: 200 }
      );
    }) as unknown as typeof fetch;

    const res = await auditContractWithNexusAuto({
      apiKey: "test-key",
      contractText: "x".repeat(100),
      targetBenchmarkId: "mls-grid-addendum-2026-08",
      fetchImpl: fakeFetch,
    });

    expect(res.protection_score).toBe(10);
    expect(res.closest_benchmark.id).toBe("mls-grid-addendum-2026-08");
    expect(res.target_benchmark_id).toBe("mls-grid-addendum-2026-08");
    expect(res.overall_risk_level).toBe("low_risk");
    expect(res.redlines).toEqual([]);
  });

  it("auditContractWithNexusAuto runs two passes and aggregates telemetry", async () => {
    const calls: Array<{ url: string; body: any }> = [];
    const fakeFetch = (async (url: any, init: any) => {
      const body = JSON.parse(init.body);
      calls.push({ url: String(url), body });
      const isScoring = body.messages[0].content.includes("contract auditor");
      const payload = isScoring
        ? {
            executive_summary: "sum",
            overall_risk_level: "high_risk",
            key_loopholes: ["l1"],
            clauses: {
              third_party_training_ban: {
                score: 2,
                verdict: "v",
                verbatim_quote: "q",
                risk_rationale: "r",
              },
            },
          }
        : {
            redlines: [
              {
                dimension_id: "direct_consent_gate",
                issue_spotted: "i",
                current_clause_or_gap: "c",
                replacement_clause: "rc",
                negotiation_fallback: "nf",
              },
              { dimension_id: "bogus", issue_spotted: "x" },
            ],
            negotiation_memo: "memo",
          };
      return new Response(
        JSON.stringify({
          model: "glm-5p3",
          usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
          choices: [{ message: { content: JSON.stringify(payload) } }],
        }),
        { status: 200 }
      );
    }) as unknown as typeof fetch;

    const res = await auditContractWithNexusAuto({
      apiKey: "test-key",
      contractText: "x".repeat(100),
      fetchImpl: fakeFetch,
    });

    expect(calls).toHaveLength(2);
    expect(calls[0]!.url).toBe("https://api.fireworks.ai/inference/v1/chat/completions");
    expect(calls[0]!.body.model).toBe("auto");
    expect(calls[0]!.body.response_format).toEqual({ type: "json_object" });
    expect(res.clauses.third_party_training_ban.score).toBe(2);
    expect(res.clauses.economics_and_audit.score).toBe(0);
    expect(res.protection_score).toBe(2);
    expect(res.closest_benchmark.id).toBe("zillow-realtracs-2026-08");
    expect(res.closest_benchmark.title).toBe("Realtracs × Zillow MLS AI Guardrails License");
    expect(res.closest_benchmark.protection_score).toBe(8);
    expect(res.closest_benchmark.posture).toBe("3rd-Party Training Banned");
    expect(res.redlines).toHaveLength(1);
    expect(res.target_benchmark_id).toBe("zillow-ntreis-2026-12");
    expect(res.telemetry.served_models).toEqual(["glm-5p3"]);
    expect(res.telemetry.total_tokens).toBe(300);
    expect(res.telemetry.completion_tokens).toBe(100);
    expect(res.telemetry.tokens_per_second).toBeGreaterThan(0);
  });
});
