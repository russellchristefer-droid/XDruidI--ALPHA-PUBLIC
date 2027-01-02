# Doc Freshness Check

**Dated:** 2027-01-02  
**Purpose:** Flag any section whose code has diverged.

## How to check

1. Compare each docs/*.md "Source of truth" line against the actual file.
2. If a constant, type, key, or ensure* list differs, mark the doc stale.
3. Docs that describe code that no longer exists are defects — delete or rewrite them in the same slice.

## Current known state (2027-01-02)

| Doc | Source | Status |
|-----|--------|--------|
| ARCHITECTURE.md | src/game/*, package.json | Current |
| SAVE_FORMAT.md | src/game/save.ts | Current (includes MEMORY-001 additive) |
| CONTENT_REGISTRY.md | src/game/content.ts | Current (types partial; full GameState still in content.ts) |
| SYSTEM_MAPS.md | logic.ts + content.ts + README | Current for alpha scope |
| STYLE_GUIDE.md | AGENTS.project.md + mandate + VISUAL_STYLE_GUIDE.md | Current |
| VISUAL_STYLE_GUIDE.md | AGENTS.project.md + Farm Life pack + live realm references | Current (initial enforceable bar 2026-10-31) |
| DRUIDI_BOT_CONTRACT.md | this file + AGENTS.project.md + mandate | Current (elevations through PROCESS-015 2027-01-02; full living text locked) |
| COMMUNITY_FEEDBACK.md | monitoring process | Current (COMM-001, 2026-11-26) |
| FAQ.md | living answers | Current (COMM-001, 2026-11-26) |
| Public changelog | src/routes/changelog.tsx | Current (CHANGELOG series through 2026-11-29, CHANGELOG-014; live /changelog still Not Found pending owner publish) |
| CI | .github/workflows/ci.yml, package.json scripts | Current (CI-001, 2026-10-31) |
| BUILD_PIPELINE.md | package.json scripts, .github/workflows/ci.yml, scripts/check-bundle-size.mjs, vite.config.ts | Current (PIPELINE-007, 2026-12-30) |
| MODDING.md / EXTENSION_API.md | src/game/modding.ts | Current |
| PERFORMANCE.md | src/game/draw.ts, logic.ts, assets.ts, telemetry.ts | Current (PERF-002, 2026-12-23) |
| .grok/project_memory.md | historical notes | Stale for current alpha (describes prior Three.js / private-repo prototype; not authoritative for XDruidI canvas engine) |

## Flagged

- No `docs/DRUIDI_BOT_CONTRACT.md` existed at the start of the 2026-10-26 slice. Stub added then; elevated 2026-10-28; process ownership locked 2026-10-29. Accidentally emptied in ERR-001 (170bd50, 2026-10-30); restored and re-elevated in PROCESS-002 (2026-11-03). Elevated again in PROCESS-003 (2026-11-05). Reaffirmed and elevated PROCESS-005 (2026-11-22), PROCESS-006 (2026-11-23), PROCESS-007 (2026-11-28), PROCESS-005 (2026-12-02), PROCESS-006 (2026-12-03), PROCESS-007 (2026-12-09), PROCESS-008 (2026-12-11), PROCESS-009 (2026-12-18), PROCESS-010 (2026-12-19).
- Full GameState type is large and lives only in content.ts; the schema docs summarize the visible parts. A complete extracted type dump would be a useful next slice.
- Public-facing changelog page maintained at /changelog in source. Newest first, plain language, grouped by theme, each entry links to work-order ID. History kept. East house mentioned only if relevant. Live yard at xdruidi.grok.me/changelog still returns Not Found; publication awaits the owner.
- Active automation prompts (in Grok Bot app) require audit against the elevated contract (PROCESS-001 remains open).
- VISUAL_STYLE_GUIDE.md established 2026-10-31 as the living art-direction reference. Remaining realm identities (Combat, Quarry, Floor 332, Mansion) require definition before art ships.
- `.grok/project_memory.md` retains 2026-09 notes about a prior Three.js prototype and private repo. It is historical; the living knowledge base is docs/ + AGENTS.project.md + src/game/ for the current canvas alpha. Do not treat it as current system truth.

- CI-001 (2026-10-31): `npm test` covers scripts + logic, modding, birdsong, tiles, house, audio. `camp.test.ts` and `dev-sprites.test.ts` already fail on main and run in a non-blocking job (`npm run test:known-failing`) until fixed.

Run this check whenever a system file is touched.

## 2026-12-03 — DOCS-007 / PROCESS-006

Four locations read in full before ownership reaffirmation (knowledge base: docs/ including DRUIDI_BOT_CONTRACT.md, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/; live https://xdruidi.grok.me showing desktop-required ONE YARD note, runnable on personal computer; Farm Life pack listing matching gap policy). Contract updated with PROCESS-006 dated entry locking the god-tier standard. DOC_FRESHNESS status table and flagged section updated in the same slice to remove placeholder note. Hyper-realism check: yes — a new developer can understand the whole game from docs/ alone in one afternoon. No docs describe code that no longer exists. Live /changelog remains Not Found pending owner publish. Automation prompt audit remains open (PROCESS-001). Full GameState type dump remains a useful next slice.

## 2026-12-03 — DOCS-008

Four locations read in full before documentation ownership reaffirmation (knowledge base: docs/ including DRUIDI_BOT_CONTRACT.md (PROCESS-006), AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ (logic.ts, content.ts, draw.ts, save.ts, modding.ts, paint/, audio, etc.); live https://xdruidi.grok.me showing personal-computer note and ONE YARD when opened on desktop, no obvious breakage; Farm Life pack listing matching gap policy — 16×16 PNG, commercial-ok, no raw redistribute, credit to sophi-x-x).

Hyper-realism check: yes — a new developer can understand the whole game (architecture overview, system maps, content registry schema reference, save format spec, extension API docs, style guide cross-links, plain-English README) from docs/ alone in one afternoon. No docs describe code that no longer exists. Doc-freshness check performed; status table remains current. Live /changelog remains Not Found pending owner publish. Full GameState type dump remains a useful next slice. Automation prompt audit remains open (PROCESS-001).

## 2026-12-17 — DOCS-009

Four locations read in full before documentation knowledge base ownership reaffirmation and freshness check (knowledge base: docs/ including DRUIDI_BOT_CONTRACT.md through PROCESS-008 2026-12-11, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ with logic.ts, content.ts (constants WORLD_W=347, VIEW_H=194, PACK_SLOTS=28, DAY_SECONDS=90, SAVE_KEY="assay-homestead-v2", DEFS, GameState type), draw.ts, save.ts, modding.ts, paint/, audio, etc. match documented layers and constants; live https://xdruidi.grok.me showing desktop gate note "This game is for a personal computer" and ONE YARD runnable on personal computer browser, no obvious breakage; Farm Life pack listing by sophi-x-x matching gap policy — 16×16 PNG, commercial-ok, no raw redistribute, credit appreciated).

Hyper-realism check: yes — a new developer can understand the whole game (architecture overview, system maps, content registry schema reference, save format spec, extension API docs, style guide cross-links, plain-English README) from docs/ alone in one afternoon. No docs describe code that no longer exists. Doc-freshness check performed; status table updated to 2026-12-17 and remains current. Live /changelog remains Not Found pending owner publish. Full GameState type dump remains a useful next slice. Automation prompt audit remains open (PROCESS-001).

## 2026-12-23 — PERF-002

Four locations read in full before performance budgets ownership reaffirmation (knowledge base: docs/ including PERFORMANCE.md, DRUIDI_BOT_CONTRACT.md through PROCESS-010, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ with draw.ts (canvas 2D), logic.ts (simulation), assets.ts, telemetry.ts (perf_frame, perf_memory, perf_load); live https://xdruidi.grok.me showing ONE YARD runnable with desktop gate note, no obvious breakage; Farm Life pack listing matching gap policy). PERFORMANCE.md updated with PERF-002 dated entry and current tool measurements. Status table updated. Hyper-realism check: yes — hyper-realism must never cost playability. Budgets remain locked. Profiling mandate enforced.

[Prior dated sections retained for history.]

## 2026-12-30 — PIPELINE-007

Four locations read in full before build pipeline ownership reaffirmation (knowledge base: docs/ including BUILD_PIPELINE.md and DRUIDI_BOT_CONTRACT.md through PROCESS-013, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: package.json, .github/workflows/ci.yml, scripts/check-bundle-size.mjs, vite.config.ts, src/game/ pure TypeScript engine; live https://xdruidi.grok.me showing ONE YARD runnable with desktop gate note, no obvious breakage; Farm Life pack listing matching gap policy). BUILD_PIPELINE.md updated with PIPELINE-007 dated entry. Status table updated. Hyper-realism check: yes — the pipeline is the one a real studio ships on. A broken build must never reach live.

## 2026-12-31 — PROCESS-014 / DOCS-010

Four locations read in full before professional development standard ownership reaffirmation (knowledge base: docs/ including DRUIDI_BOT_CONTRACT.md through PROCESS-013, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ with logic.ts, content.ts, draw.ts, save.ts, modding.ts, paint/, audio and related modules; live https://xdruidi.grok.me showing ONE YARD runnable with desktop gate note, no obvious breakage; Farm Life pack listing by sophi-x-x matching gap policy — 16×16 PNG, commercial-ok, no raw redistribute). Contract updated with PROCESS-014 dated entry locking the god-tier standard. Status table updated to PROCESS-014. Hyper-realism check: yes — a new developer can understand the whole game from docs/ alone in one afternoon. No docs describe code that no longer exists. Live /changelog remains Not Found pending owner publish. Automation prompt audit remains open (DEBT-AUTO-001 / PROCESS-001). Full GameState type dump remains a useful next slice.

## 2027-01-02 — PROCESS-015 / DOCS-011

Four locations read in full before professional development standard ownership reaffirmation (knowledge base: docs/ including DRUIDI_BOT_CONTRACT.md through PROCESS-014, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ with logic.ts, content.ts, draw.ts, save.ts, modding.ts, paint/, audio and related modules; live https://xdruidi.grok.me showing ONE YARD runnable with desktop gate note, no obvious breakage; Farm Life pack listing by sophi-x-x matching gap policy — 16×16 PNG, commercial-ok, no raw redistribute). Contract updated with PROCESS-015 dated entry locking the god-tier standard. Status table updated to PROCESS-015. Hyper-realism check: yes — a new developer can understand the whole game from docs/ alone in one afternoon. No docs describe code that no longer exists. Live /changelog remains Not Found pending owner publish. Automation prompt audit remains open (DEBT-AUTO-001 / PROCESS-001). Full GameState type dump remains a useful next slice.
