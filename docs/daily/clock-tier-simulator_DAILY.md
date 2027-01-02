# clock-tier-simulator daily log

Append-only. Take a timestamped .bak before each append. Status words only: Proposed, Planned, In progress, Implemented - unverified, Verified locally, Deployed - unverified, Verified live, Blocked, Rejected, Deferred. Times in ET.

## clock-tier-simulator daily 2026-12-05 07:21 ET, run 1 (first-run record, early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main a52ccc36b2cd2baeb86901a5c31fa1191058e320 via git fetch in /workspace/druidi-repo; contract branch cos/doc-copy-fixes-20261203 head 092b219, 157 lines)
- Slice: clock and time-tier rule map plus fixed-seed headless day simulation
- Pillar: survival, readability
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-05 07:24 ET, run 1 (first-run record, final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:21, final 07:24)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines; /workspace/druidi itself is not a git repo); appended constraints in /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md lines 158-220 (incl. Amendment 3/3a); /workspace/druidi/docs/DRUIDI_SURVIVAL_DESIGN.md (3-line pointer to docs/design/SURV-001_REALM_SURVIVAL.md), DRUIDI_DEFECTS.md (985 lines); clone docs/SYSTEM_MAPS.md, SAVE_FORMAT.md (no tier table found); no earlier clock-tier-simulator record. origin/main a52ccc36b2cd2baeb86901a5c31fa1191058e320 (git fetch in /workspace/druidi-repo); heads: cos/doc-copy-fixes-20261203 092b219, bot/contract-to-engine-coder/daily d44272a, bot/geometry-socket-checker/daily fc30f08, bot/paper-doll-builder/daily 43c7f38, ci/github-actions-green 9ce5cba, obs/sentry-wiring ce8045a, rel-001-semantic-versioning 3a265a4. https://xdruidi.grok.me HTTP 200, bundles index-PZ4BeOms.js, routes-R7hmDctp.js, styles-CoC1HozG.css (names unchanged vs. 2026-12-05 test-suite-runner record). Farm Life itch.io page HTTP 403 (Cloudflare "Attention Required"); listing UNKNOWN today.
- Slice: clock contract tests plus fixed-seed tier simulation and code-cited tier table (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-05 from 092b219, commit b0b4096465498fdc69a8b475821907ad0d88b7e7, not pushed)
- Pillar: survival (day/night pressure), readability
- Work done: rule map with file:line (DAY_LEN 960 content.ts:2403; hourOf content.ts:2405-2407; isNight hour>=20 content.ts:2409-2411; clockLabel content.ts:2413-2420; time advance and 0.999 cap logic.ts:2043; dt clamp 0.05 logic.ts:1939; wake time 0.05 day+1 logic.ts:1286-1289; sky wash tiers draw.ts:3007-3013; bird pace birdsong.ts:231; night birds birdsong.ts:210-213; rooster morning roostersound.ts:24-26; bell toll audio.ts:968-980; new game time 0.08 in createGame content.ts:2438ff). Documented tier table: UNKNOWN (none in docs); proposed table appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md 'Clock tier sims'. Sim: `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0 (seed 7151, real step() loop, Math.random seeded mulberry32): 8:00 AM t=43.25 s, 9:00 AM t=103.20, 12:00 PM t=283.20, 5:00 PM t=583.25, 6:00 PM t=643.25, 8:00 PM night t=764.10, auto-sleep to day 2 6:48 AM t=764.20; every tier value triggered; rerun md5 3b5f281d926a8cb0bca09ba8adb1e72b identical (deterministic). Multi-day `... 7151 2880 0.05` exit 0: day changes at t=764.20, 1556.30, 2350.10; day 2 length 792.05 s (expected 792), day 3 793.75 s. Save round-trip in sim (writeSave/loadSave): time, clock, day all equal. Four dated work-order lines appended to clone docs/DRUIDI_DEFECTS.md (.bak-20261205-072408): DEF-CTS-FEEDHOUR-UNIT-001 (logic.ts:1659 feedHour always 0), DEF-CTS-TIME-PAUSE-001 (step returns at logic.ts:1979/1983 before time advance; +1.70 s on day 3, cause a hunch), DEF-CTS-TIER-TABLE-001, DEF-CTS-NIGHT-BLINK-001 (night tier visible 0.05-0.10 s under autonomy). No tuning changed.
- Tests: `node --experimental-strip-types --test src/game/clock.test.ts` exit 0, 6 tests, 6 pass, 0 fail (new file, not yet in npm test list); `npx tsc --noEmit` exit 0; read-only `node --experimental-strip-types --test src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 9 pass, 0 fail.
- Status: Implemented - unverified   Evidence: clock.test.ts exit 0, 6/6 pass; sim exit 0 both runs, deterministic md5 match; save tests exit 0, 9/9   Next increment: add clock.test.ts to the npm test script; add a save test asserting time/clock/day round-trip; rerun the seed-7151 sim daily and diff against sim/out/day-20261205.txt
- Drift vs previous day: none measurable (first run, no earlier baseline). Off-by-one: none found at tier boundaries. Tiers that never trigger: none; 6:00-6:48 AM is unreachable after day 1 (wake at 6:48).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking. For Chief of Staff: (1) contract Amendment 3 asks for a push to bot/clock-tier-simulator/daily, but this routine's saved instruction says local branches only, so b0b4096 was not pushed; reconcile the routine text. (2) DRUIDI_SURVIVAL_DESIGN.md is a pointer file marked "Do not edit here"; the 'Clock tier sims' section exists only in the clone. (3) Clone docs/DRUIDI_DEFECTS.md lines must be merged into /workspace/druidi/docs by someone allowed to edit it.

## clock-tier-simulator daily 2026-12-06 07:19 ET, run 2 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d via git fetch in /workspace/druidi-repo; contract branch cos/doc-copy-fixes-20261203, 157 lines; working-copy contract 220 lines)
- Slice: daily seed-7151 rerun against origin/main 10d2d32 and drift diff vs 2026-12-05 baseline
- Pillar: survival, readability
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-06 07:19 ET, run 2 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:19, final 07:19)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md appended constraints lines 158-220 (Amendment 3/3a); earlier record in this file (run 1, 2026-12-05). origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d after git fetch (was a52ccc3 on 2026-12-05; 21+ commits incl. RECON-MAIN-001 1/9-10/10, PRIV-001, DEF-COPY-CHANGELOG-PROCESS-001). Heads: bot/art-technical-artist/daily 9c1a8c5, bot/audio-lead/daily 0b25a03, bot/contract-to-engine-coder/daily a92665e, bot/geometry-socket-checker/daily fc30f08, bot/hud-watcher-builder/daily 1aded31, bot/lead-engineer/daily 2fd494f, bot/paper-doll-builder/daily 43c7f38, bot/repo-engine-auditor/daily b3dd403, ERR-003-save-choice-dialog ed02d11, fix/save-005-006-harvest-and-recovery b5f42cf, recon/privacy-device-only 91b04e0, ci/github-actions-green 9ce5cba, obs/sentry-wiring ce8045a, rel-001-semantic-versioning 3a265a4. https://xdruidi.grok.me HTTP 200, bundles index-PZ4BeOms.js, routes-R7hmDctp.js, styles-CoC1HozG.css (unchanged vs 2026-12-05). Farm Life pack listing: not re-read today, UNKNOWN (2026-12-05 attempt returned HTTP 403).
- Slice: daily seed-7151 clock tier rerun on the new main lineage, drift diff vs 2026-12-05 baseline, rule map re-cited (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-06 from 10d2d32, commit bbdb6932b7cfa8e71e7c345fead19de0d82aebf0, not pushed)
- Pillar: survival (day/night pressure), readability
- Work done: rules re-cited on 10d2d32 (DAY_LEN 960 content.ts:2507; hourOf content.ts:2509-2511; isNight content.ts:2513-2515; clockLabel content.ts:2517-2524; start time 0.08 content.ts:2639; dt clamp logic.ts:2268; 0.999 cap logic.ts:2396; sleepNow/rollDay logic.ts:1354-1355, 1880-1884; skyWash draw.ts:2972-2978; rooster roostersound.ts:24-26; tollHour audio.ts:968-970). Documented tier table: UNKNOWN. Sim adapted to the new save API (loadSave -> readSaveFrom, store.keys) with no game code changed. `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, rerun identical: 8 AM 43.25 s, 9 AM 103.20, 12 PM 283.20, 5 PM 583.25, 6 PM 643.25, 8 PM night 763.25, day 2 6:48 AM 768.70; every tier value triggered. Multi-day `... 7151 2880 0.05` exit 0: day changes 768.70, 1566.20, 2362.25. Drift vs baseline 3b5f281d (092b219 lineage): night onset -0.85 s; day roll +4.50 s; night tier visible 5.45 s before bed (was 0.10 s); day 2 / day 3 lengths 797.50 / 796.05 s (were 792.05 / 793.75); maxTime 0.88068 (was 0.87510). No off-by-one at tier boundaries. Four dated lines appended to clone docs/DRUIDI_DEFECTS.md (carried from b0b4096; .bak-20261206-071926): DEF-CTS-NIGHTBED-DRIFT-001 (new, cause UNKNOWN, hunch only), DEF-CTS-FEEDHOUR-UNIT-001 still present (logic.ts:1793-1794), DEF-CTS-CLOCKTEST-NOT-IN-NPM-001, DEF-CTS-TIME-PAUSE-001 not reproduced on this lineage (Deferred). No tuning changed.
- Tests: `node --experimental-strip-types --test src/game/clock.test.ts` exit 0, 6 tests, 6 pass, 0 fail; read-only `node --experimental-strip-types --test src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 10 tests, 10 pass, 0 fail; `npx tsc --noEmit` exit 0; in-sim save round-trip (writeSave/readSaveFrom): time, clock, day equal.
- Status: Implemented - unverified   Evidence: sim exit 0 both runs, deterministic md5 f7cd8877 match; clock.test.ts exit 0 6/6; save tests exit 0 10/10; tsc exit 0   Next increment: rerun on the same 10d2d32 lineage tomorrow to separate code drift from lineage change; get an autonomy owner to confirm intended bedtime for DEF-CTS-NIGHTBED-DRIFT-001; propose clock.test.ts into npm test
- Drift vs previous day: YES (see Work done); caused by a main lineage change, not by tuning in this lane.
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking. Carried from run 1: Amendment 3 push vs this routine's local-only text still unreconciled (bbdb693 not pushed); DRUIDI_SURVIVAL_DESIGN 'Clock tier sims' and defect lines exist only in the clone.

## clock-tier-simulator daily 2026-12-07 07:20 ET, run 3 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d via git fetch in /workspace/druidi-repo, unchanged since 2026-12-06; contract branch cos/doc-copy-fixes-20261203, 157 lines; working-copy contract 220 lines)
- Slice: same-lineage seed-7151 rerun on 10d2d32 to separate code drift from lineage change; clock save round-trip test
- Pillar: survival, readability, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-07 07:25 ET, run 3 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:19, final 07:25)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md lines 158-220 (Amendment 3/3a); earlier records in this file (runs 1-2). origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d after git fetch (unchanged since 2026-12-06). Heads changed since run 2: bot/contract-to-engine-coder/daily 04d7bd3, bot/art-technical-artist/daily 077b75d, bot/repo-engine-auditor/daily df1d82c, bot/audio-lead/daily e1c4349; recon/prepublish-copy 10d2d32; others as in run 2. https://xdruidi.grok.me HTTP 200, bundles index-PZ4BeOms.js, routes-R7hmDctp.js, styles-CoC1HozG.css (unchanged). Farm Life pack listing: not re-read today, UNKNOWN (last attempt 2026-12-05 HTTP 403).
- Slice: same-lineage seed-7151 rerun on 10d2d32 to separate code drift from lineage change, plus clock save round-trip test (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-07 from bbdb693, commit aeb787d768f37689c866978704e828649e045bce, not pushed)
- Pillar: survival (day/night pressure), readability, persistence
- Work done: rules re-cited on 10d2d32, unchanged from run 2 (DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; start time 0.08 content.ts:2639; time advance + 0.999 cap logic.ts:2396; rollDay on sleep logic.ts:1862). Documented tier table: UNKNOWN. `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, rerun identical, `diff` vs sim/out/day-20261206.txt empty. Multi-day `... 7151 2880 0.05` exit 0, diff vs multiday-20261206.txt empty: night onset 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake), maxTime 0.88068, 0.00 s at time cap; every tier value triggered. New test src/game/clock-save.test.ts (in-memory store only, no real saves). Two dated lines appended to clone docs/DRUIDI_DEFECTS.md (.bak-20261207-072025): DEF-CTS-NIGHTBED-DRIFT-001 update (drift attributed to lineage change 092b219 -> 10d2d32), DEF-CTS-CLOCKSAVE-TEST-NOT-IN-NPM-001. Clone DRUIDI_SURVIVAL_DESIGN.md 'Clock tier sims' entry appended (.bak-20261207-072025). No tuning changed.
- Tests: `node --experimental-strip-types --test src/game/clock-save.test.ts` exit 0, 6 tests, 6 pass, 0 fail; `node --experimental-strip-types --test src/game/clock.test.ts` exit 0, 6/6 pass; read-only `node --experimental-strip-types --test src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 10/10 pass; `npx tsc --noEmit` exit 0.
- Status: Implemented - unverified   Evidence: sims exit 0, md5 f7cd8877 identical to 2026-12-06, diffs empty; clock-save.test.ts exit 0 6/6; clock.test.ts exit 0 6/6; save tests exit 0 10/10; tsc exit 0   Next increment: propose clock.test.ts + clock-save.test.ts into the npm test script; get an autonomy owner ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001); rerun daily and diff on any new main
- Drift vs previous day: none (same lineage, byte-identical output).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking. Carried: Amendment 3 push vs this routine's local-only text still unreconciled (aeb787d not pushed); 'Clock tier sims' and defect lines exist only in the clone.


## clock-tier-simulator daily 2026-12-08 07:19 ET, run 4 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 79856bd15b5cc5b0d2bf0264b1377040e1a498b1 via git fetch in /workspace/druidi-repo, 1 commit past 10d2d32; contract branch cos/doc-copy-fixes-20261203, 157 lines; working-copy contract 220 lines)
- Slice: seed-7151 rerun on new main 79856bd, diff vs 2026-12-07 baseline
- Pillar: survival, readability, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-08 07:21 ET, run 4 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:19, final 07:21)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md lines 158-220 (Amendment 3/3a, 220 lines, unchanged); earlier records in this file (runs 1-3). origin/main 79856bd15b5cc5b0d2bf0264b1377040e1a498b1 after git fetch (1 commit past 10d2d32, CHANGELOG-011, src/routes/changelog.tsx only, +13 lines). Heads changed since run 3: bot/contract-to-engine-coder/daily d824c78, bot/art-technical-artist/daily 95b5b3f, bot/repo-engine-auditor/daily c18a9cf, bot/audio-lead/daily e518961; others unchanged. https://xdruidi.grok.me HTTP 200, bundles index-PZ4BeOms.js, routes-R7hmDctp.js, styles-CoC1HozG.css (unchanged). Farm Life pack listing: not re-read today, UNKNOWN (last attempt 2026-12-05 HTTP 403).
- Slice: seed-7151 rerun on new main 79856bd plus clock tests wired into the npm test script (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-08 from aeb787d merged with 79856bd, commit 6ec3bc3919ac6df9b33b22fa1a2976c6c148035f, not pushed)
- Pillar: survival (day/night pressure), persistence, readability
- Work done: rules re-cited on 79856bd, unchanged (DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; start time 0.08 content.ts:2639; rollDay on sleep logic.ts:1862; time advance + 0.999 cap logic.ts:2396). Documented tier table: UNKNOWN. `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs day-20261207.txt empty. `... 7151 2880 0.05` exit 0, diff vs multiday-20261207.txt empty: night onset 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake); every tier value triggered; no off-by-one. package.json test script now also runs src/game/clock.test.ts and src/game/clock-save.test.ts (one-line change). Dated line appended to clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' entry to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261208-071951 each). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 254 pass / 0 fail (two node --test stages; clock tests included); `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts` 12/12 pass; read-only `node --experimental-strip-types --test src/game/save.test.ts src/game/save.migration.test.ts` 10/10 pass; `npx tsc --noEmit` exit 0.
- Status: Implemented - unverified   Evidence: sims exit 0, md5 f7cd8877 identical to 2026-12-07, diffs empty; npm test exit 0 (195 + 254 pass, 0 fail); tsc exit 0   Next increment: get the npm-test change onto a reviewed branch under the Amendment 3 push path; autonomy-owner ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001); add a documented tier table to SYSTEM_MAPS proposal
- Drift vs previous day: none (main change touched changelog page only; byte-identical sim output).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking. Carried: Amendment 3 push vs this routine's local-only text still unreconciled (6ec3bc3 not pushed); 'Clock tier sims' and defect lines exist only in the clone.


## clock-tier-simulator daily 2026-12-09 07:22 ET, run 5 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 63305bfb0ec4ef71b7c066994c05f071c1a1d802 via git fetch in /workspace/druidi-repo, 2 commits past 79856bd; contract branch cos/doc-copy-fixes-20261203, 157 lines; working-copy contract 220 lines)
- Slice: seed-7151 rerun on new main 63305bf, diff vs 2026-12-08 baseline
- Pillar: survival, readability, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-09 07:22 ET, run 5 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:20, final 07:22)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md lines 158-220 (Amendment 3/3a, 220 lines, unchanged); earlier records in this file (runs 1-4); docs/SYSTEM_MAPS.md, docs/ARCHITECTURE.md:24, docs/PERFORMANCE.md:14. origin/main 63305bfb0ec4ef71b7c066994c05f071c1a1d802 after git fetch (2 commits past 79856bd: 9fe5dcc PROCESS-007, 63305bf PIPELINE-005; docs/DRUIDI_BOT_CONTRACT.md and docs/BUILD_PIPELINE.md only, no src change). Heads changed since run 4: bot/art-technical-artist/daily b26228c, bot/audio-lead/daily 9cede76, bot/contract-to-engine-coder/daily 31f3ba8, bot/repo-engine-auditor/daily 881aaad; listed also bot/geometry-socket-checker/daily fc30f08, bot/hud-watcher-builder/daily 1aded31, bot/lead-engineer/daily 2fd494f, bot/paper-doll-builder/daily 43c7f38. https://xdruidi.grok.me HTTP 200, bundles index-Cx-yklI6.js, routes-DloImFXU.js, styles-pt9SUkOJ.css (changed from index-PZ4BeOms.js / routes-R7hmDctp.js / styles-CoC1HozG.css on 2026-12-08; source of the new build UNKNOWN from this lane). Farm Life pack listing: HTTP 403 (Cloudflare challenge), contents UNKNOWN today.
- Slice: documented clock tier table (CLOCK-TIER-TABLE-001) plus seed-7151 rerun on main 63305bf (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-09 from 6ec3bc3 merged with 63305bf, commit 4fbe029a0aea3951c45796ef3d6b0ada8aca1d40, not pushed)
- Pillar: survival (day/night pressure), readability
- Work done: rules re-cited on 63305bf, unchanged (DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513-2514; start time 0.08 content.ts:2639; rollDay on skip/sleep logic.ts:1862, rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396; sky wash draw.ts:2972-2978; bird pace birdsong.ts:231; rooster roostersound.ts:24-26; hour toll audio.ts:968-970). Clone docs/SYSTEM_MAPS.md gained a dated 'Clock tier table' section (Proposed) with those bounds and citations. Found: DAY_SECONDS = 90 (content.ts:44) is read by no source file, yet SYSTEM_MAPS.md:35, ARCHITECTURE.md:24 and PERFORMANCE.md:14 give it as the day pace; filed DEF-CTS-DAYSECONDS-DOC-001 in clone docs/DRUIDI_DEFECTS.md. 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261209-072135 for all three). `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs day-20261208.txt empty (exit 0). `... 7151 2880 0.05` exit 0, diff vs multiday-20261208.txt empty: night onset 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake), maxTime 0.88068, 0.00 s at time cap; every tier value triggered; no off-by-one. No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 254 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 22 tests, 22 pass, 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 0.
- Status: Implemented - unverified   Evidence: sims exit 0, md5 f7cd8877 identical to 2026-12-08, diffs empty; npm test exit 0 (195 + 254 pass, 0 fail); clock/save tests exit 0 22/22; tsc exit 0   Next increment: docs owner to correct the three DAY_SECONDS lines (DEF-CTS-DAYSECONDS-DOC-001); get the tier table and npm-test change onto a reviewed branch under the Amendment 3 push path; autonomy-owner ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001)
- Drift vs previous day: none in the simulation (main change was docs only; byte-identical output). Doc drift found: DAY_SECONDS = 90 in three docs vs DAY_LEN = 960 in code.
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking. Carried: Amendment 3 push vs this routine's local-only text still unreconciled (4fbe029 not pushed); tier table, 'Clock tier sims' and defect lines exist only in the clone.


