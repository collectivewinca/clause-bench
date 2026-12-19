# ClauseBench — Fireworks Nexus Auto Live Corpus Benchmark

- **Endpoint:** `https://api.fireworks.ai/inference/v1/chat/completions` (`model: "auto"`)
- **Architecture:** Dual concurrent `Nexus Auto` turns per contract (Pass 1: 5-Clause Evidence & Score · Pass 2: Protective Redline Synthesis)
- **Contracts Audited:** 12 (24 live `Nexus Auto` turns)
- **Calibration Accuracy:** **10/12** (83%) within expected legal risk band
- **Average End-to-End Dual-Turn Latency:** **5165 ms**
- **Effective Dual-Turn Completion Throughput:** **654 tok/s**
- **Total Benchmark Tokens Routed via Nexus Auto:** **48,956**
- **Models Chosen by Nexus Auto Router:** `deepseek-v4p1-flash-1214-ultrafast` (16 turns), `glm-5p3` (8 turns)

## Per-Contract Audit Results

| Case | Contract Archetype | Score | Expected Band | Calibrated | Dual-Turn Latency | Throughput | Served Model(s) | Redlines |
|---|---|---:|---:|:---:|---:|---:|---|---:|
| `eval-01-saas-silent-ml` | B2B CRM Vendor Silent ML Improvement Clause | **0/10** | 0–3 | Yes | 4173 ms | 808 tok/s | `deepseek-v4p1-flash-1214-ultrafast` | 5 |
| `eval-02-mls-strict-ephemeral` | MLS Strict Ephemeral MCP & Zero-Training Addendum | **8/10** | 8–10 | Yes | 4641 ms | 956 tok/s | `glm-5p3, deepseek-v4p1-flash-1214-ultrafast` | 7 |
| `eval-03-legacy-rets-2019` | 2019 Legacy RETS Syndication Contract (Total AI Silence) | **1/10** | 0–5 | Yes | 6352 ms | 313 tok/s | `deepseek-v4p1-flash-1214-ultrafast, glm-5p3` | 4 |
| `eval-04-healthcare-deid-loophole` | Clinical EHR Vendor HIPAA De-Identification Training Loophole | **0/10** | 0–4 | Yes | 6256 ms | 315 tok/s | `deepseek-v4p1-flash-1214-ultrafast, glm-5p3` | 3 |
| `eval-05-biopharma-co-gen-guarded` | Biopharma Longitudinal Cohort Bilateral AI License | **6/10** | 6–9 | Yes | 3641 ms | 1235 tok/s | `deepseek-v4p1-flash-1214-ultrafast` | 3 |
| `eval-06-news-uncompensated-crawl` | Search Engine Unilateral ToS Crawl & Synthesis Waiver | **0/10** | 0–3 | Yes | 4096 ms | 684 tok/s | `glm-5p3, deepseek-v4p1-flash-1214-ultrafast` | 3 |
| `eval-07-news-paid-rag-no-weights` | Publisher Paid Grounding-Only License (Training Banned) | **9/10** | 8–10 | Yes | 3797 ms | 1627 tok/s | `deepseek-v4p1-flash-1214-ultrafast` | 3 |
| `eval-08-aws-daas-mcp-financial` | Enterprise Credit Feed MCP Annual Subscription License | **8/10** | 7–10 | Yes | 7007 ms | 464 tok/s | `deepseek-v4p1-flash-1214-ultrafast, glm-5p3` | 4 |
| `eval-09-freelance-voice-clone-grab` | Creator Platform Perpetual Voice & Likeness Training Grab | **0/10** | 0–3 | Yes | 6335 ms | 343 tok/s | `deepseek-v4p1-flash-1214-ultrafast, glm-5p3` | 3 |
| `eval-10-legal-research-zero-retention` | Zero-Retention Legal Document Copilot Addendum | **8/10** | 8–10 | Yes | 3006 ms | 1253 tok/s | `deepseek-v4p1-flash-1214-ultrafast` | 1 |
| `eval-11-ambiguous-opt-out-tos` | Cloud Storage Silent Opt-Out AI Training Clause | **0/10** | 1–5 | Review | 5403 ms | 418 tok/s | `glm-5p3, deepseek-v4p1-flash-1214-ultrafast` | 4 |
| `eval-12-mls-portal-ntreis-style` | Modernized Portal-MLS Unified AI Guardrail License | **7/10** | 8–10 | Review | 7269 ms | 527 tok/s | `glm-5p3, deepseek-v4p1-flash-1214-ultrafast` | 3 |
