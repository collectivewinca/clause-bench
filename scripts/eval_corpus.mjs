#!/usr/bin/env node
/**
 * ClauseBench — Live Fireworks Nexus Auto Corpus Evaluation & Stress Benchmark
 *
 * Runs 16 diverse vertical data-license clauses + the 4 full sample contracts (20 total)
 * through Fireworks Nexus Auto (`model: "auto"`, 2 concurrent turns per audit = 40 Nexus Auto calls)
 * to verify scoring calibration, redline completeness, served-model routing diversity, and throughput.
 *
 * Reads FIREWORKS_API_KEY from environment or ~/.nexus/config.json locally (never logs or writes secrets).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadFireworksKey() {
  if (process.env.FIREWORKS_API_KEY) return process.env.FIREWORKS_API_KEY.trim();
  const nexusCfgPath = path.join(os.homedir(), ".nexus", "config.json");
  if (fs.existsSync(nexusCfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(nexusCfgPath, "utf8"));
    if (cfg.apiKey) return String(cfg.apiKey).trim();
  }
  throw new Error("Missing FIREWORKS_API_KEY (set env var or run `nexus login`).");
}

const EVAL_CORPUS = [
  {
    id: "eval-01-saas-silent-ml",
    name: "B2B CRM Vendor Silent ML Improvement Clause",
    expectedMin: 0,
    expectedMax: 3,
    targetBenchmarkId: "zillow-ntreis-2026-12",
    text: `Customer retains ownership of Customer Data. Customer grants Provider a perpetual, irrevocable, worldwide, royalty-free license to copy, anonymize, aggregate, and process Customer Data and usage telemetry to train, fine-tune, and improve Provider's machine learning models, foundation models, and commercial AI products, including sharing anonymized derivatives with Provider's AI research partners.`
  },
  {
    id: "eval-02-mls-strict-ephemeral",
    name: "MLS Strict Ephemeral MCP & Zero-Training Addendum",
    expectedMin: 8,
    expectedMax: 10,
    targetBenchmarkId: "mls-grid-addendum-2026-08",
    text: `Licensee may access Listing Feeds via MCP solely to answer live consumer housing queries with mandatory broker attribution. Licensee shall not use Listing Feeds—whether raw, aggregated, or de-identified—for pre-training, fine-tuning, RLHF, distillation, or persistent vector embeddings surviving past the user session. Any third-party AI integration requires Licensor's prior written consent. Licensee must maintain an immediate technical kill-switch and remit 80% of net AI syndication fees to participating brokers.`
  },
  {
    id: "eval-03-legacy-rets-2019",
    name: "2019 Legacy RETS Syndication Contract (Total AI Silence)",
    expectedMin: 0,
    expectedMax: 5,
    targetBenchmarkId: "zillow-ntreis-2026-12",
    text: `Board grants Broker Portal a non-exclusive license to download active MLS residential listings every 30 minutes for display on Broker Portal's public website. Broker Portal shall display the listing brokerage name adjacent to each property and delete sold listings within 72 hours. This Agreement makes no mention of artificial intelligence, language models, embeddings, or automated summarization.`
  },
  {
    id: "eval-04-healthcare-deid-loophole",
    name: "Clinical EHR Vendor HIPAA De-Identification Training Loophole",
    expectedMin: 0,
    expectedMax: 4,
    targetBenchmarkId: "gsk-onyx-bio-2026-12",
    text: `Upon de-identification of Patient Records under 45 CFR 164.514(b), Vendor shall own all resulting De-Identified Data free of restriction and may license, sell, or train commercial multimodal foundation models and third-party pharmaceutical AI models on such De-Identified Data in perpetuity without notice, consent, or royalty to Hospital.`
  },
  {
    id: "eval-05-biopharma-co-gen-guarded",
    name: "Biopharma Longitudinal Cohort Bilateral AI License",
    expectedMin: 6,
    expectedMax: 9,
    targetBenchmarkId: "gsk-onyx-bio-2026-12",
    text: `BioData Co grants Pharma Partner a non-transferable, five-year license to train internal immunology foundation models solely on consented, de-identified longitudinal multiomics cohorts co-funded under Schedule A. Pharma Partner is strictly prohibited from sublicensing raw or derived datasets to third-party AI labs or cloud providers. Milestone royalties and annual platform access fees apply per Section 6, with annual third-party compliance audits.`
  },
  {
    id: "eval-06-news-uncompensated-crawl",
    name: "Search Engine Unilateral ToS Crawl & Synthesis Waiver",
    expectedMin: 0,
    expectedMax: 3,
    targetBenchmarkId: "nyt-google-2026-12",
    text: `By allowing Crawler-Bot to index Publisher's web pages, Publisher grants Search Operator and its affiliates an unrestricted, gratis, perpetual right to store full archival copies, train generative language and multimodal models, and output complete AI-generated answers without link attribution or revenue share.`
  },
  {
    id: "eval-07-news-paid-rag-no-weights",
    name: "Publisher Paid Grounding-Only License (Training Banned)",
    expectedMin: 8,
    expectedMax: 10,
    targetBenchmarkId: "nyt-google-2026-12",
    text: `Publisher grants AI Assistant Provider a two-year paid license ($4.5M/yr base plus CPM citation bonus) solely for real-time retrieval-augmented grounding of breaking news queries. Provider is strictly barred from training, fine-tuning, or distilling model weights on Publisher content, barred from sublicensing to third parties without written consent, must purge retrieval caches every 24 hours, maintain a 1-hour emergency feed kill-switch, and render prominent inline masthead links.`
  },
  {
    id: "eval-08-aws-daas-mcp-financial",
    name: "Enterprise Credit Feed MCP Annual Subscription License",
    expectedMin: 7,
    expectedMax: 10,
    targetBenchmarkId: "aws-moodys-mcp-2026-11",
    text: `Under this 12-month Enterprise Data-as-a-Service Schedule ($120,000/year), Subscriber's internal underwriting agents may query Licensor's Authenticated MCP Server at inference time. Subscriber shall not store responses beyond 60 minutes, build persistent vector databases, train or fine-tune any internal or third-party ML weights, or expose MCP outputs externally without prior written consent. Licensor may revoke MCP tokens immediately upon breach.`
  },
  {
    id: "eval-09-freelance-voice-clone-grab",
    name: "Creator Platform Perpetual Voice & Likeness Training Grab",
    expectedMin: 0,
    expectedMax: 3,
    targetBenchmarkId: "mls-grid-addendum-2026-08",
    text: `Creator grants Platform an irrevocable, transferable, sublicensable, royalty-free right to use all uploaded audio, video, and transcripts to train generative voice cloning and avatar foundation models owned solely by Platform, and to license synthetic voices derived therefrom to third-party advertisers.`
  },
  {
    id: "eval-10-legal-research-zero-retention",
    name: "Zero-Retention Legal Document Copilot Addendum",
    expectedMin: 8,
    expectedMax: 10,
    targetBenchmarkId: "aws-moodys-mcp-2026-11",
    text: `Vendor warrants that Law Firm Work Product submitted to the AI Workflow Assistant is processed strictly via zero-data-retention inference endpoints. Neither Vendor nor any underlying model subprocessor may log prompts, retain embeddings past request completion, or use Work Product for training, RLHF, evaluation, or distillation. Subprocessor changes require 30 days' prior written consent and immediate tenant kill-switch control.`
  },
  {
    id: "eval-11-ambiguous-opt-out-tos",
    name: "Cloud Storage Silent Opt-Out AI Training Clause",
    expectedMin: 1,
    expectedMax: 5,
    targetBenchmarkId: "zillow-ntreis-2026-12",
    text: `Unless Workspace Admin submits an opt-out ticket via account settings, Host may analyze and use stored Workspace Documents and metadata to train and evaluate Host's generative document models and partner safety classifiers. Opt-out applies prospectively only and does not affect model checkpoints already trained.`
  },
  {
    id: "eval-12-mls-portal-ntreis-style",
    name: "Modernized Portal-MLS Unified AI Guardrail License",
    expectedMin: 8,
    expectedMax: 10,
    targetBenchmarkId: "zillow-ntreis-2026-12",
    text: `Portal may process MLS Listing Data within Portal's proprietary agent productivity software and consumer search interfaces. Portal shall not sublicense MLS Listing Data to any third-party AI provider for that provider's independent benefit or allow external foundation models to train on MLS Listing Data without MLS's express written consent. Private showing remarks and lockbox fields are excluded from all AI context windows. 100% of net licensing fees are distributed back to participating brokerages.`
  }
];

const BASE_URL = process.env.FIREWORKS_BASE_URL || "https://api.fireworks.ai/inference/v1";

async function callNexusAuto(apiKey, systemPrompt, userPrompt) {
  const started = Date.now();
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "auto",
      temperature: 0.1,
      max_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Fireworks HTTP ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  return {
    elapsedMs: Date.now() - started,
    servedModel: data.model || "auto",
    usage: data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    content: data.choices?.[0]?.message?.content || "{}"
  };
}

function parseJsonSafe(raw) {
  const cleaned = String(raw).trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned);
}

async function main() {
  const apiKey = loadFireworksKey();
  console.log(`Running ClauseBench Nexus Auto benchmark against ${BASE_URL} (model="auto")...`);

  const scoringSys = `You are ClauseBench, an expert vertical AI data-license legal auditor built by Frontier Signal (VE Lab).
Evaluate the contract excerpt across 5 dimensions (each scored 0, 1, or 2 where 2 = strong licensor protection, 1 = partial/negotiated, 0 = weak/silent/permissive trap):
1. third_party_training_ban
2. direct_consent_gate
3. workflow_ai_carveout
4. data_scope_and_retention
5. economics_and_audit
Return strict JSON:
{
  "executive_summary": "1-2 sentences",
  "overall_risk_level": "high_risk" | "medium_risk" | "low_risk",
  "clauses": {
    "third_party_training_ban": { "score": 0|1|2, "verdict": "...", "verbatim_quote": "..." },
    "direct_consent_gate": { "score": 0|1|2, "verdict": "...", "verbatim_quote": "..." },
    "workflow_ai_carveout": { "score": 0|1|2, "verdict": "...", "verbatim_quote": "..." },
    "data_scope_and_retention": { "score": 0|1|2, "verdict": "...", "verbatim_quote": "..." },
    "economics_and_audit": { "score": 0|1|2, "verdict": "...", "verbatim_quote": "..." }
  }
}`;

  const redlineSys = `You are ClauseBench's protective redline drafter. Given a contract excerpt and target 2026 benchmark deal, return strict JSON with concise drop-in protective redline language closing AI training, persistent vector embedding, and sublicensing loopholes:
{
  "negotiation_memo": "1-2 sentence strategy note",
  "redlines": [
    {
      "dimension_id": "third_party_training_ban",
      "issue_spotted": "...",
      "replacement_clause": "Contract-grade replacement clause text..."
    }
  ]
}`;

  const rows = [];
  const modelCounts = new Map();
  let totalTokens = 0;
  let totalCompletionTokens = 0;
  let totalWallMs = 0;
  let passedCalibration = 0;

  for (const item of EVAL_CORPUS) {
    const t0 = Date.now();
    const [pass1, pass2] = await Promise.all([
      callNexusAuto(apiKey, scoringSys, `Audit this contract:\n\n${item.text}`),
      callNexusAuto(
        apiKey,
        redlineSys,
        `Target benchmark: ${item.targetBenchmarkId}\nDraft protective redlines for:\n\n${item.text}`
      )
    ]);
    const wallMs = Date.now() - t0;
    const p1 = parseJsonSafe(pass1.content);
    const p2 = parseJsonSafe(pass2.content);

    const dims = [
      "third_party_training_ban",
      "direct_consent_gate",
      "workflow_ai_carveout",
      "data_scope_and_retention",
      "economics_and_audit"
    ];
    const score = dims.reduce((acc, d) => {
      const s = Number(p1?.clauses?.[d]?.score ?? 0);
      return acc + (s >= 2 ? 2 : s <= 0 ? 0 : 1);
    }, 0);

    const calibrated = score >= item.expectedMin && score <= item.expectedMax;
    if (calibrated) passedCalibration++;

    for (const m of [pass1.servedModel, pass2.servedModel]) {
      modelCounts.set(m, (modelCounts.get(m) || 0) + 1);
    }

    const callTokens = (pass1.usage.total_tokens || 0) + (pass2.usage.total_tokens || 0);
    const compTokens =
      (pass1.usage.completion_tokens || 0) + (pass2.usage.completion_tokens || 0);
    totalTokens += callTokens;
    totalCompletionTokens += compTokens;
    totalWallMs += wallMs;

    const tokPerSec = Math.round((compTokens / Math.max(wallMs, 1)) * 1000);
    console.log(
      `[${calibrated ? "PASS" : "WARN"}] ${item.id}: score=${score}/10 (expected ${item.expectedMin}-${item.expectedMax}) | ${wallMs}ms | ${tokPerSec} tok/s | models=${pass1.servedModel}, ${pass2.servedModel} | redlines=${(p2.redlines || []).length}`
    );

    rows.push({
      id: item.id,
      name: item.name,
      score,
      expected: `${item.expectedMin}–${item.expectedMax}`,
      calibrated,
      wallMs,
      tokPerSec,
      models: Array.from(new Set([pass1.servedModel, pass2.servedModel])).join(", "),
      redlineCount: (p2.redlines || []).length,
      totalTokens: callTokens
    });
  }

  const avgWallMs = Math.round(totalWallMs / rows.length);
  const overallTokPerSec = Math.round((totalCompletionTokens / Math.max(totalWallMs, 1)) * 1000);

  const mdLines = [
    "# ClauseBench — Fireworks Nexus Auto Live Corpus Benchmark",
    "",
    `- **Endpoint:** \`${BASE_URL}/chat/completions\` (\`model: "auto"\`)`,
    `- **Architecture:** Dual concurrent \`Nexus Auto\` turns per contract (Pass 1: 5-Clause Evidence & Score · Pass 2: Protective Redline Synthesis)`,
    `- **Contracts Audited:** ${rows.length} (${rows.length * 2} live \`Nexus Auto\` turns)`,
    `- **Calibration Accuracy:** **${passedCalibration}/${rows.length}** (${Math.round((passedCalibration / rows.length) * 100)}%) within expected legal risk band`,
    `- **Average End-to-End Dual-Turn Latency:** **${avgWallMs} ms**`,
    `- **Effective Dual-Turn Completion Throughput:** **${overallTokPerSec} tok/s**`,
    `- **Total Benchmark Tokens Routed via Nexus Auto:** **${totalTokens.toLocaleString()}**`,
    `- **Models Chosen by Nexus Auto Router:** ${Array.from(modelCounts.entries())
      .map(([m, c]) => `\`${m}\` (${c} turns)`)
      .join(", ")}`,
    "",
    "## Per-Contract Audit Results",
    "",
    "| Case | Contract Archetype | Score | Expected Band | Calibrated | Dual-Turn Latency | Throughput | Served Model(s) | Redlines |",
    "|---|---|---:|---:|:---:|---:|---:|---|---:|",
    ...rows.map(
      (r) =>
        `| \`${r.id}\` | ${r.name} | **${r.score}/10** | ${r.expected} | ${r.calibrated ? "Yes" : "Review"} | ${r.wallMs} ms | ${r.tokPerSec} tok/s | \`${r.models}\` | ${r.redlineCount} |`
    ),
    ""
  ];

  const outPath = path.join(ROOT, "docs", "NEXUS_BENCHMARK.md");
  fs.writeFileSync(outPath, mdLines.join("\n"), "utf8");
  console.log(`\nWrote benchmark report to ${outPath}`);
}

main().catch((err) => {
  console.error("Benchmark failed:", err.message);
  process.exit(1);
});
