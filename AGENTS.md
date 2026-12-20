# Agent Rules (`clause-bench`)

ClauseBench by Frontier Signal (VE Lab). Public repository under GitHub account `collectivewinca`.

## Seats

- **Grok Bot** triages `TODO.md` and issues, drafts writer prompts, and watches pull requests. Grok Bot does not push application code directly.
- **boxes.dev** implements scoped tasks on an isolated devbox (`boxes/<slug>`).
- **Devin** takes tickets with an explicit done state (`devin/<slug>`).
- **Claude Code / Pi** writes on `claude/<slug>` or `pi/<slug>` when assigned.

One writer per branch. Open a pull request against `main` and stop. Do not run `npx wrangler deploy` unless the task explicitly authorizes a production deploy.

## Repository Layout

- `src/data/deals.ts` — Verified 2026 vertical AI data-license benchmark registry (primary public sources only).
- `src/data/samples.ts` — Sample contract fixtures for one-click evaluation.
- `src/nexus.ts` — Dual-turn concurrent Fireworks Nexus Auto (`model: "auto"`) client, JSON parser, L1 benchmark matcher, and telemetry aggregator.
- `src/worker.ts` — Cloudflare Worker entry point (`/api/health`, `/api/deals`, `/api/samples`, `POST /api/audit`, and `ASSETS` fallback).
- `public/` — Strict light-theme (`color-scheme: only light`) Frontier Signal web UI (`index.html`, `styles.css`, `app.js`). Zero external fonts or CDN scripts.
- `tests/` — Offline Vitest suites (`nexus.test.ts`, `worker.test.ts`) using injected/mocked `fetch`.
- `scripts/eval_corpus.mjs` — On-demand live Fireworks Nexus Auto calibration benchmark (writes `docs/NEXUS_BENCHMARK.md`).
- `scripts/secret_scan.py` — Whole-tree and full git-history secret & PII scanner.

## Non-Negotiable Rules

1. **Public-repo hygiene:** Never commit API keys, tokens, `.dev.vars`, `.env*`, internal account IDs, billing figures, private email addresses, or links to private `collectivewinca` repositories.
2. **Primary evidence only:** Every deal in `src/data/deals.ts` must link to a verifiable public source (`https://`). Never invent contract terms, revenue splits, or dollar values; state explicitly when commercial figures are not publicly disclosed.
3. **Light theme & XSS safety:** Keep `public/styles.css` strictly light-first (`color-scheme: only light`) using VE Lab / Frontier Signal paper tokens. Escape all untrusted or model-returned strings via `escapeHtml` and validate external URLs via `safeUrl`.
4. **Offline unit tests:** `npm test` must never make live network requests. Live Fireworks checks belong exclusively in `npm run eval:nexus`.
5. **Reasoning-model token floor:** Keep `max_tokens: 8192` on Fireworks `model: "auto"` JSON requests so reasoning models selected by Nexus Auto never truncate mid-JSON.

## Verification Gate (Required Before Every PR)

```bash
npm ci
npm run typecheck
npm test
npm run scan:secrets
```

Every pull request must state which seat authored it, confirm all four commands above passed, and include zero secret or `.env` artifacts.
