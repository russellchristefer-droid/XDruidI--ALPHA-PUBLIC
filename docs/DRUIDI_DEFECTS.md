# DRUIDI — VERIFIED DEFECTS (live build, 2026-09-24 ~22:20 ET)

Line refs point to `/workspace/druidi/live-snapshot/assets/routes.pretty.js` (R) and `grove-world.pretty.js` (W). Screenshots are in `/workspace/druidi/live-snapshot/shots/`. Severity reflects the owner's current priority (animation first).

[Linear CHR-11 tracks this table]

| ID | Sev | Defect | Evidence |
|---|---|---|---|
| D-01 | Critical | **Walk slides.** The 8-frame, 8 fps cycle (1 s) implies ~64 px travel. Actual ground speed is 18.4 px/s, so the legs outrun the body ~3.5×. | W:47087 (`walk`, 8 fps); R:3806–3810 (1.15 tiles/s); foot spread 32 px measured in `farm/walk.png` row 1, frames 2/6; `analysis/walk_x2.png` |
| D-02 | High | **Cadence ignores speed.** Tired/dark/weak multipliers (down to ×0.22) slow translation, but frames stay at 8 fps. | R:3806–3810 vs W:47083–47088 |
| D-03 | High | **Global animation clock.** Frame = `floor(renderTime*fps)`, never reset on a state change, so walk/axe/idle start mid-cycle and transitions pop. | W:47248, 47264, 47075–47089 |
| D-04 | High | **~16 sim states render as standing idle** (sleep, eat, cook, kneel, draw_water, fish, channel, lean×43 …). Only 4 sheets are loaded. Idle is 2 frames at 1.5 fps. | W:47132–47168, 47075–47089; grep `anim:` in R |
| D-05 | High | **No animation markers.** Results are granted on a timer (`actT >= secs`). The axe loops ~3.2 swings per cut. | R:3858–3862; no `tool_contact` in any bundle |
| D-06 | Medium | **Wood chips at a fixed map point** (6.5,15.2) whenever anim is `swing`/`chop`, wherever the druid is. | W:47328–47338, 47432–47447 |
| D-07 | High | **Sprite anchor off by ~1 tile.** The quad bottom sits at logical y, but the feet are 16 px higher in the 80×112 frame. Props anchor at the foot-tile south edge. He appears to stand inside the well, table or cabin, and depth sorts against the wrong line. | W:47269–47273 vs W:47125–47131; `shots/01_initial.png` (saved y 18.5, feet at path top edge); `shots/21_zoom3_1280.png` (bucket through body) |
| D-08 | Medium | **Strafing on diagonal legs.** Facing snaps to a cardinal while the first and last path legs are diagonal or off-centre (the `it()` nudge). | R:3820–3829, 3027–3029, 2024–2045 |
| D-09 | High | **Unreachable target walks straight through obstacles.** A BFS `null` becomes a one-segment path to the target, with no failure code. | R:3008–3013, 4816–4825 |
| D-10 | Critical | **Cat blinks/teleports: mis-sliced frames.** Even frames hold only the tail (x 25–32, ~43 px); odd frames hold the body (x 0–11, ~115 px), alternating at 4 fps. This is a texture/frame bug. | `farm/bits/cat0..7.png`; `analysis/cat_frames_x6.png`; R qe cat entry (fps 4) |
| D-11 | High | **Cat is placed inside the cabin sprite.** Foot (35,16) is inside `shed.png` (foot 32,16, 136×145, spans x 28.25–36.75). Both have renderOrder 160. The cat is a static prop with no collision, no movement, no run, and examines as "house". | R qe (`cat0.png` footX 35, `shed.png` footX 32); W:47125–47131 |
| D-12 | High | **No tile-click.** Clicking ground does nothing. Only range, pile/marked and well issue jobs. This fails PILLAR 1. | W:47528–47536 |
| D-13 | Medium | **Arrival acts without validation** (range, target, tool). | R:3836–3839, `Ot()` R:2976 |
| D-14 | Medium | **Watcher mismatch.** Overhead chip says "walking" while the goal line says "Goal: tending fire". | `shots/walk_*.png`; `walk_console.json` |
| D-15 | Medium | **Header says "night" on a fully bright scene.** Materials are `meshBasicMaterial` with fog off, so lights and time of day never darken the world. | `shots/01_initial.png`; W:47377–47490, 47555–47613 |
| D-16 | Medium | **Background colour shifts** (time-of-day `scene.background` lerp). It is visible around the map at zoom 1 or on viewports larger than 42×32 tiles × zoom. | W:47572–47577; `shots/20_zoom1_1280.png` |
| D-17 | Medium | **Table drawn over the shed front** (prop-on-cabin, the map-004 named defect). | R qe `table.png` foot 29,16 74×53; `shots/01_initial.png` |
| D-18 | Medium | **Campfire overlaps the grindstone** ("fire below objects"). | R qe `flame0` 23,15 w48 vs `grind` 24,15 w59, same renderOrder 150; `shots/21_zoom3_1280.png` |
| D-19 | Medium | **Cabin has no door or entry cell.** "bed"/"home" station (32,17) is on the path outside, so he "sleeps" standing outside. | R Ke `bed`/`home`; `We` shed block x 29–34, y 11–15 |
| D-20 | Low | **Garden fence has 1-cell gaps** at (8,20) and (8,26). | R qe rail entries (no x=8); `We` |
| D-21 | Medium | **Scale:** character figure ~24×72 px (~4.5 tiles tall) in a 16×16 world. | `farm/walk.png` bbox; `shots/21_zoom3_1280.png` |
| D-22 | Medium | **Protected names copied:** OSRS, Wurm and Project Zomboid skill lists; save key `guthix-osrs-life-v2`. | R:67–276, 1994 |
| D-23 | Medium | **Start state contradicts the Contract** (hunger 72, thirst 72, energy 64 vs 20/20/100). | R:3864–3930 vs PRODUCTION_CONTRACT §14.2 |
| D-24 | Medium | **Save has no checksum or backup.** Migrations overwrite position and needs. Sim dt is variable (not fixed/deterministic). | R:4977–5059, 7428 |
| D-25 | Low | **Console warning:** THREE.Clock deprecated. | `shots/console.json` |

## DRUIDI-SEC-001 [Linear CHR-6]: Security hardening (filed 2026-10-25 9:25 PM ET from an owner-supplied audit). Status: Planned
Severity S2 (no exploit observed in the shipped client).
1. HIGH: vulnerable dev dependencies: vite 8.3.0-8.3.2, zod <4.6.6, source-map-js; moderate: fast-uri.
2. MEDIUM: no Content-Security-Policy header on the live site or in vercel.json.
3. MEDIUM: no documented rate limiting on server routes.
4-8. LOW/INFO: sanitization, secrets, CORS, redirects and CSRF were OK as observed.
Slice order: (a) CSP in vercel.json, strict but allowing game assets, tested report-only first; (b) safe dependency bumps; (c) rate limiting documented now, enforced when server routes appear (Stage 2).
Owners: Lead Engineer (WO author), Infrastructure & Hosting Engineer (structural review), QA & Playtest (live check: no CSP console violations, game loads and plays, no added latency). Queued after SAVE-001 live verification, ahead of ANIM-002. Do not patch live until the WO is issued.

### SEC-001 risk register (added 2026-10-25 9:35 PM ET by Lead Engineer per CoS decisions; no other risk register exists)
- R-SEC-1 Accepted platform requirement: script-src allows https://grok.com (grok-app-builder/extensions.js, third-party, changes outside our control). Owner: Infra & Hosting.
- R-SEC-2 Accepted platform requirement: style-src 'unsafe-inline' (extensions.js injects styles).
- R-SEC-3 Accepted platform requirement: connect-src https://app-builder-deployer.grok.com (extensions.js fetch).
- R-SEC-4 frame-ancestors 'self' https://grok.com (Grok editor preview) instead of 'none'.
- TD-SEC-001 (conditional): if TanStack Start on Vercel cannot issue a per-request nonce (WO STEP 0.5), script-src 'unsafe-inline' stays enforced as named tech debt.

## DRUIDI-SAVE-002 [Linear CHR-7]: Live game does not persist progress (S1). Status: Verified live (2026-10-25 11:30 PM ET, per CoS on QA evidence). Filed 2026-10-25 9:43 PM ET
- QA live result 2026-10-25 10:35 PM ET (routes-DL01WdW5): T2, T3 and T4 PASS. Sleep saves Day 2, and a reload resumes it. Saving also confirmed on the 11:00 PM SAVE-003 pass (quit-to-title saves).
Expected: sleeping saves to localStorage and progress survives a reload.
Observed on https://xdruidi.grok.me after the SAVE-001 publish: autonomy slept Day 1 to Day 2 (Days slept 1/14), yet `Object.keys(localStorage)` was [], assay-homestead-v2 was null, and after reload the title showed only Play and the game restarted on Day 1.
Repro: reload, Play, let autonomy sleep, open the console, check keys, reload.
Unknown: whether the build is missing the save, autonomy sleep skips it (setAutonomy intent path?), or storage is blocked in this profile. A manual E-press sleep is untested.
SAVE-001 status: Deployed - unverified, failing live check. Priority defect ahead of all feature work, including SEC-001.

## DRUIDI-GATE-001 [Linear CHR-8]: Loose farm gate stops a fresh druid reaching the shed and bathtub, so he can't sleep (S2, provisional). Status: Open - not reproduced on 2026-10-25 10:30 PM ET pass (tub reached via path around the pond); may be route-specific. Filed 2026-10-25 9:50 PM ET by qa-playtest
- Build: LIVE https://Xdruidi.grok.me, bundles index-CqjC1rzr.js / routes-rpscT7tO.js, desktop Chrome, clean profile.
- Expected: on a fresh game, the druid can reach a sleep spot (the shed or the bathtub). The pause panel says "At night, E on the shed or the bathtub sleeps and saves." Nothing on record says the gate is meant to block this.
- Observed: the druid is stopped at the farm gate, with the shed and tub on the far side. Pressing E on the gate shows "The gate is loose. Quality 38. Floor 12.8. Hammer and a kit will set it." The druid couldn't get past the gate, so sleeping couldn't be tested.
- Steps to reproduce:
  1. Open https://Xdruidi.grok.me with no assay-homestead keys in localStorage.
  2. Press Play.
  3. Turn Autonomy off.
  4. Walk toward the shed or bathtub.
  5. The druid stops at the gate.
  6. Press E on the gate.
- Reproducibility: seen in 1 session (2026-10-25, about 9:31–10:00 PM ET). Not yet repeated.
- Severity reasoning: S2 because it stops the documented sleep-and-save action. Raise it to S1 if a fresh druid has no way to get a hammer and a kit, since sleeping and saving would then be impossible. That path hasn't been tested yet.
- Evidence: a screenshot of the gate message (QA attachment dee1bf28…webp) and the pause panel text (attachment 9115f59b…webp).
- Open question: was the unidentified older-state load during SAVE-001 S1 (the 6:49 save at Health 77) related? To be checked on the rerun.
- Hypothesis, not verified: gate collision combined with the starting quality being below the floor. This is a code inference only.
- Owning bot: Gameplay Programmer (the gate and its interaction), with World & Content (layout).

## DRUIDI-SAVE-003 [Linear CHR-5]: Corrupt-save recovery shows no message and loads a state that matches no backup (S2). Status: Deployed - unverified, partial (T3 fails as SAVE-005; T5, T8, T10 pending). Filed 2026-10-25 10:40 PM ET by qa-playtest
- QA live result 2026-10-25 11:05 PM ET (routes-BS1QQtnB): T1 PASS. The recovery message shows and the loaded state matches .bak1. The all-backups-bad case fails, and is tracked as SAVE-005.
- Build: LIVE https://Xdruidi.grok.me (routes-DL01WdW5.js), desktop Chrome.
- Expected (SAVE-001 S1): a readable message, "Your last save couldn't be read. A copy was kept; continuing from backup / a new game.", and the game continuing from .bak1 or from a fresh state.
- Observed: no recovery message in the screenshot taken right after Play. The on-screen text was "He walks to the center of the seal." The game loaded Day 2, 11:14 AM, Health 100, which matches neither .bak1 (day 2, time 0.327, sum 50793cf3) nor .bak2 (time 0.3165, sum 446e6d3c). Quarantine-and-keep itself worked.
- Steps to reproduce:
  1. On the title screen, set localStorage['assay-homestead-v2']='{not json'.
  2. Reload.
  3. Press Play.
  4. Watch the message line, then compare the loaded day and time against .bak1 and .bak2.
- Reproducibility: 2 of 2 passes (9:46 PM on the previous build, 10:36 PM on this one) had no message and an unidentified source.
- Evidence: QA attachment 51541bb4…webp, plus the quarantine key and index entry logged in DRUIDI_PLAYTEST.md.
- Hypothesis, not verified: the message is overwritten by the autonomy message, or the game state held in memory from page boot is used instead of a backup.
- Owning bot: Lead Engineer, for the save loader.

## DRUIDI-SAVE-004 [Linear CHR-9]: "Saving failed" message comes back after saving works again (S3). Status: Open. Filed 2026-10-25 10:42 PM ET by qa-playtest
- Build: LIVE https://Xdruidi.grok.me (routes-DL01WdW5.js), desktop Chrome.
- Expected (SAVE-002 T5): the "Saving failed" message shows once, at the failed write, then clears once saving works again.
- Observed: "Saving failed: blocked. Progress this session may not be kept." showed correctly at the failed write. The same text then appeared again at the next manual tub sleep (Day 1 to Day 2), and again right after a reload. Both times setItem had been restored and the saves were going through, so the player is told progress may be lost when it isn't.
- Steps to reproduce:
  1. In the console, make localStorage.setItem throw once.
  2. Switch tabs to trigger a save, and see the message.
  3. Restore setItem.
  4. Sleep at the tub.
  5. Reload, then press Play.
- Reproducibility: seen once. It came back twice within the same session but hasn't been repeated in a new session.
- Evidence: the pass log in DRUIDI_PLAYTEST.md (SAVE-002, T5).
- Hypothesis, not verified: the message is stored in the saved state and replayed on load.
- Owning bot: Gameplay Programmer (message channel), with Lead Engineer (save state).

## DRUIDI-SURV-002 [Linear CHR-10]: Health stays at 0 during play while hunger and thirst are high (S2, provisional). Status: Open. Filed 2026-10-25 10:42 PM ET by qa-playtest
- **Status update 2026-11-02 5:22 PM ET (CoS ruling, recorded by SD ~5:26 PM ET): SURV-002 Verified LIVE WITH CAVEATS** on PZ4BeOms per QA docs/reviews/QA_SURV-002_live_PZ4BeOms_2026-11-02.md (sha 48331ff9): 8 of 10 WO criteria PASS; A4 PASS on state, PARTIAL on display; the ring-bite case is NOT TESTABLE. Caveats are logged as follow-ups SURV-002-FU-A4 and SURV-002-FU-RING in the section "2026-11-02 5:22 PM ET: SURV-002 live-verification follow-ups" at the end of this file. SURV-003 is unpaused for DESIGN WORK ONLY (not ship).
- Seen a 3rd time at 11:25 PM ET (routes-BS1QQtnB): health 0 for over 30 s, with no downed state or message. Screenshot eabb3dcc…webp.
- Build: LIVE https://Xdruidi.grok.me (index-CqjC1rzr / routes-rpscT7tO, then routes-DL01WdW5), desktop Chrome.
- Expected: with a 0 health meter, something visible happens (downed, a warning, or a recovery prompt), or health doesn't sit at 0 during normal play. The HUD shouldn't show health 0 while the druid carries on as normal.
- Observed: the health bar read 0 for a long stretch of play while hunger and thirst were high. Play continued, and no downed state or rescue was recorded. Health read 100 after a sleep, and after a New homestead reset.
- Steps to reproduce:
  1. Start a game.
  2. Play or idle for about 30 minutes without eating or drinking.
  3. Watch the health meter.
- Reproducibility: seen in 2 sessions (the about 9:31 PM pass on the previous build and the about 10:00 PM pass on this one). The exact time to reach 0 wasn't measured.
- Evidence: pass notes in DRUIDI_PLAYTEST.md. No dedicated screenshot exists; capture one on the rerun.
- Severity reasoning: if health 0 is meant to mean downed or death, the HUD and the sim disagree, which is S2. If 0 health is meant to have no effect, it's a readability issue, S3. The intended behaviour needs confirming.
- Owning bot: Gameplay Programmer, with Systems Designer (rules).

### SURV-002 diagnosis and proposed fix (Gameplay Programmer, 2026-10-25 11:29 PM ET; read-only, no code changed; status: Proposed)
**Owner rule.** No verbatim owner quote was found in the docs. The closest record is `docs/design/SURV-001_REALM_SURVIVAL.md:67`: "**Faint and wake (owner rule 2026-10-25):** at health 10 the druid faints where he stands. 4 game-hours pass (needs keep drifting at 25% rate, heat/chill pause), then he wakes on the same spot with health 25 and stamina 30. **No item loss, no relocation.** Never fatal." Constants are at `SURV-001_REALM_SURVIVAL.md:121`: `FAINT_HP: 10, FAINT_HOURS: 4, FAINT_DRIFT_MUL: 0.25, WAKE_HP: 25, WAKE_STAMINA: 30`.

**Sources.** Repo `main` = `/workspace/druidi/repo-season`, `git show main:src/game/logic.ts`. Live = https://Xdruidi.grok.me `assets/routes-BS1QQtnB.js` (name confirmed from the index).

**Reported line numbers, corrected for `main`:**
- `down()` is at `logic.ts:1658-1673`, not 1661-1676. The spec line numbers were about 3 lines off.
- The need-strain line is `logic.ts:2054`, not 2065.

**Path 1: stamina 0 calls `down()` (BREAKS the rule: item loss, no faint, wrong trigger).**
- `logic.ts:1658-1673`:
  `function down(s: GameState) { if (s.downed) return; s.downed = true; s.stamina = 14; const idx = s.pack.findIndex((it) => it?.defId === "backpack"); ... takeItem(s, bag.id); unlink(s, bag.id); s.ground.push({ id: uid(s), item: bag, x: s.x, y: s.y + 6 }); } wear(active(s), 2); s.message = "Downed. The backpack drops. Crawl to the bathtub."; }`
- Live: `function Us(e){if(e.downed)return;e.downed=!0,e.stamina=14;let t=e.pack.findIndex(e=>e?.defId===\`backpack\`)...e.ground.push({id:Vo(e),item:n,x:e.x,y:e.y+6})),us(ts(e),2),e.message=\`Downed. The backpack drops. Crawl to the bathtub.\`}`
- Callers:
  - `logic.ts:1510` (`cost()` in `resolveAction`: `s.stamina = Math.max(0, s.stamina - stam); wear(tool, floorLoss); if (s.stamina <= 0) down(s);`). Live: `e.stamina=Math.max(0,e.stamina-t),us(n,r),e.stamina<=0&&Us(e)`.
  - `logic.ts:2015` (movement block, `if (s.stamina <= 0) down(s);`). Live: `e.stamina=Math.min(100,e.stamina+r*8)),e.stamina<=0&&Us(e)`.
  - Walking cannot reach 0, because jogging floors at 8 (`logic.ts:2009` `Math.max(8, s.stamina - stepDt * 2)`). So 2015 only fires if an action already left stamina at 0.
- While downed:
  - Crawl speed 22 (`logic.ts:2002`).
  - Autonomy stops (`logic.ts:2071`).
  - Health drains to a floor of **8** (`logic.ts:2053` `if (s.downed) s.health = Math.max(8, s.health - dt * 0.4);`). That is below the owner's 10 and never triggers a faint.
  - Recovery requires the tub (`logic.ts:1097-1102`), sleep (`sleepNow` `logic.ts:1291`), or crossing into the Combat Ring (`logic.ts:1091-1093`, `1945-1948`, which forces health to at least 28 and stamina to at least 40).
  - The backpack stays on the ground until it is picked up.

**Path 2: need strain drives health to 0 with no faint (BREAKS the rule; this is the QA symptom above).**
- `logic.ts:2052-2054`: `const strain = (life.hunger > 85 ? 1 : 0) + (life.thirst > 85 ? 1 : 0); if (s.downed) s.health = Math.max(8, s.health - dt * 0.4); else if (strain > 0) s.health = Math.max(0, s.health - dt * 2 * strain);`
- Live: `let i=+(r.hunger>85)+ +(r.thirst>85);if(e.downed?e.health=Math.max(8,e.health-t*.4):i>0?e.health=Math.max(0,e.health-t*2*i):...`
- Nothing in `main` reads health <= 0, so play continues at 0.
- `ensureHealth` (`content.ts:1332-1333`) clamps to 0..100.

**Other health, downed or backpack paths on `main` (complete per `rg` over `src/`):**
- `logic.ts:243`, `stepRing` (combat): `if (biting) s.health = Math.max(20, s.health - dt * 6);`. Floors at 20, so it never faints. Consistent with "never fatal"; no change needed. Live: `n&&(e.health=Math.max(20,e.health-t*6))`.
- `logic.ts:1282`, `useTub` by day: `+6`. Raises only.
- `logic.ts:1286-1293`, `sleepNow`: `applyDawn(s); s.day += 1; s.time = 0.05; s.stamina = Math.max(s.stamina, 78); s.downed = false; ... s.health = Math.min(100, s.health + 28);`. Raises only; clears downed. This is the existing time-jump mechanism. Live: `function Os(e){Ws(e),e.day+=1,e.time=.05,e.stamina=Math.max(e.stamina,78),e.downed=!1,...}`.
- `logic.ts:1730`, eating: `+8`.
- `logic.ts:2028`, birdsong tone: `+tone.health`.
- `logic.ts:2055`: regeneration `+dt*1.4` when fed, watered and stamina above 25.
- No cold or heat health path exists on `main` (SURV-001 heat/chill is design only).
- No `dead` player state exists. The `dead` identifiers at `logic.ts:1297` and `2437` are spent crop beds.
- The only backpack drop is `down()`.

**Local `dn-cycle-001` interaction (not live, unverified):**
- `recoveryMult` halves stamina regeneration at night at the main-equivalent lines 2010 and 2013, so exhaustion lasts longer at night.
- `nightStep` changes `dn.warmth` and `life.mood` only, never health, so it creates no new death path.
- A future cold-to-health link must go through the faint floor below.
- `season-001` touches none of these paths.

