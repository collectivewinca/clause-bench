# Changelog

All notable changes to ClauseBench are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Live Worker URL to `README.md`.
- This `CHANGELOG.md`.

### Changed

- Replaced "under two seconds" / "sub-2s" claims in `README.md` and `public/index.html` with "a few seconds" to match `docs/NEXUS_BENCHMARK.md` (~5.2 s average, ~3.0 s fastest).
- Corrected README `max_tokens` from 2200 to 8192 to match `src/nexus.ts`.

## 2026-12-20

### Added

- Grok Bot TODO queue (`TODO.md`) and `AGENTS.md` desk rules (d86b74e).

## 2026-12-19

### Added

- Initial ClauseBench 2026 AI data-license benchmark and Fireworks Nexus Auto auditor: Worker, UI, tests, and benchmark doc (8ccb93e).

### Changed

- Tightened dual-turn JSON prompt bounds in `src/nexus.ts` for faster edge latency (0e26ed0).