## clock-tier-simulator daily 2026-12-10 07:22 ET, run 6 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main a719e9201a0918faf85a50e40722bf58f0bb99bd via git fetch in /workspace/druidi-repo, 2 commits past 63305bf, src/routes/changelog.tsx only; contract branch cos/doc-copy-fixes-20261203, 157 lines; working-copy contract 220 lines; https://xdruidi.grok.me HTTP 200, index-Cx-yklI6.js)
- Slice: seed-7151 rerun on new main a719e92, diff vs 2026-12-09 baseline, first daily push
- Pillar: survival, readability, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-10 07:24 ET, run 6 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:22, final 07:24)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, unchanged); earlier records in this file (runs 1-5). origin/main a719e9201a0918faf85a50e40722bf58f0bb99bd after git fetch (2 commits past 63305bf: 8b87623 and a719e92 CHANGELOG-012, src/routes/changelog.tsx only, +14 / -247). Remote bot heads via git ls-remote: art-technical-artist 6956e91, audio-lead d463798, contract-to-engine-coder 8beadcd, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad; no bot/clock-tier-simulator/daily on the remote before this run. https://xdruidi.grok.me HTTP 200, bundles index-Cx-yklI6.js, routes-DloImFXU.js, styles-pt9SUkOJ.css (unchanged since 2026-12-09). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack HTTP 200, title "Farm Life Pixel Art Pack – Animated Asset Pack by sophi-x-x".
- Slice: multi-day clock cadence regression test (CLOCK-CADENCE-TEST-001) plus seed-7151 rerun on main a719e92 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-10 from 4fbe029 merged with a719e92, merge 5a0650f)
- Pillar: survival (day/night pressure), persistence, readability
- Work done: rules re-cited on a719e92, unchanged (DAY_SECONDS 90 content.ts:44, unused; DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396). `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs day-20261209.txt exit 0 (empty). `... 7151 2880 0.05` exit 0, diff vs multiday-20261209.txt exit 0 (empty): night onset 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake), maxTime 0.88068, 0.00 s at time cap; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); no off-by-one. New src/game/clock-cadence.test.ts (2 tests) pins that three-day cadence through the real step() loop with Math.random seeded and restored; added to the npm test script. Clone docs/DRUIDI_DEFECTS.md gained CLOCK-CADENCE-TEST-001 and DEF-CTS-MAIN-TSC-001; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261210-072418 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 256 pass / 0 fail (2 new); `node --experimental-strip-types --test src/game/clock-cadence.test.ts` exit 0, 2/2 pass; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 22/22 pass (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both in src/routes/changelog.tsx:73 from origin/main a719e92 (HTML comment inside JSX), none in src/game.
- Status: Implemented - unverified   Evidence: sims exit 0, md5 f7cd8877 identical to 2026-12-09, diffs empty; npm test exit 0 (195 + 256 pass, 0 fail); cadence test 2/2; clock/save tests 22/22   Next increment: changelog owner to fix changelog.tsx:73 (DEF-CTS-MAIN-TSC-001); verifier review of the cadence test; ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001); docs owner on DEF-CTS-DAYSECONDS-DOC-001
- Drift vs previous day: none in the simulation (byte-identical). Mismatch found on main: a719e92 is titled "Restore full public changelog" but removes 247 lines from src/routes/changelog.tsx and breaks the type check.
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break reported (outside lane, not changed).
- Pushed: 9ff72e8bbc5da416211b38dbc21cac1f2b8bd162 bot/clock-tier-simulator/daily 07:25 ET (plain push, new branch; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan found no tokens or keys (one hit was the filename in a ruling line), not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-11 07:25 ET, run 7 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d via git fetch in /workspace/druidi-repo, 5 commits past a719e92, docs only: DRUIDI_BOT_CONTRACT.md, ERROR_RESILIENCE.md, SYSTEM_MAPS.md; contract branch 157 lines; working-copy contract 220 lines; https://xdruidi.grok.me HTTP 200; Farm Life pack listing HTTP 200)
- Slice: seed-7151 rerun on main 6f6f04d, diff vs 2026-12-10 baseline
- Pillar: survival, readability, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-11 07:28 ET, run 7 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:25, final 07:28)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, unchanged); earlier records in this file (runs 1-6). origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d after git fetch (5 commits past a719e92: ee157f9, 36b668f, e5eb73b, 8c6689d, 6f6f04d; docs only: DRUIDI_BOT_CONTRACT.md, ERROR_RESILIENCE.md, SYSTEM_MAPS.md, +38 / -2; no src change). Remote bot heads via git ls-remote: art-technical-artist cabd435, audio-lead b20398e, clock-tier-simulator 9ff72e8, contract-to-engine-coder bcce5a1, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 43ad84c. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js, styles-pt9SUkOJ.css (index and routes changed since 2026-12-10's index-Cx-yklI6.js; styles unchanged). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack HTTP 200, title "Farm Life Pixel Art Pack – Animated Asset Pack by sophi-x-x".
- Slice: clock tier boundary label test (CLOCK-BOUNDARY-TEST-001) plus seed-7151 rerun on main 6f6f04d (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-11 from 9ff72e8 merged with 6f6f04d, merge 423bc5b; docs/SYSTEM_MAPS.md conflict resolved by keeping both appended sections, CLOCK-TIER-TABLE-001 and DREAM-002)
- Pillar: readability (clock labels at tier edges), survival (day/night pressure), persistence
- Work done: rules re-cited on 6f6f04d, unchanged (no src diff since 9ff72e8): DAY_SECONDS 90 content.ts:44, unused; DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396. `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs day-20261210.txt exit 0 (empty). `... 7151 2880 0.05` exit 0, diff vs multiday-20261210.txt exit 0 (empty): night onset 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake), maxTime 0.88068, 0.00 s at time cap; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); no off-by-one. New src/game/clock-boundary.test.ts (4 tests) pins hourOf, clockLabel and isNight at each tier boundary hour (6, 8, 9, 12, 17, 18, 20) and at the 0.999 cap (9:59 PM, night); added to the npm test script. Environment repair: the clone's node_modules was a dangling symlink to /workspace/scratch/test-suite-runner/repo/node_modules (made Dec 10 23:28 ET, origin UNKNOWN); kept as node_modules.dangling-symlink-bak-20261211-072528, then `npm ci --no-audit --no-fund --ignore-scripts` exit 0 (431 packages). Clone docs/DRUIDI_DEFECTS.md gained CLOCK-BOUNDARY-TEST-001, ENV-CTS-NODEMODULES-001 and a DEF-CTS-MAIN-TSC-001 still-open line; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261211-072606 for both). No tuning changed.
- Tests: before the npm ci repair, `npm test` exit 1 (209 tests, 207 pass, 2 fail: src/lib/app-data/app-data.test.ts and src/lib/auth/gate-identity.test.ts could not load dependencies). After repair: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail (4 new); `node --experimental-strip-types --test src/game/clock-boundary.test.ts` exit 0, 4/4 pass; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts` exit 0, 22/22 pass (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:73 (DEF-CTS-MAIN-TSC-001, still on main), none in src/game.
- Status: Implemented - unverified   Evidence: sims exit 0, md5 f7cd8877 identical to 2026-12-10, diffs empty; npm test exit 0 (195 + 260 pass, 0 fail); boundary test 4/4; clock/save tests 22/22   Next increment: verifier review of the cadence and boundary tests; changelog owner to fix changelog.tsx:73 (DEF-CTS-MAIN-TSC-001); ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001); docs owner on DEF-CTS-DAYSECONDS-DOC-001; check whether the new live bundle index-BbO0e1p3.js keeps DAY_LEN 960
- Drift vs previous day: none in the simulation (byte-identical). Live bundle hash changed (index-Cx-yklI6.js to index-BbO0e1p3.js) with no src change on origin/main; source of that deploy UNKNOWN.
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 0f8413211a54be6dc90f9fe31477e0789cb414cd bot/clock-tier-simulator/daily 07:27 ET (plain fast-forward push 9ff72e8..0f84132; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan found no tokens or keys (3 prose hits: a security-notes line, the filename in a ruling line, the prior Pushed line), not force, not main, no pack or stockpile files). Time note: box clock read 07:26 ET when the final record above was appended; its header says 07:28.

## clock-tier-simulator daily 2026-12-12 07:16 ET, run 8 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d after git fetch in /workspace/druidi-repo, unchanged since run 7; contract branch 157 lines; working-copy contract 220 lines; https://xdruidi.grok.me HTTP 200, bundles unchanged: index-BbO0e1p3.js, routes-BuT8CCZ0.js, styles-pt9SUkOJ.css)
- Slice: live bundle clock-constant check (does index-BbO0e1p3.js keep DAY_LEN 960) plus seed-7151 rerun
- Pillar: readability, survival, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-12 07:18 ET, run 8 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:17 by box clock, final 07:18)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2); earlier records in this file (runs 1-7); clone docs/DRUIDI_SURVIVAL_DESIGN.md and docs/DRUIDI_DEFECTS.md. origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d after git fetch (no new commits since run 7). Remote bot heads via git ls-remote: art-technical-artist 60e926e, audio-lead 964a7ad, clock-tier-simulator 0f84132, contract-to-engine-coder 400ac9e, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner c7eea19. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css, unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: raw GET HTTP 403 (Cloudflare challenge), web fetch returned the page, title "Farm Life Pixel Art Pack – Animated Asset Pack by sophi-x-x".
- Slice: live bundle clock-constant check (CLOCK-LIVE-CONST-001) plus seed-7151 rerun on main 6f6f04d (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-12 from 0f84132; no merge needed)
- Pillar: readability (the clock players see live matches the source rules), survival (day/night pressure), persistence
- Work done: rules re-cited on 6f6f04d, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; time advance + 0.999 cap logic.ts:2396. Downloaded live bundles with curl (index HTTP 200 431982 bytes, routes HTTP 200 347556 bytes) into sim/live/ (not committed). New read-only script sim/live-clock-check.mjs; `node sim/live-clock-check.mjs sim/live/routes-BuT8CCZ0.js` exit 0, result "match": time cap + /960 x1, hourOf 6+t*16 x4, isNight >=20 x7, clockLabel 360+t*16*60 x2, 1440 day length x0 (the index bundle holds no game clock code; first regex draft missed the minified 360 form and was corrected). `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs day-20261211.txt exit 0 (empty). `... 7151 2880 0.05` exit 0, diff vs multiday-20261211.txt exit 0 (empty): night onset 763.25 / 1560.75 / 2358.25 s, wake 6:48 AM, end day=4 time=0.58755, maxTime 0.88068, secondsAtTimeCap 0.00; every tier still triggers; no off-by-one. Clone docs/DRUIDI_DEFECTS.md gained CLOCK-LIVE-CONST-001 and a still-open line; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261212-071830 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26/26 pass (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:73 (DEF-CTS-MAIN-TSC-001, still on main), none in src/game.
- Status: Implemented - unverified   Evidence: live-clock-check exit 0 "match"; sims exit 0, md5 f7cd8877 identical to 2026-12-11, diffs empty; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: add the live-bundle check to each daily pass and alert on any mismatch; verifier review of CLOCK-LIVE-CONST-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: b9f2d9100c3e3ab8f7b644fc21ce93280d2e51af bot/clock-tier-simulator/daily 07:19 ET (plain fast-forward push 0f84132..b9f2d91; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-13 07:22 ET, run 9 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 0743609522e81ef96a7254eb5cf730e1af1a1aaf after git fetch in /workspace/druidi-repo, new since run 8; contract branch 157 lines; working-copy contract 220 lines, md5 7febb547 unchanged; https://xdruidi.grok.me HTTP 200; Farm Life pack listing HTTP 200)
- Slice: seed-7151 rerun on main 0743609 plus live-bundle clock check as a standing daily step
- Pillar: readability, survival, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-13 07:24 ET, run 9 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:22 by box clock, final 07:24)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-8); clone docs/DRUIDI_SURVIVAL_DESIGN.md and docs/DRUIDI_DEFECTS.md. origin/main 0743609522e81ef96a7254eb5cf730e1af1a1aaf after git fetch (new since run 8: CHANGELOG-013, src/routes/changelog.tsx +13 lines only). Remote bot heads via git ls-remote: art-technical-artist ba3a4fb, audio-lead 02873c7, clock-tier-simulator b9f2d91, contract-to-engine-coder f4c1dc2, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner c7f7f5c. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (HTTP 200, 431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (HTTP 200, 347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css, unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200.
- Slice: standing daily pass script (CLOCK-DAILY-PASS-001) plus seed-7151 rerun on main 0743609 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-13 from b9f2d91 merged with 0743609, merge 7421608, no conflicts)
- Pillar: readability (the clock players see live is checked against source every day), survival (day/night pressure), persistence
- Work done: rules re-cited on 0743609, unchanged (no src/game diff since 6f6f04d): DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396. New sim/daily-pass.sh (exit 0 clean, 1 drift or live mismatch, 2 sim failure) runs both sims, diffs against a baseline date and runs sim/live-clock-check.mjs. `bash sim/daily-pass.sh 20261213 20261212 sim/live/routes-BuT8CCZ0.js` exit 0: day md5 f7cd8877fafd8227220ce223c2766114, no drift vs 20261212; multiday md5 49e92d63d8da60d6a4f52a4d332845a0, no drift; live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). Multi-day: night onset 763.25 / 1560.75 / 2358.25 s, wake rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM), end day=4 time=0.58755, maxTime 0.88068, secondsAtTimeCap 0.00; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); no off-by-one. Clone docs/DRUIDI_DEFECTS.md gained CLOCK-DAILY-PASS-001 and a still-open line; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261213-072422 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26/26 pass (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:86 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, shifted from :73 by the 13-line insert, still on main), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean"; day md5 f7cd8877 identical to 2026-12-12, diffs empty; live check "match"; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of CLOCK-DAILY-PASS-001 and CLOCK-LIVE-CONST-001; wire daily-pass.sh into a node test or CI step if the test owner agrees; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 7394f00b23804b22cbc2f70d1e1e099c466f7837 bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push b9f2d91..7394f00; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-14 07:22 ET, run 10 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch in /workspace/druidi-repo, new since run 9; contract branch 157 lines; working-copy contract 220 lines, md5 7febb547 unchanged; https://xdruidi.grok.me HTTP 200; Farm Life pack listing HTTP 200)
- Slice: seed-7151 daily pass on main 3e7cdfc
- Pillar: readability, survival, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-14 07:23 ET, run 10 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:22 by box clock, final 07:23)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-9); clone docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh. origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch (new since run 9: CHANGELOG-014, src/routes/changelog.tsx +13 lines only; no src/game diff). Remote bot heads via git ls-remote: art-technical-artist d2a60e6, audio-lead ba1e4b0, clock-tier-simulator 7394f00, contract-to-engine-coder 22a013e, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 52f057d. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (HTTP 200, 431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (HTTP 200, 347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css, unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200.
- Slice: daily-pass baseline guard (CLOCK-BASELINE-GUARD-001) plus seed-7151 daily pass on main 3e7cdfc (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-14 from 7394f00 merged with github/main 3e7cdfc, merge e777a53, no conflicts)
- Pillar: readability (a wiped baseline now reads as "baseline missing", not as false drift), survival (day/night pressure), persistence
- Work done: at start the clone's tracked sim/out/ folder (25 baseline files) and node_modules were absent from disk (cause UNKNOWN; hunch: box maintenance clears folders named out and dependency folders). Restored with `git checkout -- sim/out` (25 files back, no content change) and `npm ci --no-audit --no-fund --ignore-scripts` exit 0 (431 packages). Rules re-cited on 3e7cdfc, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396. sim/daily-pass.sh gained a baseline guard (mkdir -p sim/out; exit 3 "BASELINE MISSING" when a baseline file is absent, instead of a misleading DRIFT): `bash -n sim/daily-pass.sh` exit 0; negative check `bash sim/daily-pass.sh 20261214 20991231` exit 3 "day: BASELINE MISSING"; `bash sim/daily-pass.sh 20261214 20261213 sim/live/routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, no drift vs 20261213; multiday md5 49e92d63d8da60d6a4f52a4d332845a0, no drift; live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). Multi-day: end day=4 time=0.58755, maxTime 0.88068, secondsAtTimeCap 0.00; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); sim saveRoundTrip time/clock/day true; no off-by-one. Clone docs/DRUIDI_DEFECTS.md gained CLOCK-BASELINE-GUARD-001, an ENV-CTS-NODEMODULES-001 recurrence line and a still-open line; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261214-072357 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26/26 pass (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:99 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, shifted from :86 by the 13-line insert, still on main), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean", negative baseline check exit 3; day md5 f7cd8877 identical to 2026-12-13, diffs empty; live check "match"; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: move durable sim baselines to a folder name that box maintenance does not clear (proposal only, needs verifier agreement); verifier review of CLOCK-BASELINE-GUARD-001, CLOCK-DAILY-PASS-001 and CLOCK-LIVE-CONST-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 4f088758dd735a4c32ef062b9038b0da5b7d0fa9 bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push 7394f00..4f08875; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 token or key hits (4 raw matches were only earlier doc lines naming the LIVE_RECON_NITRO_TOKEN.md file, no secret values), not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-15 07:23 ET, run 11 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch in /workspace/druidi-repo, unchanged since run 10; contract branch 157 lines; working-copy contract 220 lines, md5 7febb547 unchanged; https://xdruidi.grok.me HTTP 200; Farm Life pack listing HTTP 200)
- Slice: seed-7151 daily pass on main 3e7cdfc plus multi-seed tier-transition check
- Pillar: readability, survival, persistence
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-15 07:25 ET, run 11 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:22 by box clock though its header reads 07:23; final 07:25)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-10); clone docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/clock-tier-sim.ts. origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch (unchanged since run 10). Remote bot heads via git ls-remote: art-technical-artist 82526c8, audio-lead c1676d1, clock-tier-simulator 4f08875, contract-to-engine-coder 88ae633, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 199c306. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (HTTP 200, 431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (HTTP 200, 347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (HTTP 200, 39266 bytes), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200.
- Slice: multi-seed tier-transition sweep (CLOCK-SEED-SWEEP-001) plus seed-7151 daily pass on main 3e7cdfc (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-15 from bot/clock-tier-simulator/daily 4f08875, which contains main 3e7cdfc)
- Pillar: readability (shows the tier schedule a player sees is the same in every run, whatever the random rolls), survival (day/night pressure), persistence
- Work done: sim/out and node_modules were present at start (no ENV-CTS-NODEMODULES-001 recurrence). Rules re-cited on 3e7cdfc, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396. `bash sim/daily-pass.sh 20261215 20261214 /tmp/cts-routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, no drift vs 20261214; multiday md5 49e92d63d8da60d6a4f52a4d332845a0, no drift; live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). Multi-day: end day=4 time=0.58755 3:24 PM, maxTime 0.88068, secondsAtTimeCap 0.00; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); sim saveRoundTrip time/clock/day true; no off-by-one. New read-only sim/seed-sweep.sh: `bash -n sim/seed-sweep.sh` exit 0; `bash sim/seed-sweep.sh 20261215` exit 0 "seed-independent": seeds 7151, 1, 42, 99991 each give 15 clock-driven tier transitions (skyWash, birdPace, night, toll) with identical clock labels and hours (md5 4cb15680 for all four). Rooster is left out of the sweep since it also reads weather; in all four seeds it ran day 1 7:16-9:00 AM and day 2 6:48-8:39 AM. Clone docs/DRUIDI_DEFECTS.md gained CLOCK-SEED-SWEEP-001 and a still-open line; 'Clock tier sims' entry appended to clone docs/DRUIDI_SURVIVAL_DESIGN.md (.bak-20261215-072319 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:99 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, unchanged on main), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean"; seed-sweep exit 0 "seed-independent", 4 seeds x 15 transitions, md5 4cb15680; day md5 f7cd8877 identical to 2026-12-14; live check "match"; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier decision on folding seed-sweep into daily-pass; a weather-aware rooster check (find which weather ended the day 2 rooster at 8:39 AM, read from the sim, not assumed); rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 533140d66440551b95f180a3cce20c4914b57259 bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push 4f08875..533140d; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-16 07:18 ET, run 12 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch in /workspace/druidi-repo, unchanged since run 10; contract branch 157 lines; working-copy contract 220 lines, md5 7febb547 unchanged; https://xdruidi.grok.me HTTP 200; Farm Life pack listing curl HTTP 522 this pass)
- Slice: weather-aware rooster check plus seed-7151 daily pass on main 3e7cdfc
- Pillar: readability, survival
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far


## clock-tier-simulator daily 2026-12-16 07:22 ET, run 12 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:18, final 07:22; a first final append at 07:21 was garbled by shell command substitution of the backtick-quoted commands in this record, which pasted command output into the file; that append was removed by restoring this file from its own pre-append .bak-20261216-072124, the garbled copy is kept as .bak-garbled-20261216, and this is the clean final record. The substituted commands re-ran daily-pass, npm test and rooster-weather in the clone only, read-only, with no game or save changes)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-11); clone docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/clock-tier-sim.ts, sim/daily-pass.sh, src/game/roostersound.ts, src/game/logic.ts. origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 after git fetch (unchanged since run 10). Remote bot heads via git ls-remote: art-technical-artist 6548828, audio-lead 6d58d6b, clock-tier-simulator 533140d, contract-to-engine-coder 6e2c272, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 2a9d4c8. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js (HTTP 200, 347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20, unchanged since 2026-12-11), styles-pt9SUkOJ.css. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 522, then 525 on retry (listing host unreachable this pass; read not completed; pack files not used by this lane).
- Slice: weather-aware rooster check (CLOCK-ROOSTER-WEATHER-001) plus seed-7151 daily pass on main 3e7cdfc (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-16 from bot/clock-tier-simulator/daily 533140d)
- Pillar: readability (explains from the sim why the rooster stops early on some mornings), survival (weather and day pressure)
- Work done: sim/out and node_modules present at start. Rules re-cited on 3e7cdfc, unchanged: DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; time advance + 0.999 cap logic.ts:2396; rooster gate roostersound.ts:25-26 (hour 6-9 and weather !== "storm"); window reset roostersound.ts:28-33; crow spacing roostersound.ts:41; weather roll logic.ts:3695-3696 via unitRand logic.ts:470. `bash sim/daily-pass.sh 20261216 20261215 /tmp/cts-routes.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, no drift vs 20261215; live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). New read-only sim/rooster-weather.ts: `node --experimental-strip-types sim/rooster-weather.ts 7151 2880 0.05` exit 0, output md5 12d3f1489751ff7ab1f004013ea4e8ef: 5 rooster window starts, 3 ends by clock at 9:00 AM, 2 ends by storm (day 2 8:39 AM rain -> storm; day 3 7:54 AM clear -> storm), 1 restart when the storm ended (day 3 8:20 AM). Seeds 1, 42, 99991: exit 0 each, event lines byte-identical to 7151 (md5 6d5376b9 for all four), because weather uses unitRand(s), not Math.random. So the day-2 8:39 AM stop noted in run 11 is the storm gate, not drift. Work order filed: a storm ending inside 6-9 AM resets the crow count to 3 (roostersound.ts:28-33), giving a second dawn crow set; whether intended is for the audio owner; crows actually heard in that 40 s is UNKNOWN. Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261216-072054 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:99 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, unchanged on main), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean"; rooster-weather exit 0 for 4 seeds, md5 6d5376b9 identical, summary windowStarts=5 startsAfterStorm=1 endsByClock=3 endsByStorm=2; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of sim/rooster-weather.ts and seed-sweep folding; audio-owner ruling on post-storm re-crow; count crows actually queued per window (takeCrows) in the sim; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Farm Life pack listing unreachable this pass (HTTP 522/525), noted only. Main type-check break still open (outside lane, not changed).
- Pushed: cb3b7a600f1d298a9454a0b2c5eda58eaa976bcc bot/clock-tier-simulator/daily 07:22 ET (plain fast-forward push 533140d..cb3b7a6; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-17 07:18 ET, run 13 (early placeholder)
- Window: slot 07:15, record due by 08:14
- Inputs read: in progress (origin/main 2fe299e2be43a787e7edb9fb2d3b0c0f0b5dd432 after git fetch in /workspace/druidi-repo, two new commits since 3e7cdfc touching docs/DOC_FRESHNESS.md, docs/README.md, src/routes/changelog.tsx only, none in src/game; contract branch 157 lines; working-copy contract 220 lines, md5 7febb547 unchanged; https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js md5 3130d48b unchanged; Farm Life pack listing HTTP 200 this pass)
- Slice: crows actually queued per rooster window (takeCrows count) plus seed-7151 daily pass on main 2fe299e
- Pillar: readability, survival
- Work done: in progress
- Tests: in progress
- Status: In progress   Evidence: none yet   Next increment: final record for this run appended below
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none so far

## clock-tier-simulator daily 2026-12-17 07:20 ET, run 13 (final)
- Window: slot 07:15, record due by 08:14 (placeholder written 07:18, final 07:20)
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-12); clone docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/rooster-weather.ts, sim/daily-pass.sh, sim/seed-sweep.sh, src/game/roostersound.ts, src/game/logic.ts, src/game/content.ts, src/game/audio.ts. origin/main 2fe299e2be43a787e7edb9fb2d3b0c0f0b5dd432 after git fetch (new since run 12: e02f77f CHANGELOG-015, 2fe299e DOCS-009; files docs/DOC_FRESHNESS.md, docs/README.md, src/routes/changelog.tsx only, nothing in src/game). Remote bot heads via git ls-remote: art-technical-artist 4a5a9f2, audio-lead 5030a4c, clock-tier-simulator cb3b7a6, contract-to-engine-coder d63b992, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 61d6973. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js (HTTP 200, 347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20, unchanged since 2026-12-11), styles-pt9SUkOJ.css. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: HTTP 200, page title names the Farm Life Pixel Art Pack by sophi-x-x (listing reachable again; pack files not used by this lane).
- Slice: crows actually queued per rooster window (CLOCK-ROOSTER-CROWS-001) plus seed-7151 daily pass on main 2fe299e (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-17 from bot/clock-tier-simulator/daily cb3b7a6, merged github/main 2fe299e as 2c67767, exit 0)
- Pillar: readability (dawn crow count per morning is now measured, not inferred), survival (weather pressure on the morning cue)
- Work done: Rules re-cited on 2fe299e, unchanged: DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; time advance + 0.999 cap logic.ts:2396; tickRooster called from step() at logic.ts:2412 inside wing === 0 (logic.ts:2404); takeCrows queue drain roostersound.ts:18-20; rooster gate roostersound.ts:24-26; window reset left = 3 roostersound.ts:31-33; crow spacing roostersound.ts:41; cluck spacing roostersound.ts:50. `bash sim/daily-pass.sh 20261217 20261216 /tmp/cts-routes.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, no drift vs 20261216; live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). `bash sim/seed-sweep.sh 20261217` exit 0, 15 tier transitions per seed, md5 4cb15680 for seeds 7151 1 42 99991, "seed-independent". New read-only sim/rooster-crows.ts: `node --experimental-strip-types sim/rooster-crows.ts 7151 2880 0.05` exit 0, md5 283121e2eb22e3d4c863623eb8262945 (sim/out/rooster-crows-20261217.txt): 5 windows, 12 crows, 47 clucks, 0 crows outside a window. Day 1 3 crows; day 2 3 crows (window cut 8:39 AM by storm); day 3 2 crows, storm 7:54 AM, window reopens 8:20 AM and queues 1 crow before 9:00 AM (3 that morning); day 4 3 crows. Seeds 1, 42, 99991 exit 0 each: 5 windows and 12 crows each; clucks 43, 47, 48. Run-12 work order answered in part: the post-storm reset can queue up to 3 more crows, here it queued 1; whether a morning may exceed 3 crows stays an audio-owner ruling. A first defects/design append cited the cluck line as roostersound.ts:51; corrected to :50 before any commit (verified with sed -n 50p). Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261217-071942 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:108 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, line moved from 99 to 108 by CHANGELOG-015, same break), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean"; seed-sweep exit 0 md5 4cb15680 x4; rooster-crows exit 0 for 4 seeds, windows=5 crows=12 each, crowsOutsideWindow=0; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of sim/rooster-crows.ts; fold rooster-crows into daily-pass as a baseline diff; find a seed or start time where a storm ends early enough in 6-9 AM to show a morning with more than 3 crows; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001 and the post-storm re-crow; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: ccaf6b1fd67494479d70ae6e368687061b3d39d5 bot/clock-tier-simulator/daily 07:20 ET (plain fast-forward push cb3b7a6..ccaf6b1; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs origin/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-18 07:26 ET, run 14
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-13); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/rooster-crows.ts. origin/main 8670ec3b41d43c5dee4c903afa7fd3b619f8fbf5 after git fetch (new since run 13: e3441e8 CHANGELOG-016, 8670ec3 PROCESS-009; files docs/DRUIDI_BOT_CONTRACT.md +5/-2, src/routes/changelog.tsx +13 only, nothing in src/game). Remote bot heads via git ls-remote: art-technical-artist be535e7, audio-lead a55cb4e, clock-tier-simulator ccaf6b1, contract-to-engine-coder 9ae34e2, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 42af316. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (39266 bytes, md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: fold rooster-crows baseline diff into standing daily-pass (CLOCK-ROOSTER-PASS-001) plus seed-7151 daily pass on main 8670ec3 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-18 from bot/clock-tier-simulator/daily ccaf6b1, merged github/main 8670ec3 as 656a130, exit 0)
- Pillar: readability (dawn crow counts per morning are now checked automatically for drift on every daily pass), survival (weather pressure on dawn cues), persistence
- Work done: Rules re-cited on 8670ec3, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396; wing === 0 gate logic.ts:2404; tickRooster call logic.ts:2412; takeCrows roostersound.ts:18; left = 3 reset roostersound.ts:33; cluck spacing roostersound.ts:50. Updated sim/daily-pass.sh to run and baseline-diff rooster-crows (seed 7151, 2880 s, dt 0.05) with the same exit-3 missing-baseline guard: `bash -n sim/daily-pass.sh` exit 0; `bash sim/daily-pass.sh 20261218 19990101` exit 3 (day missing); `bash sim/daily-pass.sh 20261218 20261216` exit 3 (rooster-crows missing); `bash sim/daily-pass.sh 20261218 20261217 /tmp/cts-routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, rooster-crows md5 283121e2eb22e3d4c863623eb8262945 (all no drift vs 20261217); live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). `bash sim/seed-sweep.sh 20261218` exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261218-072621 for both). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:121 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, line moved from 108 to 121 by CHANGELOG-016, same break), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, live "match"); missing-baseline guard exit 3 (day + rooster-crows); seed-sweep exit 0 md5 4cb15680 x4; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of CLOCK-ROOSTER-PASS-001 and sim/rooster-crows.ts; find a seed or start time where a storm ends early enough in 6-9 AM to test whether a morning can exceed 3 crows; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, and post-storm re-crow; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation and rooster-crows byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 4dc32afbc4b9e392b136c722f742d0467216bbe9 bot/clock-tier-simulator/daily 07:26 ET (plain fast-forward push ccaf6b1..4dc32af; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-19 07:26 ET, run 15
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (221 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-14); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/rooster-crows.ts, src/game/roostersound.ts, src/game/logic.ts, src/game/content.ts. origin/main 171b8a1784b9702240e530d2d6a5d03d12491649 after git fetch (new since run 14: 171b8a1 PROCESS-010, touching docs/DRUIDI_BOT_CONTRACT.md +3/-2 only, nothing in src/game). Remote bot heads via git ls-remote: art-technical-artist acb0334, audio-lead c766d56, clock-tier-simulator 4dc32af, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner f633663. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (39266 bytes, md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: mid-morning post-storm rooster >3 crows probe (CLOCK-ROOSTER-OVER3-001) plus seed-7151 daily pass on main 171b8a1 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-19 from bot/clock-tier-simulator/daily 4dc32af, merged github/main 171b8a1 as 9eeda03, exit 0)
- Pillar: readability (proves empirically that a single morning can exceed the documented 3 crows after a mid-morning storm), survival (weather/dawn cue interaction), persistence
- Work done: Rules re-cited on 171b8a1, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; unitRand logic.ts:470; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396; wing === 0 gate logic.ts:2404; tickRooster call logic.ts:2412; stepWeather roll logic.ts:3695-3696; takeCrows roostersound.ts:18; "Three crows after dawn" comment roostersound.ts:22; left = 3 reset roostersound.ts:33; cluck spacing roostersound.ts:50. Added read-only probe sim/rooster-over3.ts running unmodified createGame() + step() + takeCrows() for 14400 real s (19 game days, dt 0.05) across the 4 standard sweep seeds: seed 7151 exit 0 (md5 c59fec0d, over3Days=0, maxCrowsInMorning=3); seed 1 exit 0 (md5 27a73703, over3Days=1, maxCrowsInMorning=4: day 12 opens 6:48 AM, crows 6:50 AM & 7:38 AM, storm 7:46-8:05 AM resets left=3 at roostersound.ts:31-33, crows 8:08 AM & 8:49 AM before 9:00 AM close); seed 42 exit 0 (md5 93883bd2, over3Days=1, maxCrowsInMorning=4: day 12 same 7:46-8:05 AM storm, crows 6:50 AM, 7:26 AM, 8:08 AM, 8:55 AM); seed 99991 exit 0 (md5 9589b0ae, over3Days=0, maxCrowsInMorning=3). Filed DEF-CTS-ROOSTER-OVER3-001 in clone docs/DRUIDI_DEFECTS.md (no tuning changed). Standing pass: `bash sim/daily-pass.sh 20261219 20261218 /tmp/cts-full-routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, rooster-crows md5 283121e2eb22e3d4c863623eb8262945 (all no drift vs 20261218); live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). `bash sim/seed-sweep.sh 20261219` exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261219-072630 for all). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:121 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, unchanged), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, live "match"); seed-sweep exit 0 md5 4cb15680 x4; rooster-over3 exit 0 x4 seeds (seed 1 & 42 day 12 = 4 crows in one morning, md5 27a73703 / 93883bd2); npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of CLOCK-ROOSTER-OVER3-001 (sim/rooster-over3.ts) and CLOCK-ROOSTER-PASS-001; audio owner ruling on DEF-CTS-ROOSTER-OVER3-001 (whether per-morning crow cap should be 3 across storm interruptions); rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation and rooster-crows byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 9710461ee4e289097a8336c6981e421b3cf272d9 bot/clock-tier-simulator/daily 07:27 ET (plain fast-forward push 4dc32af..9710461; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-20 07:19 ET, run 16
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-15); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/clock-tier-sim.ts, src/game/birdsong.ts, src/game/logic.ts, src/game/content.ts. origin/main aac66726d7bb24dcd65cfa993e163426bd26bb2e after git fetch (new since run 15: aac6672 CHANGELOG-017, touching src/routes/changelog.tsx +13 only, nothing in src/game). Remote bot heads via git ls-remote: art-technical-artist 8c9406c, audio-lead dd3392d, clock-tier-simulator 9710461, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 82a972a. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (39266 bytes, md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: headless birdsong clock-tier probe (CLOCK-BIRDSONG-TIERS-001) plus seed-7151 daily pass on main aac6672 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-20 from bot/clock-tier-simulator/daily 9710461, merged github/main aac6672 as 0b17af4, exit 0)
- Pillar: readability (verifies dawn/day/dusk/night/storm birdsong clock tiers directly from takeSongs()), survival (weather silence & night dove-only cue gating), persistence
- Work done: Rules re-cited on aac6672, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; unitRand logic.ts:470; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396; wing === 0 gate logic.ts:2404; tickBirdsong call logic.ts:2405; tickRooster call logic.ts:2412; takeSongs birdsong.ts:165; hour birdsong.ts:189; canSing (storm silence + night>=20 dove-only) birdsong.ts:210-214; wet/dawn multipliers birdsong.ts:230-231; b.seed LCG birdsong.ts:289. Added read-only probe sim/birdsong-tiers.ts running unmodified createGame() + step() + takeSongs() for 960 s (1 day, seed 7151: exit 0, dawn 405, day 822, dusk 316, night 4, storm 0; stormSongs=0, nightNonDoveSongs=0, missingTiers=none) and 2880 s (3 days, dt 0.05) across the 4 standard sweep seeds: seed 7151 exit 0 (md5 9e9ac1c0), seed 1 exit 0 (md5 5a31db04), seed 42 exit 0 (md5 58e856bc), seed 99991 exit 0 (md5 c2c17261); all 4 seeds produce identical counts (dawn 859 songs / 221 full / 1 heal over 454.9 s; day 2849 / 742 / 5 heal over 1601.6 s; dusk 908 / 232 / 3 heal over 468.7 s; night 7 / 1 / 0 heal over 10.4 s; storm 0 over 344.5 s; stormSongs=0, nightNonDoveSongs=0, nightAlarms=1, missingTiers=none). Standing pass: `bash sim/daily-pass.sh 20261220 20261219 /tmp/cts-routes-20261220.js` exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, rooster-crows md5 283121e2eb22e3d4c863623eb8262945 (all no drift vs 20261219); live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). `bash sim/seed-sweep.sh 20261220` exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261220-071904 for all). No tuning changed.
- Tests: `npm test` exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only `node --experimental-strip-types --test src/game/clock.test.ts src/game/clock-save.test.ts src/game/save.test.ts src/game/save.migration.test.ts src/game/clock-boundary.test.ts` exit 0, 26 pass / 0 fail (clock state round-trips through the save format); `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx:134 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, shifted +13 lines on aac6672), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, live "match"); seed-sweep exit 0 md5 4cb15680 x4; birdsong-tiers exit 0 (1-day & 3-day x4 seeds, stormSongs=0, nightNonDoveSongs=0, missingTiers=none); npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of CLOCK-BIRDSONG-TIERS-001 (sim/birdsong-tiers.ts) and CLOCK-ROOSTER-OVER3-001; consider folding birdsong-tiers baseline check into daily-pass.sh; audio owner ruling on DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (simulation and rooster-crows byte-identical, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: e631656a5d89e14c67ee33768549af16f90f2f7b bot/clock-tier-simulator/daily 07:19 ET (plain fast-forward push 9710461..e631656; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-21 07:20 ET, run 17
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via # DRUIDI Bot Contract

**Dated:** 2026-11-28 (process ownership reaffirmed and elevated under current instruction; four locations read in full; prior elevations retained)  
**Status:** Living constitution. Owner's latest explicit instruction supersedes all prior text.  
**Hyper-realism check:** This document and every process that cites it must themselves read as god-tier professional craft. The most exacting webmaster and art director must approve the workflow without reservation.

## Purpose

This file is the shared production contract that every specialist bot (Chief of Staff, Repo Engine Auditor, World & Content, Audio Lead, QA & Playtest, and all others) must read first and obey. It is the single source of truth for process, quality bar, ownership, and escalation.

## Current governing sources (in order)

1. Owner's latest explicit instruction (including this elevation).
2. This contract (`docs/DRUIDI_BOT_CONTRACT.md`).
3. `AGENTS.project.md` (vision, pillars, non-negotiable rules, asset gap policy).
4. `src/game/xdruid-mandate.ts` (brief-writing contract).
5. Verified repository state.
6. Live site https://xdruidi.grok.me.
7. Farm Life pack listing (https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack).

## Four locations every bot must read in full before any work

1. Knowledge base and asset stockpile (this docs/ folder + .grok/project_memory.md + AGENTS.project.md + this contract).
2. Implementation workspace and build history (the git repo itself, especially `src/game/`).
3. Live deployed build (https://xdruidi.grok.me).
4. Art pack reference (https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack).

## Professional standard (locked 2026-10-28, reaffirmed 2026-10-29, elevated and locked 2026-11-03, reaffirmed and elevated 2026-11-05, reaffirmed and elevated 2026-11-16, reaffirmed and elevated 2026-11-22, reaffirmed and elevated 2026-11-23, reaffirmed and elevated 2026-11-28)

All Druidi / XDruid I / Assay Homestead development must start and remain at god-tier professional webmaster and hyper-realistic 2D game development level — better than the combined output of every major studio and MMORPG team. This is non-negotiable and applies to every bot, every slice, every automation, and every human decision.

Concretely this means:

- Perfect pixel-grid integrity. Nearest-neighbor sampling only. Disciplined 16×16 density. No mixed resolutions, no smoothed scaling, no visual noise that fakes detail.
- Material-accurate response (wood, soil, stone, cloth, metal, water, leaves, food, fire each behave and sound distinctly). Wet soil differs from dry. Particles come from the pack or code-driven overlays that respect it.
- Cause-and-effect realism in every system. Realism arrives from animation timing, lighting, material response, weather, contact, persistent consequence, and readable behavior — never from unrelated high-resolution art or decorative noise.
- Version-controlled discipline, documented decisions (dated entries), test-first where feasible, no shortcuts, no half-finished slices, no placeholder text or art shipped as final, no broken links or dead systems, clean commit hygiene.
- Every system readable, testable, and persistent. A system that cannot be unit-tested, explained in the watcher, and round-tripped through a save does not ship.
- Craft that would survive scrutiny from the most demanding senior engineers and art directors in the world.

Hyper-realism is non-negotiable. If a request for "hyperrealism" would break the pixel style, keep the pixel style and state the conflict.

## Definition of done (every slice, before release-gate review) — locked 2026-10-28, enforced 2026-10-29, reaffirmed 2026-11-03, reaffirmed 2026-11-05, reaffirmed 2026-11-16, reaffirmed 2026-11-22, reaffirmed 2026-11-23, reaffirmed 2026-11-28

A slice is not done until all of the following are true:

1. Tests pass (unit, integration, or the specific tests named in the work order). No new lint errors.
2. Docs updated with dated entries in the same slice (this contract, ARCHITECTURE, SAVE_FORMAT, SYSTEM_MAPS, DOC_FRESHNESS, or the relevant file).
3. Hyper-realism check answered at the highest standard: does the change itself feel like god-tier professional craft? Would the most exacting webmaster and art director approve it without reservation? Pixel integrity, material response, timing, lighting, and persistent consequence preserved or improved.
4. Uniqueness check answered where applicable (does this advance the living homestead identity without copying protected content?).
5. No self-verification. Another bot or the owner must confirm; the implementing bot does not mark its own work complete.
6. Live site remains runnable with no console errors after the change.
7. Technical debt, if any was incurred, is filed as an explicit work-order issue (never left implicit).

## Roster operating principles

- Clear ownership. No overlapping mandates.
- Escalation paths defined (owner for licensing, destructive migrations, major restructuring; Lead Engineer for engine integrity; Art Director for style conflicts).
- Single source of truth: this contract + the verified repository state + the live site.
- Technical debt is tracked explicitly as work orders (GitHub issues labeled `tech-debt` or `hyper-realism-gap`). Never accumulate silently.

## Process ownership and audit log (locked 2026-10-29, reaffirmed and extended 2026-11-03, extended 2026-11-05, extended 2026-11-16, extended 2026-11-22, extended 2026-11-23, extended 2026-11-28)

The professional development standard is owned by the roster under this contract. Every active automation's prompt must be audited for consistency with the elevated contract. Any that fall short of webmaster/hyper-realism excellence are flagged and either updated or retired. The definition-of-done checklist above is the release gate for every slice. Technical debt is filed as work orders immediately.

- 2026-10-29: Contract reaffirmed as living constitution. DoD checklist locked and enforced. Automation prompts (resident in the owner's Grok Bot app, outside this repository) flagged for full audit against the god-tier standard. Work order PROCESS-001 filed for prompt alignment. Hyper-realism check for the development process itself: the combination of dated entries, explicit DoD, single source of truth, and explicit debt tracking would survive scrutiny from the most exacting senior engineers and art directors without reservation.
- 2026-11-03: Restored after accidental truncation to empty in ERR-001 (commit 170bd50). Owner's latest elevation of the god-tier bar (perfect pixel-grid, nearest-neighbor only, disciplined 16x16 density, material-accurate response, cause-and-effect realism, version-controlled discipline, documented decisions, test-first, no shortcuts, no half-finished slices, no placeholders shipped as final, clean commit hygiene, craft that survives scrutiny from the most demanding senior engineers and art directors) is locked. DoD checklist reaffirmed as the release gate. Automation audit remains open under PROCESS-001. Hyper-realism check for the development process itself: yes — restoring the constitution, dating the elevation, enforcing the DoD, and tracking the accidental empty as explicit debt produces a workflow that the most exacting webmaster and art director would approve without reservation.
- 2026-11-05: Owner's latest explicit instruction reaffirms and elevates the god-tier professional webmaster and hyper-realistic 2D game development standard (perfect pixel-grid integrity, nearest-neighbor only, disciplined 16x16 density, material-accurate response, cause-and-effect realism, version-controlled discipline, documented decisions, test-first where feasible, no shortcuts, no half-finished slices, no placeholders as final, clean commit hygiene, craft surviving scrutiny from the most demanding senior engineers and art directors). Process ownership, DoD checklist, and roster principles locked. Hyper-realism check for the development process itself: yes — the living constitution, dated entries, explicit DoD as release gate, single source of truth, and explicit debt tracking produce a workflow the most exacting webmaster and art director would approve without reservation. Automation audit (PROCESS-001) remains open; prompts in the owner's Grok Bot app must be reviewed for consistency.
- 2026-11-16: Owner's latest explicit instruction reaffirms and elevates the god-tier professional webmaster and hyper-realistic 2D game development standard, and explicitly assigns process ownership to the roster: maintain and enforce this contract as living constitution with dated entries; audit every active automation's prompt for consistency with the elevated contract and flag shortfalls; establish and enforce the definition-of-done checklist as release gate; track technical debt explicitly as work orders; ensure the roster operates with clear ownership, no overlapping mandates, defined escalation paths, and single source of truth. Hyper-realism check for the development process itself: yes — locking the elevation, dating the ownership assignment, and continuing the open PROCESS-001 audit produce a workflow the most exacting webmaster and art director would approve without reservation. Automation audit (PROCESS-001) remains open.
- 2026-11-23: Owner's latest explicit instruction reaffirms and elevates the god-tier professional webmaster and hyper-realistic 2D game development standard, and reassigns process ownership to the roster under this contract. Four locations read in full before any work. DoD checklist reaffirmed as release gate. Automation prompts audited as far as accessible and flagged for full consistency review under open PROCESS-001; none available for direct edit here. Technical debt remains explicit (PROCESS-001 open; live /changelog Not Found pending owner publish). Hyper-realism check for the development process itself: yes — dated living constitution, explicit ownership, four-location mandate, single source of truth, and debt tracking produce a workflow the most exacting webmaster and art director would approve without reservation.
- 2026-11-22: Owner's latest explicit instruction reaffirms and elevates the god-tier professional webmaster and hyper-realistic 2D game development standard, and reassigns process ownership to the roster under this contract. Four locations read in full before any work: knowledge base (docs/ + AGENTS.project.md + this contract + historical .grok/project_memory.md), implementation workspace (git repo, especially src/game/ pure TypeScript engine), live deployed build (https://xdruidi.grok.me — runnable ONE YARD with pack, tools, Floor spend), and Farm Life pack listing (sophi-x-x, 16x16 PNG, commercial-ok, no raw redistribute, credit appreciated). DoD checklist reaffirmed as release gate. Automation prompts (Grok Bot app, outside repo) audited as far as accessible and flagged for full consistency review under open PROCESS-001; none available for direct edit here. Technical debt remains explicit (PROCESS-001 open; live /changelog Not Found pending owner publish). Hyper-realism check for the development process itself: yes — dated living constitution, explicit ownership, four-location mandate, single source of truth, and debt tracking produce a workflow the most exacting webmaster and art director would approve without reservation.
- 2026-11-28: Owner's latest explicit instruction reaffirms and elevates the god-tier professional webmaster and hyper-realistic 2D game development standard, and reassigns process ownership to the roster under this contract. Four locations read in full before any work: knowledge base (docs/ folder + .grok/project_memory.md + AGENTS.project.md + this contract), implementation workspace (git repo, especially src/game/ pure TypeScript engine), live deployed build (https://xdruidi.grok.me — runnable ONE YARD with pack, tools, Floor spend), and Farm Life pack listing (sophi-x-x, 16x16 PNG, commercial-ok, no raw redistribute, credit appreciated). DoD checklist reaffirmed as release gate. Automation prompts (Grok Bot app, outside repo) audited as far as accessible and flagged for full consistency review under open PROCESS-001; none available for direct edit here. Technical debt remains explicit (PROCESS-001 open; live /changelog Not Found pending owner publish). Hyper-realism check for the development process itself: yes — dated living constitution, explicit ownership, four-location mandate, single source of truth, and debt tracking produce a workflow the most exacting webmaster and art director would approve without reservation.

## Report format (for every slice)

Work order ID  
Files changed  
Contract updates with dated entries  
Audits performed  
Tests  
Acceptance criteria pass/fail  
Unverified items  
Risks  
ONE next slice  
No self-verification.

## Freshness

Update this contract whenever a new mandate, lane, or rule is added. Date every entry. Flag stale sections in DOC_FRESHNESS.md.

## 2026-10-29 — Modding & extensibility framework (MOD-001)

The extension contract is now live. New content is added by dropping typed definition files into the registry without touching engine code. Sandbox prevents broken mods from corrupting saves or crashing the simulation. API is versioned so old mods keep working. Documented in docs/MODDING.md. Hyper-realism check: a non-engineer can add one new crop by following the docs.

## 2026-11-11 — Creature memory and bonding (MEMORY-001)

Individual animals retain typed persistent memory across sessions. Bond emerges from repeated interaction. Schema lives on Animal and cat. Ensure function migrates old saves. Visible behavioral influence required. Hyper-realism check: a real farmer would notice the difference. No menu toggle.

## 2026-11-13 — Public changelog maintenance (CHANGELOG-005)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language, grouped by theme, newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed.

## 2026-11-14 — Knowledge base ownership and freshness (DOCS-001)

Docs/ is maintained as the complete, current knowledge base. Architecture overview, system maps, content registry schema reference, save format spec, extension API docs, style guide cross-links, and plain-English README are current. Doc-freshness check performed and updated. Hyper-realism check: a new developer reading the docs folder alone can understand the whole game in one afternoon. No docs describe code that no longer exists.

## 2026-11-14 — Release management (REL-001)

Semantic versioning (MAJOR.MINOR.PATCH) is established and tied to the contract's milestone definitions. Automated release notes are generated from the day's work orders and changelog entries. Version tags in the repo and a VERSION file the game reads at runtime for display in the HUD or main menu. Release archive via git tags so any prior version can be rebuilt. Version bumps happen only on successful gated deploys (coordinate with Build Pipeline). Public roadmap reflects committed versus aspirational work without overpromising. Documented in docs/RELEASE_MANAGEMENT.md and docs/ROADMAP.md. Hyper-realism check: a player or journalist looking at the version number and release notes can trust them as accurate for the public source.

## 2026-11-14 — Public changelog maintenance (CHANGELOG-006)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed since the last visit.

## 2026-11-16 — Process ownership and god-tier standard elevation (PROCESS-004)

Owner's latest explicit instruction locked. Process ownership of the professional development standard assigned to the roster under this contract. DoD checklist reaffirmed as release gate. Automation audit (PROCESS-001) remains open. Hyper-realism check: the development process itself, with dated living constitution, explicit ownership, and debt tracking, meets the god-tier bar.

## 2026-11-16 — Public changelog maintenance (CHANGELOG-007)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed since the last visit.

## 2026-11-17 — Public changelog maintenance (CHANGELOG-008)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed since the last visit.

## 2026-11-19 — Public changelog maintenance (CHANGELOG-009)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed since the last visit.

## 2026-11-20 — Knowledge base freshness (DOCS-003)

Docs/ maintained as the complete, current knowledge base. Architecture overview, system maps, content registry schema reference, save format spec, extension API docs, style guide cross-links, and plain-English README confirmed current against source and the four locations. Doc-freshness check performed and updated. Hyper-realism check: a new developer reading the docs folder alone can understand the whole game in one afternoon. No docs describe code that no longer exists.

## 2026-11-22 — Process ownership reaffirmation and four-location mandate (PROCESS-005)

Owner's latest explicit instruction locked. Process ownership of the god-tier professional webmaster and hyper-realistic 2D game development standard reassigned and enforced under this contract. Four locations read in full. DoD checklist reaffirmed as the release gate. Automation audit (PROCESS-001) remains open (prompts outside repository). Hyper-realism check: the development process itself, with dated living constitution, explicit ownership, four-location read mandate, single source of truth, and explicit debt tracking, meets the god-tier bar and would be approved without reservation by the most exacting webmaster and art director.

## 2026-11-22 — Build pipeline ownership (PIPELINE-002)

Ownership of the gated build pipeline locked. Dev server stability, production build configuration, bundle size budgets, tree-shaking verification, environment variable handling (no secrets in client bundles), deploy script to xdruidi.grok.me, rollback procedure, and build-time validation that fails the pipeline on TypeScript errors or test failures documented with exact commands in docs/BUILD_PIPELINE.md. A broken build must never reach live. Hyper-realism check: yes — the pipeline feels like something a real studio ships on, not a manual copy-paste deploy. The most exacting release engineer would approve without reservation.

## 2026-11-22 — Public changelog maintenance (CHANGELOG-010)

The public-facing changelog page remains the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, are kept in the public source. History is never removed. The east house is mentioned only when relevant. Publication to the live yard at https://xdruidi.grok.me/changelog awaits the owner; the address currently returns Not Found. Hyper-realism check: a returning visitor reading the public source sees immediately what has changed since the last visit.

## 2026-11-22 — Save schema archaeology and migration harness (SAVE-ARCH-001)

Ownership of save-file archaeology locked. Catalog of every save schema version ever produced in this repository (envelope version 1 only; additive GameState evolution via ensure* chain) documented with exact field-by-field diffs in docs/SAVE_SCHEMA_CATALOG.md. Migration paths verified lossless and reversible. Migration test harness added at src/game/save.migration.test.ts that loads representative historical version 1 saves into the current build. Backup integrity confirmed: rotating backups restorable, checksums on write and re-verified on load. Hyper-realism check: yes — the save system feels like a real world that remembers; the farmer’s history (plots, animals with bonds, day, purse) survives across sessions and builds. Long-term players’ data is sacred.

## 2026-11-23 — Process ownership reaffirmation (PROCESS-006)

Owner's latest explicit instruction locked. Process ownership of the god-tier professional webmaster and hyper-realistic 2D game development standard reassigned and enforced under this contract. Four locations read in full (knowledge base including this contract and AGENTS.project.md, implementation workspace especially src/game/, live https://xdruidi.grok.me, Farm Life pack listing). DoD checklist reaffirmed as the release gate. Automation audit (PROCESS-001) remains open (prompts outside repository). Hyper-realism check: the development process itself, with dated living constitution, explicit ownership, four-location read mandate, single source of truth, and explicit debt tracking, meets the god-tier bar and would be approved without reservation by the most exacting webmaster and art director.

## 2026-11-28 — Process ownership reaffirmation and four-location mandate (PROCESS-007)

Owner's latest explicit instruction locked. Process ownership of the god-tier professional webmaster and hyper-realistic 2D game development standard reassigned and enforced under this contract. Four locations read in full (knowledge base including this contract, AGENTS.project.md and historical .grok/project_memory.md; implementation workspace especially src/game/ pure TypeScript engine; live https://xdruidi.grok.me runnable ONE YARD; Farm Life pack listing). DoD checklist reaffirmed as the release gate. Automation audit (PROCESS-001) remains open (prompts outside repository). Technical debt tracked explicitly. Hyper-realism check: the development process itself, with dated living constitution, explicit ownership, four-location read mandate, single source of truth, and explicit debt tracking, meets the god-tier bar and would be approved without reservation by the most exacting webmaster and art director. in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, md5 7febb5472a666f7227e71c64aa5047a2, unchanged); earlier records in this file (runs 1-16); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/birdsong-tiers.ts, src/game/birdsong.ts, src/game/logic.ts, src/game/content.ts. origin/main aac66726d7bb24dcd65cfa993e163426bd26bb2e after git fetch (unchanged since run 16). Remote bot heads via git ls-remote: art-technical-artist 0f230de, audio-lead 1c5f899, clock-tier-simulator e631656, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 08894db. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (431982 bytes, md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (347556 bytes, md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (39266 bytes, md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: fold birdsong-tiers baseline diff into standing daily-pass (CLOCK-BIRDSONG-PASS-001) plus seed-7151 daily pass on main aac6672 (clone /workspace/scratch/clock-tier-simulator, local branch clock-tier-simulator/daily-2026-12-21 from bot/clock-tier-simulator/daily e631656, which already descends from github/main aac6672)
- Pillar: readability (dawn/day/dusk/night/storm birdsong clock-tier counts and gating invariants are now checked automatically for drift on every daily pass), survival (weather silence & night dove-only cue gating), persistence
- Work done: Rules re-cited on aac6672, unchanged: DAY_SECONDS 90 content.ts:44 (unused); DAY_LEN 960 content.ts:2507; hourOf content.ts:2509; isNight content.ts:2513; clockLabel content.ts:2517; unitRand logic.ts:470; 4-hour skip roll logic.ts:1862; rollDay logic.ts:1880; time advance + 0.999 cap logic.ts:2396; wing === 0 gate logic.ts:2404; tickBirdsong call logic.ts:2405; tickRooster call logic.ts:2412; takeSongs birdsong.ts:165; canSing (storm silence + night>=20 dove-only) birdsong.ts:210; wet/dawn multipliers birdsong.ts:230-231; b.seed LCG birdsong.ts:289. Updated sim/daily-pass.sh to run and baseline-diff birdsong-tiers (seed 7151, 2880 s, dt 0.05) with the same exit-3 missing-baseline guard (accepting run-16's birdsong-tiers-20261220-seed7151.txt fallback for 20261220 and writing birdsong-tiers-20261221.txt for future passes):  exit 0; day: BASELINE MISSING sim/out/day-19990101.txt (not drift; restore with git checkout -- sim/out) exit 3 (day missing); birdsong-tiers: BASELINE MISSING sim/out/birdsong-tiers-20261219.txt (not drift; restore with git checkout -- sim/out) exit 3 (birdsong-tiers missing); day: no drift vs 20261220
f7cd8877fafd8227220ce223c2766114  sim/out/day-20261221.txt
multiday: no drift vs 20261220
49e92d63d8da60d6a4f52a4d332845a0  sim/out/multiday-20261221.txt
rooster-crows: no drift vs 20261220
283121e2eb22e3d4c863623eb8262945  sim/out/rooster-crows-20261221.txt
birdsong-tiers: no drift vs 20261220
9e9ac1c08a9a197dfb020a3ee9faf39b  sim/out/birdsong-tiers-20261221.txt
time advance cap + DAY_LEN 960 (logic.ts:2396): 1
hourOf 6+time*16 (content.ts:2509): 4
isNight hour>=20 (content.ts:2513): 7
clockLabel 6*60+time*16*60 (content.ts:2517): 2
foreign day length 1440 near time advance: 0
result: match
daily-pass result: clean exit 0 "clean": day md5 f7cd8877fafd8227220ce223c2766114, multiday md5 49e92d63d8da60d6a4f52a4d332845a0, rooster-crows md5 283121e2eb22e3d4c863623eb8262945, birdsong-tiers md5 9e9ac1c08a9a197dfb020a3ee9faf39b (all no drift vs 20261220); live check "match" (cap + /960 x1, hourOf x4, isNight x7, clockLabel x2, 1440 x0). Multi-day: end day=4 time=0.58755 3:24 PM, maxTime 0.88068, secondsAtTimeCap 0.00; every tier value triggered (skyWash 4, birdPace 3, rooster 2, night 2, toll 3); sim saveRoundTrip time/clock/day true; no off-by-one. seed 7151: 15 clock-tier transitions, md5 4cb15680
seed 1: 15 clock-tier transitions, md5 4cb15680
seed 42: 15 clock-tier transitions, md5 4cb15680
seed 99991: 15 clock-tier transitions, md5 4cb15680
seed-sweep result: seed-independent exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clone docs/DRUIDI_DEFECTS.md and 'Clock tier sims' in docs/DRUIDI_SURVIVAL_DESIGN.md appended (.bak-20261221-072043 for all). No tuning changed.
- Tests: 
> test
> node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/app-data/readiness-schedule.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/sign-in-gate.test.ts src/game/logic.test.ts src/game/modding.test.ts src/game/birdsong.test.ts src/game/tiles.test.ts src/game/house.test.ts src/game/audio.test.ts src/lib/sentry/options.test.ts src/game/save.test.ts src/game/anim.test.ts src/game/save.migration.test.ts src/game/errorLog.test.ts src/game/telemetry.test.ts src/game/clock.test.ts src/game/clock-save.test.ts src/game/clock-cadence.test.ts src/game/clock-boundary.test.ts

✔ non-canvas app with no custom card gets a soft BRAND NOTE (utility exception) (2.741215ms)
✔ non-canvas app with a compliant card is silent (1.613161ms)
✔ card file without site.json card=custom warns (0.867109ms)
✔ card file with missing site.json warns for card=custom (1.648936ms)
✔ card file with invalid site.json warns for card=custom (0.749976ms)
✔ oversized card warns for non-canvas apps too (1.706721ms)
✔ canvas app with no card warns 'missing' and missing og:type (0.604676ms)
✔ canvas card without type still warns for og:type (0.851717ms)
✔ oversized card warns on the scraper budget (jpg and legacy png) (3.158408ms)
✔ compliant game (custom card + site.json type + x-banner) is silent (1.150951ms)
✔ __root.tsx og:type no longer satisfies the canvas gate (1.159293ms)
✔ oversized x-banner warns on the same scraper budget as og.jpg (1.67485ms)
✔ legacy png + site.json type still needs the X feed card (1.187545ms)
✔ siteDeclaresOgTypeGame reads the site contract (0.12999ms)
✔ a fresh og-pending marker silences the whole gate view (0.578783ms)
✔ a stale og-pending marker is ignored and the warnings return (0.754776ms)
✔ the marker goes stale on the clock, not on the file (0.582997ms)
✔ no marker means nothing is in flight (0.293715ms)
✔ parseBrandCheckArgs takes --game, --placeholder-ok and --root, and rejects the rest (0.29805ms)
✔ cli: a game missing its card reports JSON and exits 1 (42.845394ms)
✔ cli: a compliant game passes (38.953636ms)
✔ cli: the task's own marker is reported, not honoured (31.156018ms)
✔ cli: a bad argument fails with JSON on stderr (32.107967ms)
✔ cli: a non-game with no card fails too — the pass exists to produce one (33.614235ms)
✔ cli: --placeholder-ok is how a plain-utility pass reports no card as expected (65.487122ms)
✔ cli: a non-game with a compliant card passes (30.845876ms)
✔ SKILL.md and AGENTS.md name the marker path and bound this script uses (0.613753ms)
✔ the sections that own the brand-task prohibition never affirm a wait (0.949795ms)
✔ SKILL.md tells the pass to self-check with the flag this CLI accepts (0.271157ms)
✔ normalizes whitespace before hashing (2.166855ms)
✔ nullish and blank body text normalize to the empty string (0.204681ms)
✔ body text prefix is normalized and capped (0.136671ms)
✔ identical runs do not diverge (0.747647ms)
✔ status change diverges (0.278929ms)
✔ title change diverges (0.138218ms)
✔ title comparison is skipped when either side lacks one (0.105132ms)
✔ canvas disappearing diverges; canvas appearing does not (1.063223ms)
✔ horizontal overflow appearing diverges; clearing does not (0.464158ms)
✔ new console errors diverge (0.402901ms)
✔ errors already present in the baseline do not re-diverge (0.655127ms)
✔ body text collapse diverges (0.182823ms)
✔ body text dropping to zero reports collapse (0.334435ms)
✔ zero-length baseline reports growth via the hash branch, not collapse (0.134487ms)
✔ hash mismatch with a trivial length delta and same page start is tolerated (0.103998ms)
✔ hash mismatch with a trivial length delta but changed page start diverges (0.094684ms)
✔ prefix check is skipped when either side lacks a prefix (0.123179ms)
✔ length-delta tolerance boundary: 50 tolerated, 51 diverges (500-char baseline) (0.083292ms)
✔ length-delta floor dominates small baselines: 20 tolerated, 21 diverges (100-char baseline) (0.073159ms)
✔ collapse boundary: exactly half is 'changed', one below is 'collapsed' (0.084578ms)
✔ missing baseline viewport diverges (0.070136ms)
✔ empty or null baseline diverges for every viewport (0.11559ms)
✔ degenerate current verdict fails closed (0.249577ms)
✔ multiple signals across viewports all accumulate (0.115833ms)
✔ baselineComparison round-trips a valid baseline (0.160451ms)
✔ baselineComparison fails closed on malformed or wrong-shape baselines (0.445718ms)
✔ parseSmokeArgs defaults (0.262168ms)
✔ parseSmokeArgs consumes --baseline without shifting positionals (0.182294ms)
✔ parseSmokeArgs rejects a trailing --baseline flag (0.091525ms)
✔ parseSmokeArgs supports the --baseline= form (0.07773ms)
✔ parseSmokeArgs rejects unknown flags instead of treating them as positionals (0.080768ms)
✔ parseSmokeArgs env fallback and flag precedence (0.083569ms)
✔ derivedPaths handles .png, .PNG, and extensionless inputs (0.404437ms)
✔ exitCodeFor: clean run exits 0 (0.181441ms)
✔ exitCodeFor: errors in any single viewport exit 2 (0.104023ms)
✔ exitCodeFor: navigation failure in any viewport exits 1, beating errors (0.353867ms)
✔ exitCodeFor: 4xx boundary and missing status (0.099049ms)
✔ exitCodeFor: no viewport data is a failure (0.05625ms)
✔ browser-smoke wires the guard and verdict helpers (0.336644ms)
✔ browser-smoke file I/O only touches guarded paths (0.366117ms)
✔ the flag predicate matches src/lib/auth (0.880556ms)
✔ reads the value a live dev server resolved (0.244201ms)
✔ a server started without the flag reads as sign-in on (0.128241ms)
✔ agreement passes (0.162937ms)
✔ divergence fails in either direction (0.340798ms)
✔ an unobservable dev server is indeterminate, not agreement (0.106632ms)
✔ a dev server that cannot be reached probes as null (0.229852ms)
✔ a server without the endpoint probes as null, not as agreement (0.198668ms)
✔ only a divergence warns the smoke verdict (1.386612ms)
✔ the build side resolves the template's shipped app-env (0.663938ms)
✔ the CLI reports rather than silently passing when run via a symlink (68.604706ms)
✔ injects before </head> (4.960293ms)
✔ injects the extensions script without a project id (0.450294ms)
✔ injects project id on the script and meta when provided (1.127962ms)
✔ does not duplicate grok:app_id (0.837662ms)
✔ omits x:creator tags without both creator values (0.788146ms)
✔ injects x:creator tags when both creator values are set (0.214294ms)
✔ escapes x:creator values (0.105282ms)
✔ does not duplicate x:creator tags (0.371245ms)
✔ platform chrome overwrites share-card metas and always sets og:title (1.418777ms)
✔ does not duplicate twitter:card or og:title (0.73757ms)
✔ a baked site.image is treated as a custom card (0.584173ms)
✔ baked identity does not need a workspace filesystem (0.470191ms)
✔ a public card file wins over a baked site without card=custom (0.484267ms)
✔ public/og.png wins when jpg is absent (0.376955ms)
✔ resolveOgCardAsset: disk file, then bake, then empty (placeholder) (0.396459ms)
✔ snapshotOgIdentity stamps card=custom from a public card file (0.392333ms)
✔ snapshotOgIdentity stamps banner from public/x-banner.jpg (0.48563ms)
✔ emits x:game:image for a public host when site.banner is set (0.270014ms)
✔ does not emit x:game:image without a public host or banner (0.23546ms)
✔ site title Grok App is a real name, not a sentinel (0.209411ms)
✔ published grok.me slug is still a title fallback (0.307002ms)
✔ rejects Vercel system hosts as og:image origins (0.118303ms)
✔ published VITE_PUBLIC_HOSTNAME wins over request Host for og:image (0.251725ms)
✔ vercel Host without a public hostname emits no og:image (0.127119ms)
✔ emits og:image for a public host and prefers a custom card (0.204544ms)
✔ placeholder og:image appends site.color when it is 6-digit hex (0.201783ms)
✔ document title entities are not double-escaped on og:title (0.158794ms)
✔ site.json title wins over the host slug (0.121829ms)
✔ injects into documents with no head element (0.350257ms)
✔ streaming injector matches </HEAD> case-insensitively (0.404427ms)
✔ does not duplicate the extensions script (0.229032ms)
✔ is idempotent (0.160317ms)
✔ uses the app name in the injected title tag (0.111779ms)
✔ streaming injector handles </head> split across chunks (1.055869ms)
✔ streaming injector passes post-head chunks through untouched (0.50991ms)
✔ streaming injector falls back when no </head> is seen (0.268499ms)
✔ detects install query (0.300056ms)
✔ filters non-document paths (0.3179ms)
✔ strips install params from the app link (0.135951ms)
✔ names the install page from host slug (0.072539ms)
✔ rejects hosts that are not plain slugs (0.051841ms)
✔ renders install page markup (0.305985ms)
✔ escapes host-derived values in the install page (0.124515ms)
✔ renders the manifest with the per-app name (0.136378ms)
✔ vite config keeps the nitro serverDir wiring (0.15621ms)
✔ nitro middleware and its bundled assets exist (0.731043ms)
✔ vite plugin bakes og identity as a virtual module (0.16483ms)
✔ _migrations keys on basename, not path (1.07988ms)
✔ a file already applied from another directory does not re-apply (1.197812ms)
✔ pending migrations are returned in name order (10.825175ms)
✔ non-.sql entries are dropped (readdir also yields the auth/ directory) (0.18308ms)
✔ the auth schema ships outside the globbed directory (0.951667ms)
✔ this workspace's auth schema copy is byte-identical to its source (0.243267ms)
✔ the copy check reads both files and catches an edit (0.915305ms)
✔ parsePreviewArgs accepts the two actions (1.476629ms)
✔ parsePreviewArgs rejects missing, unknown and extra arguments (0.227279ms)
✔ parsePid reads a pidfile and rejects junk (0.171151ms)
✔ parsePgid reads the pgrp field past a comm containing spaces (0.22225ms)
✔ parseListenerInodes picks LISTEN sockets on the wanted port only (0.389736ms)
✔ parseListenerInodes reads the tcp6 dump the same way (0.156666ms)
✔ looksLikePreviewProcess matches the npm wrapper and its vite child (0.333076ms)
✔ looksLikePreviewProcess spares the sibling scripts and re-used pids (0.240268ms)
✔ previewOwners trusts port owners and dedupes the pidfile pid (0.222928ms)
✔ previewOwners adds a pidfile pid whose command line is still the preview (0.218253ms)
✔ previewOwners drops a stale pidfile pid re-used by another process (0.15113ms)
✔ previewOwners drops a pidfile pid that no longer exists (0.11093ms)
✔ previewOwners on a free port with no pidfile signals nothing (1.436286ms)
✔ stopOutcome fails when a pid survives or the port is still held (0.19337ms)
✔ stopOutcome reports a verified free port (0.115967ms)
✔ stopOutcome fails on a listener whose owner cannot be attributed (0.088567ms)
✔ terminatePids SIGTERMs live pids and skips dead ones (0.356498ms)
✔ terminatePids escalates to SIGKILL when SIGTERM is ignored (0.294706ms)
✔ terminatePids reports a pid that survives SIGKILL as stubborn (0.345099ms)
✔ terminatePids on a free port signals nothing (0.1019ms)
✔ preview: a successful sign-out clears the token, then redirects (2.006556ms)
✔ preview: a rejected sign-out still clears the token and redirects (0.259217ms)
✔ preview: a sign-out that throws synchronously still clears and redirects (0.316572ms)
✔ preview: a sign-out that never settles clears and redirects once the wait expires (8.710586ms)
✔ preview: no bearer means nothing to invalidate, so no request is made (0.375314ms)
✔ preview: a stored bearer is still invalidated server-side (0.162137ms)
✔ deployed: a confirmed sign-out clears the token, then redirects (0.433913ms)
✔ deployed: a sign-out that never settles throws and does NOT redirect (19.817211ms)
✔ deployed: a rejected sign-out throws and does NOT redirect (0.394384ms)
✔ deployed: the timeout is distinguishable from a rejection (21.002694ms)
✔ settleWithin reports the outcome and never rejects (20.701074ms)
✔ settleWithin waits its full window, then gives up rather than hanging (0.545435ms)
✔ pre-sign-in: the preview clear gives up at the preview bound (0.487592ms)
✔ pre-sign-in: a deployed session gets the deployed window, not the preview one (0.39837ms)
✔ pre-sign-in: a failed clear never blocks sign-in (0.238528ms)
✔ pre-sign-in: the preview skips the request when there is no bearer (0.134706ms)
✔ every sign-out bound comes from one rule (0.060801ms)
✔ the defaults are bounded, and deployed waits longer than preview (0.211599ms)
✔ keeps VITE_-prefixed string entries (1.807858ms)
✔ drops non-VITE keys, non-string values and malformed documents (0.201434ms)
✔ a missing app-env.json is a clean no-op (0.375816ms)
✔ reads the app env from a workspace (0.382284ms)
✔ an explicit process-env override wins over the file (0.191693ms)
✔ the template ships auth off (0.178577ms)
✔ vite loadEnv resolves the wrapped value (0.288906ms)
✔ the wrapped command runs with the app env applied (58.436398ms)
✔ the wrapped command sees an explicit override, not the file value (61.699702ms)
✔ the wrapper propagates the command's exit code (61.215316ms)
✔ a signal-killed command is never reported as success (48.938851ms)
✔ the CLI still runs when invoked through a symlinked path (59.200668ms)
✔ parseWriteAtomicArgs needs exactly a staged file and a target (1.418361ms)
✔ stagingError refuses a temp inside public/ and a no-op move (0.222107ms)
✔ handOver replaces the target and clears the staged file (0.76048ms)
✔ handOver creates a missing target directory (0.499297ms)
✔ an interrupted pass leaves the target on its old bytes, temp-free (0.766952ms)
✔ a failed hand-over creates no directory for the target it never wrote (0.324324ms)
✔ a staged file on another filesystem is refused, not copied (0.472028ms)
✔ cli: hands the file over, and refuses a temp staged in public/ (60.452075ms)
✔ cli: relative paths follow the script's root, not the caller's cwd (37.904534ms)
✔ every hand-over the og skill prints is one this script accepts (1.103261ms)
✔ cli: a missing staged file fails without touching the target (40.022777ms)
ℹ tests 195
ℹ suites 0
ℹ pass 195
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 432.0815
✔ walk fps follows speed and stays inside the clamps (0.83889ms)
✔ a reset returns to frame 0, and a steady walk does not (0.416099ms)
✔ a mid-walk speed change does not rewind or skip a frame (0.151932ms)
✔ east and west put the pivot on the same world x (0.134021ms)
✔ getAnim is only offered when the url asks for qa (0.157603ms)
✔ the anim clock is not written into the save (12.20304ms)
✔ heavy wind stays in range and is not always on (1.070668ms)
✔ each bird has the song shape of a real species (0.934353ms)
✔ the old tone is the only phrase that climbs every pitch and returns (0.693725ms)
✔ a storm keeps them quiet and night leaves only the dove's coo (3.053579ms)
✔ the old tone mends only after it resolves, and only for someone close and hurt (0.79062ms)
✔ each tier boundary hour maps back from its time exactly or within float noise (0.751199ms)
✔ clock label reads the boundary minute, never one minute early (0.194943ms)
✔ night flag flips at 8 PM and not before (0.204782ms)
✔ the 0.999 time cap reads 9:59 PM, inside the night tier (0.099596ms)
✔ seed 7151: three days of night onsets and day rolls land on the recorded times (2145.551151ms)
✔ seed 7151: the clock never sits at the 0.999 time cap over three days (1562.271018ms)
✔ clock state round-trips at morning (time 0.08) (5.98688ms)
✔ clock state round-trips at noon (time 0.375) (1.247258ms)
✔ clock state round-trips at dusk (time 0.6875) (0.935394ms)
✔ clock state round-trips at night onset (time 0.875) (0.924757ms)
✔ clock state round-trips at cap (time 0.999) (1.60133ms)
✔ clock state round-trips after a stepped day rollover (734.257591ms)
✔ one in-game day is DAY_LEN real seconds from 6 AM to 10 PM (0.757615ms)
✔ night begins exactly at 8 PM (time 0.875) (0.191075ms)
✔ clock label reads morning, noon and the cap (0.113758ms)
✔ a new game starts on day 1 at 7:16 AM with the clock at zero (0.789863ms)
✔ step advances time by dt / DAY_LEN and the real clock by dt (14.441714ms)
✔ step clamps dt to 0.05 so a long frame cannot skip a tier (14.470713ms)
[XDruid defect] {
  t: 1797855655273,
  message: 'test',
  stack: 'Error: test\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/errorLog.test.ts:20:24)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.start (node:internal/test_runner/test:1262:17)\n' +
    '    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)',
  stateSnapshot: undefined,
  context: 'unit',
  path: undefined
}
[XDruid defect] {
  t: 1797855655278,
  message: 'partial',
  stack: 'Error: partial\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/errorLog.test.ts:23:25)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.start (node:internal/test_runner/test:1262:17)\n' +
    '    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)',
  stateSnapshot: {
    version: 1,
    x: 10,
    y: undefined,
    wing: undefined,
    packCount: undefined,
    rng: undefined
  },
  context: 'unit',
  path: undefined
}
[XDruid defect] {
  t: 1797855655283,
  message: 'boom',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'context',
  path: undefined
}
[XDruid defect] {
  t: 1797855655284,
  message: 'priv',
  stack: 'Error: priv\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/errorLog.test.ts:62:24)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'priv-unit',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655285,
  message: 'fresh',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'c5',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655285,
  message: 'e0',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e1',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e2',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e3',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e4',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e5',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e6',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e7',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e8',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e9',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e10',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e11',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e12',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e13',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e14',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e15',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e16',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e17',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e18',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e19',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e20',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e21',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e22',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e23',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e24',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655286,
  message: 'e25',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e26',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e27',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e28',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e29',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e30',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e31',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e32',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e33',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e34',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e35',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e36',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e37',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e38',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e39',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655287,
  message: 'e40',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e41',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e42',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e43',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e44',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e45',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e46',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e47',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e48',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e49',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e50',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e51',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e52',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e53',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797855655288,
  message: 'e54',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
✔ safe snapshot does not throw on partial or null state (6.787267ms)
✔ recovery list includes an unreadable main save as damaged, with its reason (3.01435ms)
✔ every logged error files a defect record (0.497523ms)
✔ records carry the pathname only and no user-agent (0.58385ms)
✔ legacy records are sanitized on read and on the next write, none are dropped (1.119264ms)
✔ the 50-record cap and the storage key are kept (3.141544ms)
✔ the locked yard square is grass and one rock, not a house (1.269074ms)
[XDruid defect] {
  t: 1797855655446,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:213:20)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655448,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:225:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655541,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:616:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655542,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:630:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655548,
  message: 'save readback',
  stack: 'Error: save readback\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:744:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655549,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:759:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655550,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:773:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655557,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:823:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655557,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:823:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655557,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:823:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655557,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:823:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.farmland',
  path: undefined
}
[XDruid defect] {
  t: 1797855655558,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:840:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655558,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:840:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655558,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:840:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655563,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:913:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655563,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:921:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655867,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2194:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655870,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2216:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655872,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2243:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655874,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at arm (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2269:5)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2288:16)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655876,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at arm (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2269:5)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2296:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655878,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at arm (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2282:19)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2296:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655878,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at arm (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2286:96)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2296:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655879,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2312:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655881,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2331:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655882,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2333:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655883,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2349:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655884,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2366:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655885,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2366:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655886,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2404:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655886,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2404:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655887,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2416:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655890,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2455:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655890,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2455:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655891,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2472:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655893,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2501:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655894,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2505:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655894,
  message: 'shape',
  stack: 'Error: shape\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2529:20)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655896,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2562:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655896,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2567:19)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655897,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2567:19)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655897,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2567:19)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655898,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2582:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655898,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2589:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655899,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2597:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655899,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2608:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655902,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2630:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655902,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2630:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655902,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2638:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655903,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2638:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655904,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2651:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655905,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2695:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655906,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2704:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655906,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2713:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655907,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2717:16)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655908,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2727:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655910,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2739:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655911,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2752:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655912,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2756:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655914,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:2795:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655926,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:3316:18)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655927,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:3320:17)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'writeSave',
  path: undefined
}
[XDruid defect] {
  t: 1797855655928,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/logic.test.ts:3331:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
✔ spawn is open and the well blocks (2.831123ms)
✔ A moves left and D moves right (4.427864ms)
✔ watering then dawn advances a crop; a dry bed wilts (2.3771ms)
✔ floor shaves, notes weigh nothing, pack stays 28, coins stack (1.486464ms)
✔ fine can costs 48 and will not buy twice (0.379311ms)
✔ Q eats food on the hotbar and refuses a note (0.44924ms)
✔ watering keeps the painted bed, and night at the shed sleeps (0.773851ms)
✔ the house stores open at night and do not skip to dawn (0.43068ms)
✔ save checksum round trip, and a bad primary falls back without deleting the backup (12.484628ms)
✔ a swing out of reach stops at the contact marker and does not water (0.683841ms)
✔ a tool swing faces the work and plays every frame of the strip (0.300912ms)
✔ rain waters the beds and the grove (9.750553ms)
✔ he feeds himself when hungry and you are not steering (0.82864ms)
✔ farm trips stay on the rock (1.300573ms)
✔ he waters a dry bed on his own, and stops when autonomy is off (5.332114ms)
✔ clothes and tools can be equipped from the pack (0.569928ms)
✔ he strolls the yard on his own (11.475975ms)
✔ he fishes on his own once the beds are tended (2.943262ms)
✔ animal wander is the same for the same seed (23.043921ms)
✔ starting pack ids resolve, and the watcher names a dry bed (1.103597ms)
✔ the farm pond is not walkable, and a rod catches a fish from the bank (8.62046ms)
✔ he trains a spell on his own when magic is the lesson (2.536013ms)
✔ a dirty farmer leaves the pond and walks toward Svarga (7.994462ms)
✔ he crosses the fence gate without getting stuck (1.859316ms)
✔ mana refills like stamina when he is still (0.375517ms)
✔ the grim reaper does not walk the courtyard (6.593382ms)
✔ a new homestead archives the main save and leaves the backups (0.889895ms)
✔ a newer main save is kept, and nothing else is written (5.797187ms)
✔ a trial migration adds a field, keeps old values, and writes pre-migrate once (1.175136ms)
✔ autonomy is an intent applied on the next step (2.322445ms)
✔ autonomy sleep asks the game to save and keeps the day-14 summary (0.450991ms)
✔ a failed write is reported and does not remove the previous main (1.736425ms)
✔ new game clears a save lock only when the main key is not a newer save (5.643336ms)
✔ a bad main is not copied into the backups (1.087287ms)
✔ the title probe reads a day and writes nothing (0.564419ms)
✔ T1 every bad copy shows a recovery notice and keeps each source (1.048338ms)
✔ T2 identical backups are both recorded and share one copy (0.501946ms)
✔ T3 each good save recopies bak2 from the previous bak1 (1.340835ms)
✔ T4 enter does not leave the yard (0.080599ms)
✔ a deleted or superseded save does not come back on load (2.899265ms)
✔ T5 a title wait does not restore deleted quarantine keys (0.75533ms)
✔ T6 a load keeps a valid stable hand and fills stablePlace (2.439801ms)
✔ T7 continue keeps the day and drops the message (0.720019ms)
✔ T8 save version and key stay put (0.623503ms)
✔ U1 strain never drops health below 10 and faints on that step (11.672779ms)
✔ U2 stamina 0 cancels the action and does not drop the pack (0.295153ms)
✔ U3 a faint at 0.30 wakes at 0.55 in the same place (0.148828ms)
✔ U4 faint drift is a quarter of the tend rates over 240s (0.104828ms)
✔ U5 a faint after 18:00 rolls the day and is not a sleep (0.131487ms)
✔ U6 a ring bite stays at 20 and does not faint (0.644707ms)
✔ U7 the same faint resolves the same way at 60fps and 20fps (7.099043ms)
✔ U8 a mid-faint save resumes to the same wake time (2.051813ms)
✔ U9 an old downed save stands up and names the backpack (0.908006ms)
✔ U10 wake grace holds health at 25 and halves stamina regen (218.631984ms)
✔ U11 exhaustion is 0.7 speed for 30s and drops nothing (11.663126ms)
✔ U12 a faint rollover wilts an unwatered bed (0.283607ms)
✔ U13 a day-14 faint does not open the summary; the next sleep does (0.201932ms)
✔ U14 a faint at 0.95 wakes at 06:48 plus the leftover (0.150692ms)
✔ U15 a faint does not write pāpa (0.098708ms)
✔ U16 wake grace round trips, and a save without it loads false (1.356251ms)
✔ load keeps a message that is still in the envelope (0.939686ms)
✔ a faint save requests a save and does not keep the overlay (0.806715ms)
✔ a new game starts healthy and a saved health of 25 loads unchanged (1.719147ms)
✔ the health meter is green at 60, amber from 30, and red below (1.02373ms)
✔ health cause prefers a faint, then a bite, then the higher need (0.747134ms)
✔ a thirsty druid drinks at the well and leaves a realm that has none (3.000544ms)
✔ a faint note maps to one overlay line, and hunger with thirst uses thirst (0.132486ms)
✔ a thirst faint names thirst on the overlay and not the weak line (0.145749ms)
✔ a hunger faint names hunger, and both needs name thirst (0.1808ms)
✔ a harm faint names wounds, the overlay source is one line, and the save drops the note (3.241818ms)
✔ T1 a click resolves to an object, a gate, a tile, or unreachable (2.366569ms)
✔ T2 open ground routes, a walled cell steps to a free tile, and a sealed cell is no path (1.0818ms)
✔ T2b click failure ids keep their lines, and gateClosed is only reserved (0.943126ms)
✔ T3 a far click walks and acts once, and a second click replaces the first (6.38496ms)
✔ T4 drinkAt is shared, and a click drinks once inside reach (2.113664ms)
✔ T4b each well branch matches its inspect label (0.994449ms)
✔ a far yard click arrives, a solid says no path, and a gate click crosses (6.088527ms)
✔ a click pauses autonomy, a key cancels it, and the save keeps the old route (1.966952ms)
✔ T5 a click adds no save keys (1.040272ms)
✔ T6 the map row emits mapview and does not write the realm (0.84431ms)
✔ a wing change the click did not make drops the walk (0.91244ms)
✔ a step walk in Svarga and the grove uses that land's feet (0.931475ms)
✔ T1 gate stand, Svarga (0.900195ms)
✔ T2 gate stand, Naraka (1.623325ms)
✔ T3 a gate with no in-zone open cell is no path, and a non-gate keeps 3 cells (0.389611ms)
✔ T4 one path per gate click (0.3649ms)
✔ T5 a click walk regens at the walking rate (1.466645ms)
✔ recover 1 corrupt main lists backups and one key loads backup 1 (2.10161ms)
✔ recover 2 picking backup 2 uses the same load as the auto pick (2.022113ms)
✔ recover 3 the first save keeps the old bak2 and the quarantined main (2.640968ms)
✔ recover 4 a full pre-rotate leaves bak2 and still tries main (4.955845ms)
✔ recover 5 an open panel locks saves and does not enter play (1.627495ms)
✔ recover 6 a reload during the panel repeats the list and writes nothing (2.015585ms)
✔ recover 7 a future main stays locked and offers no panel (1.085316ms)
✔ recover 8 a damaged backup is kept, skipped, and not selectable (2.025282ms)
✔ recover 9 a missing main with a valid backup opens the panel on that backup (0.526497ms)
✔ recover 10 a missing main with nothing valid stays a new game (0.412492ms)
✔ recover 11 only the landmark is selectable (0.890757ms)
✔ recover 12 a valid main skips the panel and still rotates (1.900715ms)
✔ recover 13 damaged backups stay quarantined when the landmark is chosen (1.342913ms)
✔ recover 14 new-game writers stay locked while the panel is open (1.440959ms)
✔ recover 15 a failed quarantine is not overwritten on the next save (1.845988ms)
✔ recover 16 a version below 1 is a shape error and does not migrate (0.996843ms)
✔ recover 17 three saves after a failed copy add at most one key (2.018053ms)
✔ recover 18 an unreadable index does not retry or show storeFull (1.800252ms)
✔ recover 19 matching quarantine bytes count as kept (1.825259ms)
✔ recover 20 a damaged copy after the pick is kept (3.734984ms)
✔ recover 21a a full store does not claim a copy was kept (2.79723ms)
✔ recover 21b a copy key counts as kept when the index cannot be written (1.837356ms)
✔ recover 21c a healthy pick still says a copy was kept (1.258532ms)
✔ recover 21d an unreadable index does not claim the copy was confirmed (1.822432ms)
✔ recover 22a a missing main does not claim a copy was kept (0.679432ms)
✔ recover 22b a missing main with only the landmark names that landmark (0.574541ms)
✔ recover 22c a valid main with a corrupt backup keeps today's notice (1.000392ms)
✔ T6 a well click in reach is one drink plus standing regen (0.328015ms)
✔ T1 desktop prompt clamps to two lines (0.398887ms)
✔ T2 notice prompts are unclamped on desktop and touch (0.260113ms)
✔ T3 every prompt div has a title (0.683109ms)
✔ T4 notice kind maps to the prompt class (0.175247ms)
✔ T5 saveFail is still set after the loader timer (0.604936ms)
✔ T6 saveFail clears on the next successful save (0.178201ms)
✔ T7 a loader notice clears at 6s and on click (0.502317ms)
✔ T8 a save failure is not in the clean copy (0.624393ms)
✔ T9 the home cue waits while a save is failing (0.310864ms)
✔ T10 message text does not count as a save failure (0.133067ms)
✔ T11 a click clears a loader notice and not a save failure (0.623085ms)
✔ T12 a new game clears only a real save (0.682357ms)
✔ T13 a snag still suppresses the home cue (0.227709ms)
✔ T14 kind routing for practice and skill gain (1.702795ms)
✔ T14c discarded eat records nothing (1.138228ms)
✔ T14b HUD rewrite keeps the record (1.130541ms)
✔ T15 no text routing (0.131016ms)
✔ T16 a system notice is not saved (0.693945ms)
✔ T17 the quota toast matches the live line (4.559237ms)
✔ T18 the quota line is never clamped (0.683869ms)
✔ T19 saveFailStep keeps the live rules (0.236695ms)
✔ T20 one writer and a read-only probe (1.892425ms)
✔ T21 the sticky line survives the toast (0.813874ms)
✔ T7 prompt text is 16px and the touch prompt is 14px (0.185032ms)
✔ a completed fill at the well writes its message (0.670191ms)
✔ F-1 a timed action and a queued use finishing in one frame save once and keep the oldest backup (1.480952ms)
✔ F-1 a single timed action still saves exactly once, and an idle frame does not save (0.776889ms)
✔ F-1 a gamepad goat release on the frame an action finishes gives one save and keeps the oldest backup (1.611231ms)
✔ F-1 a gamepad goat release on an idle frame saves once through the frame consumer (0.445777ms)
✔ a finished harvest asks for a save and survives a reload (1.713037ms)
▶ ContentRegistry
  ✔ accepts a valid crop (1.715993ms)
  ✔ rejects bad id (0.324911ms)
  ✔ quarantines broken JSON (0.369163ms)
  ✔ rejects wrong apiVersion (0.30444ms)
  ✔ exposes stable version (1.227089ms)
✔ ContentRegistry (5.491871ms)
[XDruid defect] {
  t: 1797855655449,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.migration.test.ts:91:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
✔ historical v1 baseline (pre-memory) loads losslessly through the live loader and gains defaults (6.624562ms)
✔ ensureCreatureMemory is additive and idempotent (0.298573ms)
✔ current save round-trips through encode/decode and keeps creature memory (1.593377ms)
✔ backup rotation is restorable and checksummed (live: player picks, bad main kept aside) (6.853449ms)
[XDruid defect] {
  t: 1797855655503,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:62:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655507,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655508,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855655508,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855655512,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:100:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
✔ a clean load says so (9.253111ms)
✔ a bad main save falls back to a backup and tells the player (4.599985ms)
✔ when main and both backups are bad, every one is kept and the player is told (4.415131ms)
✔ a later bad load does not overwrite evidence quarantined earlier (3.450591ms)
✔ no save at all is a fresh start, not an error (0.185529ms)
✔ a bad copy at load is logged once with its key, a clean round trip logs nothing (3.358597ms)
[XDruid defect] {
  t: 1797855655467,
  message: 'forwarded',
  stack: 'Error: forwarded\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/telemetry.test.ts:40:12)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.start (node:internal/test_runner/test:1262:17)\n' +
    '    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)',
  stateSnapshot: undefined,
  context: 'telemetry-unit',
  path: undefined
}
✔ opted-in player: zero network calls from timer flush, 40+ buffer flush, session end and the errorLog forward (2.961541ms)
✔ opt-in state and local events persist as before (0.383883ms)
✔ the notice is plain, the /telemetry page and the title page use it, and 'No personal data' is gone (2.652489ms)
✔ a drag snaps to the 8px grid (0.722679ms)
✔ an order names the square and the note (0.447297ms)
▶ callTool failure memo
  ✔ replays an identical failure within the memo window without refetching (4.120997ms)
  ✔ keys by token identity so a reminted token shares the memo entry (1.261904ms)
  ✔ sweeps expired entries on write so unique keys do not accumulate (2.484364ms)
  ✔ never memoizes login-required 401s (1.26738ms)
✔ callTool failure memo (10.340804ms)
▶ callTool in the workspace preview vs deployed
  ✔ returns pending (no loginRequired) when the preview has no token yet (1.331295ms)
  ✔ returns a plain error (no sign-in CTA) when a deployed app has no token (0.611928ms)
  ✔ treats a gate 401 in the preview as pending and parks the rejected token (1.338506ms)
  ✔ keeps loginRequired for a gate 401 on a deployed app (0.749552ms)
✔ callTool in the workspace preview vs deployed (4.430329ms)
▶ callTool
  ✔ resolves ok:false for non-serializable args instead of rejecting (0.455498ms)
✔ callTool (0.572352ms)
▶ isLoginRequired
  ✔ is true only for login-required failures (0.169094ms)
✔ isLoginRequired (0.237187ms)
▶ redirectToLoginIfRequired
  ✔ no-ops when login is not required (0.363953ms)
  ✔ navigates to the server-built loginUrl in the browser (0.135198ms)
  ✔ opens a new tab instead of navigating when framed (0.105463ms)
  ✔ falls back to navigation when framed and the popup is blocked (0.085272ms)
  ✔ returns false when the result has no loginUrl (0.250694ms)
  ✔ returns false on the server (no window) (0.084156ms)
✔ redirectToLoginIfRequired (1.229009ms)
▶ GoogleCalendarTools
  ✔ does not expose a list_events name (0.068635ms)
✔ GoogleCalendarTools (0.127732ms)
▶ classifyCallToolError
  ✔ returns null for successful results (0.147028ms)
  ✔ classifies a pending preview token as pending before any other kind (0.090741ms)
  ✔ classifies a deployed missing token as error, not a login CTA (0.084115ms)
  ✔ classifies gate loginRequired without a missing-token message as login (0.05472ms)
  ✔ classifies not_connected and failed_precondition (0.28124ms)
  ✔ classifies scope_denied without claiming a missing grant (0.182735ms)
  ✔ classifies access_denied (0.49714ms)
  ✔ falls back to a generic error with the raw message (0.124405ms)
✔ classifyCallToolError (1.697837ms)
▶ readinessProbeDelayMs
  ✔ backs off through the schedule and then holds the last delay (1.10188ms)
  ✔ clamps a negative attempt to the first delay (0.142022ms)
✔ readinessProbeDelayMs (2.220472ms)
▶ readinessProbeExhausted
  ✔ gives up only once the total wait budget has elapsed (0.135438ms)
✔ readinessProbeExhausted (0.262086ms)
▶ verifyGateIdentityToken
  ✔ returns the identity for a valid token (12.815263ms)
  ✔ omits optional claims as nulls (2.661194ms)
  ✔ rejects a wrong audience (5.618664ms)
  ✔ rejects a wrong issuer (4.965958ms)
  ✔ rejects an expired token (4.885097ms)
  ✔ rejects a token without exp (1.774171ms)
  ✔ rejects a token signed by a different key with the same kid (1.378654ms)
  ✔ refetches the JWKS when the kid rotates (2.643132ms)
✔ verifyGateIdentityToken (38.776733ms)
▶ gateIdentityFromHeaders
  ✔ verifies the header token end to end and fails closed without it (24.257316ms)
  ✔ activates on a deployed-shaped request without GROK_GATE_ORIGIN (1.695373ms)
  ✔ verifies a preview-audience token with no gate env vars via the loopback default (3.360518ms)
  ✔ rejects a wrong-issuer token in the loopback default mode (1.44042ms)
  ✔ verifies a preview-audience token when only GROK_GATE_ORIGIN is set (2.624934ms)
  ✔ rejects a preview-audience token when GROK_PROJECT_ID is set (1.151994ms)
  ✔ rejects an app-audience token in preview mode (1.247224ms)
✔ gateIdentityFromHeaders (36.684115ms)
▶ gateIdentityEnabled
  ✔ is enabled by default with no gate env vars (0.121976ms)
  ✔ is disabled when VITE_AUTH_ENABLED is false (0.063392ms)
✔ gateIdentityEnabled (0.270056ms)
▶ gateTokenAudience
  ✔ pins app:<id> when GROK_PROJECT_ID is set, even alongside GROK_GATE_ORIGIN (0.080052ms)
  ✔ pins preview when GROK_PROJECT_ID is unset (0.043945ms)
✔ gateTokenAudience (0.191839ms)
▶ gateIdentityUserInfo
  ✔ falls back to a synthetic email and name for sub-only claims (0.117769ms)
  ✔ keeps real claims, lowercasing the email and marking it verified (0.05993ms)
✔ gateIdentityUserInfo (0.240393ms)
▶ sessionBoundToGateIdentity
  ✔ keeps the session when it is bound to the same gate sub (0.106289ms)
  ✔ rotates when the session belongs to a different gate sub (0.037287ms)
  ✔ rotates when the session user has no gate-bound account (0.034168ms)
✔ sessionBoundToGateIdentity (0.250649ms)
▶ resolveSignInGateState
  ✔ is pending while the session check is in flight, user or not (0.593238ms)
  ✔ is signed_in once a user is present (0.121276ms)
  ✔ is signed_out only after the check resolved with no user (0.09613ms)
✔ resolveSignInGateState (1.827962ms)
✔ no DSN means Sentry stays off (0.750777ms)
✔ a malformed DSN is ignored instead of crashing the SDK (0.188588ms)
✔ a valid DSN turns it on with no personal data and no tracing (0.24951ms)
✔ environment and release can be set explicitly (0.150569ms)
ℹ tests 260
ℹ suites 17
ℹ pass 260
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3989.602786 exit 0, 195 pass / 0 fail and 260 pass / 0 fail; read-only ✔ each tier boundary hour maps back from its time exactly or within float noise (0.769982ms)
✔ clock label reads the boundary minute, never one minute early (0.203945ms)
✔ night flag flips at 8 PM and not before (0.21124ms)
✔ the 0.999 time cap reads 9:59 PM, inside the night tier (0.136197ms)
✔ clock state round-trips at morning (time 0.08) (4.945433ms)
✔ clock state round-trips at noon (time 0.375) (1.109258ms)
✔ clock state round-trips at dusk (time 0.6875) (0.907063ms)
✔ clock state round-trips at night onset (time 0.875) (0.899997ms)
✔ clock state round-trips at cap (time 0.999) (1.145159ms)
✔ clock state round-trips after a stepped day rollover (589.468116ms)
✔ one in-game day is DAY_LEN real seconds from 6 AM to 10 PM (0.797811ms)
✔ night begins exactly at 8 PM (time 0.875) (0.177412ms)
✔ clock label reads morning, noon and the cap (0.118986ms)
✔ a new game starts on day 1 at 7:16 AM with the clock at zero (0.823457ms)
✔ step advances time by dt / DAY_LEN and the real clock by dt (9.607813ms)
✔ step clamps dt to 0.05 so a long frame cannot skip a tier (3.467741ms)
[XDruid defect] {
  t: 1797855659164,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.migration.test.ts:91:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
✔ historical v1 baseline (pre-memory) loads losslessly through the live loader and gains defaults (13.712479ms)
✔ ensureCreatureMemory is additive and idempotent (0.316487ms)
✔ current save round-trips through encode/decode and keeps creature memory (2.813785ms)
✔ backup rotation is restorable and checksummed (live: player picks, bad main kept aside) (5.788572ms)
[XDruid defect] {
  t: 1797855659170,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:62:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855659174,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
[XDruid defect] {
  t: 1797855659174,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak1',
  path: undefined
}
[XDruid defect] {
  t: 1797855659175,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:83:13)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2.bak2',
  path: undefined
}
[XDruid defect] {
  t: 1797855659179,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/clock-tier-simulator/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/clock-tier-simulator/src/game/save.test.ts:100:3)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.processPendingSubtests (node:internal/test_runner/test:974:18)\n' +
    '    at Test.postRun (node:internal/test_runner/test:1542:19)\n' +
    '    at Test.run (node:internal/test_runner/test:1467:12)\n' +
    '    at async Test.processPendingSubtests (node:internal/test_runner/test:974:7)',
  stateSnapshot: undefined,
  context: 'readSave:assay-homestead-v2',
  path: undefined
}
✔ a clean load says so (7.27572ms)
✔ a bad main save falls back to a backup and tells the player (4.138678ms)
✔ when main and both backups are bad, every one is kept and the player is told (4.424248ms)
✔ a later bad load does not overwrite evidence quarantined earlier (3.059658ms)
✔ no save at all is a fresh start, not an error (0.191048ms)
✔ a bad copy at load is logged once with its key, a clean round trip logs nothing (3.200806ms)
ℹ tests 26
ℹ suites 0
ℹ pass 26
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 810.576804 exit 0, 26 pass / 0 fail (clock state round-trips through the save format); src/routes/changelog.tsx(134,10): error TS1003: Identifier expected.
src/routes/changelog.tsx(134,235): error TS1382: Unexpected token. Did you mean `{'>'}` or `&gt;`? exit 2, 2 errors, both src/routes/changelog.tsx:134 (TS1003, TS1382; DEF-CTS-MAIN-TSC-001, unchanged on main aac6672), none in src/game.
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, birdsong-tiers md5 9e9ac1c0, live "match"); guard checks exit 3 x2; seed-sweep exit 0 md5 4cb15680 x4; npm test exit 0 (195 + 260 pass, 0 fail); clock/save tests 26/26   Next increment: verifier review of CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; add headless clock-tier probe for another clock-driven subsystem (e.g., skyWash / toll-bell or night-bed / survival-drain clock tiers); audio owner ruling on DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, and birdsong-tiers byte-identical vs 20261220, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: c7ca17e68502bed7aa1052a2fbf9c26b57af1ed7 bot/clock-tier-simulator/daily 07:21 ET (plain fast-forward push e631656..c7ca17e; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-22 07:27 ET, run 18
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (221 lines); earlier records in this file (runs 1-17); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/seed-sweep.sh, sim/clock-tier-sim.ts, sim/birdsong-tiers.ts, sim/live-clock-check.mjs, src/game/content.ts, src/game/logic.ts, src/game/draw.ts, src/game/audio.ts, src/game/clock.test.ts, src/game/clock-boundary.test.ts, package.json. origin/main 08c025370bff9c303c6425e3f8b1cd2dc9624fdf after git fetch (new since run 17: 08c0253 CHANGELOG-018, touching src/routes/changelog.tsx +9 only, nothing in src/game). Remote bot heads via git fetch: art-technical-artist 7f46330, audio-lead 56b6673, clock-tier-simulator c7ca17e, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 1ff86b2. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: headless night-bed & dawn-rollover clock-tier probe + contract tests (CLOCK-NIGHTBED-TIERS-001) plus seed-7151 daily pass on main 08c0253 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily, merged github/main 08c0253 as 89af190, exit 0)
- Pillar: autonomy (verifies night-onset rest errand & bed-walk timing), persistence (verifies sleep uiEvent.save & dawn rollover to 6:48 AM), readability (locks night tiredness face threshold at stamina < 48 vs day < 32), survival
- Work done: Read all four locations and verified zero drift on baseline seed-7151 daily pass (bash sim/daily-pass.sh 20261222 20261221 sim/live/routes-BuT8CCZ0.js, exit 0 "clean") and seed-sweep (bash sim/seed-sweep.sh 20261222, exit 0 "seed-independent", 15 transitions md5 4cb15680 across seeds 7151, 1, 42, 99991). Added read-only headless probe sim/night-bed-tiers.ts (tracking night onset at content.ts:2513, autonomous bed walk to (118,70) at logic.ts:2641-2666, sleepNow/rollDay wake to 0.05 = 6:48 AM at logic.ts:1354-1365 & 1880-1884, uiEvent.save flag, and 0.999 time-cap avoidance), generated baseline sim/out/night-bed-tiers-20261222.txt (exit 0, md5 159c9ca7f749a3def256c2fba35c5425: nightOnsets=3 sleepRolls=3 maxTravelSec=5.45 timeCapHits=0 nonNightRolls=0 badWakeTimes=0 missingSaveEvents=0; identical summary across seeds 7151, 1, 42, 99991). Added src/game/clock-nightbed.test.ts (4 tests locking night onset rest errand, bed sleep rollover + save event, pre-night non-sleep guard, and night tiredness face threshold at logic.ts:3682) and wired it into package.json npm test. Updated docs/DRUIDI_DEFECTS.md (DEF-CTS-MAIN-TSC-001 line shifted +9 from 134 to 143 on main 08c0253) and docs/DRUIDI_SURVIVAL_DESIGN.md. No tuning changed, no save-data changes, east house untouched.
- Tests: bash sim/daily-pass.sh 20261222 20261221 sim/live/routes-BuT8CCZ0.js -> exit 0 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, birdsong-tiers md5 9e9ac1c0, all no drift vs 20261221; live routes-BuT8CCZ0.js result: match); bash sim/seed-sweep.sh 20261222 -> exit 0 (seed-independent, 15 transitions, md5 4cb15680 x4); node --experimental-strip-types sim/night-bed-tiers.ts 7151 2880 0.05 -> exit 0 (md5 159c9ca7, 3/3 sleep rolls, maxTravelSec=5.45, 0 cap hits); node --experimental-strip-types --test src/game/clock*.test.ts src/game/save*.test.ts -> exit 0 (32/32 pass, 0 fail); npm test -> exit 0 (195 + 264 pass, 0 fail); npx tsc --noEmit -> exit 2 (2 errors in src/routes/changelog.tsx:143, DEF-CTS-MAIN-TSC-001, 0 errors in src/game).
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, birdsong-tiers md5 9e9ac1c0, live "match"); seed-sweep exit 0 md5 4cb15680 x4; night-bed-tiers exit 0 md5 159c9ca7 (3/3 sleep rolls, maxTravelSec=5.45, 0 cap hits); clock+save tests 32/32 pass; npm test exit 0 (195 + 264 pass, 0 fail)   Next increment: fold night-bed-tiers baseline diff into sim/daily-pass.sh (CLOCK-NIGHTBED-PASS-001); verifier review of CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; audio owner ruling on DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, and birdsong-tiers byte-identical vs 20261221, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: 7d3187a6da51468bd37092d35449a15b76b58fce bot/clock-tier-simulator/daily 07:28 ET (plain fast-forward push c7ca17e..7d3187a; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-23 07:21 ET, run 19
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (221 lines); earlier records in this file (runs 1-18); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (35 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/seed-sweep.sh, sim/night-bed-tiers.ts, src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517), src/game/logic.ts (sleepNow:1354, rollDay:1880, time advance:2396, night bed walk:2641-2649, tired face:3682). origin/main d3e70c1ba3d8e2985ab494bddc73e52353b25b2c after git fetch (new since run 18: d3e70c1 CHANGELOG-019, touching src/routes/changelog.tsx +9 only, nothing in src/game). Remote bot heads via git fetch: art-technical-artist 7f46330, audio-lead ae03199, clock-tier-simulator 7d3187a, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 9cc52da. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: fold night-bed-tiers baseline diff into sim/daily-pass.sh (CLOCK-NIGHTBED-PASS-001) plus seed-7151 daily pass on main d3e70c1 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily, merged github/main d3e70c1 as f9985b1, exit 0)
- Pillar: autonomy (locks daily regression guard on night-onset bed-walk & sleep rollover), persistence (locks daily guard on sleep uiEvent.save & dawn rollover), readability (locks daily guard on night tiredness & tier timings), survival
- Work done: Read all four locations and verified zero drift on baseline seed-7151 daily pass, seed-sweep, and night-bed-tiers before editing. Folded sim/night-bed-tiers.ts (seed 7151, 2880 real s, dt 0.05) into sim/daily-pass.sh as a fifth baseline-guarded diff (exit 3 on missing baseline, exit 1 on drift, exit 2 on sim failure). Verified syntax (bash -n exit 0), missing-baseline guard (baseline 20261221 -> exit 3 "night-bed-tiers: BASELINE MISSING"), and clean full daily pass vs 20261222 (exit 0 "clean": day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0; live routes-BuT8CCZ0.js result: match). Verified clock/save round-trip tests (32/32 pass) and full npm test (195 + 264 pass, 0 fail). Updated docs/DRUIDI_DEFECTS.md (logged CLOCK-NIGHTBED-PASS-001 and DEF-CTS-MAIN-TSC-001 line shift +9 from 143 to 152 on main d3e70c1) and docs/DRUIDI_SURVIVAL_DESIGN.md. No tuning changed, no save-data changes, east house untouched.
- Tests: bash -n sim/daily-pass.sh -> exit 0; bash sim/daily-pass.sh 20261223 20261221 sim/live/routes-BuT8CCZ0.js -> exit 3 (missing night-bed-tiers baseline guard); bash sim/daily-pass.sh 20261223 20261222 sim/live/routes-BuT8CCZ0.js -> exit 0 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0, all no drift vs 20261222; live routes-BuT8CCZ0.js result: match); bash sim/seed-sweep.sh 20261223 -> exit 0 (seed-independent, 15 transitions, md5 4cb15680 x4); node --experimental-strip-types --test src/game/clock*.test.ts src/game/save*.test.ts -> exit 0 (32/32 pass, 0 fail); npm test -> exit 0 (195 + 264 pass, 0 fail); npx tsc --noEmit -> exit 2 (2 errors in src/routes/changelog.tsx:152, DEF-CTS-MAIN-TSC-001, 0 errors in src/game).
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0, live "match"); missing-baseline guard exit 3; seed-sweep exit 0 md5 4cb15680 x4; clock+save tests 32/32 pass; npm test exit 0 (195 + 264 pass, 0 fail)   Next increment: headless cow/goat night-silence boundary probe + contract tests (cowsound.ts:33 & goatsound.ts:34 hourOf >= 20 gate, CLOCK-LIVESTOCK-NIGHT-001); verifier review of CLOCK-NIGHTBED-PASS-001, CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; audio owner ruling on DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, birdsong-tiers, and night-bed-tiers byte-identical vs 20261222, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Main type-check break still open (outside lane, not changed).
- Pushed: a2823465a1cbd7a2ece57512028f71a810617bbf bot/clock-tier-simulator/daily 07:21 ET (plain fast-forward push 7d3187a..a282346; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-24 07:23 ET, run 20
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines); earlier records in this file (runs 1-19); clone docs/SYSTEM_MAPS.md (77 lines), docs/ARCHITECTURE.md (49 lines), docs/PERFORMANCE.md (34 lines), docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/night-bed-tiers.ts, src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517), src/game/logic.ts (time advance:2396, wing===0 audio block:2404-2415, tickCow:2413, tickGoat:2414), src/game/cowsound.ts (storm:32, hourOf>=20:33, wing!==2:35), src/game/goatsound.ts (storm:33, hourOf>=20:34), package.json. origin/main c74c254a32ca8f490308bc5fdfd3f014fdd7f6e5 after git fetch (4 new commits since run 19: 4c29b54 CHANGELOG-020 touching src/routes/changelog.tsx +9, a1959ef PERF-002, 4f78e38 PERF-002 DOC_FRESHNESS, c74c254 PIPELINE-006; nothing in src/game). Remote bot heads via git fetch: art-technical-artist 7f46330, audio-lead 23fabf7, clock-tier-simulator a282346, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 683e612. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: headless cow/goat night-silence boundary probe + contract tests (CLOCK-LIVESTOCK-NIGHT-001) plus seed-7151 daily pass on main c74c254 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily, merged github/main c74c254 as 7ce9979, exit 0)
- Pillar: readability (locks 8:00 PM audible night-silence boundary at hourOf >= 20 for cow & goat), autonomy (verifies livestock night silence across autonomous 3-day span), survival
- Work done: Read all four locations and verified zero drift on standing seed-7151 daily pass (bash sim/daily-pass.sh 20261224 20261223 sim/live/routes-BuT8CCZ0.js, exit 0 "clean") and seed-sweep (bash sim/seed-sweep.sh 20261224, exit 0 "seed-independent", 15 transitions md5 4cb15680 x4). Added read-only headless probe sim/livestock-night.ts (3 passes: homestead-3d 2880s auto=true, homestead-fullday 960s auto=false with 120.00s in night, cow-direct-fullday 960s wing=2 with 120.00s in night), generated baseline sim/out/livestock-night-20261224.txt (exit 0, md5 3667a5b9a79a4ee2b9dd3ab89ee283e4; 0 nightViolations and 0 stormViolations across seeds 7151, 1, 42, 99991). Discovered and filed DEF-CTS-COW-UNREACHABLE-001: logic.ts:2404 gates tickCow(s) (line 2413) to wing === 0 while cowsound.ts:35 returns unless wing === 2, making tickCow(s) unreachable in step() (0 moos in step() runs). Added 4 contract tests in src/game/clock-livestock-night.test.ts locking cowsound.ts:32-35 and goatsound.ts:33-34 gates and wired into package.json npm test. Updated docs/DRUIDI_DEFECTS.md (new DEF-CTS-COW-UNREACHABLE-001; DEF-CTS-MAIN-TSC-001 shifted +9 from 152 to 161 on main c74c254) and docs/DRUIDI_SURVIVAL_DESIGN.md. No tuning changed, no save-data changes, east house untouched.
- Tests: bash sim/daily-pass.sh 20261224 20261223 sim/live/routes-BuT8CCZ0.js -> exit 0 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0, all no drift vs 20261223; live routes-BuT8CCZ0.js result: match); bash sim/seed-sweep.sh 20261224 -> exit 0 (seed-independent, 15 transitions, md5 4cb15680 x4); node --experimental-strip-types sim/livestock-night.ts 7151 2880 0.05 -> exit 0 (md5 3667a5b9a79a4ee2b9dd3ab89ee283e4, nightViolations=0, stormViolations=0; seeds 1, 42, 99991 also exit 0 with 0 violations); node --experimental-strip-types --test src/game/clock*.test.ts src/game/save*.test.ts -> exit 0 (36/36 pass, 0 fail); npm test -> exit 0 (195 + 268 pass, 0 fail); npx tsc --noEmit -> exit 2 (2 errors in src/routes/changelog.tsx:161, DEF-CTS-MAIN-TSC-001, 0 errors in src/game).
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0, live "match"); seed-sweep exit 0 md5 4cb15680 x4; livestock-night exit 0 md5 3667a5b9 (0 night/storm violations across 4 seeds); clock+save tests 36/36 pass; npm test exit 0 (195 + 268 pass, 0 fail)   Next increment: fold sim/livestock-night.ts baseline diff into sim/daily-pass.sh (CLOCK-LIVESTOCK-PASS-001); verifier review of CLOCK-LIVESTOCK-NIGHT-001, CLOCK-NIGHTBED-PASS-001, CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; audio/logic owner ruling on DEF-CTS-COW-UNREACHABLE-001 and DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, birdsong-tiers, and night-bed-tiers byte-identical vs 20261223, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. New unreachable-audio defect DEF-CTS-COW-UNREACHABLE-001 filed for audio/logic owner; main type-check break DEF-CTS-MAIN-TSC-001 still open (outside lane, not changed).
- Pushed: 005520774ba611bf8befb843a5d5fec61e82f6de bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push a282346..0055207; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-25 07:19 ET, run 21
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (221 lines); earlier records in this file (runs 1-20); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (48 lines), docs/DRUIDI_SURVIVAL_DESIGN.md (95 lines), docs/DRUIDI_DEFECTS.md, sim/daily-pass.sh, sim/livestock-night.ts, src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517), src/game/logic.ts (time advance:2396, wing===0 audio block:2404, tickCow:2413, tickGoat:2414), src/game/cowsound.ts (storm:32, hourOf>=20:33, wing!==2:35), src/game/goatsound.ts (storm:33, hourOf>=20:34). origin/main c74c254a32ca8f490308bc5fdfd3f014fdd7f6e5 after git fetch (0 new commits since run 20). Remote bot heads via git fetch: art-technical-artist 7f46330, audio-lead 502b213, clock-tier-simulator 0055207, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner e831a89. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: fold sim/livestock-night.ts baseline diff and missing-baseline guard into sim/daily-pass.sh (CLOCK-LIVESTOCK-PASS-001) plus seed-7151 daily pass on main c74c254 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (automates daily regression guard on 8:00 PM cow/goat night-silence boundary), autonomy (checks livestock night silence in every standing daily pass), persistence (read-only save round-trip verified)
- Work done: Read all four locations; confirmed origin/main unchanged at c74c254 and live bundles unchanged since 2026-12-11. Updated sim/daily-pass.sh to run sim/livestock-night.ts (seed 7151, 2880s, dt 0.05), diff against previous baseline, and fail with exit 3 if baseline is missing. Ran standing daily pass (bash sim/daily-pass.sh 20261225 20261224 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean"; day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, livestock-night md5 3667a5b9, birdsong-tiers md5 9e9ac1c0, live "match"), missing-baseline guard check (bash sim/daily-pass.sh 20261225 20261223 sim/live/routes-BuT8CCZ0.js -> exit 3 "livestock-night: BASELINE MISSING"), and seed-sweep (bash sim/seed-sweep.sh 20261225 -> exit 0 "seed-independent", 15 transitions md5 4cb15680 x4). Re-checked npx tsc --noEmit (exit 2, 2 errors at src/routes/changelog.tsx:161, DEF-CTS-MAIN-TSC-001 unchanged, none in src/game). Appended records to docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, and docs/daily/clock-tier-simulator_DAILY.md (timestamped .bak first). No tuning changed, no save-data changes, east house untouched.
- Tests: node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (32/32 pass, 0 fail); npm test -> exit 0 (195 + 268 pass, 0 fail); bash sim/daily-pass.sh 20261225 20261224 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean"; bash sim/seed-sweep.sh 20261225 -> exit 0 "seed-independent"
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, livestock-night md5 3667a5b9, birdsong-tiers md5 9e9ac1c0, live "match"); missing-baseline guard vs 20261223 exit 3; seed-sweep exit 0 md5 4cb15680 x4; clock+save tests 32/32 pass; npm test exit 0 (195 + 268 pass, 0 fail)   Next increment: add headless probe for remaining clock-gated sound/ambient or lighting/sky tier boundaries (e.g. firefly/cricket/owl or sky-tint transition boundaries in src/game/) if present; verifier review of CLOCK-LIVESTOCK-PASS-001, CLOCK-LIVESTOCK-NIGHT-001, CLOCK-NIGHTBED-PASS-001, CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; audio/logic owner ruling on DEF-CTS-COW-UNREACHABLE-001 and DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, birdsong-tiers, night-bed-tiers, and livestock-night byte-identical vs 20261224, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged (DEF-CTS-MAIN-TSC-001 outside lane, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001).
- Pushed: 0a96be11e60e466dedc73a6519e369fa128818c8 bot/clock-tier-simulator/daily 07:20 ET (plain fast-forward push 0055207..0a96be1; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)
## clock-tier-simulator daily 2026-12-26 07:23 ET, run 22
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (221 lines); earlier records in this file (runs 1-21); clone docs/SYSTEM_MAPS.md (78 lines), docs/ARCHITECTURE.md (50 lines), docs/PERFORMANCE.md (48 lines), docs/DRUIDI_SURVIVAL_DESIGN.md (101 lines), docs/DRUIDI_DEFECTS.md (1040 lines), sim/daily-pass.sh, sim/clock-tier-sim.ts, sim/livestock-night.ts, src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517), src/game/logic.ts (time advance:2396, rollDay:1880), src/game/audio.ts (heavyWind:108-112, tollHour:965-982), src/game/draw.ts (skyWash:2972-2978, drawVimanaTone:2980-2995), src/components/AssayGame.tsx (heavyWind/tollHour call sites:935-937), package.json. origin/main 6025ffb after git fetch (4 new commits since run 21: 8cfdb60 CHANGELOG-021, 0395601 PROCESS-011, 8c8b442 REL-004, 6025ffb REL-004; none in src/game). Remote bot heads via git fetch: art-technical-artist 7f46330, audio-lead 8208eb4, clock-tier-simulator 0a96be1, contract-to-engine-coder 9c5e16f, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 67ae93f. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js (md5 a1d38b8d9a2e103b5e129044f1f7a449), routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20), styles-pt9SUkOJ.css (md5 dd526dea685c29c73b5281c1298d4785), unchanged since 2026-12-11. Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: headless heavyWind and tollHour clock-tier probe + contract tests (CLOCK-WIND-TOLL-001) plus seed-7151 daily pass on main 6025ffb (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (locks hour-toll bell marks 1/2/3 and heavyWind gust threshold/phase against silent drift), autonomy (headless deterministic 3-day probe verifies zero throws and seed-independence), persistence (read-only save round-trip verified)
- Work done: Read all four locations; merged github/main (6025ffb, 4 doc/changelog commits, no src/game changes) cleanly into bot/clock-tier-simulator/daily (2877291); confirmed live bundles unchanged since 2026-12-11. Added read-only headless probe sim/wind-toll-tiers.ts (seed 7151, 2880s, dt 0.05 -> exit 0, md5 915d0aa3e7c3b173905cc81aad3ed6ec; toll: 10 strikes, 0 throws, byDay {"1":2,"2":3,"3":3,"4":2}; wind: 8 gust windows, 1193.30s active, maxWind 1.0000, 0 range violations; body md5 3c623a9f identical across seeds 7151, 1, 42, 99991) and 4 contract tests in src/game/clock-wind-toll.test.ts wired into package.json npm test. Ran standing daily pass (bash sim/daily-pass.sh 20261226 20261225 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean"; day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, livestock-night md5 3667a5b9, birdsong-tiers md5 9e9ac1c0, live "match") and seed-sweep (bash sim/seed-sweep.sh 20261226 -> exit 0 "seed-independent", 15 transitions md5 4cb15680 x4). Re-checked npx tsc --noEmit (exit 2, 2 errors at src/routes/changelog.tsx:170 — shifted +9 lines from 161 after CHANGELOG-021, DEF-CTS-MAIN-TSC-001 unchanged, none in src/game). Appended records to docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md, and /workspace/druidi/docs/daily/clock-tier-simulator_DAILY.md (timestamped .bak first). No tuning changed, no save-data changes, east house untouched.
- Tests: node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (36/36 pass, 0 fail); npm test -> exit 0 (195 + 272 pass, 0 fail); node --experimental-strip-types sim/wind-toll-tiers.ts 7151 2880 0.05 -> exit 0 (md5 915d0aa3); bash sim/daily-pass.sh 20261226 20261225 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean"; bash sim/seed-sweep.sh 20261226 -> exit 0 "seed-independent"
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, livestock-night md5 3667a5b9, birdsong-tiers md5 9e9ac1c0, live "match"); wind-toll-tiers exit 0 md5 915d0aa3 (toll 10 strikes / 0 throws, wind 8 gust windows / 0 range violations, seed-independent body md5 3c623a9f x4); seed-sweep exit 0 md5 4cb15680 x4; clock+save tests 36/36 pass; npm test exit 0 (195 + 272 pass, 0 fail)   Next increment: fold sim/wind-toll-tiers.ts baseline diff and missing-baseline guard into sim/daily-pass.sh (CLOCK-WIND-TOLL-PASS-001); verifier review of CLOCK-WIND-TOLL-001, CLOCK-LIVESTOCK-PASS-001, CLOCK-LIVESTOCK-NIGHT-001, CLOCK-NIGHTBED-PASS-001, CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, and CLOCK-ROOSTER-OVER3-001; audio/logic owner ruling on DEF-CTS-COW-UNREACHABLE-001 and DEF-CTS-ROOSTER-OVER3-001; rulings still needed on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001; changelog owner on DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (day, multiday, rooster-crows, birdsong-tiers, night-bed-tiers, and livestock-night byte-identical vs 20261225, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged (DEF-CTS-MAIN-TSC-001 shifted to changelog.tsx:170 outside lane, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001).
- Pushed: e635125c233452c8f9853cb00e89414ff968be68 bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push 0a96be1..e635125; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)
## clock-tier-simulator daily 2026-12-27 07:24 ET, run 23
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines by wc -l, mtime 2026-12-13 13:29, content unchanged; run 22's "221 lines" was a count difference, not an edit); earlier records in this file (runs 1-22); clone docs/DRUIDI_SURVIVAL_DESIGN.md (108 lines), sim/daily-pass.sh, sim/wind-toll-tiers.ts, src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517). origin/main 6025ffb after git fetch (unchanged since run 22; no src/game changes). Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead 25c9210, clock-tier-simulator e635125, contract-to-engine-coder b298b98, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 43ec79b. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: curl HTTP 200 (pack files not used by this lane).
- Slice: fold wind-toll-tiers probe into the standing daily pass with missing-baseline guard (CLOCK-WIND-TOLL-PASS-001), plus seed-7151 daily pass on main 6025ffb (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (hour-toll bell marks and heavyWind gust windows now drift-checked every day), autonomy (deterministic headless guard runs unattended), persistence (read-only save round-trip verified)
- Work done: Edited sim/daily-pass.sh only (5 insertions, 4 deletions): wind-toll-tiers added to the baseline-missing guard loop, run step (node --experimental-strip-types sim/wind-toll-tiers.ts 7151 2880 0.05) and drift-diff loop. Missing-baseline guard check: bash sim/daily-pass.sh 20261227 20261225 -> exit 3 "wind-toll-tiers: BASELINE MISSING sim/out/wind-toll-tiers-20261225.txt" (expected: probe began 20261226). Daily pass: bash sim/daily-pass.sh 20261227 20261226 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean". Seed sweep: bash sim/seed-sweep.sh 20261227 -> exit 0 "seed-independent". No tuning changed, no save-data changes, no game code touched, east house untouched. No new gaps, so no new DRUIDI_DEFECTS.md lines.
- Tests: node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0; npm test -> exit 0 (195/195 + 272/272 pass, 0 fail); bash sim/daily-pass.sh 20261227 20261226 sim/live/routes-BuT8CCZ0.js -> exit 0 "clean"; bash sim/seed-sweep.sh 20261227 -> exit 0
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, livestock-night md5 3667a5b9, wind-toll-tiers md5 915d0aa3, birdsong-tiers md5 9e9ac1c0, all no drift vs 20261226; live "result: match"); missing-baseline guard vs 20261225 exit 3; seed-sweep exit 0, 15 transitions md5 4cb15680 x4 seeds (7151, 1, 42, 99991); npm test exit 0 (195 + 272 pass, 0 fail)   Next increment: headless probe for any remaining clock-gated sky or lighting tier boundaries in src/game/draw.ts (skyWash:2972-2978) with tests; verifier review of CLOCK-WIND-TOLL-PASS-001, CLOCK-WIND-TOLL-001, CLOCK-LIVESTOCK-PASS-001, CLOCK-LIVESTOCK-NIGHT-001, CLOCK-NIGHTBED-PASS-001, CLOCK-NIGHTBED-TIERS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-BIRDSONG-TIERS-001, CLOCK-ROOSTER-OVER3-001; owner rulings still needed on DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all seven sim outputs byte-identical vs 20261226, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged (DEF-CTS-MAIN-TSC-001 outside lane, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001).
- Pushed: f4e2726b6047c5d9f91e250732a74de6c717119a bot/clock-tier-simulator/daily 07:24 ET (plain fast-forward push e635125..f4e2726; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits (2 word matches for "nitro" were vite/nitro server test-output lines, not secrets), not force, not main, no pack or stockpile files)
## clock-tier-simulator daily 2026-12-28 07:23 ET, run 24
- Window: slot 07:15, record due by 08:14
- Inputs read: contract via git show cos/doc-copy-fixes-20261203 (157 lines); working-copy contract (220 lines, mtime 2026-12-13 13:29); origin/main 111d660 (de6b127 changelog + 111d660 contract docs since 6025ffb; no src/game changes); https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js; Farm Life pack listing HTTP 200
- Slice: headless skyWash sky-tint tier probe (src/game/draw.ts:2972-2978) - in progress
- Status: In progress   Evidence: early marker; final record follows   Next increment: final record below
## clock-tier-simulator daily 2026-12-28 07:34 ET, run 24
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-23); clone docs/DRUIDI_SURVIVAL_DESIGN.md (113 lines), docs/SYSTEM_MAPS.md:68, sim/daily-pass.sh, src/game/draw.ts (skyWash:2972-2978, uses at 2981 and 5863), src/game/content.ts (DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517), src/game/logic.ts:2396 (time cap 0.999). origin/main 111d660 after git fetch (new since 6025ffb: de6b127 changelog.tsx +9, 111d660 contract docs; no src/game changes). Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead f612a5d, clock-tier-simulator f4e2726, contract-to-engine-coder 8853e11, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 0e5a460. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged, routes md5 3130d48b). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack HTTP 200 (pack files not used by this lane).
- Slice: headless skyWash sky-tint tier probe + contract tests (CLOCK-SKYWASH-001), plus seed-7151 daily pass on main 111d660 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (the sky tint that tells the player dawn, dusk and night is now drift-checked against the clock), autonomy (deterministic headless probe), persistence (read-only save round-trip verified)
- Work done: Added sim/skywash-extract.ts (reads the unexported skyWash from draw.ts source text, no game code changed), sim/sky-wash-tiers.ts and src/game/clock-skywash.test.ts. node --experimental-strip-types sim/sky-wash-tiers.ts 7151 2880 0.05 -> exit 0, md5 45880f1a3c7021821776bf3a50a75fe3 (rerun byte-identical): 13 transitions (dawn->none 8:00 AM, none->dusk 5:00 PM, dusk->night 8:00 PM each day; night->dawn at 6:48 AM wake x3), missingTiers=none, rangeViolations=0, unknownTone=0, nightVsIsNightMismatch=0, alpha jump 0.0000 at 8:00/17:00/20:00, maxAlpha 0.2954, wake jumps 0.2954 -> 0.1320. Gap filed in clone DRUIDI_DEFECTS.md: DEF-CTS-SKYWASH-CAP-001 (Proposed) - night cap 0.62 at draw.ts:2977 first reached at hour 22.0000 but time caps at hour 21.984 (logic.ts:2396), so the cap never applies. No tuning changed, no save-data changes, east house untouched.
- Tests: node --test --experimental-strip-types src/game/clock-skywash.test.ts -> exit 0 (4/4 pass); node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass); npm test -> exit 0 (195/195 + 272/272 pass, 0 fail; the new test file is not in the npm test count); bash sim/daily-pass.sh 20261228 20261227 /tmp/cts-routes-20261228.js -> exit 0 "clean"; bash sim/seed-sweep.sh 20261228 -> exit 0 "seed-independent"
- Status: Implemented - unverified   Evidence: sky-wash-tiers exit 0 md5 45880f1a, missingTiers=none; daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, birdsong-tiers 9e9ac1c0, all no drift vs 20261227; live "result: match"); seed-sweep 15 transitions md5 4cb15680 x4; clock+save 40/40; npm test exit 0 (195 + 272 pass, 0 fail)   Next increment: fold sim/sky-wash-tiers.ts baseline diff and missing-baseline guard into sim/daily-pass.sh (CLOCK-SKYWASH-PASS-001); verifier review of CLOCK-SKYWASH-001, CLOCK-WIND-TOLL-PASS-001 and earlier items; owner rulings needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all seven standing sim outputs byte-identical vs 20261227, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. New Proposed work order DEF-CTS-SKYWASH-CAP-001; other open defects unchanged.
- Pushed: 257940ff278393923b8173df79a3ab5cf83b201e bot/clock-tier-simulator/daily 07:22 ET (plain fast-forward push f4e2726..257940f; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits (2 word matches for "nitro" were vite/nitro test-output lines, not secrets), not force, not main, no pack or stockpile files)
- Time correction: the run-24 headers above say 07:23 and 07:34 ET, and the clone DRUIDI_DEFECTS.md and DRUIDI_SURVIVAL_DESIGN.md entries say 07:33 ET; the box clock shows the early marker was written at about 07:20 ET and the final record at about 07:21 ET (see the .bak timestamps). Push confirmed at 07:22 ET.
## clock-tier-simulator daily 2026-12-29 07:22 ET, run 25
- Window: slot 07:15, record due by 08:14
- Inputs read: contract via git show cos/doc-copy-fixes-20261203 (157 lines); working-copy contract (220 lines, mtime 2026-12-13 13:29); origin/main 2d2db30 (16c6843 changelog + 2d2db30 contract docs since 111d660; no src/game changes); https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js, routes-BuT8CCZ0.js; Farm Life pack listing HTTP 403
- Slice: fold skyWash tier probe into the daily pass with baseline guard (CLOCK-SKYWASH-PASS-001) - in progress
- Status: In progress   Evidence: early marker; final record follows   Next increment: final record below
## clock-tier-simulator daily 2026-12-29 07:23 ET, run 25
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-24); clone sim/daily-pass.sh, docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md. origin/main 2d2db30 after git fetch (new since 111d660: 16c6843 changelog.tsx +9, 2d2db30 contract docs; no src/game changes), merged into the daily branch as f5d8588. Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead 9a18d86, clock-tier-simulator 257940f, contract-to-engine-coder af8f497, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner e488ca4. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged, routes md5 3130d48b). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: raw HTTP GET 403, page read OK via web fetch (pack files not used by this lane).
- Slice: fold skyWash sky-tint tier probe into the standing daily pass with baseline guard (CLOCK-SKYWASH-PASS-001), plus seed-7151 daily pass on main 2d2db30 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (dawn/dusk/night sky tint is now drift-checked every day alongside the other clock tiers), autonomy (one deterministic headless command), persistence (read-only save round-trip verified)
- Work done: Edited sim/daily-pass.sh only (sim tooling, no game code): sky-wash-tiers added to the baseline-missing guard, the run list and the drift diff. bash sim/daily-pass.sh 20261229 20261228 /tmp/cts-routes-20261229.js -> exit 0 "clean". Guard check: moved sim/out/sky-wash-tiers-20261228.txt aside, reran -> exit 3 "sky-wash-tiers: BASELINE MISSING", file restored. Clock rules unchanged from run 24 citations (content.ts DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517; logic.ts:2396 time cap; draw.ts skyWash:2972-2978); live-clock-check found all constants in live routes bundle ("result: match"). No tuning changed, no save-data changes, east house untouched.
- Tests: node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass, 0 fail); npm test -> exit 0 (195/195 + 272/272 pass, 0 fail); bash sim/seed-sweep.sh 20261229 -> exit 0 "seed-independent" (15 transitions, md5 4cb15680 x4); npx tsc --noEmit -p . -> exit 2 (2 errors, src/routes/changelog.tsx:188, outside lane, DEF-CTS-MAIN-TSC-001)
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, sky-wash-tiers 45880f1a, birdsong-tiers 9e9ac1c0, all no drift vs 20261228; live "result: match"); guard exit 3 on missing sky-wash baseline; clock+save 40/40; npm test exit 0 (195 + 272 pass, 0 fail)   Next increment: add src/game/clock-skywash.test.ts to the npm test script's file list so it runs in the standard suite (CLOCK-SKYWASH-NPM-001), or a lighting/lamp tier probe if one exists in src/game (UNKNOWN until located); verifier review of CLOCK-SKYWASH-PASS-001, CLOCK-SKYWASH-001 and earlier items; owner rulings still needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all eight standing sim outputs byte-identical vs 20261228, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged; no new gaps filed.
- Pushed: 48551081aafefe7a448d32b6c5daea5bcf5c1929 bot/clock-tier-simulator/daily 07:23 ET (plain fast-forward push 257940f..4855108; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits (2 word matches for "nitro" were vite/nitro test-output lines, not secrets), not force, not main, no pack or stockpile files)
## clock-tier-simulator daily 2026-12-30 07:17 ET, run 26
- Window: slot 07:15, record due by 08:14
- Inputs read: contract via git show cos/doc-copy-fixes-20261203 (157 lines); working-copy contract (220 lines, mtime 2026-12-13 13:29, unchanged); origin/main 0c273e9 after fetch (6448d15, 0c273e9 since 2d2db30: docs/BUILD_PIPELINE.md, docs/DOC_FRESHNESS.md only; no src/game changes); live site and pack listing read next
- Slice: add clock-skywash.test.ts to the standard npm test list (CLOCK-SKYWASH-NPM-001) - in progress
- Status: In progress   Evidence: early marker; final record follows   Next increment: final record below
## clock-tier-simulator daily 2026-12-30 07:18 ET, run 26
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-25); clone sim/daily-pass.sh, package.json, docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md. origin/main 0c273e9 after git fetch (new since 2d2db30: 6448d15, 0c273e9, docs/BUILD_PIPELINE.md and docs/DOC_FRESHNESS.md only; no src/game changes), merged into the daily branch as 06949af. Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead 205f65b, clock-tier-simulator 4855108, contract-to-engine-coder 6e492bd, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner fd31dae. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged; routes fetch md5 3130d48b, same first-512-KiB read as earlier runs). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: raw HTTP GET 403 (pack files not used by this lane).
- Slice: run the skyWash sky-tint tier test in the standard npm test suite (CLOCK-SKYWASH-NPM-001), plus seed-7151 daily pass on main 0c273e9 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (dawn/dusk/night sky tint tiers are now guarded by every npm test run, not only the clock-tier pass), autonomy (one standard command catches sky-tint drift)
- Work done: Edited package.json "test" script only: appended src/game/clock-skywash.test.ts after clock-wind-toll.test.ts (1 line changed; JSON parse check ok; .bak at /tmp/package.json.bak-20261230-071718). bash sim/daily-pass.sh 20261230 20261229 /tmp/cts-routes-20261230.js -> exit 0 "clean". Clock rules unchanged from run 25 citations (content.ts DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517; logic.ts:2396 time cap; draw.ts skyWash:2972-2978); live-clock-check found all constants in live routes bundle ("result: match"). No tuning changed, no game code changed, no save-data changes, east house untouched.
- Tests: npm test -> exit 0 (195/195 + 276/276 pass, 0 fail; skyWash tests now listed in the output); node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass, 0 fail); bash sim/seed-sweep.sh 20261230 -> exit 0 "seed-independent" (15 transitions, md5 4cb15680 x4); npx tsc --noEmit -p . -> exit 2 (2 errors, src/routes/changelog.tsx:188, outside lane, DEF-CTS-MAIN-TSC-001)
- Status: Implemented - unverified   Evidence: daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, sky-wash-tiers 45880f1a, birdsong-tiers 9e9ac1c0, all no drift vs 20261229; live "result: match"); npm test exit 0 (195/195 + 276/276 pass, 0 fail; was 272, +4 from clock-skywash.test.ts now in the standard list); clock+save 40/40   Next increment: locate a lamp/lighting tier rule in src/game (UNKNOWN until located) and add a headless probe for it, or a seed-sweep entry for the sky-wash probe; verifier review of CLOCK-SKYWASH-NPM-001, CLOCK-SKYWASH-PASS-001 and earlier items; owner rulings still needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all eight standing sim outputs byte-identical vs 20261229, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged; no new gaps filed.
- Pushed: 6fd758ca2c8a95ecf8a1b1eaa160fecf7386187d bot/clock-tier-simulator/daily 07:18 ET (plain fast-forward push 4855108..6fd758c; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)