**Proposed fix.** Everything below is a proposal; assumptions are marked "ASSUMPTION".
1. **Single entry point:** a new `faint(s, cause)` in `src/game/logic.ts`, and a new optional saved field, e.g. `s.faint: { until: number; cause: string } | null`, added to the `GameState` type in `src/game/content.ts`. Defaults are set via an `ensure*` called from `readSaveFrom` in `src/game/save.ts`. The save version stays 1 and the change is non-destructive (same pattern as SEASON-001 `cal`). Lead Engineer sign-off is required (contract rule 4).
2. **Health floor:** every health decrement uses `Math.max(FAINT_HP, ...)`, and one check after `tendSelf`/`stepRing` calls `faint` when `s.health <= FAINT_HP` and no faint is in progress.
   - `logic.ts:2054` changes the floor from 0 to 10.
   - `logic.ts:2053` (downed floor 8) is removed with the downed drain.
   - `ensureHealth` keeps 0..100 but, ASSUMPTION, a loaded save with health below 10 starts a faint rather than being rewritten silently.
3. **Stamina 0 becomes exhaustion, not a knock-down:**
   - `down()` no longer drops the backpack or calls `takeItem`/`unlink`/`ground.push`.
   - Proposed: rename it to `exhaust()`. It cancels the current action (the herbalism spec's `STAMINA_OUT`), applies a slowdown (ASSUMPTION: reuse the crawl speed 36 or a `NEED_SLOW_SPEED_MUL: 0.7`-style multiplier from SURV-001:121), and makes no item change.
   - Callers at `logic.ts:1510` and `2015` stay as they are.
   - Whether the tool `wear(active(s), 2)` stays is an open question for Systems Designer.
4. **Faint sequence:**
   - Freeze input, the same way `s.cross` does.
   - Skip 4 visible game-hours. `DAY_LEN = 960` s covers 16 h (`hourOf(time) = 6 + time * 16`), so 4 h = 240 s = `s.time += 0.25`.
   - Needs drift at `FAINT_DRIFT_MUL 0.25` over the skipped 240 s, computed in one deterministic step, not frame by frame.
   - On wake: `health = 25`, `stamina = 30`, same `x, y`, `downed = false`, hunger and thirst unchanged.
   - Reason lines from SURV-001:67: "He faints. Time passes…" then "He wakes where he fell." These go in `s.message`, and the watcher reason states the cause (e.g. "Fainted from hunger and thirst").
   - Deterministic: no `Math.random`; use `unitRand` if any roll is needed.
5. **Night and the 22:00 hold:** `s.time` clamps at `0.999` (`logic.ts:2018`), so a faint after 18:00 cannot fit 4 h in the current day.
   - ASSUMPTION/proposal: if `s.time + 0.25 > 0.999`, roll over with the existing `sleepNow` steps (`applyDawn(s); s.day += 1`), then set `s.time = 0.05 + (s.time + 0.25 - 0.999)`. The visible night (22:00-06:00) is not modelled, so the leftover is measured from the 06:48 start (`hourOf(0.05)`).
   - The rollover would also run `applyDawn` (crop growth or wilt) and `daysSlept`. Open question: should a faint count as a sleep? Proposal: run `applyDawn` but not `daysSlept`.
   - On `dn-cycle-001`, the calendar should also advance by 240 game-minutes via `simulateStep` (48 steps), not via the 8-step catch-up.
6. **Files and functions to touch:**
   - `src/game/logic.ts`: `down` (rename to `exhaust`), new `faint`/`stepFaint`, `step` (freeze and check), `tendSelf` (2052-2055), `stepRing` (243, floor already 20), `interact` (1097-1102 tub un-downing becomes unneeded), `promptAt` (908) and `watcherLine` (515), whose "Downed" text changes.
   - `src/game/content.ts`: the `GameState` type, `createGame`, `ensureHealth`.
   - `src/game/save.ts`: `readSaveFrom` (ensure call).
   - `src/components/AssayGame.tsx`: grey dim overlay. The presentation only reads `s.faint`.
   - Tests in `src/game/*.test.ts`. `logic.test.ts` currently fails to import on Node 22 because `roostersound.ts`, `cowsound.ts`, `goatsound.ts` and `catsound.ts` import `./content` without `.ts`. That must be fixed first or the faint logic cannot be unit-tested.

**Acceptance tests (given / when / then):**
1. Given health 30 and hunger and thirst above 85, when stepped until the decline stops, then health never goes below 10, and a faint starts exactly when health reaches 10 or below.
2. Given stamina 1 and a tool action that costs 2, when it resolves, then stamina is 0, the action is interrupted, the backpack is still in `s.pack` or `s.body.container`, `s.ground` gains no item, and no faint starts unless health is 10 or below.
3. Given a faint at `s.time = 0.30`, when it completes, then `s.time = 0.55`, `x, y` are unchanged, health is 25, stamina is 30, the item counts (`allItems(s)`) are identical, and `s.message` contains "He wakes where he fell."
4. Given a faint at `s.time = 0.90`, when it completes, then `s.day` is one more, `s.time = 0.05 + 0.151` (rollover rule), and the position and items are unchanged.
5. Given identical state and inputs, when two runs fault-and-wake, then the two states' `JSON.stringify` are equal (determinism). 60 fps and 20 fps for the same real time give an equal result.
6. Given a save written mid-faint, when `readSaveFrom` loads it, then the faint resumes or completes with the same wake time. A save without `faint` loads with `faint = null` and is not quarantined.
7. Given the Combat Ring, when bitten, then health stays at 20 or above (unchanged).
8. Live QA at https://Xdruidi.grok.me: the health meter never shows 0 in play; at 10 the screen dims and shows the two lines. Muted, the text alone is readable.

**Risks:**
- Players with existing saves may be in `downed: true` with the backpack on the ground. The migration must leave the ground item in place (no silent move), but ASSUMPTION: clear `downed` on load.
- The 22:00 rollover runs `applyDawn`, so beds can wilt (`p.wilt >= 2`, `stage = -1`) because of a faint.
- The `s.summary` end-of-run screen (`sleepNow`, `day > 14`) may trigger from a faint rollover.
- The Combat Ring revive (`logic.ts:1945-1948`) becomes a dead path.
- The SURV-001 pāpa (+4 on a neglect faint) and judgment screen are out of scope, and need RESPECT sign-off (contract gate 11).
- `dn-cycle-001` warmth would need the same floor if it ever writes health.
- Two clocks (visible `s.time` and the SEASON-001 calendar) must both advance on a faint, or they drift further.
- Saves change, so Lead Engineer sign-off is required (contract rule 4).

**Open questions:**
- Does tool wear on exhaustion stay?
- Does a faint rollover count as a sleep (`daysSlept`, `summary`)?
- Should a downed-with-dropped-backpack state in old saves be repaired, and how?
- Is the owner's original wording recorded anywhere outside `SURV-001_REALM_SURVIVAL.md:67`?

### Risks from connector audit (2026-10-25 11:16 PM ET; added here because DRUIDI_RISK_REGISTER.md does not exist)
- R-CONN-1: grok.me hosting (Vercel + Cloudflare) is not in the owner's accounts. SEC-001 rate limiting/WAF cannot be set at the edge by us; CSP must be set in the app via Grok Build. Contradicts the assumption that the owner's Vercel/Cloudflare control the site.
- R-CONN-2: Deploy verification relies on Grok Build panel + live headers only.
- R-CONN-3: No Sentry project; live errors are invisible until OBS-001 ships.
- R-CONN-4: Live response has no Content-Security-Policy header (SEC-001 step 1 still open).

## DRUIDI-SAVE-005 [Linear CHR-27]: When main and both backups are bad, there is no recovery message and .bak2 isn't quarantined (S2). Status: Open (assigned to Lead Engineer). Filed 2026-10-25 11:30 PM ET by qa-playtest
- Update 2026-10-25 11:36 PM ET: Lead Engineer's hypothesis is that .bak2 was skipped by hash dedupe because it was byte-identical to .bak1. The QA seed gave both backups the same edit (x+1, old sum), so they were probably identical. Until a rerun with different .bak1 and .bak2 strings, treat the .bak2 part as UNCONFIRMED. The missing recovery message still stands as observed.
- Note: SAVE-003 itself passed for the valid-.bak1 case on this build (T1 PASS).
- Build: LIVE https://Xdruidi.grok.me (index-DFE1C31w / routes-BS1QQtnB), desktop Chrome.
- Expected (SAVE-003 T3): "Your last save couldn't be read…" shows, a fresh Day 1 starts, and main, .bak1 and .bak2 are all kept and quarantined.
- Observed: a fresh Day 1 started (7:17 AM), but no recovery message appeared, either on screen at 0.5 s or in the DOM at about 2 s. Only main (reason "unreadable") and .bak1 (reason "checksum", hash 0b2780b2) were quarantined. .bak2, which had a bad checksum, was left unquarantined and unchanged. Continue was hidden, so the game was entered with Play.
- Steps to reproduce:
  1. On the title screen, set main to '{not json'.
  2. Set .bak1 and .bak2 to valid envelopes with one state value changed (x+1) and the old sum kept.
  3. Remove .farmland.
  4. Reload and press Play.
  5. Check the message line, then check the quarantine keys and index.
- Reproducibility: 1 of 1 attempts.
- Evidence: QA attachment 3c2e71de…webp, plus the quarantine keys `…T03:13:08.649Z-a59c` (main) and `…bak1-…T03:13:08.649Z-0362`.
- Hypothesis, not verified: the Play path starts a new game without running the loader's recovery and notice, and the loader stops scanning after the first checksum failure.
- Note: SAVE-003 (previous build) is resolved for the case with a valid .bak1 (T1 PASS on this build).
- Owning bot: Lead Engineer (save loader).

### SURV-002 Lead Engineer structural sign-off (2026-10-25 11:33 PM ET; review only, not verification)
APPROVED, with these conditions:
1. The optional `s.faint` field with save version 1 unchanged is an additive change. A save without the field loads as `faint: null`, is never quarantined, and keeps every other field untouched. The `ensure*` default must not rewrite any other value; see the SAVE-005 `stablePlace` finding, where a load-time "ensure" hid a lost value.
2. The old-save repair is approved: clear `downed` on load, leave the dropped backpack exactly where it lies on its tile, and do not move or delete any item. It runs in the load or normalize step, which belongs to Persistence, and is a one-way repair with no new state. Record a message only through the existing message channel and never persist it (see SAVE-004).
3. Only the simulation writes `faint`, `health`, `downed` and `time`. Presentation only reads them for the dim screen and the text.
4. Wake and rollover go through the SAVE-002 save request: the sim requests the save and the existing handler writes it. The faint must not write to storage directly.
5. A faint advances the one world clock. The SEASON-001 calendar must be derived from that clock or advanced in the same step; there must be no second time writer.
6. Sequencing: SURV-002 lands after SAVE-005 is verified live, and must re-run the SAVE-001/002/003/005 regressions.
Still open for Systems Designer and the owner, not structural: tool wear on exhaustion, and whether a faint rollover counts as a sleep or summary.


## DRUIDI-MV-01 [Linear CHR-28]: Tool results apply at animation end, not the strike frame (Critical). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Each tool result (soil wet, harvest granted, tile tilled, tree chopped, repair) applies on its hit frame (tool_contact), per COS §16 and WO_SLICE-001:35.
- Observed: logic.ts:1987-1988 applies every tool result when `elapsed >= dur` (end of strip). The `.hit` flag at 1978-1985 only runs `contactFail`. Same code live (routes-BS1QQtnB.js: same TOOL_ANIM `$a`, `(hit+.45)/frames` check, `elapsed>=dur` resolve `Hs(e)`).
- Repro: Static: read logic.ts:1978-1988 and the resolveAction cases (water 1515, fill 1525, harvest 1544, clear 1559, till 1570, chop 1594, sharpen 1618, repair 1626). No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-01).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-02 [Linear CHR-29]: Tool results land 2-5 frames after the declared hit frame (High). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Result on the declared hit frame.
- Observed: At 8 fps (draw.ts:71): water/fill frame 4 of 8 -> 4 frames late (500 ms); till frame 2 of 7 -> 5 late (625 ms); harvest/clear frame 3 of 5 -> 2 late (250 ms); chop/repair/sharpen frame 4 of 6 -> 2 late (250 ms).
- Repro: Static: compare TOOL_ANIM.hit (logic.ts:177-187) against the elapsed>=dur resolve. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-02).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-03 [Linear CHR-30]: Contact check is timer-derived and lands mid-frame (Medium). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Contact fires from a frame event (marker).
- Observed: logic.ts:1978 fires at `(hit+0.45)/frames·dur`, ~56 ms into the hit frame. Kinds without a spec fall back to `CONTACT_AT = 0.62` (logic.ts:168), a pure timer.
- Repro: Static: logic.ts:168, 1978. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-03).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-04 [Linear CHR-31]: tool_contact frame numbers have no provenance (High). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Frame numbers come from an Art & TA measurement of the files (contract §38); WO_SLICE-001:18 asks for the measured pour frame.
- Observed: `hit` values at logic.ts:179-186 exist only in code; no measurement record found. Not verifiable against the pack (itch page lists no contact frames).
- Repro: Static: logic.ts:179-186; search docs for a marker table (none found). No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-04).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-05 [Linear CHR-32]: hand_reach marker missing (High). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: hand_reach declared and consumed.
- Observed: Not declared in code or bundles; no consumer.
- Repro: Static grep of repo and live bundles. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-05).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-06 [Linear CHR-33]: item_pickup marker missing (High). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Pickup applies on an item_pickup marker.
- Observed: Pickup is instant (logic.ts:1158 -> pickup() 1468-1480), no animation. Harvest grants items at the end of the timer (MV-01).
- Repro: Static: logic.ts:1158, 1468-1480. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-06).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-07 [Linear CHR-34]: item_drop marker missing (Medium). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Drop applies on an item_drop marker.
- Observed: Drop is instant (dropItem() logic.ts:1761-1766, called from src/components/AssayGame.tsx:1147). The downed backpack drop (logic.ts:1675) has no marker.
- Repro: Static: logic.ts:1675, 1761-1766. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-07).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-08 [Linear CHR-35]: spell_release missing; spell result on a 1.0 s timer (High). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: Spell result on a spell_release marker within the cast pose (deferred to MAGIC-001 per ship/drafts/AUDIO-001.md:112,139).
- Observed: beginCast logic.ts:2339; result at `cast.t >= 1` s (logic.ts:2384-2386) while the pose shows only for t <= 0.46 (draw.ts:76): result ~0.54 s after the pose ends.
- Repro: Static: logic.ts:2339, 2384-2386; draw.ts:76. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-08).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

## DRUIDI-MV-09 [Linear CHR-36]: foot_land declared only on an unused asset (Medium). Status: Open. Filed 2026-10-26 by action-marker-validator (read-only); recorded by Lead Engineer
- Build: LIVE https://Xdruidi.grok.me (routes-BS1QQtnB.js / index-DFE1C31w.js) and repo-season HEAD 33ab261 (paths below are repo-season).
- Expected: In-game walk declares foot_land and footsteps use it.
- Observed: src/groveCrownWalker13.js:17,28 `footLandFrames: [0, 6]` (13-frame, 12 fps) is not imported anywhere; the in-game walk (draw.ts, 8 frames at 10 fps, clock-based) has no foot_land. Only a preview label at :112.
- Repro: Static grep for groveCrownWalker13 imports. No live play was performed by the validator.
- Evidence: /workspace/reports/marker-validation-2026-10-26.md (MV-09).
- Owning bot: Not named in the report. Proposed: Gameplay Programmer (sim) with Art & Technical Artist (marker frames, contract §38); Lead Engineer structural review.

---

## SAVE-006 (suspected, not reproduced): stats.harvested dropped 1→0 across a reload
- Severity: S2 provisional (persistence loss). Status: Suspected; reproduced 0/1. Owner: Lead Engineer.
- Build: LIVE https://Xdruidi.grok.me (index-DFE1C31w / routes-BS1QQtnB), desktop Chrome, 2026-10-25 about 11:45 PM ET, during the T10 S7 reload round trip.
- Expected: stats.harvested is the same in the save after a reload as it was before.
- Observed: once, stats.harvested was 1 before the reload and 0 after it. The other stats, the day and the pack matched. Autonomy was on.
- Steps: harvest one item → let it autosave → reload → Continue → read stats.harvested in localStorage `assay-homestead-v2`.
- Evidence: the T10 run's state readout (raw dump not kept). Retest on the SAVE-005 build.

---

## AUD-001: audio .wav fetches fail with ERR_CONNECTION_CLOSED during play
- Severity: S3 provisional (it fails the no-console-errors gate, and play continues). Reproduced 2 of 3 sessions. Owner: Infrastructure & Hosting / Audio Lead. It could be this QA computer's network.
- Build: LIVE https://Xdruidi.grok.me, routes-BS1QQtnB on 2026-10-25 and routes-C2I5hdNC on 2026-10-26 about 12:35 AM ET, desktop Chrome.
- Expected: no console errors. Observed: many "GET …/game/audio/cat/trill-02.wav net::ERR_CONNECTION_CLOSED" errors, plus rooster, cow, goat and long.wav, during several minutes of play. A clean 60 s idle load had 0 errors.
- Steps: load the game, click Continue, play for 5 or more minutes with the console open, and count the errors.
- Evidence: the T10 console (33 errors) and the T4 run console. Next step: check it from a second network.

## DEF-O16 (S3, 2026-10-26 ~1:38 AM ET) Armed "Really wipe this yard?" survives Resume
Found by QA on live routes-C2I5hdNC. One later press wipes the game. Expected: armed confirm clears on Resume/close. Status: Planned (fold into PAUSE-001).
## DEF-O15 (S4, 2026-10-26 ~1:38 AM ET) Recovery message doesn't say backup vs new game
Found by QA live. Status: Planned (UX, with HUD-001).

---

## FARM-001: leftover farm wording "He tends the farm." when Autonomy is turned on
- Severity: S3 (readability; leftover farm wording in a farm-free build, per the owner law). Reproduced 1 of 1. Owner: Gameplay Programmer / UX (message text). Status: Open, unless the owner accepted it.
- Build: LIVE https://Xdruidi.grok.me, routes-C2I5hdNC, desktop Chrome, 2026-10-26 1:35 AM ET.
- Expected: the message describes what the druid really does in the Svarga/Naraka build. Observed: "Autonomy on. He tends the farm."; the vault also lists "Tomato seeds".
- Steps: Continue with Autonomy off, then turn Autonomy on and read the message line.
- Evidence: S6 screenshots from the QA run (attachments 5de40a9e…, a46bd1a2…).
- FARM-001 status: CLOSED, not a defect (1:45 AM ET). Chief of Staff relayed the owner's ruling of 2026-10-25 11:29 PM ET that the home farm's crop beds and farm text stay. I haven't seen the owner's wording myself.

## DEF-SCALE-001 (S3, re-rated from S2 2026-10-26 ~3:05 AM ET per LE; filed 2026-10-26 ~2:55 AM ET) Zoomed-out view renders at a non-integer scale (pixel-integrity / nearest-neighbour rule)
Status: Open. Filed by Chief of Staff on owner instruction (Q5, 2:50 AM ET). Static evidence only; not reproduced in a browser yet.
- Evidence: live https://xdruidi.grok.me bundle /assets/routes-CE5l40z0.js (copy: /workspace/druidi/audit/surv-002-live/routes-CE5l40z0.js), main draw loop: `d=Math.min(n/347,s/194),p=Math.max(1,Math.floor(d))` then `if(g<1){let e=Math.min(C,194/g);S=Math.min(n/347,s/e);…}` → S is a fractional ratio when zoom g<1; then `oe.setTransform(S,0,0,S,y,b),oe.imageSmoothingEnabled=!1`. The g≥1 branch uses an integer `S=Math.max(p,Math.round(p*g))`.
- Effect: with smoothing off, a fractional scale gives uneven pixel widths (some source pixels 1 device px, others 2): pixel-integrity failure. CSS `.assay canvas{image-rendering:pixelated}` (styles-DeAj4ae5.css) does not prevent it because scaling happens inside the canvas transform.
- Severity S3 (was S2; LE_REALM-VIS-001_rev4.md): only the opt-in zoom-out steps (zoom list [.2,.35,.55,1,1.5,2,3,4], mouse wheel in play) hit the fractional branch; default zoom ref(1) is integer; cosmetic, no data loss; workaround = zoom ≥1. Live bundle sha256 f938d0de…c39 confirmed by LE.
- P3 gate candidate: GATE-LIVE-001 (pixel-integrity) must include it.
- Repro (to do, QA): zoom out below 1x, screenshot, check 1-px detail lines for 1/2-px alternation.
- Suggested fix direction (not a WO): floor S to an integer ≥1 or to 1/k steps that map to whole device pixels, and letterbox the rest.
- Blocks: REALM-VIS-001 AC3L shots must be taken at integer scale.

## DEF-BELL-001 (S3, Proposed; filed 2026-10-26 6:16 AM ET by QA)
The Mantra hall bell (MANTRA_SOLIDS at 160,210) is drawn as a slab with an upright, which reads as an altar or chest, not a bell. All 3 blind AC4 testers could not find a bell. The defect predates REALM-VIS-001; it is not a regression. Evidence: audit/realm-vis-001-live/after/bell_after_live_crop.png, bell_before_harness_crop.png. Suggested owners: Art & Technical Artist and Grok Build (the draw.ts wing-18 branch). The fix must use pack or owner art only.

## DEF-TILECLICK-001 (S2, Open, 2026-10-26)
Live index-pyMdCa5Y: in Svarga, tile clicks report "Too far" and only WASD moves; clicking the Svarga arch does not cross, only E at the prompt. Breaks the tile-click pillar (click, path, arrive, act). Source: Systems Designer, AC7 session.
## DEF-MAPTAB-001 (S3, Open, 2026-10-26)
The Svarga map tab does not respond when opened from Homestead.
## DEF-CLOCK-001 (S3, Open)
The HUD clock freezes at 9:59 PM in 3 realms (QA, REALM-VIS AFTER).
## DEF-AUDIOKEY-001 (S3, Open)
The xdruid-audio-v2 storage key is absent on live (QA).
## DEF-STALL-001 (S3, Open)
Idle 500-517 ms frame stalls in Svarga; seen before and after REALM-VIS-001.

