# ClauseBench

**Frontier Signal // ClauseBench** — audit any data license against 2026 AI-training guardrails in a few seconds.

ClauseBench is a vertical AI data-governance tool built by VE Lab. Paste a vendor ToS, an MLS feed addendum, a publisher grant, or an enterprise DaaS schedule. ClauseBench scores it across five licensor-protection clauses, diffs it against eight publicly documented 2026 deals, and drafts copy-ready redline language — all from two concurrent **Fireworks Nexus Auto** turns.

Live surface: a static, light-theme, WCAG-AA editorial interface served by a Cloudflare Worker (`src/worker.ts`) with one JSON API. Live app: [https://clause-bench.alet8891.workers.dev](https://clause-bench.alet8891.workers.dev)

---

## The 2026 vertical AI licensing shift

Through 2025, data licenses were written for display, indexing, and analytics. 2026 is the year vertical data owners rewrote them for model training, embeddings, and agentic retrieval. The benchmark registry in `src/data/deals.ts` tracks eight agreements and board rules that define the new baseline:

| Deal | Vertical | Posture | Score |
|---|---|---|---|---|
| [Zillow Group × NTREIS AI-Era Data License](https://www.zillow.com/news/ntreis-and-zillow-group-announce-a-modern-data-license-built-for-the-ai-era/) (Dec 2026) | Real Estate / MLS | 3rd-Party Training Banned | 9/10 |
| [MLS Grid Standard AI Use Addendum](https://www.mlsgrid.com/s/MLS-Grid-AI-Use-Addendum.pdf) (Aug 2026) | Real Estate / MLS | 3rd-Party Training Banned | 10/10 |
| Realtracs × Zillow MLS AI Guardrails License (Aug 2026) | Real Estate / MLS | 3rd-Party Training Banned | 8/10 |
| Metro MLS Blanket AI & ML Prohibition Rule (Jul 2026) | Real Estate / MLS | All AI Training Banned | 8/10 |
| [NYT × Google Multiyear AI Content Agreement](https://www.theverge.com/tech/1056950/nyt-google-ai-licensing-deal) (Dec 2026) | News & Media | Named Partner Training Licensed | 6/10 |
| GSK × Onyx Bio Platform Access & Immune Data License (Dec 2026) | Life Sciences / Bio | Named Partner Training Licensed | 7/10 |
| [Moody's Credit MCP on AWS Marketplace DaaS](https://aws.amazon.com/marketplace/pp/prodview-2h4tlhbgnp5oc) (Nov 2026) | Financial & B2B MCP | MCP Ephemeral Query Only | 9/10 |
| [Crunchbase Predictive Intelligence on AWS DaaS MCP](https://aws.amazon.com/marketplace/pp/prodview-qbh23qidbvoze) (Nov 2026) | Financial & B2B MCP | MCP Ephemeral Query Only | 9/10 |

What the pattern shows:

- **MLS data split into two tiers.** NTREIS and MLS Grid now permit inference-time search and agent workflow tools while explicitly banning third-party training, fine-tuning, RLHF, distillation, and embeddings that survive a user session. Metro MLS went further with a blanket ML ban enforced as a material breach.
- **News and life sciences settled on named-partner grants.** NYT–Google and GSK–Onyx allow model training for one named counterparty (with consent, payment, and scope limits) instead of an open sublicensing right.
- **B2B data moved to MCP.** Moody's and Crunchbase sell 12-month AWS Marketplace DaaS entitlements that ground enterprise agents at inference time without transferring training rights.

ClauseBench turns that landscape into a repeatable scoring rubric any licensor, vendor, or counsel can run in one click.

---

## The 5-clause rubric

Each dimension is scored **0**, **1**, or **2** by Nexus Auto strictly from the contract text. The sum is the **Licensor Protection Score (0–10)**.

| # | Dimension | Question |
|---|---|---|
| 1 | `third_party_training_ban` | Does the agreement bar sublicensing or feeding data into outside model weights, fine-tuning, RLHF, or distillation? |
| 2 | `direct_consent_gate` | Is prior express written consent from the data owner required before any new AI training or external AI tool integration? |
| 3 | `workflow_ai_carveout` | Are operational AI features (search, agent tools, MCP connectors, summaries) cleanly bounded without granting open-ended derivative model rights? |
| 4 | `data_scope_and_retention` | Does the license restrict persistent caching / vector embeddings beyond a query, cover anonymized derivatives, and preserve an access cut-off? |
| 5 | `economics_and_audit` | Are commercial compensation, brand attribution in AI outputs, or usage reporting obligations explicitly established? |

`2` = strong licensor control · `1` = partial or negotiated grant · `0` = weak, silent, or uncompensated.

Bands: **0–4 High Risk** · **5–7 Medium Risk** · **8–10 Strong Control**.

The **closest 2026 deal** is the benchmark with the smallest Manhattan distance on the 5-clause score vector (ties break toward the higher protection score).

---

## How Fireworks Nexus Auto powers ClauseBench

Nexus Auto (`model: "auto"`) routes each request to the best available served model on the Fireworks inference API and returns the actual model id in the response, so every run reports its own routing.

**1. Coding workflow — `nexus pi`.** ClauseBench itself was built and iterated through Nexus Auto: `nexus pi` runs a coding agent backed by `model: "auto"`, so schema changes, worker routes, tests, and the editorial front end were drafted, reviewed, and fixed across routed models without pinning a single provider.

**2. Dual-turn runtime pipeline (a few seconds per audit).** `auditContractWithNexusAuto()` in `src/nexus.ts` fires two `chat/completions` calls concurrently with `Promise.all`:

- **Pass 1 — Evidence audit.** Scores all five dimensions, returns a verdict, a verbatim contract quote (or empty string when silent), and a risk rationale, plus the executive summary and key loopholes.
- **Pass 2 — Protective redlines.** Diffs the contract against the selected 2026 benchmark deal and returns per-clause issue / gap / replacement clause / negotiation fallback plus a short negotiation memo.

Both calls use `response_format: { type: "json_object" }`, `temperature: 0.1`, and `max_tokens: 8192`. Because the turns run in parallel, wall time is the slower of the two rather than the sum — the UI shows live wall time, served model(s), throughput (completion tok/s), and prompt/completion token totals in the Nexus Auto telemetry bar.

The worker never sees the API key from the browser: `FIREWORKS_API_KEY` is a Worker secret and all Fireworks traffic is server-side.

---

## Architecture

```
clause-bench/
├── public/                 # Static light-theme editorial UI (no external fonts, no JS libs)
│   ├── index.html          # Masthead, live auditor, 2026 registry, rubric, footer
│   ├── styles.css          # Frontier Signal paper tokens, tabular-nums, 375px responsive
│   └── app.js              # Vanilla JS: fetch, escapeHtml, render, copy, download, filters
├── src/
│   ├── nexus.ts            # Nexus Auto dual-turn pipeline, scoring, telemetry
│   ├── worker.ts           # Cloudflare Worker: /api/* routes + static ASSETS binding
│   └── data/
│       ├── deals.ts        # 8 verified 2026 deals + 5 clause dimensions
│       └── samples.ts      # 4 preset contracts (vendor trap, legacy IDX, gold standard, publisher grant)
├── tests/
│   ├── nexus.test.ts       # JSON extraction, score clamping, closest-deal, telemetry
│   └── worker.test.ts      # /api/health, /api/deals filters, /api/samples, /api/audit validation
├── scripts/
│   ├── eval_corpus.mjs     # 12-clause live Nexus Auto calibration benchmark
│   └── secret_scan.py      # Whole-tree + git-history secret scanner
└── wrangler.toml           # Worker entry + [assets] directory = ./public
```

### API

| Method | Route | Behavior |
|---|---|---|
| `GET` | `/api/health` | `{ ok, service, nexus_configured, deals_count, samples_count }` |
| `GET` | `/api/deals` | All 8 deals + the 5 dimensions. Filters: `?vertical=`, `?posture=` |
| `GET` | `/api/samples` | The 4 preset sample contracts |
| `POST` | `/api/audit` | Body `{ contract_text, target_benchmark_id? }`. Returns the full audit: `protection_score`, `closest_benchmark`, `clauses`, `redlines`, `negotiation_memo`, `telemetry` |

`/api/audit` validates `contract_text` to 80–35,000 characters after trimming (400 otherwise), returns 503 when `FIREWORKS_API_KEY` is unset, rate-limits to 20 requests per 60 seconds per client IP (429), and surfaces upstream Nexus failures as 502.

---

## Local setup

Requires Node.js 20+ (Wrangler 4) and npm.

```bash
npm install

# Run locally with the Worker + static assets
npm run dev

# Store the Fireworks key as a local secret (never commit it)
echo 'FIREWORKS_API_KEY=your_key_here' > .dev.vars
# or, for a shell session: export FIREWORKS_API_KEY=...
```

Open `http://localhost:8787`. The first sample contract (`silent-saas-tos`) pre-loads, so **Run Ultra-Fast Nexus Audit** works in one click. Optional overrides:

- `FIREWORKS_BASE_URL` — point Nexus Auto at a proxy or staging endpoint (default `https://api.fireworks.ai/inference/v1`).

`.dev.vars`, `.env*`, and `.wrangler/` are gitignored.

---

## Testing

```bash
npm run typecheck      # tsc --noEmit over src/ and tests/
npm test               # vitest run — 20 tests across nexus + worker
npm run scan:secrets   # whole-tree + git-history secret scan (fails on any finding)
```

The worker tests stub global `fetch`, so `/api/audit` is exercised end to end (400 / 503 / 200 / 502 paths) without touching the network or spending tokens.

Optional live calibration run against the real Nexus Auto router (needs `FIREWORKS_API_KEY` or `~/.nexus/config.json`):

```bash
npm run eval:nexus     # 12 contract archetypes × 2 Nexus Auto turns → docs/NEXUS_BENCHMARK.md
```

---

## Cloudflare Workers deployment

`wrangler.toml` wires the Worker entry and the static asset directory:

```toml
name = "clause-bench"
main = "src/worker.ts"
compatibility_date = "2026-12-01"

[assets]
directory = "./public"
binding = "ASSETS"
```

Deploy:

```bash
npx wrangler login                                  # once
npx wrangler secret put FIREWORKS_API_KEY           # Worker secret, never in code
npm run deploy                                      # wrangler deploy
```

Every non-`/api/*` request is handed to the `ASSETS` binding, so `index.html`, `styles.css`, and `app.js` are served from the same Worker — no separate host. Add `FIREWORKS_BASE_URL` as a plain var only if you need to override the Fireworks endpoint.

---

## Security & disclaimer

- All dynamic strings in the UI pass through a strict `escapeHtml` helper, and source links are validated to `http(s)` URLs before rendering.
- Contract text is sent only to the Fireworks inference endpoint configured on the Worker; nothing is stored server-side.
- Benchmarks cite public primary sources only. ClauseBench output is an analytical signal, **not legal advice** — route material redlines through licensed counsel.

MIT licensed. Built by VE Lab · Frontier Signal.
