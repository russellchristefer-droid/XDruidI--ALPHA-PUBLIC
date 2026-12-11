# Error Handling and Resilience — XDruid I / Assay Homestead

**Dated:** 2026-12-11  
**Work order:** ERR-002  
**Status:** Owned under the contract after full four-location read.  
**Hyper-realism check:** When something breaks, the game fails like a real product would — informatively, not catastrophically. The player sees a clear notice, a defect is filed automatically, the save is preserved, and the yard does not white-screen.

## Covered paths

- **Render failures:** React `ErrorBoundary` in `src/routes/__root.tsx` wraps the tree. `getDerivedStateFromError` + `componentDidCatch` calls `logError` with component stack. Fallback UI: "The yard stumbled." with reload button. No white screen.
- **Logic / frame failures:** Game loop in `AssayGame.tsx` wraps `step` + `drawWorld` (and title draw) in try/catch. On catch, `logError` is called with context and state snapshot; a readable message is set on the HUD. Simulation continues or degrades gracefully.
- **Unhandled rejections / window errors:** `src/game/errorLog.ts` registers `window.addEventListener("error")` and `"unhandledrejection"`. The latter calls `preventDefault`. Every path funnels to `logError`.
- **Asset load failures:** `assets.ts` `loadOne` retries once on error, then proceeds without the sheet. Draw code uses safe fallbacks (e.g. `sheets.handIdle`, null checks). Missing critical sheets do not crash the frame.
- **Save corruption:** `save.ts` checksum + quarantine (never overwrites evidence). `recoverWithChoice` / `applyRecoverPick` present the player a selectable list of valid backups or fresh start. No silent failure. Notices are plain-language.
- **Structured log:** `logError` captures timestamp, message, stack, safe state snapshot (position, pack count, rng, etc.), context, path. Capped at 50 local records. Automatically files a defect via `track({ name: "failure", ... })` and optional Sentry. No PII.

Every caught error files a defect automatically. No unhandled promise rejection reaches the player.

## Tests

Existing: `src/game/errorLog.test.ts`, `src/game/save.migration.test.ts` and related save tests cover quarantine and recovery paths. Frame-level logging is covered by the existing loop structure plus the added `logError` calls.

## Acceptance

- Global boundaries prevent white-screen: yes.
- Asset failures degrade to fallbacks: yes.
- Save recovery offers choice: yes.
- Structured log + automatic defect: yes.
- No unhandled rejection to player: yes.

Hyper-realism: yes — informative failure, preserved state, filed defect, no catastrophe.