## DEF-HEALTHREASON-001 (S3, Open, 2026-10-26 6:16 PM ET)
Live routes-DWM3aLOe: "Weak after fainting..." shows for any health under 50, including ghoul or combat damage, so the stated reason can be untrue. That breaks the owner ruling "show why". Fix: the reason line names the actual cause (fainting, wounds, hunger or thirst). Also fold the sentence copies (3 copies, @88265/@299436/@300528) into one constant (LE N1). Source: docs/reviews/LE_START-HEALTH-001_impl.md.
- 6:17 PM ET addendum (GAD FAIL): after a faint the sentence shows in the prompt bar, the HUD Body line, and for 2.2 s in the overlay. Keep one copy: keep the Body line and drop the prompt message (the overlay may stay). Fix this in the same follow-up slice, START-HEALTH-001b. Colours: GAD PASS.

## DEF-HPDRAIN-001 (S2, Open, 2026-10-26 6:36 PM ET)
Live index-Cc7QlMsz: in a fresh game, health fell 100 to 45 to 24 within about 60 s in the Tech Market, with red hit marks and no readable cause. That breaks "threat legible before fatal". Possibly the real cause of the owner's "hurt" impression. Source: QA audit/start-health-001-live/README.md.
## DEF-YARDFPS-001 (S2, Open)
Yard, 60 s: 43.6 fps, p95 33.4 ms, 37.1% of frames over 20 ms (Mantra/Svarga was about 1%). Not yet known whether START-HEALTH-001 caused it; no yard baseline on the prior build.
## DEF-CLOCK-002 (S3, Open)
The HUD clock ran backwards once, 12:09 to 11:51 AM.
Ruling on START-HEALTH-001 AC4: field changes explained by time passing (regen, rain, growth) count as PASS; the save envelope and the health, hunger, thirst and pack values are unchanged. AC1 mood: 80 is the seed, and autonomy drifting it up within seconds is accepted.
- 6:49 PM ET (LE): DEF-YARDFPS-001 not caused by START-HEALTH-001. Local A/B: 59.72 vs 59.84 fps. QA figure not reproduced; next slice PERF-BASE-001 (live A/B in a visible browser). DEF-HPDRAIN-001 is pre-existing needs damage: 2 HP/s while thirst or hunger is over 85 (@131050), no cause message; the thirst errand targets the yard well (150,120) regardless of realm (code reading, unverified at runtime). Next slice NEEDS-WING-001 combined with START-HEALTH-001b: errands work in any realm, and the needs step posts a cause line ("Parched: health falling. Drink soon.").

## DEF-LOADREALM-001 (S3, pre-existing)
Loading a save does not restore the realm: the normalise chain (@264118) calls court-spawn (@29384) and forces wing 0. Found by GB, confirmed by GP on 2026-10-26.

## DEF-STARVING-001 (S2, triage)
The Starving cause line never appeared live with hunger at 0-1 (QA, 2026-10-26). Possibly hunger is stored inverted relative to thirst. LE is triaging.

DEF-STARVING-001: REJECTED (not a defect). Hunger counts up (0 = fed) and the trigger is >85. LE triage, 2026-10-26 8:35 PM.

## DEF-FAINTCAUSE-001 (S2)
The faint message "He faints. Time passes..." doesn't say thirst or hunger caused it, which breaks the owner ruling that low health shows a readable reason. Found by QA r2, 2026-10-26 9:10 PM.

## DEF-FAINTDUP-001 (S3)
While fainted, "Weak after fainting: eat, drink and rest to recover." shows twice on screen, in the Body panel and in the faint overlay (QA r3). CoS ruling: this counts as doubling. It is fixed with DEF-FAINTCAUSE-001 by making the overlay line name the cause instead.

## DEF-DRINK-001 (S2)
The player can't drink manually. Clicking the well only fills the can or restores stamina, and only the Autonomy errand lowers thirst. This breaks tile-click (click the object, then act). Found by QA r3.

DEF-YARDFPS-001: DOWNGRADED to "not reproduced as a regression" (PERF-BASE-001, 2026-10-26 10:50 PM). The software-rendered test browser caps fps near 43 on every build. A real verdict needs a GPU-backed browser. It stays open as an environment limitation.

DEF-LOADREALM-001: raised to S2 (QA DEF-SAVELOC-001 merged in, 2026-10-27).
DEF-LOADREALM-001: by design (owner, content.ts:1589; CoS 4:51 PM). Annotated by LE 2026-10-28 ~4:52 PM ET. Every load opens on the upper farmland: live court-spawn `A` @30909 runs on every load from the normaliser `Gh` @273305 (routes-qv4hagwM.js); repo placeCourtSpawn content.ts:1589-1596 via save.ts:87. Load is not changed. Any slice that relies on a saved realm or position (PORTAL-CYCLE phase A, OCCULT R1/R3) needs an owner escalation first (DECISIONS 4:51 PM ET). Evidence: ship/drafts/DEF-LOAD-WING0-001.txt (superseded draft). Backup: DRUIDI_DEFECTS.md.bak-pre-le-1651.
## DEF-SVARGA-EDGE-001 (S3)
The druid can walk off the Svarga tile edge onto the clouds. Collision follow-up to TILECLICK-002.

- DEF-TC-ARCH-001 (S2, open, 2026-10-27): live TILECLICK-002, clicking the Svarga arch from the sidewalk says "No path there." and he does not move. GP triage pending.
- DEF-TC-TOAST-001 (S3, open): click-fail toast text about 11 px tall.
- DEF-TC-REGEN-001 (S3, open): click walk regenerates stamina at the standing rate (8/s) instead of walking (3/s). GP triage; fix in TILECLICK-002b with ARCH-001 and TOAST-001.

## 2026-10-27 9:40 PM ET (from QA live run of DEF-RECOVER-CHOICE-001)
- DEF-RECOVER-QUOTA-001 (S2, Planned): at storage quota, the toast says "A copy was kept" but no quarantine copy is written. Main stays corrupt, the recovery panel reopens on every Continue, and no "Saving failed" line appears. One run. Blocks verification of DEF-RECOVER-CHOICE-001.
- DEF-RECOVER-NOMAIN-TOAST-001 (S4, Planned): "A copy was kept" shows even when main was deleted.
- Observation: main is rewritten only on Quit to title, and no autosave was seen during play (A4 PARTIAL).
- DEF-RECOVER-ALLBAD-QUOTA-001 (S2, Planned, filed 9:52 PM ET from GP advisory A1): if every copy is damaged and storage quota is full, the player gets a silent fresh start, and the first save can overwrite the uncopied main. Pre-existing gap. Queued after DEF-RECOVER-QUOTA-001.

## VC-DEF-001 (S3, Open, filed 2026-10-28 4:50 AM ET by Voice & Cinematic Direction; recorded by CoS)
Gendered player text. In en.json: "Autonomy on. He tends the farm." and "Autonomy off. He waits for you." Hardcoded in live code, bypassing LOC: "He faints from his wounds. Time passes…" and "He faints. Time passes…". Proposed neutral text: "The druid tends the farm." / "The druid waits." / "The druid faints from the wounds. Time passes…" / "The druid faints. Time passes…". Fix route: move the faint lines into en.json under LOC-001 together with DEF-FAINTCAUSE-001 (LE implements, GP reviews), then QA greps to confirm no "He" or "his" remains. Owner ruled neutral wording 2026-10-28 2:29 PM ET; Planned. Text-only and reversible. Related: FARM-001. Notes: /workspace/druidi-cinematics/PASS_2026-10-28.md

## DEF-PIPE-GB-ACCESS-001 (S2 pipeline, Blocked, filed 2026-10-28 4:15 PM ET by CoS)
The Grok Build chat used for every publish so far can't be reached from the box browser. grok.com/project/b3e440b6-b8a8-420f-87e6-0cc268374fe2 shows only an empty chat, and grok.com/c/a0bd9e8c-b7f5-4128-b585-6402a2f4f42b returns "You need access" for the signed-in account (CHRISTEFER RUSSELL). No Build route means no submission or publish: CLAMP rev3.8a is ready and waits. Fix: the correct Build chat URL or account. If it isn't resolved within a day, design/inventory work (MANTRA-001 roles) continues and the build queue holds.

## DEF-PIPE-GB-ACCESS-001: status update 2026-10-28 4:25 PM ET (CoS)
- Verified: https://grok.com/project/b3e440b6-b8a8-420f-87e6-0cc268374fe2?chat=a29a3f9d-2775-42ad-a2b7-672b2ad19ab0 opens the Druidi Build chat with full history, signed in as CHRISTEFER RUSSELL.
- Cause: a stale chat link (a0bd9e8c) in DRUIDI_PROJECT_MAP.md and TEAM_BRIEFING.
- Status: Verified locally (access restored). LE to correct the link in both records.

## DEF-BRANCH-SRC-001 (S2, Planned, filed 2026-10-28 4:34 PM ET by CoS)
- Live new saves have no source of branches (found by SD during HEARTH-001).
- It blocks campfire fuel, repair kits and the mansion.
- Fix route: the HEARTH-001 fallen-branch spots (World & Content and DRB).

- DEF-ART-CAMPFIRE-SCALE-001 (S3, 2026-10-28): Lp() draws the campfire 48x40 into 32x27, a non-integer 0.67 scale. HEARTH-001 must draw campfire and firepit at the same integer scale so the station doesn't change size. Found by the GAD.

- 2026-10-28 4:46 PM ET. Found by W&C from reading the code; not yet verified independently.
  - DEF-ICON-BRANCH-001 (S3): the Branch item icon uses the stone cell (32,0) of resources.png.
  - DEF-NAV-NE-001 (S2): the NE quadrant can't be reached from spawn, and the north dirt path is blocked at x112-208.
  - DEF-COLL-TREE-001 (S3): the centre-east trunk has no collider, and the gate-tree collider sits about 10 px west of its trunk.
  - QA and the LE are to confirm all three in play.

## DEF-HEARTH-SITDEAD-001 (S4, Open, out of scope; filed 2026-10-28 ~4:54 PM ET by LE per CoS 4:53 PM ET)
- **What:** the "Sit by the fire" interaction (kind `hearth`: +8 stamina, "You sit by the fire. The warmth settles in.") is unreachable dead code. No target of kind `hearth` is ever built.
- **Live evidence** (`ship/live/routes-qv4hagwM.js`, sha256 `101b8362…25f2`; character offsets):
  - The prompt `if(t.kind===\`hearth\`)return\`Sit by the fire\`` is at char @105202.
  - The click handler `i.kind===\`hearth\`?(e.stamina=Math.min(100,e.stamina+8),{msg:\`You sit by the fire…` is at char @113237.
  - `` `hearth` `` appears only in these 2 handlers. No `kind:\`hearth\`` literal exists among all `kind:` literals in the bundle.
  - The target builder `Ss` (char @102404) adds `ft` stations plus plot, flower, branch, animal, cat, hand, xiang64, maid and ground only. The `ft` entry is `{id:\`fire\`,…,kind:\`fire\`}` (char @27923, verified 4:54 PM ET).
- **Repo evidence** (`repo-season` HEAD 33ab261): the handlers are at `src/game/logic.ts:915` (prompt) and `:1164-1166` (stamina +8). `targets()` at `logic.ts:774-823` builds no hearth, and `SPOTS` at `content.ts:1364+` has no kind `hearth` (the campfire is `content.ts:1368`, kind `fire`).
- **Impact:** none for players; this is dead code only.
- **Decision (CoS 4:53 PM ET, as reported by CoS):** logged and left unchanged in HEARTH-001. Fix route: a later cleanup removes it or gives it a target, by owner decision.
- DEF-ICON-BRANCH-002 (S3, 2026-10-28 6:04 PM ET): world branch draw at draw.ts:5644 blits resources.png x=16 instead of x=48. The fix belongs in WO_HEARTH-001_GB. Split from DEF-ICON-BRANCH-001 (inventory icon me(32,0)).
- DEF-ICON-SCALE-001 (S3, 2026-10-28 6:15 PM ET, Art&TA): res icons render at non-integer scale (x1.75/x1.625 live), which breaks G2 pixel integrity. Fix: integer 1x or 2x.
- DEF-MANIFEST-CSV-268 (S4, 2026-10-28 6:15 PM ET, Art&TA): asset manifest CSV row 268 has its columns shifted by unquoted commas. Owner: AMG. STATUS: Verified locally 6:16 PM ET by CoS: 314 records, all 315 lines have 20 columns.
- DEF-ICON-REPAIRKIT-001 (S3, 2026-10-28 6:15 PM ET, Art&TA): the Repair kit item uses the coal cell me(64,0).
- DEF-ICON-SLOTCONTRAST-001 (S3, 2026-10-28 6:17 PM ET, GAD): dark wood items sit at about 1.3-1.6:1 against the #1a140f slot. Fix the slot, not the pack art: a lighter fill or a 1 px light inner rim for dark items. Owner: Art&TA; GP implements.
- DEF-HUD-HOTBAR-390-001 (S2, 2026-10-28 6:21 PM ET, Art&TA): the touch hotbar overflows a 390 px phone viewport. It must be fixed inside ICON-SLOT-001.

## DEF-PIPE-HERB-LIC-001 (S3 pipeline, Blocked, filed 2026-10-28 8:16 PM ET by CoS)
HERB-001 (WO rev1, LE structural PASS 2026-10-27 12:59 AM ET) has waited on the flowers.png licence clearance since 2026-10-27 12:57 AM ET, more than a day. Licensing is an owner approval boundary, already raised. Action: queue skips HERB-001; Licensing Compliance Officer to file a LIC_ record for flowers.png (source pack, licence text, provenance) so the owner can rule from evidence. Nothing substituted.

- DEF-MOD-STRINGS-001 (S4, 2026-10-29 4:55 AM ET): mod crop names/blurbs are raw strings outside en.json; LE+DRB to add a neutral-druid-wording check for mod text. No invented locale keys. Source: Voice & Cinematic pass 2026-10-29.

- DEF-PIPE-PASTE-ENC-001 (S3, process, opened 2026-10-29 9:30 AM ET, CoS): Grok Build WO pastes copied from a local http tab without charset=utf-8 arrive as mojibake. First hit: BUILD-SPLIT-CLAMP-001 rev1a dispatch (298 non-ASCII chars). Mitigation: correction note to Build; serve future pastes with charset=utf-8 and verify char count = decoded length before sending. Correction note sent to Build 2026-10-29 ~11:20 AM ET (ASCII-only message); STEP 0 output showed no mojibake. Status: In progress (LE procedure memo pending).

