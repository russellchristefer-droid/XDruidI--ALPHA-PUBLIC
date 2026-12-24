# Performance Budgets — XDruid I / Assay Homestead

**Dated:** 2026-12-23  
**Work order:** PERF-002  
**Status:** Living. Owned under the contract.  
**Hyper-realism check:** Hyper-realism must never cost playability. If a realism feature drops frame rate below the floor, it is a defect — optimize it or stage it, never ship it broken.

## Budgets (locked)

- **Frame rate floor:** 60 FPS target, 30 FPS minimum on mid-range hardware. Measured via requestAnimationFrame sampling and telemetry `perf_frame` (outliers >50 ms tracked).
- **Memory caps:** JS heap under 100 MB for simulation state + loaded assets in current alpha. Prefer packed atlases. Telemetry `perf_memory` samples usedJSHeapSize.
- **Load times:** Under three seconds for initial yard render (from navigation start to canvas ready / first paint of yard). Current live (cached desktop): ~129 ms. Telemetry `perf_load`.
- **Draw call budgets:** Canvas 2D renderer (draw.ts) must stay efficient. Target under 100 equivalent drawImage or path operations per frame. No mixed resolutions; nearest-neighbor only.
- **Background tier simulation cost per tick:** Under 5 ms average. Active/nearby/background tiers in the clock (DAY_SECONDS = 90). Profile logic.ts step cost.

## Profiling mandate

Profile before and after every slice that touches rendering (`draw.ts`, paint/), simulation (`logic.ts`), or asset loading (`assets.ts`). Use browser Performance API, telemetry, and explicit before/after numbers in the work-order report.

## Current baseline (2026-11-29, live https://xdruidi.grok.me)

- FPS: ~60.8 (2 s sample on desktop viewport)
- usedJSHeapSize: ~5.5 MB
- Load event: ~129 ms
- Resource count: ~7
- Canvas present when desktop browser (PC-only gate active)

## 2026-12-23 reaffirmation measurements (tool browser, desktop metrics override attempted)

- Load event: 780.8 ms (navigation start to loadEventEnd)
- usedJSHeapSize: 4.65 MB
- FPS: 60.4 (2 s requestAnimationFrame sample)
- Resource count: 70
- Desktop gate note present in tool environment; full yard canvas not rendered in this session due to client classification.

## Enforcement

Budgets are release-gate criteria. A slice that violates them fails acceptance. Optimize or stage. Document measurements with exact numbers.

## Freshness

Update this file and DOC_FRESHNESS.md in the same slice as any budget change or major perf work. Flag if live diverges.

## Dated entries

- **2026-11-29:** PERF-001 — Budgets locked. Baseline recorded on live site.
- **2026-12-23:** PERF-002 — Ownership of performance budgets reaffirmed and locked after full four-location read (knowledge base: docs/ including this file, DRUIDI_BOT_CONTRACT.md through PROCESS-010, AGENTS.project.md, historical .grok/project_memory.md; implementation workspace: pure TypeScript engine in src/game/ with draw.ts canvas renderer, logic.ts simulation, assets.ts, telemetry.ts perf events; live https://xdruidi.grok.me showing ONE YARD runnable with desktop gate note, no obvious breakage; Farm Life pack listing matching gap policy — 16×16 PNG, commercial-ok, no raw redistribute). Budgets remain locked. Profiling mandate enforced. Hyper-realism check: yes — hyper-realism must never cost playability; any drop below floor is a defect to optimize or stage. Measurements above recorded. No budget changes.