## clock-tier-simulator daily 2026-12-31 07:18 ET, run 27
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-26); clone sim/seed-sweep.sh, sim/daily-pass.sh, sim/sky-wash-tiers.ts, docs/DRUIDI_SURVIVAL_DESIGN.md. origin/main a6e4926 after git fetch (new since 0c273e9: 7935aba, 4b712a8, a6e4926; files docs/DOC_FRESHNESS.md, docs/DRUIDI_BOT_CONTRACT.md (PROCESS-014 dated line and amendment line only), src/routes/changelog.tsx; no src/game changes), merged into the daily branch as 6e39aa0. Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead 2805d97, clock-tier-simulator 6fd758c, contract-to-engine-coder e61eaf1, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 12f90d5. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged; routes md5 3130d48b). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: raw HTTP GET 403 (pack files not used by this lane).
- Slice: add the skyWash sky-tint probe to the multi-seed sweep (CLOCK-SEED-SWEEP-SKYWASH-001), plus seed-7151 daily pass on main a6e4926 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (dawn/dusk/night sky tint is now proven independent of random rolls across four seeds), autonomy (one sweep command catches a seed-dependent sky tier)
- Work done: Edited sim/seed-sweep.sh only (+12/-1; .bak in /tmp/seed-sweep.sh.bak-20261231-*): after the existing clock-tier loop it runs node --experimental-strip-types sim/sky-wash-tiers.ts <seed> 2880 0.05 for each seed, keeps the sky transition, boundaries and nightCap lines without the real-time column, and diffs them against the first seed. bash -n sim/seed-sweep.sh -> syntax ok. bash sim/daily-pass.sh 20261231 20261230 /tmp/cts-routes-20261231.js -> exit 0 "clean". Clock rules unchanged from run 26 citations (content.ts DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517; logic.ts:2396 time cap; draw.ts skyWash:2972); live-clock-check "result: match". No tuning changed, no game code changed, no save-data changes, east house untouched.
- Tests: bash sim/seed-sweep.sh 20261231 -> exit 0 "seed-independent" (clock tiers 15 transitions md5 4cb15680 x4; sky-wash 13 transitions md5 8937b127 x4, seeds 7151 1 42 99991); npm test -> exit 0 (195/195 + 276/276 pass, 0 fail); node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass, 0 fail; clock state save round-trip tests included); npx tsc --noEmit -p . -> exit 2 (2 errors, now src/routes/changelog.tsx:197 on a6e4926, outside lane, DEF-CTS-MAIN-TSC-001)
- Status: Implemented - unverified   Evidence: seed-sweep exit 0 "seed-independent" (sky-wash md5 8937b127 x4); daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, sky-wash-tiers 45880f1a, birdsong-tiers 9e9ac1c0, all no drift vs 20261230; live "result: match"); npm test exit 0 (195 + 276 pass, 0 fail); clock+save 40/40   Next increment: locate a lamp/lighting tier rule in src/game (UNKNOWN until located) and add a headless probe for it, or add the birdsong/wind-toll probes to the seed sweep; verifier review of CLOCK-SEED-SWEEP-SKYWASH-001, CLOCK-SKYWASH-NPM-001 and earlier items; owner rulings still needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all eight standing sim outputs byte-identical vs 20261230, clock seed sweep md5 unchanged 4cb15680, live bundles unchanged, live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged (DEF-CTS-MAIN-TSC-001 error line moved 188 -> 197 with the new changelog entry; same file, same defect); no new gaps filed.
- Pushed: 80dbbd506070c081de2499e5977eee6534f7be61 bot/clock-tier-simulator/daily 07:18 ET (plain fast-forward push 6fd758c..80dbbd5; git ls-remote tip equals pushed sha; guards 1-6 passed: 83ce135 not a valid object, blob 2bd98464 not reachable, LIVE_RECON_NITRO_TOKEN.md not in tree, secret scan of diff vs github/main found 0 token or key hits, not force, not main, no pack or stockpile files)
## clock-tier-simulator daily 2027-01-01 07:20 ET, run 28
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-27); clone sim/seed-sweep.sh, sim/daily-pass.sh, sim/wind-toll-tiers.ts, sim/birdsong-tiers.ts, sim/clock-tier-sim.ts, src/game/logic.ts:470-476, src/game/content.ts:2670, docs/DRUIDI_SURVIVAL_DESIGN.md, docs/DRUIDI_DEFECTS.md. origin/main 194294f after git fetch (new since a6e4926: 63413de, 194294f; files src/components/GameErrorBoundary.tsx, src/routes/index.tsx; no src/game changes), merged into the daily branch as f62d4be. Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead db95fa5, clock-tier-simulator 80dbbd5, contract-to-engine-coder 7bba971, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner d146679. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged; routes md5 3130d48b, so main 194294f is not yet live). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: HTTP 200 status only (was 403 on earlier runs; page content not read; pack files not used by this lane).
- Slice: seed the game-state rng in the multi-seed sweep and add wind-toll and birdsong to it (CLOCK-SEED-SWEEP-STATERNG-001), plus seed-7151 daily pass on main 194294f (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (clock tiers, toll marks, sky tint and birdsong rules are now checked against real weather variation), survival (storm timing now varies by seed in the sweep), autonomy (one sweep command covers both random sources)
- Work done: Found that the seed argument of every probe only replaced Math.random, while the game's weather and event rolls use the state rng (unitRand, src/game/logic.ts:470-476; default s.rng 0xa55a1, src/game/content.ts:2670). Evidence: wind-toll and birdsong outputs for seeds 7151, 1, 42 and 99991 were identical apart from the header line (storm 344.5 s for every seed). So the earlier seed-sweep "seed-independent" results (runs 22-27) covered Math.random only. Fix (sim only; .bak in /tmp/*.bak-20270101-071827): one opt-in line after createGame() in sim/clock-tier-sim.ts, sim/wind-toll-tiers.ts, sim/birdsong-tiers.ts and sim/sky-wash-tiers.ts (when CTS_STATE_RNG=1, set s.rng from the seed; the default path is unchanged, so the daily-pass baselines still match). Also a new state-rng section in sim/seed-sweep.sh (+23 lines) that compares clock tiers, toll lines, birdsong invariants (stormSongs, nightNonDoveSongs, missingTiers) and sky lines across seeds. bash -n sim/seed-sweep.sh -> exit 0. bash sim/daily-pass.sh 20270101 20261231 /tmp/cts-routes-20270101.js -> exit 0 "clean". Clock rules unchanged from run 27 citations (content.ts DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517; logic.ts:2396 time cap; draw.ts skyWash:2972); live-clock-check "result: match". Filed DEF-CTS-SEED-SCOPE-001 in DRUIDI_DEFECTS.md. No tuning changed, no game code changed, no save-data changes, east house untouched.
- Tests: bash sim/seed-sweep.sh 20270101 -> exit 0 "seed-independent" (clock tiers 15 transitions md5 4cb15680 x4; sky-wash 13 transitions md5 8937b127 x4; new state-rng section 39 compared lines md5 6d63ad3a x4 while storm seconds differ per seed: 297.6, 280.6, 343.2, 352.5 for seeds 7151, 1, 42, 99991); npm test -> exit 0 (195/195 + 276/276 pass, 0 fail); node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass, 0 fail; clock state save round-trip tests included); npx tsc --noEmit -p . -> exit 2 (2 errors, src/routes/changelog.tsx:197, outside lane, DEF-CTS-MAIN-TSC-001)
- Status: Implemented - unverified   Evidence: seed-sweep exit 0 "seed-independent" (state-rng md5 6d63ad3a x4 with 4 different storm totals); daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, sky-wash-tiers 45880f1a, birdsong-tiers 9e9ac1c0, all no drift vs 20261231; live "result: match"); npm test exit 0 (195 + 276 pass, 0 fail); clock+save 40/40   Next increment: add night-bed-tiers and rooster probes to the state-rng sweep (rooster is weather-gated, so expect and document seed-dependent rooster lines), or locate a lamp/lighting tier rule in src/game (UNKNOWN until located); verifier review of CLOCK-SEED-SWEEP-STATERNG-001 and earlier items; owner rulings still needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all eight standing sim outputs byte-identical vs 20261231, Math.random sweep md5s unchanged 4cb15680 and 8937b127, live bundles unchanged, live clock constants match source). Record correction: earlier sweep results were Math.random-only (see DEF-CTS-SEED-SCOPE-001); today's state-rng sweep confirms the clock-driven tiers do not depend on the seed.
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged plus DEF-CTS-SEED-SCOPE-001 (sim tooling gap, fixed today, pending verification).
## clock-tier-simulator daily 2027-01-02 07:20 ET, run 29
- Window: slot 07:15, record due by 08:14
- Inputs read: docs/DRUIDI_BOT_CONTRACT.md via git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md in /workspace/druidi-repo (157 lines); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md (220 lines, mtime 2026-12-13 13:29, unchanged); earlier records in this file (runs 1-28); clone sim/seed-sweep.sh, sim/daily-pass.sh, sim/night-bed-tiers.ts, sim/rooster-crows.ts, src/game/roostersound.ts:24-26, docs/DRUIDI_SURVIVAL_DESIGN.md. origin/main 3eefb44 after git fetch (new since 194294f: e258b9f, 67a9ff8, 3eefb44; files docs/DOC_FRESHNESS.md, docs/DRUIDI_BOT_CONTRACT.md, src/routes/changelog.tsx; no src/game changes), merged into the daily branch as 7ec56e6. Remote bot heads via git ls-remote: art-technical-artist 7f46330, audio-lead 9aca9b7, clock-tier-simulator 2989609, contract-to-engine-coder 05c934a, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner cbb3587. https://xdruidi.grok.me HTTP 200, bundles index-BbO0e1p3.js and routes-BuT8CCZ0.js (unchanged; routes md5 3130d48b, so main 3eefb44 is not yet live). Farm Life pack listing https://sophi-x-x.itch.io/farm-life-pixel-art-pack-animated-asset-pack: HEAD request HTTP 403 (status only; page content not read; pack files not used by this lane).
- Slice: add the night-bed and rooster probes to the state-rng seed sweep (CLOCK-SEED-SWEEP-STATERNG-002), plus seed-7151 daily pass on main 3eefb44 (clone /workspace/scratch/clock-tier-simulator, branch bot/clock-tier-simulator/daily)
- Pillar: readability (night onset, wake time and rooster morning window are now checked against real weather variation), survival (bed-walk rollover under varied weather), autonomy (one sweep command covers both random sources for six probes)
- Work done: Added the same opt-in CTS_STATE_RNG=1 line after createGame() in sim/night-bed-tiers.ts (line 24) and sim/rooster-crows.ts (line 15); default path unchanged (.bak in /tmp/*.bak-20270102-071624). New section in sim/seed-sweep.sh (+23 lines) compares, per seed, the clock-driven invariants only: night onset label and hour (8:00 PM, hour 20.001; isNight content.ts:2513), roll wake label (0.05000, 6:48 AM) with sleepMsg/saveEvent flags, the night-bed summary without maxTravelSec, rooster crowsOutsideWindow, and a count of crow and window-open labels outside 6:00-9:00 AM (window rule hour >= 6 && hour < 9 && weather !== "storm", src/game/roostersound.ts:24-26). Rollover times, travel seconds and crow/window counts follow weather and errands, so they are printed but not compared. Clock rules unchanged from run 27/28 citations (content.ts DAY_LEN:2507, hourOf:2509, isNight:2513, clockLabel:2517; logic.ts:2396 time cap). bash -n sim/seed-sweep.sh -> exit 0. No new gaps filed in DRUIDI_DEFECTS.md. No tuning changed, no game code changed, no save-data changes, east house untouched.
- Tests: bash sim/seed-sweep.sh 20270102 -> exit 0 "seed-independent" (clock tiers 15 transitions md5 4cb15680 x4; sky-wash 13 transitions md5 8937b127 x4; state-rng 39 lines md5 6d63ad3a x4, storm secs 297.6/280.6/343.2/352.5; new night-bed+rooster 9 compared lines md5 530a196e x4 while rooster varies by seed: windows=6 crows=13, windows=6 crows=13, windows=4 crows=12, windows=4 crows=9 for seeds 7151, 1, 42, 99991); bash sim/daily-pass.sh 20270102 20270101 /tmp/cts-routes-20270102.js -> exit 0 "clean"; npm test -> exit 0 (195/195 + 276/276 pass, 0 fail); node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts -> exit 0 (40/40 pass, 0 fail; clock state save round-trip tests included); npx tsc --noEmit -p . -> exit 2 (2 errors, now src/routes/changelog.tsx:222 on 3eefb44, outside lane, DEF-CTS-MAIN-TSC-001)
- Status: Implemented - unverified   Evidence: seed-sweep exit 0 "seed-independent" (night-bed+rooster md5 530a196e x4 with differing rooster counts); daily-pass exit 0 "clean" (day f7cd8877, multiday 49e92d63, rooster-crows 283121e2, night-bed-tiers 159c9ca7, livestock-night 3667a5b9, wind-toll-tiers 915d0aa3, sky-wash-tiers 45880f1a, birdsong-tiers 9e9ac1c0, all no drift vs 20270101; live "result: match"); npm test exit 0 (195 + 276 pass, 0 fail); clock+save 40/40   Next increment: add livestock-night to the state-rng sweep, or locate a lamp/lighting tier rule in src/game (UNKNOWN until located); verifier review of CLOCK-SEED-SWEEP-STATERNG-002 and earlier items; owner rulings still needed on DEF-CTS-SKYWASH-CAP-001, DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-MAIN-TSC-001
- Drift vs previous day: none (all eight standing sim outputs byte-identical vs 20270101, sweep md5s unchanged 4cb15680, 8937b127, 6d63ad3a; live bundles unchanged; live clock constants match source).
- Verifier: Needs & Autonomy Tuner, pending
- Verified (for the partner you verify): none
- Autonomy: ran without stopping
- Blockers and escalations: none blocking in this lane. Open defects unchanged (DEF-CTS-MAIN-TSC-001 error line moved 197 -> 222 with the new changelog entry; same file, same defect); no new gaps filed.