- DEF-ERR-001-MOUNT (S3, 4:52 AM ET): ErrorBoundary never mounted (druidi-repo 170bd50; routes/index.tsx:26). QA_ERR-001_audit.md.
- DEF-ERR-001-RECOVERY (S2 provisional, 4:52 AM ET): no save-recovery UI in druidi-repo; listRecoveryOptions unused (save.ts:88). Severity re-rated once compared against live source (Grok Build tag live-qv4hagwM, 58c74cad), which has a quarantine toast.
- DEF-ERR-001-COPY (S3, 4:52 AM ET): raw err.message shown, unconditional "defect filed/save intact" copy (ErrorBoundary.tsx:23-24). Folded into TELEM-LOCAL-001.
- RISK: public druidi-repo diverges from the live source tree held in Grok Build; repo commits are not live.
- 4:54 AM ET CoS update DEF-ERR-001-RECOVERY: live has recovery picker + notices (QA static read, audit/err-001/live). Re-scoped to edge: all copies unreadable AND quarantine copy fails, so a silent new game and a possible overwrite of the uncopied main by the first autosave. S2 retained (possible silent save loss). Repro approved in a throwaway profile with filler keys only. DEF-ERR-001-COPY is repo-only (not in live).
- DEF-TEST-CHAIN-001 (S3, 4:59 AM ET): druidi-repo npm test chains suites with &&, so src/*.test.ts never run once the first suite fails; logic.test.ts cannot load (extensionless import in roostersound.ts); 8 og/head failures in grok-pwa-plugin.test.mjs. Owner: LE.
- 5:00 AM ET CoS: DEF-ERR-001-RECOVERY REPRODUCED live by QA (1/1, incognito, filler keys only): all copies bad + quota full → new game with no notice, first save overwrites corrupt main, no quarantine copy. S2 confirmed. Merged into DEF-RECOVER-ALLBAD-QUOTA-001 (WO rev3c); its "never starts" wording contradicts live and GP is reconciling it.
- 5:06 AM ET CoS correction: the line at 489 is stale. The queued WO is rev3d (2b7f30ad…). Live cause traced by GP: at quota the quarantine write throws, the game starts fresh with an empty notice and no hold, and the first save overwrites main. "Never starts" was the fix goal, not the observed behaviour. rev3e is in draft with Q1 (loader-throw hold) and Q2 (title-screen notice) ruled in scope.
- DEF-AUD-QUOTA-001 (S3, 5:28 AM ET): live Mute writes to storage before updating label/sound with no error handling (bundle @70072, @68641). At full storage on a fresh profile the first Mute press throws and nothing changes, so audio cannot be silenced (mute-playable rule). Source QA_ALLBAD_rev3f.md R1, static read only, no repro yet. Owner: Audio Lead + GP. **SUPERSEDED 4:58 PM ET:** symptom REPRODUCED locally (QA 71556b49). Mute applies about 184 ms late while the label stays 'Mute', and the sliders snap back. The 'nothing changes' wording above is wrong.
- DEF-QA-PARAM-NOTICE-001 (S4, 5:28 AM ET): under ALLBAD rev3f, ?qa failures would show "None of your saves could be read." even when the saves are fine.
- 5:28 AM ET QA correction to the Oct 30 repro: the watcher only logged newly added elements, so "no notice" is narrower than stated. The overwrite finding stands.

- DEF-QA-PUBLIC-001 (S3, Proposed) 2026-10-30 5:38 AM ET: per LE review LE_ALLBAD_rev3g.md, the ?qa path in the live bundle can be run by any visitor (@296726); it is not dev-gated. Its outer catch shows no notice (LQ3: no approved key). Owner: LE/GP, queued after ALLBAD; a gate or notice key goes to the LOC slice.

- DEF-SURV-SHADE-WARN-001 (S2, Proposed) 2026-10-30 2:20 PM ET: shade contact deals 6 HP/s with no warning beforehand, which breaks the survival readability rule. Spec by SD, implementation by GP after ALLBAD, verification by QA.

- CORRECTION 2026-10-30 2:20 PM ET to line 491 (DEF-AUD-QUOTA-001): the faulty code is in routes-qv4hagwM.js, not index. toggleMute calls persist() before apply() with no try/catch around setItem, and all 5 volume setters share the flaw (Audio Lead, confirming QA). Fix spec: ship/drafts/DEF-AUD-QUOTA-001_fix_spec.md, queued after ALLBAD.

- DEF-AUD-MUTE-HEAL-001 (S3, Proposed) 2026-10-30 2:25 PM ET: the blackbird old-tone heal (+6 health, +8 mana, plus its message) is disabled when muted or when Master is below 0.02, so muted players lose a mechanic. This breaks the mute-playable rule. Source: Audio Lead code reading of routes-qv4hagwM.js (docs/reviews/AUDIO_MUTE-MAP.md, G1), not yet verified. Owners: GP and Audio Lead. SD rules whether the heal stays; if it does, it must work with sound off and show a visual cue. QA verifies.

- DEF-CLAMP-FILL-MSG-001 (S2, Open, BLOCKS CLAMP publish) 2026-10-30 2:35 PM ET, filed by CoS from LE review r2 docs/reviews/LE_WO_BUILD-SPLIT-CLAMP-001_step1_r2.md (sha256 4103793df7856926d30377fcd4a762ed7c85779d59c8dc954f6023c2fe32990b), finding F1: in CLAMP commit 9858e04f, logic.ts:1642 (the 'fill the can' branch of resolveAction) returns a bare string where {msg, system} (Spoken) is expected. After a successful fill s.message is undefined; the desktop HUD (hudNotice -> wingLine) throws TypeError on .startsWith, and the live wording "Filled the can at the well." is lost. Same code is in the CLAMP bundle routes-CD55Un-R.js. tsc --strict: parent 0 errors, CLAMP 2 x TS2322 at :1642. Save not corrupted (encoder resets message). Not in live (live-qv4hagwM is unaffected). Missed by the 160-test TAP and every AC. Fix: WO_BUILD-SPLIT-CLAMP-001 rev1d (spoken(...) wrap, fill-message test, tsc no-new-errors gate). Re-review: Repo Engine Auditor (non-LE). Status: Proposed fix drafted; not sent to Build.

- DEF-TEST-TSC-001 (S4, Open, pre-existing, NOT in CLAMP scope) 2026-10-30 2:47 PM ET, filed by CoS from RA review docs/reviews/RA_WO_BUILD-SPLIT-CLAMP-001_rev1e.md (sha256 f4f1c3c2759eeb6ea099f646037ec173173f94dfdb48132a402fc8dd5847cc29): `npx tsc -p tsconfig.json --noEmit` (TypeScript 5.9.3) reports 3 type errors in src/game/logic.test.ts on the live-qv4hagwM source: (1629,26) TS2345 'HealthCause' not assignable to 'CauseLineId'; (1896,13) TS2367 types '1' and '18' have no overlap; (2008,25) TS2322 'number' not assignable to '0 | 1 | … | 19'. Test files only; non-test files are 0 errors; tests pass at runtime. In the CLAMP tree they sit at 1632/1899/2011. Carried as the expected pre-existing set in the WO_BUILD-SPLIT-CLAMP-001 rev1f no-new-errors tsc gate. Fix later under its own WO. Owner: LE.

## 2026-10-30 4:29 PM ET: follow-ups from the DEF-AUD-QUOTA-001 review (GP N3/N4). Status: Proposed, out of scope for AUD-QUOTA.
- DEF-AUD-LOAD-DENIED-001 (S3): the typeof localStorage check at audio.ts L31 is outside the try block, so the load can throw when storage access is denied.
- DEF-TILES-QUOTA-001 (S3): the assay-tiles-v1 write has the same unguarded setItem pattern when storage is full.
- 4:48 PM ET: DEF-AUD-QUOTA-001 is REPRODUCED locally at S3 (QA 71556b49). It is no longer a hypothesis: the mute applies silently while the label is wrong, and the sliders snap back. MEDICAL rev1 gets a QA domain PASS with required changes (b77885f1, items M0–M5). The QA CLAMP live script is rev3a-FROZEN (6183def6). QA_ALLBAD_RUNLOG is filed (9b6d30b5), with nothing run live.
- 4:52 PM ET: AUD-QUOTA WO rev4 is filed (33100733) with AC10, a UI-state truth check. N5 is split out as DEF-AUD-BIRDHEAL-001 (Proposed, S4). The L491 symptom text is to be replaced with what QA's repro (71556b49) observed: Mute applies about 184 ms late while the label stays 'Mute', and the sliders snap back. Rebuilt bundles are accepted only from Grok Build.

- DEF-AUD-BIRDHEAL-001 (S4, Proposed; QA result: NOT REPRODUCED (LOCAL), closure is CoS's call), added by QA & Playtest 2026-10-30 ~5:20 PM ET.
  - Claim: the blackbird "old tone" heal (+6 health, +8 mana, "A bird sang the old tone. The hurt loosens.") never fired in the 150 s run-H control window (QA repro 71556b49 §4; split out of AUD-QUOTA N5 at 4:52 PM ET).
  - Trigger (CODE INFERENCE, routes-qv4hagwM.js): wing 0 (@133765); `ta(e,r,Ia().muted||Ia().volume<.02)` (@133778). The old-tone song (@63005) needs all of:
    - only bird-2, the one blackbird (Bi @61152);
    - standing (stand lasts 0.7–2.3 s, @161973/@161612), within 92 px and 18 px or more away (takeoff @161956);
    - a stand-song due (c.next/c.busy @62724; fewer than 2 birds busy @62908; no storm; before 20:00 @61849);
    - seed%4==1 (1 stand-song in 4, LCG @63294);
    - clock ≥ Gi (12 at page load, then a 58 s cooldown @61383/@63250);
    - sound on.
    The heal follows 3.2 s later, only if health < 97 or mana < 90 at song time (@62980, @61974).
  - LOCAL runtime (localhost copy of the live build, throwaway saves, each edit logged; evidence /workspace/audit/def-aud-birdheal-001/, report docs/reviews/QA_REPRO_DEF-AUD-BIRDHEAL-001.md):
    - with the conditions met and sound on, it FIRES as coded: +6.16 health and the message, 3.23 s after the song;
    - in a 150 s run-H-style replay the blackbird never stood within 92 px (0 of 1342 samples), so the earlier window did not meet the conditions;
    - the identical seeded run with a real Mute fires no heal, which observes the mute gate (DEF-AUD-MUTE-HEAL-001, L501).
  - Owners: CoS (closure), SD (whether the trigger's rarity is intended), Audio Lead (AUDIO_MUTE-MAP A4 omits seed%4, the initial Gi and the s<2 cap).
- 2026-10-30 ~5:20 PM ET (QA & Playtest, recording CoS rulings relayed 5:17 PM ET; DECISIONS L526-528). Append only; the L513-527 entry is unchanged.
  - DEF-AUD-BIRDHEAL-001 stays **OPEN, S4, as a design item, routed to SD. It is not closed.** Reason (CoS): a heal that requires sound breaks the mute-playable rule.
  - The repro result stays NOT REPRODUCED (LOCAL): the heal fires as coded when its conditions are met. The open item is the sound-gated design.
  - OQ-B2: GP N5 still needs a unit test.
  - OQ-B4: the forced seeding is acceptable for the repro, with the disclosure kept.
  - QA report rev1: docs/reviews/QA_REPRO_DEF-AUD-BIRDHEAL-001.md.

## DEF-STAFF-A7-001 — Mantra texts have no dedicated Cultural & Respect Reviewer (opened 2026-10-31 4:15 PM ET, CoS)
- SPEC_MANTRA-001 §11 A7 requires a dedicated Cultural & Respect Reviewer before any MANTRA text reaches Grok Build. SD is interim Respect reviewer only (DECISIONS L261) and states rev1 is not a cultural sign-off.
- Effect: the mantra stream (priority 1) cannot reach Build even when set 1 is otherwise verified.
- Action: SD filed docs/reviews/SD_STAFFING_BRIEF_CULTURAL_RESPECT_REVIEWER_2026-10-31.md (sha 4a04e8ce, 4:14 PM ET; CoS ruling 2026-10-31: this path is the record) (TO_BOTS_2026-10-31_1615.txt item 4); the parent decides whether to stand up the reviewer as a teammate.
- Status: Open.

## DEF-LIVE-PROV-001 — Live bundle changed with no deployment record (opened 2026-10-31 8:15 PM ET, CoS)
- Between 4:11 PM and 8:03 PM ET the live site moved from index-mHdr5Std/routes-qv4hagwM/styles-DWcw_ZwF to index-PZ4BeOms/routes-R7hmDctp/styles-CoC1HozG. No CoS or bot publish is recorded; the build is not the CLAMP fix (5df1a8f6) build and contains strings from held work (faint/CHR-10, autonomy lines). Evidence: DEPLOYMENT.md 8:03 PM and 8:13 PM ET entries.
- Risk: held save field `s.faint` may now be live; old saves must still load (additive only). Smoke: title loads, 0 console errors, save key unchanged.
- Actions: owner asked whether they published (parent); QA live checks (load an existing pre-change save, save round-trip, faint path readability, east house kind=house, pond west-center, muted play, console errors); LE source attribution (which tree produces these bundles).
- Rollback: the DRAFT rollback note in DEPLOYMENT.md is NOT executed; any rollback needs the owner, since it would remove whatever the owner shipped.
- Status: Open (S2 until QA confirms old saves load).

## DEF-LIVE-FAINT-LEAD-001: Only one faint warning, about 30 s real before the faint (S3, Proposed). Status: Open. Filed 2026-10-31 8:38 PM ET by QA & Playtest (CoS ruling 8:38 PM ET)
- Build: LIVE https://Xdruidi.grok.me, index-PZ4BeOms (15a6e515), 2026-10-31. Headless Chrome 156.0.8078.47, 1920x1080 desktop, throwaway profile, Mute on, Autonomy off.
- Expected: staged cues per SURV-001 §7 ("Hungry"/"Thirsty" → "Weak with…" → "Slowing…", ~5.5-7 h lead); SURV-001 L151 "85→faint (health 100→10 at −2/h) takes 45 h" (about 45 min real at 1 game-h ≈ 1 min).
- Observed: no warning text before thirst 85 (the `.grace-line` list was empty). At 8:30:43.5 PM EDT the first and only warning appeared in the Body card: `Parched: health falling. Drink soon.` (health 99.63, thirst 85.15). Health then fell about 3 per real second; faint at 8:31:13.9 PM EDT, so the lead was ~30 s real. No data or item loss.
- Steps to reproduce:
  1. Fresh game on live; Mute on, Autonomy off; no further input, druid idle in the Courtyard.
  2. Let thirst rise past 85 (12.8 → 85 in about 85 s real).
  3. Watch the Body card `.grace-line` and health until the faint.
- Reproducibility: 1 of 1 natural run (run_LIVE_FNAT); same strings in the same order in the SETUP run (run_LIVE_F, in-memory edits logged).
- Evidence: /workspace/audit/live-pz4beoms/evidence/run_LIVE_FNAT_20261031-202905/ (series.jsonl, texts.jsonl); /workspace/audit/live-pz4beoms/evidence/run_LIVE_F_20261031-202804/; report docs/reviews/QA_LIVE_PZ4BeOms_2026-11-01.md (F-1).
- Severity reasoning: S3 readability; no save or item loss. With Autonomy on (the default) the druid goes to drink by himself (not exercised), so exposure is mainly Autonomy-off players.
- Related: CHR-10 / DRUIDI-SURV-002.
- Owning bot: Systems Designer (design), Gameplay Programmer (implementation).

## DEF-LIVE-FAINT-CAUSE-TEXT-001: Faint overlay cause disagrees with the HUD (S4, Proposed). Status: Open. Filed 2026-10-31 by QA & Playtest
- Build: LIVE https://Xdruidi.grok.me, index-PZ4BeOms (15a6e515), 2026-10-31. Desktop headless Chrome.
- Expected: the overlay and the HUD name the same faint cause.
- Observed: with both needs > 85, `.faint-dim` = `He faints from thirst. Time passes…` while HUD `.hud-sub` = `Fainted from hunger and thirst.` CODE INFERENCE: `ri()` maps "hunger and thirst" to the thirst line.
- Steps to reproduce:
  1. Fresh game, Autonomy off, idle until hunger and thirst both exceed 85 and the druid faints.
  2. Compare the overlay text with the HUD line.
- Reproducibility: 1 of 1 (run_LIVE_FNAT, 8:31:13.9 PM EDT).
- Evidence: /workspace/audit/live-pz4beoms/evidence/run_LIVE_FNAT_20261031-202905/texts.jsonl; report F-2.
- Owning bot: Gameplay Programmer.

## DEF-LIVE-FAINT-WORDING-001: Faint and wake strings differ from SURV-001 (S4, Proposed). Status: **Closed: superseded** (2026-11-02 ~4:22 PM ET, SD; CoS ruling 4:21 PM ET accepting SD Part B pick B1). Filed 2026-10-31 by QA & Playtest
- Build: LIVE https://Xdruidi.grok.me, index-PZ4BeOms (15a6e515), 2026-10-31. Desktop headless Chrome.
- Expected: SURV-001 L68 / §7: "He faints. Time passes…" / "He wakes where he fell."
- Observed: live uses cause-specific lines (e.g. `He faints from thirst. Time passes…`) and `You wake on the spot, weak.` The overlay shows for only ~2.4 s.
- Steps to reproduce: trigger a faint (as above) and read `.faint-dim` and `.prompt`.
- Reproducibility: 2 of 2 (run_LIVE_F, run_LIVE_FNAT).
- Evidence: /workspace/audit/live-pz4beoms/evidence/run_LIVE_F_20261031-202804/, /workspace/audit/live-pz4beoms/evidence/run_LIVE_FNAT_20261031-202905/; report F-3.
- Note: not checked whether a later WO superseded the SURV-001 wording; the owning designer should rule.
- Owning bot: Systems Designer.
- Resolution (2026-11-02, SD; CoS 4:21 PM ET): B1. The live wording is the ruled wording: cause-specific overlay lines (START-HEALTH-001c, LE PASS) and wake line "You wake on the spot, weak." (START-HEALTH-001b CoS Q1). SURV-001 §2 L68 and §7 Faint row amended to match (docs/design/SURV-001_REALM_SURVIVAL.md and ship/drafts/SURV-001.md). No code change; logic.ts:535 unchanged. Ruling text: docs/reviews/SD_DEF-LIVE-FAINT-LEAD-001_staged-need-warnings_2026-11-02.md §9. The overlay/HUD cause mismatch stays open as DEF-LIVE-FAINT-CAUSE-TEXT-001 (GP Part A).
- 2026-10-31 9:09 PM ET DEF-ICONSLOT-FC3-001 (S4, Accepted known limit): with P-B anchoring (cc8c88b1), the 13-14 line loader+storage-full notice (~6s) lifts the 8-button grid over the druid at 375/360 px. FC3 bar (5-line notice) met. Revisit with a notice-layout design slice.
- 2026-10-31 9:23 PM ET DEF-SAVE-GAMEPAD-CLICK-001 (S4, Open, pre-existing on base): gamepad A plus a click in the same frame saves twice (QA a18894e3). Fold into input-save debt slice (RISK-SAVE-MULTIPATH-001).
- 2026-10-31 9:23 PM ET Ruling: docs/LIVE_RECON_NITRO_TOKEN.md (stand-in, no secret per QA count scan) must never ship; removal commit required before any merge candidate; recon patch 0fe49d10 internal-only.
- 2026-10-31 9:45 PM ET UPDATE DEF-ICONSLOT-FC3-001 wording (GAD 2d4353e2): grid covers the druid at >=12-line notices at 375/360, >=13 at 390, >=14 at 720; real messages max 10 lines, so real play is clear.
- 2026-10-31 9:45 PM ET DEF-ICONSLOT-FBB-001 (S4, Accepted known limit; follow-up slice ICON-SLOT-NOANCHOR proposed): browsers without CSS anchor positioning (~12.6%: Safari<=18, Firefox<=146/ESR140, Chrome<=124) use the 165px fallback, so 3+-line notices run under buttons by up to 136px. Reaches only narrow desktop windows today. Fix path: ResizeObserver setting px position. FB-A fixed in GP 00c468a7.
- 2026-10-31 10:07 PM ET UPDATE DEF-ICONSLOT-FC3-001: raised grid has no upper limit; synthetic 36-line notice at 360 pushes top button row off-screen (ATA 6004d85f). Not a regression; real messages max 10 lines. Accepted S4; revisit in notice-layout slice with ICON-SLOT-NOANCHOR.
- 2026-11-02 ~5:10 AM ET UPDATE DEF-ICONSLOT-FBB-001 (S4, Accepted; CoS ruling as relayed to QA & Playtest): the no-anchor-support overlap (QA cc8c88b1 rerun item 4, fallback-path RC1: 3+-line notices under the 165px grid) is accepted as an S4 exception to ICON-SLOT spec rev11f. ICON-SLOT on 00c468a7 recorded PASS (LOCAL). Entry already filed 2026-10-31 9:45 PM ET above; this line records the ruling, not a new defect. Publish waits on the owner's keep/rollback ruling. Recorded by QA & Playtest.
- 2026-11-02 11:20 AM ET DEF-CHANGELOG-003-MODCLAIM-001 (S2, Open; filed by CoS, closes the CoS-held item from TO_BOTS_2026-11-02_0920 #5). Public changelog page src/routes/changelog.tsx on origin/main 99d2fec, lines 61 and 68, tells players new content "can now be added by dropping a simple definition file into a registry. The engine loads it safely..." and "The pumpkin is the working sample." CoS checked origin/main 99d2fec at 11:20 AM ET: `git grep modding -- src` matches only src/game/modding.test.ts, so modding.ts is not wired into the game (MOD-004 F1, MOD-005 N2, MOD-007 C3). Pumpkin absence in DEFS is per MOD-007 (not re-checked by CoS). Fix path: draft WO ship/drafts/WO_CHANGELOG-003-CORRECTION.md (GP implements, LE structural review, QA raw check). Correction ships only with the next authorized publish; no separate Build trip (CHR-60 hold per MONTH_PLAN_2026-11). Owning bot: Gameplay Programmer.

## DEF-DISPATCH-UNDELIVERED-001 — Teammate orders from scheduled runs have no delivery path (opened 2026-11-02 4:10 PM ET, CoS)
- Status: Blocked (process). Severity S2.
- Evidence: TO_BOTS_2026-11-02_0920 (due 2:00 PM) and _1120 (due 4:00 PM) have no result files and no DELIVERY record; newest docs/reviews file is 5:34 AM ET. Scheduled runs have no agent-messaging tool, so orders sit in ship/outbox until the parent relays them.
- Effect: every stream stalls between parent sessions; CHR-55 (mantra Set 1, due Nov 3) is also blocked on DEF-STAFF-A7-001 (open since Oct 31 4:15 PM, >1 day).
- Fix route: parent relays ship/outbox/TO_BOTS_2026-11-02_1610.txt and writes a DELIVERY_ file per relay; scheduled runs keep writing orders to the outbox.

- DEF-LIVE-BODY-CLIP-001 (S3, opened 2026-11-02 5:13 PM ET by CoS from GAD FL-11 6eadc73a): live CSS clips Body panel lines to one row (about 24/25/26 characters at 360/375/390), so long need, cause or wound lines lose their action text. Fix: W&C F1 (all lines 24 characters or fewer) plus GAD F3 re-measure. 6211c5e (both-N3) is held until FL-11 passes.


## 2026-11-02 5:22 PM ET: SURV-002 live-verification follow-ups (CoS ruling 5:22 PM ET; source QA 48331ff9). Status: Open. Logged by SD ~5:26 PM ET
- **SURV-002-FU-A4 (S4, Open; owner QA):** A4 "a faint after 18:00 starts the next day, clock 06:48 plus the leftover" is PASS on state values only (LATE run: day 1→2, time 0.20206 vs code-expected 0.201) and PARTIAL on display: the HUD clock string was not captured, so "06:48" was never read from the screen. Close by capturing the visible clock text after a late faint on the live build (muted), in a throwaway profile.
- **SURV-002-FU-RING (S4, Open; owners QA, with LE/GP for a safe seed):** the ring-bite case (wing 4) is NOT TESTABLE on live without a seeded ring encounter. Ring bites stop at 20 HP (`Math.max(20, …)` in the ring step; TD-035), so the check is that a bite never faints and the wound line shows. Close by a ring-bite run on live, or on the trial build if CoS accepts that as the record; needs a safe way to reach or seed a ring encounter in a throwaway profile.
- Not logged here (QA listed them as non-blockers, already tracked elsewhere or open WO questions): F-2 overlay single cause (DEF-LIVE-FAINT-CAUSE-TEXT-001, Part A fde3375b not live); T-1 scythe wear during exhaustion (open WO question for SD/GP); H-1 DAY tab crash under host load (harness).

## 2026-11-02 6:29 PM ET — new defects from QA 2bd56a3b (not caused by body-clip)
- DEF-EAT-SEAL-001 (S2, Open): at the seal, Eat shows 'Active tool off. Scythe stays in the pack.' and hunger doesn't drop. The action is routed to the wrong handler, so eating can fail. Owner: GP to diagnose. Verifier: QA.
- DEF-HOTBAR-OCCLUDE-001 (S3, Open): on narrow screens the joystick and E button cover hotbar slots 1 and 8. Also present on ecb30ed2. Owner: GP. Fit review: GAD.
- DEF-HUD-10PX-001 (S3, Open): 13 vital and heading texts are 10px, below the 11px floor. This is the follow-up from the 6:10 ruling, together with C1 (Grime row jitter).

## 2026-11-02 8:20 PM ET — CoS updates
- DEF-DISPATCH-UNDELIVERED-001: partially resolved. DELIVERY_2026-11-02_1612.txt records the 1610 relay (GP, LE, QA, SD accepted) and the streams produced results 4:14–6:33 PM ET. Stays open as a process risk: scheduled runs still can't message bots, so the 2020 orders wait on the parent relay.
- DEF-STAFF-A7-001: still Blocked (>2 days). CHR-55 mantra Set 1 misses its Nov 3 due date unless a Cultural & Respect Reviewer is stood up. W&C prepares the source/credit sheet as a draft only.

- 2026-11-02 8:21 PM ET (corrects the 8:17 line): the 2020 order set was delivered and all 7 recipients accepted (ship/outbox/DELIVERY_2026-11-02_2020.txt). DEF-DISPATCH-UNDELIVERED-001 STAYS OPEN as a process risk: scheduled runs still cannot message bots, and every order set depends on the parent relay.

- 2026-11-02 8:33 PM ET: SURV-002-FU-A4 CLOSED. QA ran it live on PZ4BeOms (9d38c891): wake time = 6:48 + time past 18:00, and it matches the code. SURV-002 stays Verified live with ONE caveat, SURV-002-FU-RING (ring bite not testable live), which is still open.
- DEF-HUD-WEATHER-CLIP-001 (S4, Open): at 1365px the weather word is cut to 'Cle…'. Seen live by QA 9d38c891. Owner: GP. Fit review: GAD. Queued after FL-11.

- 2026-11-02 8:54 PM ET, from GAD scope 7538b63a:
  - DEF-HOTBAR-OCCLUDE-001: GAD's CSS-only fix P6 is ACCEPTED and queued to GP after EAT-SEAL.
  - DEF-HUD-WEATHER-CLIP-001: the weather column fix is ACCEPTED, scoped to min-width 1280px until 721-1279px is measured.
  - DEF-HOTBAR-SCALE-001 (S4, Open): handheld hotbar icons are scaled 1.125x, which isn't an integer scale. Needs a GP TSX change.
  - DEF-HUD-1024-OCCLUDE-001 (S3, Open): at 1024px with touch forced, the HUD covers the druid at the farm top. It predates P6. GAD to measure.

- 2026-11-02 9:15 PM ET: CoS ruling: the HUD must not cover the druid at ANY width, not just touch widths. DEF-HUD-1024-OCCLUDE-001 is renamed DEF-HUD-DRUID-OCCLUDE-001 and now covers 1024px with touch forced and 1920px at the top edge of the map (QA 2b204427). Both predate this work. Owner: GP. Measure: GAD.
- DEF-BOX-INOTIFY-001 (S3, Open, tooling): the box's inotify watcher limit is used up, so test:browser fails with ENOSPC. Owner: LE.

- DEF-NOTICE-ACTIONGRID-001 (S3, Open): the notice box has no size limit and can cover the touch action grid (8,190 to 11,497 px2 at 360-390). It is pre-existing and reproduces on live (SD 17cad8da C3). Owner: GP, filed after WO-HUD-FIT-001. Measure: GAD.

- DEF-COPY-ARTICLE-001 (S4, Open): the game shows "Caught a amber fish." because the article is built wrong in code. Owner: GP. Found by W&C (c4ba9cf4).

- DEF-NOTICE-OVERWRITE-001 (S2, Open): with autonomy on, which is the new-game default, prompt writes overwrite player-action notices after a median of about 0.6s, and 109 of 110 fell short of the 1250ms reading floor (GAD 81b36e62). It affects "No food in the pack." Owner: GP. The fix is the SD notice queue (5a0bd14c), with an explicit acceptance test: an autonomy write must never cut a player-action notice short of its hold.
- DEF-HUD-SUBPIXEL-001 (S4, Open): fractional line heights (14x1.25, 11x1.3) and a crest on a fractional x leave text boxes on fractional pixels. It does not gate a release. Owner: GP, after the notice work. Measure: GAD.

- 2026-11-03 11:15 AM ET UPDATE DEF-STAFF-A7-001 (Blocked, open since 2026-10-31 4:15 PM ET): CHR-55 mantra Set 1 has now missed its Nov 3 due date. No Cultural & Respect Reviewer exists on the roster, so SPEC_MANTRA-001 §11 A7 cannot be met. W&C source sheet stays a draft. CHR-56 onward inherits the slip. Standing up the reviewer stays with the parent.

- DEF-NOTICE-WAKE-CLOBBER-001 (S3, Open; severity S3 confirmed by CoS 2026-11-03 11:43 AM ET, DECISIONS L767; filed 2026-11-03 11:39 AM ET by SD on CoS order 11:37 AM ET): on a step that drains a sim intent and also resolves a faint (the early path logic.ts:2364–2368, or :2505), `closeStep` writes `heldNotice` back over the wake line (logic.ts:2290, :2332–2335). `harmNoticeFor` is then false, so the P1 wake line is lost or reaches the notice queue as a P2 line. It is the same-step clobber (L1) applied to a harm line, and it is pre-existing at gp/notice-split 825a65bb. Found by LE review a54c5989 (docs/reviews/LE_SD_rev4-A1_db932d0e_review_2026-11-03.md §5 F13). Code read only, not probe-verified: LE's probe (a1probe.out 1940dbaf) drives NoticeQueue alone and does not run step(). Severity S3 was proposed by SD and confirmed by CoS (DECISIONS L767). Owner: GP. Verifier: LE (a step() unit run). Cited by SD rev4-A1.2/A1.3 GAP-A1-7 and test 27's fixture.

- DEF-NOTICE-FLOOR-RENDER-001 (S3, opened 2026-11-03 11:53 AM ET by CoS from QA 866d2535 and edc9b3c5): at 825a65bb and the rev6 trial e4175930, 7 player-line showings were visible for only 1041-1169 ms, under the 1250 ms floor. The queue timing is correct, but the HUD repaint cadence (0.2 s, or 0.5 s narrow) delays first paint. Owner GP, structural LE, verifier QA. Fix as a new commit on 825a65bb; do not amend.
- DEF-HUD-AUTONOMY-TRUNC-001 (S4, opened 2026-11-03 11:53 AM ET from QA 692f075f): the desktop top bar truncates "Autonomy off. He waits..." with an ellipsis. Owners W&C (copy) and GP (fit), verifier QA.

- DEF-NOTICE-A1-TEXT-001 (S4, opened 2026-11-03 11:56 AM ET from LE ed5a12ae): A1 5b3abdf2 says max k = 20, but the code ceiling is 2 per skill, so k <= 40, and N-1 omits the C4 path. The harm/save "excluded" wording for rule 7 scope, 11(c) and test 33 must cover all the wait the harm/save line adds, and no test covers rise re-entry after harm/save at 825a65bb. Owner SD (text), with GP adding the test, and LE verifying.

- DEF-CREST-FALSE-001 (S3, opened 2026-11-03 12:09 PM ET from W&C 3a0c6520): two live crest lines are false to code. "Too tired to swing." shows below stamina 18, but a swing is refused only below 4. "Burden limit. You cannot run." names a run limit that is never enforced. The CREST-FIT-001 recuts fix both. Owners W&C and GP, verifier QA.
- DEF-LOC-BURDEN-ORPHAN-001 (S4, opened 2026-11-03 12:09 PM ET): the en.json key notify.burden backs nothing and is false to code. Removal is deferred to the localization/wiring slice; no key is deleted now.
- DEF-CREST-CLOCK-FIT-001 (S4, opened 2026-11-03 12:09 PM ET): the clock/sky crest span overflows the 144px desktop cell in 3,064 of 3,844 fills, which copy cannot fix. Layout fix: GP, with ATA visual review.

- DEF-PACK-CHEST-OVERFLOW-001 (S3, opened 2026-11-03 12:37 PM ET from GP dcf1027b): pre-existing. At 360, 375 and 390 px, chest columns 7-8 run past the right edge of the Pack sheet. Owner GP, visual review ATA, verifier QA.

- DEF-CREST-NAME-CLIP-001 (S4, opened 2026-11-03 1:00 PM ET from QA 5c927484): at 721-1279 px (144 px crest cell) the names candrakanta-vyuha, vaitarani-bindu and Training Ground are cut off with an ellipsis; candrakanta-vyuha is 19.2 px over. Fix by layout, with no rename (lore/place names). GP bb495e07 (clock-fit) may cover it; QA verifies, ATA does visual review.
- DEF-NOTICE-FLOOR-RENDER-001: Verified locally at gp/notice-floor-paint 8dcd68fe (QA c6406135, rAF timing 0/105 lines under 1250 ms; LE 1fd99510 conditions closed at 12:47 PM). Not live.

- DEF-NOTICE-TOGGLE-CLASS-001 (S3, opened 2026-11-03 1:09 PM ET from QA 6840d92f): the autonomy-toggle notice "Autonomy off. He waits for you." shows for only 116.7 ms. It is written during the update step without the player-line class, so the next line replaces it at once. This is pre-existing, not a regression. SD classifies it, GP fixes it as a new commit, LE reviews structure and QA verifies.
- DEF-CREST-NAME-CLIP-001: QA PASS at bb495e07 (6840d92f); awaiting LE and ATA. Side effect: below 1280 px the top HUD bottom edge moves from 206.5 to 230.5 px (254.5 px when a name wraps), with druid occlusion unmeasured (DEF-HUD-DRUID-OCCLUDE-001).

## DEF-EXAMINE-STICKY-SUBTITLE-001 (S3, pre-existing; raised 2:10 PM; fix 49748c1e LE PASS) — 2026-11-03
House stores: when the sheet is scrolled, the sticky item row (C7) overlaps the subtitle. Found by QA as O-1 in fb477333 at 1ada62bb. Routed to ATA with the sticky-row review. Status: Proposed.

## 2026-11-03 2:10 PM ET — ATA verdicts (reports 16160f97, a6efaca4, 99b9fdc0, 977c1798, 28118f27)
- DEF-EXAMINE-STICKY-SUBTITLE-001 raised to S3, blocking 1ada62bb. Shadow covers 11.5/15 px of subtitle at 6/6 viewports. Assigned GP.
- DEF-CREST-FIT-OCCLUDE-001 (S3, new): bb495e07 bar raises druid cover at 721–1279 (1024x768 18%->43%, 88% worst) and jumps 24 px past 14 clock chars. ATA REJECT. Assigned GP. Target bar bottom <=206.5 px, stable height.
- DEF-REV6-OPENING-LINE-001 (S3, new): rev6 trial tip e4175930 S10. New-game opening line (content.ts:2689) held ~6 s and truncated 3->2 lines with ellipsis at 360–412. ATA FAIL. Owner: LE stack map.
- DEF-PACK-CHEST-OVERFLOW-001 confirmed: col 8 overflows 146/131/116 px at 360/375/390. Fit target pitch 40. Lattice exception to GAD/SD.
- HUD 50db6ff6 P6: visual PASS with residuals. 37 px pitch is off-lattice in both builds. Pitch rule to GAD/SD under DEF-HUD-SUBPIXEL-001.

## DEF-HUD-BODY-CARD-HEIGHT-001 (S3, pre-existing) — 2026-11-03
With 3 Body lines showing, the Body card pushes the top-bar bottom to 243.28 px at all widths, including accepted 1280. Raised by GP at a9879f92. Linked to DEF-HUD-DRUID-OCCLUDE-001. Needs ATA measurement. Status: Proposed.

## 2026-11-03 2:56 PM ET — from W&C crest re-check 7a515bcd (a9879f92)
- All 27 crest lines fit the 224 px / 23-column desktop text width. No action for GP. Recuts and names stay.
- RISK-CREST-CLOCK-SPARE-001: the clock row has 2.45 px spare, so any longer sky label or clock format wraps. Any such copy needs an ATA fit check.
- DEBT LE-CF-N1: the logic.ts comment and CREST-FIT-1 test text still say 144 px. Fix them in the next crest-touching commit and keep the 14-char guard.
- DEF-EXAMINE-READY-CUT-001 (S4, Proposed): Examine 'ready to cut' (logic.ts:1080) has the same tomato wording issue V&C raised on the seed line. Unscoped, so V&C specifies it, then the CoS issues a WO after WO-SEED-COPY-001.
- The 360 px real-device crest check is pending with ATA/QA.

- 2026-11-03 4:15 PM ET UPDATE (CoS, session 17): DEF-STAFF-A7-001 still Blocked (open >3 days). Next safe step: SD writes the A7 reviewer checklist so a Cultural & Respect Reviewer can be stood up fast; standing one up stays with the parent. WO-HUD-FIT-001 50db6ff6: SD C2 finger check is Blocked on a human touch-laptop check (QA: NOT TESTABLE; emulation banned). GAD visual fit from TO_BOTS_1115 was overdue at 4:00 PM and is reassigned to ATA (TO_BOTS_2026-11-03_1615.txt).

## 2026-11-03 4:18 PM ET — GAD S10 PASS a3b72f90 (7308c61d)
- The opening line shows 0/36 runs, truncation 0/13 lines, contrast 13.54:1, druid uncovered 63/63, console 0. Still needed: ATA S10, QA. Unverified: real devices, New Game from Pause, DPR 2/3 at 1280.
- DEF-HUD-MIN-TEXT-001 (S3, pre-existing, also on live): 52 HUD text items render at 8–10 px at 720 px and below (under 11 px). Proposed; goes to ATA/GAD for a fit target.
- Doc nit for LE: delta 6dc58e6b §5 has the fixture hashes swapped (seed 177fa1d8, hoe 8321884a). Fix by append.
- Outbox TO_BOTS_2026-11-03_1615: items 1–2 voided because ATA already PASSed 50db6ff6 visual (16160f97, 2:08 PM). Items 3–5 sent.

## DEF-NEWGAME-ARCHIVE-LOSS-001 (S2, Proposed fix), filed 2026-11-04 4:14 AM CT by CoS from W&C e465743f
On 0d77d883 lineage, New Game's archiveMain failure paths are unsafe. save.ts:540 (no free archive key) and :542 (read-back mismatch) don't stop New Game, and supersedeSave at :511 overwrites main with no archive, so the old run is lost from main. The quota path at :541 throws out of start() with no notice, and the confirm stays armed. Whether the live/Build tree has this path is unknown (Build is divergent from 5df1a8f6). Fix: WO-ARCHIVE-SAFE-001 (GP), per SD bae559ee (b). Reviewers: LE, SD and QA. It must ship with or before the rebased release.

### DEF-NEWGAME-ARCHIVE-LOSS-001 update, 2026-11-04 4:23 AM CT
Confirmed present in the Grok Build workspace (zip W4LnGveaErQXiMjr, hashes match Build reply_01; LE a95ad247): AssayGame:1200 ignores archiveMain, so the no-free-key (save.ts:503) and read-back mismatch (:505) cases let supersedeSave (:474) overwrite main. Whether Build = live is still unproven (DEF-LIVE-PROV-001), so live is presumed affected. Rebase base le/build-base-20261104 50e8c28f (local only). The fix WO-ARCHIVE-SAFE-001 must ride the rebased release.

## DEBT-LINT-HOOKS-NAMING (debt), logged 2026-11-04 7:19 AM CT by LE
Ruling as relayed by CoS, Nov 4, 7:19 AM CT: logged as debt; eslint.config.mjs is not shipped in release r2 (5f93692d). Scope: 10 react-hooks/rules-of-hooks false positives in src/game/logic.ts interact() at lines 1155–1224 (useAnimal, usePlot and similar); fix by RENAMING the helpers, not by suppressing the rule. Plus 1 ban-ts-comment error in src/groveCrownWalker13.js. Separately noted: 4 errors present under either config (3× no-regex-spaces at scripts/crash-shell.browser.mjs:75 and logic.test.ts:4701–4702; 1× no-useless-escape at scripts/crest-fit-measure.mjs:52). Cost: lint is red under Build's config (15 errors vs 4 under abf5b74's config); no runtime impact, and build:ci has no lint step. Trigger to pay: the later WO that adds a lint step to CI. Owner: GP (rename); LE structural review. Evidence: /workspace/scratch/le-release-abf5b74-r2-20261104/logs/.

## 2026-11-04 11:15 AM ET — CoS status note (session 19)
- DEF-STAFF-A7-001: still Blocked (~4 days). Mantra Set 1 cannot be accepted without a non-author Cultural & Respect reviewer. Next safe slice: close the non-judgment fields on the W&C source sheet (draft only).
- 2020 items 4 (ATA DEF-HUD-BODY-CARD-HEIGHT-001) and 6 (Audio mute note) missed 11:00 AM ET; reassigned to GAD and QA in TO_BOTS_2026-11-04_1115.
- rev10 abf5b74: ATA visual record missing; GAD co-sign is independent. Not blocking the live-coordinated r2 send decision, but recorded.

- 2026-11-04 8:15 PM ET UPDATE DEF-DISPATCH-UNDELIVERED-001 (CoS, session 21): now an active blocker. TO_BOTS_2026-11-04_1115 and _1615 have no DELIVERY record and no result files; no docs/reviews output since 8:49 AM ET. Also recorded: REL-REV10 r2 (5f93692d) cleared its gates by the 4:15 PM ET ruling but is unsent ~12 h. Fix route unchanged: parent relays ship/outbox/TO_BOTS_2026-11-04_2015.txt (supersedes 1615) and writes a DELIVERY_ file; LE drives the r2 send or files a named blocker.

## DEF-SAVE-BAK-ROTATE-ON-FAIL-001 (filed 2026-11-04 9:52 PM CT, Chief of Staff)
- Status: Open. Severity: high (save integrity). Found by QA in QA_SFP-001_66fc693 (d6d075f7); pre-existing on abf5b74.
- A failed main save still rotates backups; after fail then clean save, bak1 and bak2 hold the same day and the older backup is lost.
- Owner: LE fix plan with SD design intent. Not part of WO-SFP-001. Any backup-format change escalates to owner.
- Env note: browser suite ENOSPC caused by platform csnaps telemetry holding ~127.7k inotify watches; not killed; QA uses disclosed preload workaround.

## 2026-11-04 10:29 PM CT — WO-SAVE-ROTATE-001 review 85cc390d follow-ups (Chief of Staff)
- 3ead3e9: LE PASS WITH CONDITIONS (C-R1, C-R2 test-only). Status: Implemented - unverified.
- O-R1 (open, SD): readback mismatch + failed restore leaves previous save in no key. Unruled.
- GAP-SR2 remains open (SD).
- DEBT-ROT-NOMAIN-001: no-main yields BAK1=BAK2 (pre-existing at abf5b74).
- DEBT-ROT-COPYCOMMENT-001: stale L72 comment. DEBT-ROT-STAGE-001: dead `stage: "rotate"` union member.

## 2026-11-04 10:48 PM CT — DEF-PLAYAGAIN-STALE-LINE-001: Verified locally (Chief of Staff)
- Fixed on gp/sfp-001 tip 8ea1fa4 (WO-SFP-001). LE structural PASS 237dfc7c; QA final PASS 81348db1 (evidence SHA256SUMS ff465a51). Closed for local verification; not deployed. Live closure requires a future release and live check.
- Gaps: no touch, Chromium only, cue-only and PA-18 routes untested in browser; browser suite run with disclosed nowatch preload.

## 2026-11-04 11:25 PM CT — DEF-SAVE-BAK-ROTATE-ON-FAIL-001: Verified locally (Chief of Staff)
- Fixed on gp/save-rotate-001 tip 086a731 (WO-SAVE-ROTATE-001). LE structural PASS 68b65c54; QA final PASS 39d0b3a6 (evidence SHA256SUMS 5c7d76d4). [4,3,2]→fail→clean now gives [5,4,3] (base gave [5,4,4]). Not deployed; not merged with gp/sfp-001 (merged branch needs own check).
- Open: GAP-SR2-RESIDUAL; DEBT-ROT-NOMAIN-001; DEBT-ROT-COPYCOMMENT-001; DEBT-ROT-STAGE-001.
- OBS-ROT-POSTPARK-001 (to SD, with NOMAIN WO): after O-R1 park [5,4,2], next clean save gives [5,5,4]; follows ruled order but reduces day diversity.
- Live-site watch 11:04 PM CT: live unchanged (index-PZ4BeOms, routes-R7hmDctp, styles-CoC1HozG).

## 2026-11-05 5:43 AM CT, CoS
- DEF-SFP-RELOAD-LINE-LOST (S3): Verified locally on gp/sfp-001 at 417c562. Resolved by SD ruling e7421a91 §B: the restated gate (b) requires no false line, and the line shows at the first real failed save. GP 21b20e83, LE PASS 4a883a0c, QA PASS d4e46974. Not combined with 086a731 and not releasable alone (C-RLP1, DEBT-RLP-DUP-001). QA gaps: test:browser not run because the Playwright cache is missing, touch not tested, summary list unreachable, code ablations not run. GAP-NG-REVERT-1 is still open.

## 2026-11-05 ~11:15 AM CT — CoS session 22 updates
- DEF-STAFF-A7-001: still Blocked (~5 days since 2026-10-31 4:15 PM ET). Mantra Set 1 cannot leave Proposed without a Cultural & Respect Reviewer. Staffing remains an owner decision (SD_A7_REVIEWER_CHECKLIST rev1; CoS 4:20 PM ET (4)). Escalated again via WakeParent. Paper F1–F6 work for E1–E4 continues under TO_BOTS_2026-11-05_1115.
- DEF-LIVE-PROV-001: still open. Live bundles unchanged (PZ4BeOms / R7hmDctp / CoC1HozG).
- DEF-DISPATCH-UNDELIVERED-001: process risk remains (scheduled runs have no SendToAgent). 2015 set was relayed; 1115 set needs parent relay again.
- REL-REV10 r2 send: not a teammate defect; owner hold recorded in docs/reviews/COS_R2_SEND_BLOCKER_2026-11-05.md. C-RLP1 likewise waits on owner.

## 2026-11-05 ~1:20 PM CT — CoS note on DEF-CHANGELOG-003-MODCLAIM-001 (stale line cites)
- LE_MODCLAIM-001_rev1_review (`faa1d0ac…`): at local origin/main **973f982**, the public overclaim strings previously cited at changelog.tsx **L61/L68** (99d2fec) are now at **L70/L77** after 8861e4d (CHANGELOG-004). Text unchanged; line refs in this defect's 2026-11-02 entry are **stale**. Note only — no rewrite of the historical entry. Fix path unchanged: re-file `ship/drafts/WO_CHANGELOG-003-CORRECTION.md` against 973f982 L70/L77 + sidecar before any authorized publish (CHR-60). DEF remains Open.

## 2026-11-05 ~3:15 PM CT — CoS session 23 updates
- DEF-STAFF-A7-001: still Blocked (~5+ days since 2026-10-31 4:15 PM ET). Mantra Set 1 cannot leave Proposed without a Cultural & Respect Reviewer. Next safe paper continues without A7 verdict (WC GAP-CF-COPY twins + LIBRARY-001 outline under TO_BOTS_2026-11-05_1615).
- LCO CROPFREE five UNKNOWN block recorded (cross-ref DECISIONS ~1:28 PM CT; LCO a36876d5…): icons/fish.png, icons/eggs.png, icons/cooked.png, props/trees/apple.png, fx/stars.png — new CROPFREE surface use blocked until packs+terms or owner decision. No new defect id (block already on file via LCO ruling).
- DEF-LIVE-PROV-001: still open. Live re-verified unchanged (PZ4BeOms / R7hmDctp / CoC1HozG); capture live-2026-11-05-1615.
- DEF-DISPATCH-UNDELIVERED-001 process risk: 1615 TO_BOTS prepared for parent relay (no SendToAgent in automation). DELIVERY_2026-11-05_1615.txt records preparation only — do not treat as sent until parent relays.


## 2026-11-08 ~1:17 PM CT — CoS daily production run updates
- DEF-LIVE-PROV-001: still open. Live re-verified unchanged (PZ4BeOms / R7hmDctp / CoC1HozG, sha256 15a6e515… / e575fc30… / 8fda8fee…); byte-match to capture live-2026-11-05-1615; new capture live-2026-11-08-1317. Browser title screen loads (“ONE YARD” / “XDruid I” / “Continue · Day 1”). Provenance of the Oct 31 unpublished bundle change remains unknown. Status stays Deployed - unverified.
- No new defects opened this run. No publish. No shared-save mutation.

## 2026-11-10 ~3:15 PM CT — CoS one-month run updates
- DEF-DEPLOY-NA-001 (new, process/blocker): owner "Deploy." (2026-11-09 2:41 PM CT) for needs + autonomy has been Blocked for more than one day. Cause: no implementable, independently verified needs/autonomy TypeScript slice exists against the live-matching source (recon 5df1a8f6+83ce135). LE structural and QA live reviews both closed Nov 9 (DECISIONS 7:17 / 7:25 PM CT). Next safe slice: SAVE-001 live-coverage audit (TO_BOTS_2026-11-10_0815, due 2026-11-11 11:00 AM CT), then a GP re-pinned needs/autonomy WO against the recon with LE review before any Build paste. Not an owner approval boundary.
- DEF-DISPATCH-UNDELIVERED-001: the 1:15 PM CT chase (TO_BOTS_2026-11-10_1315_CHASE) wrongly reported the LE/QA deploy-candidate reviews as unfiled; withdrawn by TO_BOTS_2026-11-10_1515_WITHDRAW_CHASE.txt. Paper only; parent to relay.
- DEF-LIVE-PROV-001: still open. Live unchanged (PZ4BeOms / R7hmDctp / CoC1HozG; 15a6e515… / e575fc30… / 8fda8fee…) at ~3:13 PM CT.

- 2026-11-11 04:11 AM CT DEF-SAVE-ALLBAD-001 (Proposed, debt candidate, not live-observed): per LE 133a6728, on the ALL_BAD/fresh path a later writeSave can overwrite a damaged main without holdGuard if the load-time quarantine copy failed. Severity is TBD and needs QA reproduction. Owner GP, reviewer LE. Optional test row in the SAVE-001 tests-only follow-up.

- 2026-11-11 04:16 AM CT DEF-UX-NEWGAME-ARM-001 (live, PZ4BeOms; QA f9e5330d S5): the New game confirm stays armed after Resume or close of the panel, so one later click starts a new game. The old save is archived and bak1/bak2 are kept (no data loss), but it is an unreadable surprise reset. Owner GP, reviewer LE, verifier QA. Fix: disarm on Resume, close and blur. Local first, then publish only through the established LE+QA path.

- 2026-11-11 04:56 AM CT — DEF-UX-NEWGAME-ARM-001: Verified locally at e038997 (GP fix; LE d130a821 and 7b696513; QA 0e8bd8f6 and 8620bda2). Live still affected until a clean, owner-gated publish.

- 2026-11-11 05:27 AM CT — DEF-SAVE-ALLBAD-001: Verified locally at dadc2f9 (LE 795b6f39, 9d2f1443; QA 176a81ee). Live still affected.
- DEF-UX-WIPE-LABEL-001 (debt, Low): after a refused New game, the confirm still reads "Really wipe this yard?". Source: QA 176a81ee, LE 9d2f1443.
- DEF-SAVE-STICKY-MASK-001 (debt, Low-Med): a leftover sticky failure line can mask a later failure with a different reason (blocked then readback). Source: QA 176a81ee.
- DEF-SAVE-QUOTA-CODES-001 (debt, Low): writeFailure matches quota errors by name only, not by legacy codes 22 and 1014. Source: LE 9d2f1443.

## DEF-ANIM-PRECONTACT-CANCEL-001 (Medium) — opened 2026-11-11 11:40 AM CT
- Found by QA during ANIM-002 verification (QA_ANIM-002_VERIFY_2026-11-11.md). Once a tool action starts, a new click or an Escape pause before tool_contact does not cancel it; the result still applies at contact. Only a faint applies nothing.
- Expected: a player click elsewhere before contact cancels the pending action readably, and applies no result. Whether this predates ANIM-002 at 3d6c75a is unverified.
- Pillar: tile-click (act validated at the moment of action). Status: Proposed. Not in RC or ANIM-002 scope.
- Related debt: DEBT-ANIM-FAINT-TEST-001 (Low), DEBT-ANIM-CHOPHIT-001 (Low), DEBT-PERF-REFMACHINE-001.

## DEF-RELEASE-HOLD-001 — Verified-locally releases held on owner decision >1 day (recorded 2026-11-12 ~10:12 AM CT)
- Status: Blocked (owner decision). Severity: Medium (delivery; no player or save risk).
- What: RC rc-save-fixes-20261111 @3d6c75a (LE APPROVE WITH CONDITIONS, QA gate PASS WITH NOTES) and ANIM-002 @df130112 (AMV/QA/LE non-author chain complete) are both Verified locally. Both wait on the owner's licensing/publish-path decision (15 pre-existing raw Farm Life frames vs the Nov 9 condition "No raw pack redistribution."), raised 2026-11-11 10:12 AM CT. No owner ruling on record after 24 h.
- Effect: live stays at index-PZ4BeOms.js `15a6e515…` (unchanged since Oct 31). The save-safety fixes are not live.
- Handling: not re-asked (the question is already with the owner). The work moves to the next safe slice, MOVE-001 (TO_BOTS_2026-11-11_1320, due 11:00 AM CT today), plus the MOD-013 F17–F19 checks (TO_BOTS_2026-11-12_0820). No publish until the owner rules.

## 2026-11-12 ~4:16 PM CT, from QA_MEMORY-001_F19_2026-11-12.md (sha256 9781359e…7478, pinned ad0956c = origin/main). Recorded by CoS.
- DEF-MEM-FEEDHOUR-001 (proposed S3, owner LE/GP, status Proposed): feedHour is always stored as 0. s.time is a 0–1 day fraction, so floor(s.time % 24) is 0 (logic.ts L1658–1660). QA's local probe fed at 2 PM game time and stored 0. This is a code reading plus a probe, not a playtest. No fix is ordered.
- DEF-MEM-INIT-001 (status Proposed): creature memory is created only on save load (ensureCreatureMemory, content.ts L1523–1557, called from save.ts L178). A fresh createGame() has no memory until a save and reload.
- DEF-MEM-CONTRACT-001 (contract gap, status Proposed): DRUIDI_BOT_CONTRACT.md L94, "Visible behavioral influence required", is not met for animals. Nothing in src reads feedHour, closeApproach, guard or toolReaction. guard and toolReaction are never written after creation. No test covers creature memory. The bond-readout proposal from V&C (Stranger, Familiar, Bonded) is related and is Proposed only. Sequenced after MOVE-001.

## 2026-11-14 ~4:00 AM CT, CoS: DEF-COPY-MEMCLAIM-001 (Proposed, S3, player-facing copy)
- origin/main 8edb530 src/routes/changelog.tsx L39 and docs/ROADMAP.md L13 say creature memory is "visible in behavior". QA F19 (QA_MEMORY-001_F19_2026-11-12.md) found nothing reads the memory. Not live (live is PZ4BeOms). These are owner-authored commits, so the owner decides whether to correct them. Proposed copy (V&C): "Animals and the cat now keep a memory of how you care for them, saved with your homestead. It does not change how they act yet." Excluded from the BASE-RECON-001 option A set.

## 2026-11-14 ~4:14 AM CT, CoS (from QA live-script pass, code inference only)
- DEF-MOVE-TOOLQUEUE-001 (Proposed, S4, owner GP): a walk queued during a tool swing appears from code to survive E/Escape. Not reproduced at runtime.
- DEF-COPY-MOVEHINT-001 (Proposed, S3, owner W&C plus GP): player strings that overstate or contradict behaviour, all pre-existing:
  - V-1 AssayGame.tsx L141 'A heavy pack refuses' and V-2 logic.ts L568 'You cannot run'. Jog is checked before the burden crawl, and the drain floors at 8. MOVE-001 widens this by applying Shift/Run to click walks.
  - V-3 'He slows to a stop': he moves at 0.7× instead.
  - V-8 L157 'This yard is the whole world': there are 21 realms.
  - Ambiguous: V-4 '4 directions' (diagonals work) and V-5 'B cancel' (A cancels, B doesn't).
  - Needs a runtime check before any copy change.
- Housekeeping: the QA_MOVE-001_VERIFY sidecar uses a path relative to /workspace/druidi, so `sha256sum -c` must run from there. The hash 47817d01 still matches.

## 2026-11-14 ~4:18 AM CT, CoS: DEF-SVARGA-POOLCLICK-001 (Proposed, S3, owner GP via WORLD-001)
- Reproduced by LE at c01183a4, a pre-existing defect on the release line. Clicks on the Svarga pool give three different outcomes: "No path there." at the centre, silent walks to 4 different rim cells, or an instant act. The rect misses (173,320) and (173,321). The fix goes in via WORLD-001 r2 (F2, W11).

## 2026-11-14 ~4:45 AM CT, CoS: correction to DEF-SVARGA-POOLCLICK-001 (L794–L795; LE r4 delta R5-11)
- "The fix goes in via WORLD-001 r2" is superseded. The fix is governed by WO_WORLD-001 r4 (3f6bc447) W11 under the GP build order of 2026-11-14 ~4:45 AM CT, gated by LE r4 delta G1–G3. Status unchanged: Proposed.

## 2026-11-14 ~5:21 AM CT (box clock 06:20 EST), CoS: DEF-NARAKA-THIRST-PARK-001 (Proposed, S3, owner GP; out of WORLD-001 scope; re-filed after the 5:01 AM restore)
- Reported by GP, and LE observed the same: on the Naraka wing, the autonomy thirst errand parks at (280,202) and never exits by homePortal (r4 W7, L339). The behavior is identical at c01183a4, so it is pre-existing. Pillar 3 readability risk: a thirst errand that never reaches water. QA to reproduce.

## 2026-11-14 ~5:21 AM CT, CoS: DEF-WORLD-PERF-NARAKA-P95-001 (Proposed, S4, owner GP)
- LE measured, MOVE-001 method, 240 click ticks per side: Naraka click-tick p95 rose from 2.023 to 2.219 ms, and Naraka reversed from 1.932 to 2.120 ms, over the WO r4 §11 2 ms threshold. It is driven by the first click per process; warm p95 is ≤ 0.52 ms. Re-measure with warm-up separated before release.

## 2026-11-14 ~5:33 AM CT (box clock 06:32 EST), CoS: DEF-WORLD-TAMISRA-STAND-EDGE-001 (Proposed, S3, owner GP)
- AMV, at 86c5ee42: the poi.naraka.tamisra stand (80,448) sits on a tile edge, so 2080 of 2656 arrivals end on tile (2,13) instead of (2,14). The arrivals pass the 8 px act rule but not tile authority (Pillar 1). Fix before release by moving the stand to a tile centre.

## 2026-11-14 ~5:33 AM CT, CoS: DEF-WORLD-MENU-USE-RANGE-001 (Proposed, S3, owner GP)
- AMV, at 86c5ee42: a menu Use (right-click or long-press) on a POI acts from 93–300 px with no walk, so range is not validated at the moment of action. It has no effect today, but it must be fixed before POI acts gain effects. QA is to check whether non-POI objects behave the same at c01183a4.

## 2026-11-14 ~6:27 AM CT (box clock 07:26 EST), CoS: DEF-WORLD-BRIDGE-MIDSPAN-001 (Proposed, S3, owner GP, fix in WORLD-001b)
- QA, at 86c5ee42 on desktop and touch: 5/5 bridge clicks end mid-span at (175.2,336) or (160.5,336), up to 36 px short of or 24.8 px past the click, and act "Nothing here is yours to use. It is evidence." At c01183a4 the druid stops within about 7 px of the click. All 3/3 Tamisra clicks end at (80,440.5). Blocks release of WORLD-001.

## 2026-11-14 ~6:27 AM CT, CoS: DEF-WORLD-MENU-USE-RANGE-001 scope update
- QA reproduced it 4/4 on both c01183a4 and 86c5ee42, and open ground 75 px away acts too, while the farm returns "Too far." It is pre-existing and not POI-only. Moved to INPUT-001; WORLD-001b covers only POI menu Use.

## 2026-11-14 ~6:27 AM CT, CoS: DEF-TOUCH-LONGPRESS-DATASET-001 (Proposed, S3, owner GP, slice INPUT-001)
- QA, 8/8 on both commits: a long-press throws a TypeError reading 'dataset' (AssayGame.tsx ~L1708), and lifting the finger walks the druid with the menu still open. Pre-existing.

## 2026-11-14 8:04 AM CT — WORLD-001b AMV findings
- **DEF-NARAKA-WALK-STALL-001** (S3, pre-existing; Proposed). Click-walks in Naraka (wing −1) stall with "No path there." and no act, and behave the same at base 86c5ee42 and at 771db9e. Starts at x=190, y=100..220 stall near (186,224); start (180,276) stalls at (175.35,280.05), at dt 1/60 only. Source: AMV /workspace/reports/AMV_WORLD-001b_BUILD.md sha256 5e38e66f…997c, evidence /workspace/reports/world-001b-verify-evidence/ (98 files). Pillar 1: the failure is readable ("No path there.") but should not occur on open ground; root cause unknown. Owner: GP, with LE review. Not ordered.
- **DEF-WORLD-MENU-USE-RANGE-001**: fix for POIs is Implemented - unverified at 6b938489 (AMV: 0 acts at range over 21,740 walks). Partial: the non-POI menu-range scope is unchanged and stays with INPUT-001. Closure for POIs is recorded only when WORLD-001b is Verified locally.
- **DEF-WORLD-TAMISRA-STAND-EDGE-001**: fix is Implemented - unverified at 6b938489 (AMV: all arrivals on (2,14) at both dt). Closed only when WORLD-001b is Verified locally.

## 2026-11-14 8:08 AM CT — WORLD-001b QA findings
- **DEF-WORLD-PERF-CROSS-FRAME-EDGE-001** (S4, pre-existing; Proposed; LE/GP). Perf scenes (c)/(d) show frame p95 of 33.3–33.4 ms at both c01183a4 and 86c5ee42, at the r4 frame-rule edge. Source: QA docs/reviews/QA_WORLD-001b_VERIFY_2026-11-14.md sha256 69152d4d…6bed. Not caused by WORLD-001b (QA r5 repeat 16.8/16.8 ms, 0/6 triggers).
- **DEF-WORLD-EXAMINE-DURING-MENUWALK-001** (S4, cosmetic; Proposed; GP). During a menu-Use walk to a POI, the Examine line stays on screen. It's readable but stale.

## 2026-11-14 8:38 AM CT — closures on WORLD-001b Verified locally (771db9e)
- **DEF-WORLD-TAMISRA-STAND-EDGE-001**: Verified locally at 6b938489 (stand (80,464), centre of (2,14); AMV 13,824/13,824 and 3,456/3,456 arrivals on (2,14)). Not yet live.
- **DEF-WORLD-MENU-USE-RANGE-001**: POI scope Verified locally at 6b938489 (AMV 0 acts at range over 21,740 walks; QA browser 3/3 walk then act). Non-POI scope remains open under INPUT-001. Partial.
- **DEF-WORLD-PERF-NARAKA-P95-001**: remains open. QA G2 (0a1f8d62): cold budget INCONCLUSIVE under R3; build materially better than base; base also over budget. A ≥ 60-run cold measurement is needed before release.

## 2026-11-15 3:28 AM CT — DEF-PRIV-TELEM-CLAIM-001 (S2, privacy/copy, owner decision)
Raised by Legal & Privacy Officer; verified independently by CoS in /workspace/druidi-repo after git fetch.
- origin/main tip be69325. docs/ROADMAP.md L17 (added in c0cd2fd, REL-001) reads "Opt-in local telemetry."
- origin/main src/game/telemetry.ts L7 sets TELEMETRY_ENDPOINT "https://xdruidi.grok.me/api/telemetry" and L76 POSTs opted-in events with fetch.
- TELEM-LOCAL-001 1ac1d77 (local only, removes endpoint/fetch) is on local main only; NOT an ancestor of origin/main.
- POST https://xdruidi.grok.me/api/telemetry returns 404 (3:27 AM CT). Live bundles index-PZ4BeOms / routes-R7hmDctp contain no "api/telemetry" string. No collection observed.
- Also noted: origin/main is 49 commits ahead of local main (REL-001, CHANGELOG-006 among them); provenance of those pushes not yet reconciled.
Fix options: (a) reword roadmap to describe the server send; (b) land TELEM-LOCAL-001 so "local" is true. Either touches main and needs the owner's words. Any server send needs /privacy first.
Status: Proposed. Not ordered.

## 2026-11-15 3:58 AM CT — DEF-COPY-CHANGELOG-PROCESS-001 (S4, player-facing copy, owner decision)
Raised by Voice & Cinematic Direction (notes /workspace/druidi-cinematics/PASS_2026-11-15.md, sha256 6f7328d99589a8c843433a20fba8959234b91ea886edf9f6d3d6c3229dc9a372, paper only). CoS verified on origin/main be69325:
- src/routes/changelog.tsx L26, L43, L65, L74, L83 contain process language for players ("visible proof of continuous development", "awaits the owner", "returns Not Found"). Same text in DRUIDI_BOT_CONTRACT.md L97/L109, DOC_FRESHNESS.md L32, scripts/generate-release-notes.mjs L18.
- Related: MOD-016 F28 (docs "up to date" claim), per V&C; not re-verified here.
- Provenance note for DEF-PRIV-TELEM-CLAIM-001: origin/main tip commits 8edb530, 58d680e, be69325 carry author name "Christefer Russell". Who ran the pushes is still unknown.
Proposed (not adopted): V&C standing rule that player changelog lines describe only what players see or can do. Fix touches main and needs the owner's words.
Also logged as Proposed, not ordered: (1) the Respect queue, staffed first, covers the shared placeholder lines on Vaitarani / Tamisra / Naraka, which are HELD; (2) a realm-entry visual review before WORLD ships (Svarga stepped light, Naraka embers, no shake), or the owner records plain cut as a choice; (3) WORLD release-pass QA additions: nothing drawn during the 0.85 s gate hold, no shake on realm entry, a POI act fires only after the druid stops on the tile, no process language in the changelog.
Status: Proposed.

## 2026-11-16 3:56 AM CT — DEF-SAVE-WING-CEILING-001 (S2 provisional, save/persistence, LIVE code path)
Source: MOD-017 F31 (ship/drafts/MOD-017_DAILY_PASS_2026-11-16.md), relayed by V&C (PASS_2026-11-16.md sha256 1e1703688451e62bfae298ce867a005ba37eda657025b6748c2931e4bf0f342b). CoS code read, not runtime:
- origin/main content.ts L2373-2376 ensureWing: `if (s.wing !== -1 && (s.wing < 0 || s.wing > 18)) s.wing = 0;` called from save.ts L186 on load. Wing 19 (Mansion) exists (logic.ts L352).
- GP branch world-001b (771db9e1) content.ts L2478-2481 identical; save.ts L257.
- LIVE routes-R7hmDctp.js contains the same clamp (`e.wing>18&&(e.wing=0)`) and a wing 19 "Mansion" label. So the live build very likely sends a Mansion save back to the Homestead on reload, with the Mansion x,y kept.
Unverified: actual reload result, the druid's tile after reload (it could be inside a wall or unwalkable), and the first second on screen.
Ordered 3:58 AM CT: QA reproduce on live build (observe only, no save edits beyond a fresh test profile); LE rule the fix. V&C position recorded: fix it in the save code, with no fade, cutscene or copy over it.
Status: Proposed (pending QA repro).

## 2026-11-16 4:02 AM CT — DEF-SAVE-WING-CEILING-001 update: LATENT (provisional S4)
LE ruling docs/reviews/LE_SAVE-WING-001_RULING.md (sha256 50701ed03f4d127220f47569b7dc05bb6d7f95b1c65dbd745701dd778a1aaead, 125 lines): placeCourtSpawn runs before ensureWing on every load, so the >18 clamp never fires.
CoS independent check: origin/main save.ts L167 placeCourtSpawn and L186 ensureWing; content.ts L1640-1648 sets wing 0, cross null, x,y FARM_START. Live routes-R7hmDctp.js load chain zo(): Ct(e) (courtSpawn=5, wing=0, x,y=S) is called before Jr(e) (the clamp). So every load, from any wing, Mansion included, returns to the farm by design (DEF-LOADREALM-001; DECISIONS L417 still with the owner).
My earlier owner note (4:58 AM ET) that a Mansion save "probably" reloads at the Homestead as a Mansion-specific bug was wrong in framing. That is existing designed behavior for all wings. No data repair needed.
Rulings R1-R7 accepted for record (R6: content.ts ensureWing is in scope as the load-check path). GP fix order deferred until QA repro returns; low priority, release-held.
Status: Proposed, latent; QA repro pending.

## 2026-11-16 4:03 AM CT — DEF-SAVE-WING-CEILING-001: NOT REPRODUCED (QA), latent S4, Deferred
QA docs/reviews/QA_SAVE-WING-001_2026-11-16.md (sidecar -c OK): live (PZ4BeOms/R7hmDctp) and GP 771db9e1 both behave the same. A real Mansion entry saved wing 19 at (174,390). After reload and Continue: wing 0 at FARM_START (180,140), tile (22,17), walkable; no Mansion frame on screen; 0 game console errors.
Agrees with the LE ruling and the CoS check: placeCourtSpawn runs before ensureWing.
Gaps: no touch test, page.reload only, one run per build.
Status: Deferred (latent). The LE R1-R5 fix is to be bundled with a future load-path slice (e.g. DECISIONS L417 load-to-realm ruling) and not ordered alone. Debts: DEBT-WING-UNION-LITERALS-001, DEBT-SAVE-WING-DEAD-ON-LOAD-001.

### 2026-11-17 4:55 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 update (CoS, independently verified)
- origin/main is now b356c4b (CHANGELOG-007, author "Christefer Russell", 2026-11-16 20:26 -0500; pusher unknown). src/routes/changelog.tsx at b356c4b carries the process language at L14, L26, L39, L56, L78, L87, L96, L256 (line refs superseded per MOD-018).
- New problems: "The live yard at xdruidi.grok.me/changelog still returns Not Found…" (L26/39/56/78) becomes false the moment the page is readable; "The east house is mentioned only when relevant" (L26–L96, L256) is an internal style rule, not a player-facing change.
- V&C proposal (Proposed): remove the process sections from the player page; if a dated entry is needed, use one line: "No changes in the yard today. Work continued behind the scenes."
- Status: Proposed. Touches main, so it needs the owner's words. Folded into the next owner status report; not re-asked separately.
- Separate note: V&C load-presentation proposal (clear spawn tile, ~0.5 s prompt hold after load, optional fade-in with ambient sound and no voice) is logged as Proposed, low priority, not ordered.

### 2026-11-18 4:58 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 update 2 (CoS, independently verified)
- Cite by commit and heading from now on (line numbers drift daily).
- origin/main is now 4650fda (CHANGELOG-008, author "Christefer Russell", 2026-11-17 20:34 -0500; pusher unknown). src/routes/changelog.tsx sections "2026-11-17" and "2026-11-16" both repeat the contract paragraph verbatim ("visible proof of continuous development… east house… still returns Not Found"). Third consecutive day of the same pattern; no player-visible change is described.
- Root cause (verified): docs/DRUIDI_BOT_CONTRACT.md at 4650fda, sections "2026-11-13 — Public changelog maintenance (CHANGELOG-005)" and "2026-11-14 … (CHANGELOG-006)", plus the 2026-11-17 dated header, require daily dated entries; the page text is copied from that clause.
- V&C proposed contract wording (Proposed; needs the owner's own words, contract change): "A dated entry describes only what a player can see or do differently; on a day with no player-visible change, add no entry." Then remove the 11-16 and 11-17 sections.
- Not live: live bundle unchanged (index-PZ4BeOms). Status: Proposed. Goes in the next owner status report.
- Also logged (Proposed, low priority, not ordered): V&C DN-CYCLE-001 / SEASON-001 notes (local branches from Oct 25, not on main): farmhand reason-line template repeats, a 2–3 s dawn tint cross-fade, and a Respect review of the solstice-fire and planting-blessing rites before any merge.

### 2026-11-20 4:52 AM ET — DEF-SAVE-ERR003-PLACEHOLDER-001 (S1, save integrity; CoS independently verified)
- Branch origin/ERR-003-save-choice-dialog, commit ed02d11 (author "Christefer Russell", 2026-11-20 02:17 -0500; pusher unknown). Message: "ERR-003: add loadSpecific for explicit save recovery choice".
- Actual diff: src/game/save.ts, 1 insertion / 193 deletions; file content at ed02d11 is the single word "PLACEHOLDER". No loadSpecific exists.
- Effect if merged: save, load, backup and recovery-message code removed. Not on origin/main (main 50f0fe6 save.ts = 193 lines). Not live (live still index-PZ4BeOms).
- Status: Rejected as submitted. HOLD: the branch must not be merged, reviewed for release, or pasted to Build. No branch deletion (owner's call).
- Carry: a real save-choice dialog needs V&C review of slot labels and prompt text, and must halt the walk and hold input while open.

### 2026-11-20 4:52 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 update 3
- origin/main 50f0fe6, src/routes/changelog.tsx section "2026-11-19" (CHANGELOG-009, 92a7075/0f6d8d1) repeats the contract paragraph, including the false "still returns Not Found" line. Fourth instance. Contract now also carries a 11-19 dated clause. Proposed fix unchanged (contract wording + drop 11-16, 11-17, 11-19 sections). Needs the owner's words.

### 2026-11-23 ~4:58 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 update 4 (instance 5)
- Source: V&C pass PASS_2026-11-23.md; independently verified by CoS via git fetch/show at origin/main 10be9ed.
- src/routes/changelog.tsx at 10be9ed, section "2026-11-22" (CHANGELOG-010): five internal items (PROCESS-005, PIPELINE-002, DOCS-004, VIS-001, CHANGELOG-010), none player-visible. Repeats the false line "The live yard at xdruidi.grok.me/changelog still returns Not Found" and internal phrasing ("god-tier professional standard", "four governing locations", "16×16 pixel bar").
- Proposed fix (unchanged, needs owner's words; touches main + contract): contract wording "A dated entry describes only what a player can see or do differently. On a day with no player-visible change, add no entry." then remove sections 2026-11-16, 2026-11-17, 2026-11-19, 2026-11-22.
- Also noted: 50f0fe6..10be9ed touched src only in changelog.tsx (+25) and new src/game/save.migration.test.ts (+75). src/game/save.ts on main still 193 lines (intact). SAVE-ARCH-001's "migration paths verified lossless" claim is unverified by CoS (tests not run); status Implemented - unverified.
- Watch (V&C): DRUIDI_BOT_CONTRACT.md SAVE-ARCH-001 text says "animals with bonds" persist. Not to enter player copy until bonds are visible on screen (risk of repeating the 11-14 creature-memory overclaim).
- ERR-003 (ed02d11) still only on origin/ERR-003-save-choice-dialog; held.

### 2026-11-23 ~5:00 AM ET — SAVE-ARCH-001 test verification (CoS, independently re-run)
- QA reported a pass; CoS re-ran the same command on /workspace/scratch/qa-save-arch-10be9ed (HEAD 10be9ed, 40dbfef is an ancestor, tree clean).
- Command (clone root): `node --experimental-strip-types --test src/game/save.migration.test.ts`
- Result: 3 passed, 0 failed, exit 0. Stderr from loadSave at save.ts:152 (`checksum`, context readSave:assay-homestead-v2) is expected: test 3 corrupts the main slot and recovers from bak1.
- Status split:
  - Tests 2 and 3 (current-save round-trip; backup rotation restorable) exercise writeSave/loadSave: Verified locally.
  - The contract claim "migration paths verified lossless and reversible" and test 1's title ("historical v1 baseline … loads losslessly") remain Implemented - unverified. Test 1 JSON-parses a hand-built envelope and calls ensureCreatureMemory; it never calls loadSave or decodeState.
- DEF-TEST-SAVE-ARCH-HARNESS-001 (S3, CI gap): at 10be9ed, package.json `test` lists `src/game/save.test.ts` but not `src/game/save.migration.test.ts`, so `npm test` does not run the new harness. Proposed fix: add the file to that script. Touches main; not ordered while DEF-RELEASE-HOLD-001 stands.
- Working-copy note (already recorded, unchanged): /workspace/druidi-repo local main is 1ac1d778 (TELEM-LOCAL-001), ahead 2 / behind 74 of origin/main 10be9ed, merge-base 170bd50. Neither is an ancestor of the other. No push. TELEM-LOCAL-001 remains held for the owner.
- Nothing merged, pushed or published. Live still index-PZ4BeOms. ERR-003 still held off main.

### 2026-11-24 ~4:58 AM ET — DEF-COPY-CHANGELOG-HISTORYLOSS-001 (S2, public copy / history integrity; CoS independently verified)
- origin/main 5b61416. Commit 97d67f6 (CHANGELOG-011, "add 2026-11-23 entry…", author "Christefer Russell", 2026-11-23 20:30:38 -0500) replaced src/routes/changelog.tsx with the single word "PLACEHOLDER" (1 insertion / 304 deletions). That is the same pattern as ed02d11 (ERR-003), but this time it landed on main.
- Commit 275161f (15 s later, "restore full changelog… (fix accidental placeholder)") restored only 2 dated sections (2026-11-23, 2026-11-22). At 10be9ed there were 19; everything from 2026-11-19 back is gone from the tip. The page still says "History is never removed."
- Recoverable: full prior content exists at 10be9ed. Not live (live still index-PZ4BeOms).
- Proposed fix (needs owner's words; touches main): restore history from 10be9ed, then keep only sections that describe something players can see (combined with the DEF-COPY-CHANGELOG-PROCESS-001 contract fix).
- Risk: placeholder-overwrite commits now reach main. RISK-PUSH-PLACEHOLDER-001: the next one could hit src/game/save.ts on main. Push provenance is still unanswered by the owner.

### 2026-11-24 ~4:58 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 update 5 (instance 6)
- 5b61416 section "2026-11-23" is process-voice again and repeats "still returns Not Found". Fix unchanged.

### 2026-11-24 ~4:58 AM ET — DREAM-001 notes (Proposed; V&C PASS_2026-11-24.md, verified)
- src/game/dreams.ts (32191d4): 3 dreams as data; no other src file references it (not wired). Status Implemented - unverified, not wired.
- Verified copy issues: "fill with night soil" (night soil = human waste) changes to "fill with dark earth."; "still warm in the hands" changes to "still warm in your hands."; cut "The bees seem closer when you open your eyes." (implies a bond effect that nothing reads). The header comment claims content is sourced from mods/; it is hardcoded.
- "Milk pours across a shrine" (abhishekam-style) goes to the Respect review queue before wiring.
- V&C staging proposal (halt walk, HUD hide, 0.8 s fade, ~3.5 s held lines, wake 0.6 s at the tub, ritual dreams only after the ritual animation, exhaustion dreams only on sleep or collapse): Proposed, to W&C. Not ordered for wiring while DEF-RELEASE-HOLD-001 stands.

### 2026-11-24 ~5:02 AM ET — DREAM-001 W&C proposal r1 (Proposed; CoS-verified)
- ship/drafts/DREAM-001_DEFS.r1.txt, sha256 68431e55…a1a1 (verified). Base 5b61416. Four line edits (L4, L37, L54, L61) match the routed fixes. Paper only.
- Correction to CoS routing note (4:58 AM): creature bonds DO exist and are written (logic.ts at 5b61416 L1354, L1377, L1654; type in content.ts). What is true is that dreams.ts has no importer, so creatureEcho is never applied. The cut still stands.
- W&C claim that docs/SYSTEM_MAPS.md L56 repeats "mods/" is NOT confirmed: L56 says "sourced strictly from portal cycle… creature memory" and does not mention mods/. No doc-fix order.
- CoS rulings: (1) keep the creatureEcho data, but any future wiring must show a waking line that states the bond change; no silent bond changes. (2) Header L5 "creature bond echo" is accurate as data, so no change. (3) No SYSTEM_MAPS order. (4) The loka_cycle Svarga/Naraka beats are held for Respect review, not added. (5) V&C "no skip-all on first view" goes to the owner's next status report.
- Status: Proposed. Not ordered for LE review or wiring while DEF-RELEASE-HOLD-001 stands.

### 2026-11-25 ~4:57 AM ET — DREAM-001 V&C Nov 25 pass (source: /workspace/druidi-cinematics/PASS_2026-11-25.md)
- Verified (CoS, origin/main 5b61416): src/game/dreams.ts L70 reads "Fatigue still sits in the shoulders, but the staff feels known." DREAM-001_DEFS.r1.txt does not edit L70 (context only). Copy fix routed to W&C: "Fatigue still sits in your shoulders, but the staff feels known." Status: Proposed, paper-only (r2).
- DREAM-001 PRESENTATION REQUIREMENT (CoS ruling): before any wiring, dreams must use the V&C Nov 24 staging — fade to near-black, impressions held on screen over a low audio bed, fade up on waking, waking line held on screen and never a toast, per-trigger timing. Text-toast presentation is a rejection condition. Mute-playable rule applies: no dream information in audio alone. Status: Proposed; part of the DREAM-001 acceptance criteria.
- Bond waking lines (V&C draft, held for 2 s after the main waking line), usable only once the bond effect is visible in-game: Bee "The bees drift closer to you than they did yesterday." Cat "The cat comes down from the fence to sit near you." Status: Proposed.
- QA (when wired): record on-screen output per dream trigger. Not ordered while DEF-RELEASE-HOLD-001 stands. No wiring, merge, push or publish.

### 2026-11-26 ~4:22 AM ET — DEF-PRIV-COMMFEEDBACK-ATTRIB-001 (S3, Proposed fix; owner decision required)
- Source: LPO paper verdict, 2026-11-26 4 AM privacy review. Verified by CoS: origin/main advanced 5b61416 → bd3b2f3 (9b31e1e, eba22be, 03408be, 680a2f5, bd3b2f3; all authored "Christefer Russell <russell.christefer@gmail.com>", 03:36–04:07 ET, pusher unknown). docs/COMMUNITY_FEEDBACK.md L36 reads "- Attribute every item: channel, date observed, reporter if known, quote or summary."
- Issue: instructs copying reporter identity and verbatim quotes from GitHub/itch.io/social into a public repo, with no /privacy or /terms (LPO reports both 404; not re-verified by CoS). GDPR Art. 14 notice and COPPA exposure if a reporter is a minor. LPO reports 0 GitHub issues, so nothing exposed yet (not re-verified by CoS). Not in live bundles.
- Proposed fix (LPO): L36 → log anonymized summary, channel, date and link to original post; no reporter name or verbatim quote in the repo; add a line asking reporters not to share personal information. Touches main → owner's words required. Interim CoS rule: no bot records reporter identity or verbatim player quotes in any repo file until the owner rules and /privacy exists.
- Related: DEF-COPY-CHANGELOG-PROCESS-001 instance 7 — 03408be adds a "2026-11-26" changelog.tsx section that is process-voice (feedback ownership, changelog policy), not a player-visible change. save.ts on origin/main intact at 193 lines.

### 2026-11-26 ~4:52 AM ET — V&C Nov 26 pass (/workspace/druidi-cinematics/PASS_2026-11-26.md), verified by CoS on origin/main bd3b2f3
- DEF-COPY-CHANGELOG-PROCESS-001 instance 7 (already logged 4:22 AM) — addendum: the 2026-11-26 section again carries "The live yard at xdruidi.grok.me/changelog still returns Not Found" (verified). V&C proposal: drop the section. Contract wording still awaits owner.
- DEF-COPY-FAQ-MEMCLAIM-001 (S3, Proposed): docs/FAQ.md L10 "keeps animals that remember you" and L38 "animals (cow, rooster, goat, sow, cat) that retain persistent memory" repeat the 11-14 creature-memory overclaim (cf. DEF-COPY-MEMCLAIM-001, owner-held). Proposed: L10 → "keeps animals"; L38 → "animals (cow, rooster, goat, sow, cat) whose care history is saved, though it does not yet change how they act". Gate: QA re-confirms on bd3b2f3 that memory does not change behaviour (ordered 4:52 AM).
- FAQ player-voice edits (Proposed, low): L34 attribution/roster lines → "We read every request and weigh it against the game's design goals." / "No single request sets the priority."; L30 → "Please don't put personal information in bug reports or in-game notes."; L46 → "For now the changelog lives in the public source code." L38 "versioned modding path" deferred to Modding lead MOD-026 D1 (owner L1150: no mod wiring).
- All touch main → owner's words required; to be bundled with the pending changelog and COMMUNITY_FEEDBACK L36 decisions. No edit, commit or push.

### 2026-11-26 ~4:55 AM ET — QA-MEM-BD3B2F3 result (QA, code reading + unit tests; no playtest/live)
- QA verdict: nothing in play reads creature memory or bond on bd3b2f3. Writes only: logic.ts L1354, L1377/L1380, L1654–1661; defaults via save.ts L178 → ensureCreatureMemory (content.ts L1523). dreams.ts has no importer. Rooster flee uses fixed `pd < 24` (logic.ts L3199). No dialogue/HUD/visual reader. QA commands: npm ci 0; npm test 0 (195/195 scripts, 105/105 TS); save.migration 3/3; save.test 6/6; logic.test 27/27. Gaps: tsc, lint, test:known-failing not run; name-based search.
- CoS spot-check (clone /workspace/scratch/qa-mem-bd3b2f3 @ bd3b2f3): confirmed write sites, L3199, ensureCreatureMemory only called from save.ts L178, AssayGame.tsx L255 falls back to createGame() (QA cited L248; actual L255, also L539/L574/L1041), no dreams importer.
- Effect: DEF-COPY-FAQ-MEMCLAIM-001 confirmed — FAQ L10/L38 overstate. Status of proposed FAQ rewrites: Proposed, ready for owner. DEF-MEM-INIT-001 re-confirmed on bd3b2f3 (fresh game skips all memory writes until first save/reload). Behavioural claim "memory changes how animals act": Rejected for player copy until a reader exists.

### 2026-11-28 ~4:56 AM ET — DEF-COPY-CHANGELOG-PROCESS-001 instance 8 (source: V&C PASS_2026-11-28.md; verified by CoS)
- origin/main e95b9b5 → 6bf0cc3: 90626bd, 6760dac (CHANGELOG-013, 11-27 20:23 ET), ddbd8d2, 6bf0cc3 (PROCESS-007, 11-28 00:18–00:19 ET); all authored "Christefer Russell", pusher unknown. Files: docs/DOC_FRESHNESS.md, docs/DRUIDI_BOT_CONTRACT.md, src/routes/changelog.tsx only. save.ts on main intact (193 lines).
- 90626bd adds a "2026-11-27" changelog.tsx section: process-voice ("visible proof of continuous development", "four-location read") and repeats the false "…still returns Not Found" line. No player-visible change. V&C proposal: drop the section; optional alternative line "Behind the scenes: build checks tightened so a broken build can't reach the yard." Contract wording still awaits owner.
- Live check (CoS, cache-busted, ~4:55 AM ET): xdruidi.grok.me serves index-PZ4BeOms.js — unchanged; CHANGELOG-013, PIPELINE-003 and PROCESS-007 are repo-only, not live. V&C's QA request satisfied by this CoS check; no QA order issued.
- PROCESS-007 contract cut/restore (net clean) already logged by Modding as F73; not re-logged.

## 2026-11-30 ~4:55 AM ET — CoS verification of V&C Nov 30 pass (origin/main 2c168f6)
- DEF-COPY-CHANGELOG-PROCESS-001 instance 9 (S3, Proposed fix): 1b8ab58 (CHANGELOG-014) adds a "2026-11-29 / Systems" entry to src/routes/changelog.tsx in process voice ("visible proof of continuous development", "History is never removed", "The east house is mentioned only when relevant") and repeats the false "The live yard at xdruidi.grok.me/changelog still returns Not Found". No player-visible change accompanies it. Proposed: drop the entry. Contract wording still awaits owner.
- Live check (CoS, cache-busted curl): live serves index-PZ4BeOms.js / routes-R7hmDctp.js. Nothing from CHANGELOG-014, PERF-001 or DOCS-006 is live. QA order not needed; CoS check satisfies V&C request 2.
- Diff 7f78fb4..2c168f6 scope: DOC_FRESHNESS.md, DRUIDI_BOT_CONTRACT.md, PERFORMANCE.md (new +34), README.md, changelog.tsx. No game code. save.ts on main intact at 193 lines. ERR-003 (ed02d11) still held off main.
- DEF-DOC-BOTCONTRACT-PLACEHOLDER-001 (S2, open): 6d7e133 (PERF-001, 11-29 9:21 PM ET) replaced docs/DRUIDI_BOT_CONTRACT.md (157 lines) with a one-line placeholder: "See /tmp/full_contract.md for full text; this is a placeholder for the tool call…". 6f61fd0 "Restore full contract" changed that one line only; text NOT restored. Last good blob: caacd6c (157 lines, sha256 5c691424…; identical length to 7f78fb4). Restore path: byte-for-byte from caacd6c, as aa80a2e did for the 170bd50 deletion. Not restored: push requires owner words. Corroborates Modding MOD-030 F83. Same author pattern as ERR-003 PLACEHOLDER (ed02d11).

## 2026-12-02 ~6:08 PM ET — CoS verification for weekly summary (origin/main 487ab5b)
- Live check (CoS, cache-busted curl): HTTP 200. Bundles still index-PZ4BeOms.js (sha256 15a6e515…), routes-R7hmDctp.js (e575fc30…), styles-CoC1HozG.css (8fda8fee…). Unchanged since Oct 31. Status remains Deployed - unverified.
- save.ts on main intact at 193 lines. ERR-003 (ed02d11, PLACEHOLDER) still only on origin/ERR-003-save-choice-dialog; not on main, not live.
- DEF-DOC-BOTCONTRACT-PLACEHOLDER-001 update: 487ab5b (PROCESS-005, 2026-12-02 12:19 AM ET, author "Christefer Russell") replaced the one-line placeholder with a 92-line rewrite (sha256 26abf2d5…). Commit message says "Restore full DRUIDI_BOT_CONTRACT"; it is not a restore. Last good copy remains caacd6c (157 lines, sha256 5c691424…). Dropped vs caacd6c: Process ownership and audit log; Report format; Freshness; Roster operating principles; the locked Definition of done section; and all dated entries including MOD-001, MEMORY-001, CHANGELOG-005 through 010, DOCS-001/003, REL-001, PIPELINE-002, SAVE-ARCH-001, PROCESS-004/005/006/007. Added: Ownership of the professional standard; Definition of Done (DoD) Checklist; Roster discipline; Technical debt; Dated entries (empty of the prior dated lock history). Proposed fix unchanged: restore caacd6c byte-for-byte, then append only the new checklist if the owner wants it. Push still requires owner words. The Nov 30 restore widget remains the open ask.
- 2026-12-05 05:50 ET (test-suite-runner): origin/main a52ccc3 still fails tsc (2 errors), eslint (1 error) and build:ci at src/routes/changelog.tsx line 31 (was line 95 on 74071ae). Same open break, not new. Fixed only on cos/doc-copy-fixes-20261203 092b219. Status: Blocked on merge by someone allowed.

- 2026-12-05 06:26 ET DEF-AMV-ANIMMARKER-REPLAY-001 (Low; Proposed; filed by action-marker-validator, read-only). Build: origin/bot/contract-to-engine-coder/daily d44272a, src/game/anim-markers.ts (ANIM-MARKER-001, not wired into runtime). Expected: per the comment on MAX_REPLAYED_LOOPS = 1, "A single step never fires more than this many loops' worth of markers". Observed: one stepPlayback call fires up to two loops of markers, and event count is not monotonic in dt. Repro: probe /workspace/scratch/action-marker-validator/probe-replay.ts (clip 4 frames x 100 ms, loop, foot_land on frame 2; `node --experimental-strip-types probe-replay.ts`, exit 0): dt 399 -> 1 event; dt 799 -> 2 events (0 skipped); dt 800 -> 1 event (1 skipped); dt 1199 -> 2 events; dt 5000 -> 2 events (11 skipped). The shipped test only asserts events <= 4 for a 2-marker clip (= 2 loops). Reproducibility: 7/7 deterministic. Impact today: none (module unwired); once wired, a slow tick could double footfalls or tool contacts on loop clips. Owner: contract-to-engine-coder (author); verifier Gameplay Programmer. Proposed fix (text only): set skip = floor(held/loopMs) whenever held >= loopMs on a loop clip so at most one loop remains, or amend the comment/test to two loops.
- 2026-12-05 06:26 ET (action-marker-validator) status check at origin/main a52ccc3 and live routes-R7hmDctp.js: DRUIDI-MV-01 (strip-end result, logic.ts:1998), MV-03 (timer contact, logic.ts:1989), MV-08 (spell 1.0 s timer, logic.ts:2397-2398) and the chop hit 4 vs table 3 mismatch (logic.ts:181) are all unchanged. Still Open. ANIM-MARKER-001 (d44272a) adds no runtime wiring, so it neither fixes nor regresses them.

- 2026-12-05 07:24 ET DEF-CTS-FEEDHOUR-UNIT-001 (Low; Proposed; filed by clock-tier-simulator, read-only). Build: 092b219, src/game/logic.ts:1659 `a.memory.feedHour = Math.floor((s.time % 24))`. s.time is a 0..1 day fraction (content.ts:2405 hourOf = 6 + time*16), so feedHour is always 0. Expected: an hour value, e.g. Math.floor(hourOf(s.time)). Work order: confirm intended unit and fix with a test; no tuning change.
- 2026-12-05 07:24 ET DEF-CTS-TIME-PAUSE-001 (Low; Proposed; observation, needs verification). Build: 092b219, src/game/logic.ts:1979 and :1983 return from step() before the time advance at logic.ts:2043, while s.clock already advanced at :1940. In-game time therefore pauses during a realm crossing (s.cross) and frozen input. Sim seed 7151 multi-day: day 2 lasted 792.05 s (expected 0.825*960 = 792 s), day 3 lasted 793.75 s (+1.70 s); the crossing link is a hunch to verify. Work order: decide whether the pause is intended and document it in the tier table.
- 2026-12-05 07:24 ET DEF-CTS-TIER-TABLE-001 (Low; Proposed; docs gap). No documented time-tier table found in docs/ (SYSTEM_MAPS.md, SAVE_FORMAT.md, DRUIDI_SURVIVAL_DESIGN.md searched). Tiers exist only in code: content.ts:2403-2411, draw.ts:3007-3013, birdsong.ts:231 and :210-213, roostersound.ts:24-26, audio.ts:968-972. Work order: add a tier table to docs (proposed in DRUIDI_SURVIVAL_DESIGN.md 'Clock tier sims').
- 2026-12-05 07:24 ET DEF-CTS-NIGHT-BLINK-001 (Low; Proposed; readability). Build: 092b219. Under autonomy (zero input) seed 7151 the night tier lasts 0.05-0.10 s each day (8:00 PM -> sleep at logic.ts:2153-2161 -> wake 6:48 AM via logic.ts:1289 time = 0.05), so the night-blue sky wash (draw.ts:3011) and dove-only song (birdsong.ts:212) are almost never seen, and 6:00-6:48 AM never occurs after day 1. Work order: design call on whether night should be visible before auto-sleep; no tuning change made.

- 2026-12-06 07:19 ET [clock-tier-simulator, run 2] DEF-CTS-NIGHTBED-DRIFT-001 (Proposed): on origin/main 10d2d32, seed 7151 dt 0.05, the night tier now shows for 5.45 s before the autonomy sleep rolls the day (8:00 PM at t=763.25 s, day 1->2 at t=768.70 s); on 092b219 (2026-12-05 baseline) it showed 0.10 s (t=764.10 -> 764.20). Day 2 length 797.50 s and day 3 796.05 s vs 792.05 / 793.75. maxTime 0.88068 (was 0.87510). Cause UNKNOWN; hunch to verify: autonomy path to bed or the RECON-MAIN-001 graft of rollDay/sleepNow (logic.ts:1355, 1880-1884). Work order: owner of autonomy confirms intended bedtime and adds a test pinning it. No tuning changed.
- 2026-12-06 [clock-tier-simulator, run 2] DEF-CTS-FEEDHOUR-UNIT-001 still present on origin/main 10d2d32: logic.ts:1793-1794 sets feedHour = Math.floor(s.time % 24) with s.time in [0, 0.999], so feedHour is always 0. Work order unchanged from 2026-12-05.
- 2026-12-06 [clock-tier-simulator, run 2] DEF-CTS-CLOCKTEST-NOT-IN-NPM-001 (Proposed): src/game/clock.test.ts (6 tests) is not in package.json "test" (line 19); add it so clock contract drift fails CI.
- 2026-12-06 [clock-tier-simulator, run 2] DEF-CTS-TIME-PAUSE-001 re-check: on 10d2d32 the 5 PM -> 8 PM span is exactly 180.00 s (583.25 -> 763.25), so the +0.85 s pause seen on 092b219 before 8 PM is not reproduced on this lineage today. Day-1 earlier tiers unchanged (8 AM 43.25, 9 AM 103.20, 12 PM 283.20, 5 PM 583.25, 6 PM 643.25). Status of that defect: Deferred pending a same-lineage rerun tomorrow.
- 2026-12-07 07:24 ET [clock-tier-simulator, run 3] DEF-CTS-NIGHTBED-DRIFT-001 update (Proposed): same-lineage rerun on origin/main 10d2d32 is byte-identical to 2026-12-06 (md5 f7cd8877fafd8227220ce223c2766114, day and multi-day diff empty), so the 2026-12-06 drift came from the main lineage change (092b219 -> 10d2d32), not run-to-run nondeterminism. Intended bedtime still needs an autonomy owner. No tuning changed.
- 2026-12-07 07:24 ET [clock-tier-simulator, run 3] DEF-CTS-CLOCKSAVE-TEST-NOT-IN-NPM-001 (Proposed): new src/game/clock-save.test.ts (6 tests, clock time/day/clock round-trip through writeSave/readSaveFrom at morning, noon, dusk, night onset, cap and after a stepped day roll; in-memory store only) is not in the npm test script; same as clock.test.ts (DEF-CTS-CLOCKTEST-NOT-IN-NPM-001).

- 2026-12-08 07:20 ET clock-tier-simulator: DEF-CTS-CLOCKTEST-NOT-IN-NPM-001 / DEF-CTS-CLOCKSAVE-TEST-NOT-IN-NPM-001: Implemented - unverified on local branch clock-tier-simulator/daily-2026-12-08 (package.json test script now lists src/game/clock.test.ts and src/game/clock-save.test.ts; npm test exit 0, 195 + 254 pass, 0 fail). Not pushed. DEF-CTS-NIGHTBED-DRIFT-001 unchanged (no game-code change on main 79856bd; bedtime ruling still needed).

- 2026-12-09 07:21 ET clock-tier-simulator: DEF-CTS-DAYSECONDS-DOC-001 (Proposed): docs/SYSTEM_MAPS.md:35, docs/ARCHITECTURE.md:24 and docs/PERFORMANCE.md:14 give the day pace as DAY_SECONDS = 90, but DAY_SECONDS (src/game/content.ts:44) is read by no source file; the clock runs on DAY_LEN = 960 (content.ts:2507, logic.ts:2396). Work order: docs owner to correct the three lines (or remove the unused constant under a reviewed slice). No tuning changed. Tier table proposed in SYSTEM_MAPS (CLOCK-TIER-TABLE-001).
- 2026-12-10 07:24 ET DEF-CTS-MAIN-TSC-001 (clock-tier-simulator, Proposed): origin/main a719e92 (CHANGELOG-012 fix) leaves src/routes/changelog.tsx:73 as an HTML comment (`<!-- ... -->`) inside JSX; `npx tsc --noEmit` exits 2 with TS1003 and TS1382 at changelog.tsx(73,10) and (73,235). The same commit is titled "Restore full public changelog" but its diff vs 63305bf is +14 / -247 lines in that file. Not in the clock lane; no change made here. Owner of the changelog route to replace the HTML comment with a JSX comment or remove it, and to confirm whether the dropped entries were meant to go. Live build still index-Cx-yklI6.js (unchanged), so not live.
- 2026-12-10 07:24 ET CLOCK-CADENCE-TEST-001 (clock-tier-simulator, Implemented - unverified): src/game/clock-cadence.test.ts pins the seed-7151 three-day cadence (night onsets 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s at 6:48 AM, 0 s at the 0.999 cap) and is wired into the npm test script. Carried open: DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001.
- 2026-12-11 07:27 ET CLOCK-BOUNDARY-TEST-001 (clock-tier-simulator, Implemented - unverified): src/game/clock-boundary.test.ts (4 tests) pins hourOf, clockLabel and isNight at every tier boundary in the CLOCK-TIER-TABLE-001 table (6, 8, 9, 12, 17, 18, 20) and at the 0.999 cap (9:59 PM, night), so a rounding change cannot move a tier label by a minute; added to the npm test script. No tuning changed. Verifier: Needs & Autonomy Tuner, pending.
- 2026-12-11 07:27 ET DEF-CTS-MAIN-TSC-001 still open on origin/main 6f6f04d: "npx tsc --noEmit" exit 2, 2 errors at src/routes/changelog.tsx:73 (outside this lane, not changed).
- 2026-12-11 07:27 ET ENV-CTS-NODEMODULES-001 (clock-tier-simulator, Proposed): the clone's node_modules had been replaced (Dec 10 23:28 ET, origin UNKNOWN) by a symlink to /workspace/scratch/test-suite-runner/repo/node_modules, which does not exist; npm test then failed 2 files (src/lib/app-data/app-data.test.ts, src/lib/auth/gate-identity.test.ts) and tsc was missing. The symlink was kept as node_modules.dangling-symlink-bak-20261211-* and "npm ci --ignore-scripts" (exit 0, 431 packages) restored a local install. Work order: whoever links bot clones to a shared node_modules should check the target exists.
- 2026-12-12 07:18 ET CLOCK-LIVE-CONST-001 (clock-tier-simulator, Implemented - unverified): new read-only sim/live-clock-check.mjs scans a downloaded live bundle for the cited clock rules. Live https://xdruidi.grok.me routes-BuT8CCZ0.js (md5 3130d48b2584104efad4c4de18a1bc20) matches source: time advance Math.min(.999, time + dt/960) x1 (logic.ts:2396, DAY_LEN 960 content.ts:2507), hourOf 6+t*16 x4 (content.ts:2509), isNight >=20 x7 (content.ts:2513), clockLabel 360+t*16*60 x2 (content.ts:2517), no 1440 day length. Exit 0. Answers run 7's open question: the live bundle keeps DAY_LEN 960.
- 2026-12-12 07:18 ET DEF-CTS-MAIN-TSC-001 still open on origin/main 6f6f04d: "npx tsc --noEmit" exit 2, 2 errors at src/routes/changelog.tsx:73 (outside this lane, not changed). DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001 still open, no ruling recorded.
- 2026-12-13 07:24 ET CLOCK-DAILY-PASS-001 (clock-tier-simulator, Implemented - unverified): new sim/daily-pass.sh makes the seed-7151 one-day and three-day sims, the baseline diff and the live-bundle clock check (CLOCK-LIVE-CONST-001) one standing command with exit 0 clean / 1 drift or live mismatch / 2 sim failure. `bash sim/daily-pass.sh 20261213 20261212 sim/live/routes-BuT8CCZ0.js` exit 0, "daily-pass result: clean". Verifier: Needs & Autonomy Tuner, pending.
- 2026-12-13 07:24 ET DEF-CTS-MAIN-TSC-001 still open on origin/main 0743609: "npx tsc --noEmit" exit 2, 2 errors, now reported at src/routes/changelog.tsx:86 (TS1003, TS1382) after 0743609 inserted 13 lines into that file; same defect, outside this lane, not changed. DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001 still open, no ruling recorded.

- 2026-12-14 07:23 ET CLOCK-BASELINE-GUARD-001 (clock-tier-simulator, Implemented - unverified): sim/daily-pass.sh now creates sim/out and exits 3 "BASELINE MISSING" when a baseline file is absent, so a wiped folder is not reported as drift. Evidence: negative run exit 3, normal run exit 0 "clean". Verifier: Needs & Autonomy Tuner, pending.
- 2026-12-14 07:23 ET ENV-CTS-NODEMODULES-001 recurrence (clock-tier-simulator, Proposed): at run start the clone's node_modules and tracked sim/out/ (25 files) were absent (cause UNKNOWN). Restored with git checkout -- sim/out and npm ci --ignore-scripts (exit 0, 431 packages). Work order: consider moving durable sim baselines to a folder name that box maintenance keeps.
- 2026-12-14 07:23 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, src/routes/changelog.tsx:99 on main 3e7cdfc), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001.
- 2026-12-15 07:23 ET CLOCK-SEED-SWEEP-001 (clock-tier-simulator, Implemented - unverified): new read-only sim/seed-sweep.sh runs the one-day sim for seeds 7151 1 42 99991 and fails (exit 1) if any clock-driven tier transition (skyWash, birdPace, night, toll) lands at a different clock label or hour for a different seed. First run exit 0, 15 transitions per seed, identical. Work order: verifier to review and decide whether to fold it into sim/daily-pass.sh.
- 2026-12-15 07:23 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, src/routes/changelog.tsx:99 on main 3e7cdfc, unchanged), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today: sim/out and node_modules present at start).
- 2026-12-16 07:20 ET CLOCK-ROOSTER-WEATHER-001 (clock-tier-simulator, Implemented - unverified): new read-only sim/rooster-weather.ts logs every weather change and rooster-window transition. Seed 7151, 2880 real s, dt 0.05: exit 0, md5 12d3f148; 5 window starts, 3 ends by clock (9:00 AM), 2 ends by storm (day 2 8:39 AM rain -> storm; day 3 7:54 AM clear -> storm), 1 restart after storm (day 3 8:20 AM). Seeds 1, 42, 99991 give byte-identical event lines (md5 6d5376b9 for all four): weather rolls use unitRand(s) (logic.ts:470, stepWeather roll logic.ts:3695-3696), not Math.random, so the sim seed does not change weather. The early day-2 rooster stop is the storm gate in roostersound.ts:25-26, not clock drift.
- 2026-12-16 07:20 ET Work order (readability, no tuning changed): when a storm ends inside 6-9 AM the rooster window reopens and roostersound.ts:28-33 resets inMorning and left = 3, so a second dawn crow set starts (day 3 8:20 AM in the sim). Crow spacing is 34-62 clock s (roostersound.ts:41), so how many crows actually sound in the 40 s remaining is UNKNOWN from this probe. Owner of audio/rooster to decide whether a post-storm re-crow is intended.
- 2026-12-16 07:20 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, src/routes/changelog.tsx:99 on main 3e7cdfc, unchanged), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-17 07:19 ET CLOCK-ROOSTER-CROWS-001 (clock-tier-simulator run 13, Implemented - unverified): new read-only sim/rooster-crows.ts drains takeCrows() (roostersound.ts:18-20) after every step(), which calls tickRooster(s) at logic.ts:2412 (only when wing === 0, logic.ts:2404), and counts crows and clucks per rooster window (hour 6-9 and weather !== "storm", roostersound.ts:24-26). Seed 7151, 2880 real s, dt 0.05: exit 0, md5 283121e2 (sim/out/rooster-crows-20261217.txt). 5 windows, 12 crows, 47 clucks, 0 crows outside a window, 1 rooster. Per window: day 1 3 crows (window open at game start, closes 9:00 AM); day 2 3 crows (closes 8:39 AM storm); day 3 2 crows then storm at 7:54 AM, window reopens 8:20 AM after the storm and queues 1 more crow before 9:00 AM (3 crows that morning in total); day 4 3 crows. Seeds 1, 42, 99991: exit 0 each, 5 windows and 12 crows for all four seeds; clucks 43/47/48 differ by seed (cluck spacing uses Math.random, roostersound.ts:50). Answer to the run-12 question: the post-storm reset (left = 3, roostersound.ts:31-33) can in principle queue up to 3 more crows after a storm; in these seeds it queued 1 because the reopened window had 40 game-minutes left. Not drift; whether more than 3 crows in one morning should be possible stays a ruling for the audio owner. No tuning changed.
- 2026-12-17 07:19 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, now src/routes/changelog.tsx:108 on main 2fe299e after CHANGELOG-015 added 9 lines; same TS1003/TS1382 pair, unchanged in kind), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-18 07:26 ET CLOCK-ROOSTER-PASS-001 (clock-tier-simulator run 14, Implemented - unverified): folded sim/rooster-crows.ts (seed 7151, 2880 real s, dt 0.05) into sim/daily-pass.sh as a third baseline-guarded diff alongside day and multiday. `bash -n sim/daily-pass.sh` exit 0; missing-baseline guard verified for both day (baseline 19990101 -> exit 3) and rooster-crows (baseline 20261216 -> exit 3, "BASELINE MISSING sim/out/rooster-crows-20261216.txt"); `bash sim/daily-pass.sh 20261218 20261217 /tmp/cts-routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2 (all no drift vs 20261217); live check "match". No tuning changed.
- 2026-12-18 07:26 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, now src/routes/changelog.tsx:121 on main 8670ec3 after CHANGELOG-016 added 13 lines; same TS1003/TS1382 pair, unchanged in kind), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, post-storm rooster re-crow ruling (run 12/13), ENV-CTS-NODEMODULES-001 (no recurrence today).

- 2026-12-19 07:26 ET DEF-CTS-ROOSTER-OVER3-001 (clock-tier-simulator run 15, Proposed; doc/behavior mismatch, no tuning changed): read-only sim/rooster-over3.ts (unmodified createGame(), 14400 real s / 19 game days, dt 0.05) confirms that a single morning (6-9 AM) exceeds the "Three crows after dawn" docstring at src/game/roostersound.ts:22 when a mid-morning storm clears before 9:00 AM and resets left = 3 (roostersound.ts:31-33). On day 12 (storm 7:46-8:05 AM), seed 1 queues 4 crows (6:50, 7:38, 8:08, 8:49 AM; md5 27a73703) and seed 42 queues 4 crows (6:50, 7:26, 8:08, 8:55 AM; md5 93883bd2); seeds 7151 (md5 c59fec0d) and 99991 (md5 9589b0ae) max at 3. Work order: audio/rooster owner to decide whether crows should be capped at 3 per game day across storm interruptions or whether the docstring should state per clear dawn window.
- 2026-12-19 07:26 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:121 on main 171b8a1, unchanged), DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-20 07:19 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:134 on main aac6672 — line shifted +13 from 121 after CHANGELOG-017, none in src/game), DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-21 07:20 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:134 on main aac6672, unchanged, none in src/game), DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-22 07:27 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:143 on main 08c0253 — line shifted +9 from 134 after CHANGELOG-018, none in src/game), DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).

- 2026-12-23 07:21 ET CLOCK-NIGHTBED-PASS-001 (clock-tier-simulator run 19, Implemented - unverified): folded sim/night-bed-tiers.ts (seed 7151, 2880 real s, dt 0.05) into sim/daily-pass.sh as a fifth baseline-guarded diff alongside day, multiday, rooster-crows, and birdsong-tiers. `bash -n sim/daily-pass.sh` exit 0; missing-baseline guard verified (baseline 20261221 -> exit 3, "night-bed-tiers: BASELINE MISSING sim/out/night-bed-tiers-20261221.txt"); `bash sim/daily-pass.sh 20261223 20261222 sim/live/routes-BuT8CCZ0.js` exit 0 "clean": day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, night-bed-tiers md5 159c9ca7, birdsong-tiers md5 9e9ac1c0 (all no drift vs 20261222), live check "match". No tuning changed.
- 2026-12-23 07:21 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:152 on main d3e70c1 — line shifted +9 from 143 after CHANGELOG-019, none in src/game), DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).

- 2026-12-24 07:23 ET DEF-CTS-COW-UNREACHABLE-001 (clock-tier-simulator run 20, Proposed; unreachable clock-gated audio call, no tuning changed): read-only sim/livestock-night.ts (CLOCK-LIVESTOCK-NIGHT-001) found that src/game/logic.ts:2404 gates tickCow(s) (called at logic.ts:2413) to `wing === 0`, while src/game/cowsound.ts:35 returns early unless `(s.wing ?? 0) === 2`. Because `wing` cannot simultaneously be 0 and 2, tickCow(s) is unreachable during step() (0 moos emitted across both wing=0 and wing=2 step() runs; direct tickCow() sweep at wing=2 emits 19 daytime moos and 0 night moos). Work order: audio/logic owner to decide whether tickCow(s) should be called outside the `wing === 0` block in logic.ts:2404 or gated to `wing === 0` in cowsound.ts:35.
- 2026-12-24 07:23 ET CLOCK-LIVESTOCK-NIGHT-001 (clock-tier-simulator run 20, Implemented - unverified): added read-only headless probe sim/livestock-night.ts (seed 7151, 2880s homestead-3d + 960s homestead-fullday + 960s cow-direct-fullday, dt 0.05 -> exit 0, md5 3667a5b9a79a4ee2b9dd3ab89ee283e4; 0 night violations and 0 storm violations across seeds 7151, 1, 42, 99991) and 4 contract tests in src/game/clock-livestock-night.test.ts wired into package.json npm test. No tuning changed.
- 2026-12-24 07:23 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, src/routes/changelog.tsx:161 on main c74c254 — line shifted +9 from 152 after CHANGELOG-020, none in src/game), DEF-CTS-COW-UNREACHABLE-001 (new today), DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).

- 2026-12-25 07:19 ET CLOCK-LIVESTOCK-PASS-001 (clock-tier-simulator run 21, Implemented - unverified): folded `sim/livestock-night.ts` baseline diff and missing-baseline guard (exit 3) into `sim/daily-pass.sh`. `bash sim/daily-pass.sh 20261225 20261224 sim/live/routes-BuT8CCZ0.js` exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, night-bed-tiers md5 `159c9ca7`, livestock-night md5 `3667a5b9`, birdsong-tiers md5 `9e9ac1c0`, live "match"); missing-baseline check vs 20261223 exit 3. No tuning changed.
- 2026-12-25 07:19 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, `src/routes/changelog.tsx:161` on main c74c254, none in `src/game`), DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-26 07:23 ET CLOCK-WIND-TOLL-001 (clock-tier-simulator run 22, Implemented - unverified): added read-only headless probe `sim/wind-toll-tiers.ts` (seed 7151, 2880s, dt 0.05 -> exit 0, md5 `915d0aa3e7c3b173905cc81aad3ed6ec`; toll 10 strikes / 0 throws byDay `{"1":2,"2":3,"3":3,"4":2}`; heavyWind 8 gust windows / 1193.30s / maxWind 1.0000 / 0 range violations; seed-independent body md5 `3c623a9f` across seeds 7151, 1, 42, 99991) and 4 contract tests in `src/game/clock-wind-toll.test.ts` wired into `package.json` `npm test`. No tuning changed.
- 2026-12-26 07:23 ET still open: DEF-CTS-MAIN-TSC-001 (tsc exit 2, 2 errors, `src/routes/changelog.tsx:170` on main `6025ffb` — line shifted +9 from 161 after `CHANGELOG-021`, none in `src/game`), DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today).
- 2026-12-28 07:33 ET CLOCK-SKYWASH-001 (clock-tier-simulator run 24, Implemented - unverified): added read-only headless probe `sim/sky-wash-tiers.ts` with source-text extractor `sim/skywash-extract.ts` (skyWash is unexported at `src/game/draw.ts:2972-2978`; no game code touched) and `src/game/clock-skywash.test.ts` (4/4 pass). Seed 7151, 2880s, dt 0.05 -> exit 0, md5 `45880f1a3c7021821776bf3a50a75fe3`: 13 transitions, missingTiers=none, 0 alpha range violations, 0 unknown tones, 0 night-tier vs isNight mismatches, alpha continuous at 8:00/17:00/20:00 (jump 0.0000), 3 rollDay wake jumps night 0.2954 -> dawn 0.1320 at 6:48 AM.
- 2026-12-28 07:33 ET work order DEF-CTS-SKYWASH-CAP-001 (Proposed, no tuning changed): the night wash cap `Math.min(0.62, ...)` at `src/game/draw.ts:2977` is first reached at hour 22.0000, but time is capped at 0.999 (hour 21.984, `src/game/logic.ts:2396`), so the 0.62 cap can never apply (max possible alpha at cap about 0.6128); in the seed-7151 run the night-bed roll (see DEF-CTS-NIGHTBED-DRIFT-001) keeps peak night alpha at 0.2954. Needs an art/logic owner ruling on whether the intended night darkness is reachable; read-only finding, nothing changed.
- 2026-12-28 07:33 ET still open: DEF-CTS-MAIN-TSC-001 (outside lane, changelog.tsx), DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, ENV-CTS-NODEMODULES-001 (no recurrence today), plus new DEF-CTS-SKYWASH-CAP-001.
- 2026-12-29 07:23 ET still open: DEF-CTS-MAIN-TSC-001 (outside lane; `npx tsc --noEmit -p .` exit 2 on main 2d2db30, 2 errors now at src/routes/changelog.tsx:188 TS1003/TS1382), DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-SKYWASH-CAP-001, ENV-CTS-NODEMODULES-001 (no recurrence today). No new gaps filed.
- 2026-12-30 07:18 ET CLOCK-SKYWASH-NPM-001 (clock-tier-simulator run 26, Implemented - unverified): package.json "test" now includes src/game/clock-skywash.test.ts; npm test exit 0 (195 + 276 pass, 0 fail). No tuning or game code changed. Open: DEF-CTS-MAIN-TSC-001 (tsc exit 2 at src/routes/changelog.tsx:188 on main 0c273e9), DEF-CTS-COW-UNREACHABLE-001, DEF-CTS-ROOSTER-OVER3-001, DEF-CTS-NIGHTBED-DRIFT-001, DEF-CTS-DAYSECONDS-DOC-001, DEF-CTS-SKYWASH-CAP-001, ENV-CTS-NODEMODULES-001 unchanged.
- 2027-01-01 07:20 ET DEF-CTS-SEED-SCOPE-001 (clock-tier-simulator run 28, sim tooling gap, Implemented - unverified): the seed argument in sim/*.ts only replaced Math.random; weather and event rolls use the state rng (src/game/logic.ts:470-476, default s.rng 0xa55a1 at src/game/content.ts:2670), so the seed-sweep results of runs 22-27 were Math.random-only. Work order: verifier to confirm the CTS_STATE_RNG=1 section in sim/seed-sweep.sh (exit 0, md5 6d63ad3a x4, storm seconds differ per seed) and that the default-path daily-pass baselines are unchanged. No game code or tuning changed.
