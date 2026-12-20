# TODO — ClauseBench (`collectivewinca/clause-bench`)

> Desk queue for **Grok Bot** (`collectivewinca`) and operator handoff.
> Public repository — never commit API keys, account IDs, billing figures, emails, or links to private repositories. Read [`AGENTS.md`](AGENTS.md) before opening a branch or pull request.

## 1. Fireworks Ultra-fast Buildathon — Final Submission Checklist
**Deadline:** Mon, 21 Dec 2026, 04:59 UTC (`Sun, 20 Dec 2026, 8:59 PM PST` / `Mon, 21 Dec 2026, 10:29 AM IST`)

### Completed
- [x] **Public repository:** Live on `main` at https://github.com/collectivewinca/clause-bench (MIT license, 20/20 Vitest tests, 0 secret-scan findings).
- [x] **Edge deployment:** Live at https://clause-bench.alet8891.workers.dev (`/api/health`, `/api/deals`, `/api/samples`, and dual-turn `POST /api/audit` on Fireworks `model="auto"`).
- [x] **Live Nexus Auto benchmark:** 12 contract archetypes / 24 live `Nexus Auto` turns recorded in [`docs/NEXUS_BENCHMARK.md`](docs/NEXUS_BENCHMARK.md) (`deepseek-v4p1-flash-1214-ultrafast` peaking at `1,627 tok/s` alongside `glm-5p3`).
- [x] **Dashboard draft pre-fill:** Steps 1 (Project details + hero card screenshot), 3 (Nexus proof + screenshots), and 4 (Social profiles) auto-saved and marked `Complete` on Step 5 (`Review`).

### Open (Operator + Grok Bot Follow-Through Before Cutoff)
- [ ] **Optional 10-second screenshot polish (Step 3 — Nexus proof):**
  - Re-capture **Analytics → Usage** (`/routing`) after the stacked model bars and model-name legend finish rendering beneath the total-tokens header (keep the Nexus Account ID visible; hide API keys, emails, and billing details).
  - Re-capture **Savings** (`/savings`) with the date range switched from *This billing period* to **Last 7 days** (keep the Nexus Account ID, 7-day savings, and spend visible; hide emails and billing details).
  - Note: Uploading replacement files edits Step 3 and resets readiness if already toggled — do this **before** clicking *I'm ready to submit*.
- [ ] **Record 4-minute human-voice demo video (Step 2 — Demo):**
  - **Hard rule:** Must feature a human speaker in your own voice (AI-generated voiceovers disqualify the entry). Target `~3m 50s` (recorder stops at `5m 00s`).
  - **Beat 1 (`0:00–0:45`) — Problem & Buyers:** Legacy MLS/publisher feeds and standard SaaS vendor terms silently leak AI training, distillation, and persistent vector-embedding rights under vague *"service improvement"* or *"de-identified data"* language — exposed by the Dec 15–17, 2026 vertical deal wave (NYT–Google, GSK–Onyx Bio, Zillow–NTREIS).
  - **Beat 2 (`0:45–1:45`) — Architecture & `nexus pi` + `Nexus Auto`:** Built via `nexus pi` (`Model: auto`) and deployed on Cloudflare Workers running two concurrent `model: "auto"` turns (`Promise.all`: Pass 1 extracts verbatim quotes and scores 5 governance clauses; Pass 2 diffs against a 2026 benchmark deal and drafts protective redlines). Show [`docs/NEXUS_BENCHMARK.md`](docs/NEXUS_BENCHMARK.md).
  - **Beat 3 (`1:45–3:05`) — Live Run on Screen:** On https://clause-bench.alet8891.workers.dev, run **Silent SaaS Vendor ToS** against **Zillow Group × NTREIS (9/10)**, highlight the **Nexus Auto Telemetry Bar** (`served_models`, wall time, `tok/s`), copy a replacement clause + Markdown audit memo, and contrast with **MLS Grid AI Use Addendum (10/10)**.
  - **Beat 4 (`3:05–3:50`) — Mandatory Phrase:** Say verbatim: *"My favorite feature about Fireworks Nexus is…"* and cite how `Nexus Auto` dynamically routed extraction and legal-redline turns across `deepseek-v4p1-flash-1214-ultrafast` (`1,600+ tok/s`) and `glm-5p3` / `glm-5p3-flash` behind one `model: "auto"` endpoint while returning the exact served model in `response.model`.
- [ ] **Confirm & Submit (Step 5 — Review):**
  - Verify public GitHub link and live Worker URL resolve cleanly in an incognito tab.
  - Click **"I'm ready to submit"** → **"Submit"** before `2026-12-21T04:59:00Z` *(do not edit fields afterward)*.
  - *(Optional bonus before final submit)* Post a short WIP clip in **Pre-submission community demo** (`/dashboard/community-demos`).

---

## 2. Grok Bot Post-Submission Queue (Triage & PR Tasks)

> **Workflow:** Grok Bot triages, drafts the writer prompt, and watches the PR. Code writers (`boxes/`, `devin/`, `claude/`) open a PR against `main` — no direct pushes to `main` and no production deploys without explicit operator approval.

- [ ] **GB-CB-01 · 2027 H1 Vertical AI Deal Watch (`src/data/deals.ts`):**
  - Monitor public announcements for additional U.S. MLS or vertical portal AI-restricted data licenses following Zillow–NTREIS (`2026-12-17`, check window through `2027-06-30`), as well as media, biopharma, and AWS Marketplace DaaS MCP listings.
  - Acceptance: Every added deal must cite an authoritative primary announcement or published contract addendum PDF, score all 5 `ClauseDimensionId` keys with verbatim/primary evidence, mark undisclosed commercial numbers explicitly as not disclosed, and pass `npm test`.
- [ ] **GB-CB-02 · Client-Side `.txt` / `.md` Contract File Drop (`public/app.js`):**
  - Add drag-and-drop / file-picker support for plain-text (`.txt`, `.md`) license schedules directly into the contract textarea (client-side `FileReader` only, enforcing the existing `80..35,000` character bound; zero server storage or third-party upload dependencies).
- [ ] **GB-CB-03 · Side-by-Side Deal-to-Deal Diff Mode (`public/app.js`):**
  - Let visitors compare any two verified 2026 benchmark deals head-to-head across all 5 governance clauses without invoking an LLM call (`0` token cost, instant static comparison).
- [ ] **GB-CB-04 · Edge Rate-Limit Binding Upgrade (`wrangler.toml` / `src/worker.ts`):**
  - If public audit volume exceeds single-isolate memory buckets, evaluate migrating the `20 req / 60s` per-IP guard in `src/worker.ts` to a native Cloudflare Workers Rate Limiting binding.
