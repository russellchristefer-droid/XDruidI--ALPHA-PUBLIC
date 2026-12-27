# Druidi survival design — pointer

Canonical: `docs/design/SURV-001_REALM_SURVIVAL.md` (SURV-001, Proposed). Mirror: `ship/drafts/SURV-001.md`. Do not edit here.


## Clock tier sims

### 2026-12-05 07:24 ET, clock-tier-simulator run 1 (first run)
Status: Implemented - unverified. Verifier: Needs & Autonomy Tuner, pending.
Proposed tier table, every row read from code at 092b219 (hours = 6 + time*16, content.ts:2405-2407; DAY_LEN 960 real s for 6 AM-10 PM, content.ts:2403):
| Tier | Rule | Source |
|---|---|---|
| Night | hour >= 20 (time >= 0.875) | content.ts:2409-2411 |
| Dawn sky wash | hour < 8 | draw.ts:3009 |
| Dusk sky wash | 17 <= hour < 20 | draw.ts:3010 |
| Night sky wash | hour >= 20 | draw.ts:3011 |
| Bird dawn pace | hour < 9 (0.62) | birdsong.ts:231 |
| Bird dusk pace | 17 <= hour < 20 (0.8) | birdsong.ts:231 |
| Night birds | hour >= 20, dove only; storm silences all | birdsong.ts:210-213 |
| Rooster morning | 6 <= hour < 9, not storm | roostersound.ts:24-26 |
| Bell toll | mark = floor(floor(hour)/6): strikes at 12:00, 18:00 and on waking | audio.ts:968-980 |
| Time cap | time <= 0.999 (9:59 PM) | logic.ts:2043 |
| Wake time | time = 0.05 (6:48 AM), day += 1 | logic.ts:1286-1289 |
| New game | day 1, time 0.08 (7:16 AM), clock 0 | content.ts createGame |
Sim (seed 7151, dt 0.05, sim/clock-tier-sim.ts): every tier value triggered; 8:00 AM at t=43.25 s, 9:00 AM t=103.20, noon t=283.20, 5:00 PM t=583.25, 6:00 PM t=643.25, 8:00 PM t=764.10, auto-sleep to day 2 6:48 AM at t=764.20. Multi-day 2880 s: days at t=764.20, 1556.30, 2350.10. Open: DEF-CTS-TIME-PAUSE-001, DEF-CTS-NIGHT-BLINK-001, DEF-CTS-FEEDHOUR-UNIT-001. Note: this file's header points to docs/design/SURV-001_REALM_SURVIVAL.md as canonical; this section was appended in the private clone only.

### Clock tier sim 2026-12-06 (run 2, clock-tier-simulator)
- Lineage: origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d (2026-12-05 baseline was 092b219, a different lineage; RECON-MAIN-001 replayed the live lineage onto main).
- Rules re-cited on 10d2d32: DAY_LEN 960 content.ts:2507; hourOf = 6 + time*16 content.ts:2509-2511; isNight hour>=20 content.ts:2513-2515; clockLabel content.ts:2517-2524; new game time 0.08 content.ts:2639; dt clamp 0.05 logic.ts:2268; time advance with 0.999 cap logic.ts:2396; sleepNow -> rollDay(s, 0.05) logic.ts:1354-1355; faint skip rollDay logic.ts:1862; rollDay logic.ts:1880-1884; skyWash draw.ts:2972-2978; rooster morning roostersound.ts:24-26; tollHour audio.ts:968-970. Documented tier table: UNKNOWN (only the proposed table from 2026-12-05 on branch b0b4096).
- Sim seed 7151, `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114 (rerun identical). Transitions: 8 AM 43.25 s, 9 AM 103.20, 12 PM 283.20, 5 PM 583.25, 6 PM 643.25, 8 PM night 763.25, day 2 at 6:48 AM 768.70. All tier values triggered. Multi-day 2880 s exit 0: day changes 768.70, 1566.20, 2362.25.
- Drift vs 2026-12-05: night onset -0.85 s; day roll +4.50 s; night tier visible 5.45 s (was 0.10 s); day lengths +5.45 / +2.30 s. See DEF-CTS-NIGHTBED-DRIFT-001.
- Save round-trip (writeSave l.423 / readSaveFrom l.730, in-memory store): time, clock, day equal.

### 2026-12-07 07:24 ET, run 3 (clock-tier-simulator)
- Lineage origin/main 10d2d32 (unchanged since run 2). Seed 7151, dt 0.05: day sim exit 0, multi-day sim exit 0; output identical to 2026-12-06 (md5 f7cd8877). Night onset 763.25 s, day rolls at 768.70 / 1566.20 / 2362.25 s (6:48 AM wake). Every tier value triggered. No drift on the same lineage; the 2026-12-06 drift is attributed to the lineage change.
- Persistence: new clone test src/game/clock-save.test.ts locks clock round-trip through the save format at five tier points plus a stepped rollover (6/6 pass). Status: Implemented - unverified.


- 2026-12-08 07:20 ET clock-tier-simulator run 4: main 79856bd (changelog.tsx only since 10d2d32). Seed 7151 day sim exit 0 md5 f7cd8877fafd8227220ce223c2766114, identical to 2026-12-07; multi-day exit 0, diff empty (night 763.25/1560.75/2358.25 s, day rolls 768.70/1566.20/2362.25 s). No drift. Clock tests added to npm test (local only). Status: Implemented - unverified.


- 2026-12-09 07:21 ET clock-tier-simulator run 5: seed 7151 on origin/main 63305bf (docs-only change since 79856bd). Day sim `node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05` exit 0, md5 f7cd8877fafd8227220ce223c2766114, diff vs 2026-12-08 empty; multi-day 2880 s exit 0, diff empty. Night onset 763.25 / 1560.75 / 2358.25 s, wake 6:48 AM, all tier values triggered. No drift. Tier table proposed in docs/SYSTEM_MAPS.md (CLOCK-TIER-TABLE-001); doc gap DEF-CTS-DAYSECONDS-DOC-001 filed. Status: Implemented - unverified.
- 2026-12-10 07:24 ET, run 6 (Implemented - unverified): seed 7151 rerun on origin/main a719e92 (changelog-only change). Day sim md5 f7cd8877fafd8227220ce223c2766114, diff vs 2026-12-09 empty; multi-day diff empty. Night onset 763.25 / 1560.75 / 2358.25 s; day rolls 768.70 / 1566.20 / 2362.25 s (6:48 AM wake); all tier values seen; no off-by-one; 0.00 s at time cap. New: src/game/clock-cadence.test.ts locks that cadence in npm test (2/2 pass). No tuning changed. Next: verifier review; ruling on intended bedtime (DEF-CTS-NIGHTBED-DRIFT-001).
- 2026-12-11 07:27 ET, run 7 (Implemented - unverified): seed 7151 rerun on origin/main 6f6f04d (docs-only change since a719e92: DRUIDI_BOT_CONTRACT.md, ERROR_RESILIENCE.md, SYSTEM_MAPS.md). Day sim md5 f7cd8877fafd8227220ce223c2766114, diff vs 2026-12-10 empty; multi-day diff empty (night onsets 763.25 / 1560.75 / 2358.25 s, day rolls 768.70 / 1566.20 / 2362.25 s, 6:48 AM wake, maxTime 0.88068, 0.00 s at cap, every tier value seen). New src/game/clock-boundary.test.ts pins each tier boundary label (CLOCK-BOUNDARY-TEST-001). npm test exit 0 (195 + 260 pass, 0 fail). No tuning changed.
- 2026-12-12 07:18 ET, run 8 (Implemented - unverified): seed 7151 rerun on origin/main 6f6f04d (unchanged since run 7). Day sim md5 f7cd8877fafd8227220ce223c2766114, diff vs 2026-12-11 empty; multi-day diff empty (night onset 763.25 / 1560.75 / 2358.25 s, wake rolls at 6:48 AM, maxTime 0.88068, 0.00 s at time cap). Live bundle routes-BuT8CCZ0.js matches the cited clock rules (sim/live-clock-check.mjs exit 0, CLOCK-LIVE-CONST-001). Clock and save tests 26/26 pass. No tuning changed.
- 2026-12-13 07:24 ET, run 9 (Implemented - unverified): seed 7151 rerun on origin/main 0743609 (changelog-only change since 6f6f04d: src/routes/changelog.tsx +13). Via new sim/daily-pass.sh: day sim md5 f7cd8877fafd8227220ce223c2766114, diff vs 2026-12-12 empty; multi-day md5 49e92d63d8da60d6a4f52a4d332845a0, diff empty (night onset 763.25 / 1560.75 / 2358.25 s, wake rolls 768.70 / 1566.20 / 2362.25 s at 6:48 AM, end day=4 time=0.58755, maxTime 0.88068, secondsAtTimeCap 0.00); every tier value seen (skyWash 4, birdPace 3, rooster 2, night 2, toll 3). Live routes-BuT8CCZ0.js unchanged, clock constants match source. No tuning changed. Next: verifier review of CLOCK-DAILY-PASS-001; rulings on DEF-CTS-NIGHTBED-DRIFT-001 and DEF-CTS-DAYSECONDS-DOC-001.

- 2026-12-14 07:23 ET, clock-tier-simulator run 10: seed 7151 daily pass on main 3e7cdfc, exit 0 clean; day md5 f7cd8877, multiday md5 49e92d63, no drift; live routes bundle constants match source; every tier triggers; clock state round-trips through save (26/26). New baseline guard in sim/daily-pass.sh (CLOCK-BASELINE-GUARD-001). Status: Implemented - unverified. No tuning changed.
- 2026-12-15 07:23 ET, clock-tier-simulator run 11: seed 7151 daily pass on main 3e7cdfc, exit 0 clean; day md5 f7cd8877, multiday md5 49e92d63, no drift vs 2026-12-14; live check match. New multi-seed sweep (sim/seed-sweep.sh, seeds 7151 1 42 99991) exit 0: 15 clock-driven tier transitions (skyWash, birdPace, night, toll) per seed, identical clock labels and hours across all four seeds (tier md5 4cb15680), so the tier schedule does not depend on the random seed. Rooster is left out of the sweep because it also reads weather. Status: Implemented - unverified. No tuning changed.
- 2026-12-16 07:20 ET CLOCK-ROOSTER-WEATHER-001 (clock-tier-simulator, Implemented - unverified): new read-only sim/rooster-weather.ts logs every weather change and rooster-window transition. Seed 7151, 2880 real s, dt 0.05: exit 0, md5 12d3f148; 5 window starts, 3 ends by clock (9:00 AM), 2 ends by storm (day 2 8:39 AM rain -> storm; day 3 7:54 AM clear -> storm), 1 restart after storm (day 3 8:20 AM). Seeds 1, 42, 99991 give byte-identical event lines (md5 6d5376b9 for all four): weather rolls use unitRand(s) (logic.ts:470, stepWeather roll logic.ts:3695-3696), not Math.random, so the sim seed does not change weather. The early day-2 rooster stop is the storm gate in roostersound.ts:25-26, not clock drift. Daily pass seed 7151 on main 3e7cdfc exit 0 "clean" (day md5 f7cd8877, multiday md5 49e92d63, no drift vs 2026-12-15; live clock constants match). Next increment: verifier review; rooster re-crow ruling. Verifier: Needs & Autonomy Tuner, pending.
- 2026-12-17 07:19 ET CLOCK-ROOSTER-CROWS-001 (clock-tier-simulator run 13, Implemented - unverified): new read-only sim/rooster-crows.ts drains takeCrows() (roostersound.ts:18-20) after every step(), which calls tickRooster(s) at logic.ts:2412 (only when wing === 0, logic.ts:2404), and counts crows and clucks per rooster window (hour 6-9 and weather !== "storm", roostersound.ts:24-26). Seed 7151, 2880 real s, dt 0.05: exit 0, md5 283121e2 (sim/out/rooster-crows-20261217.txt). 5 windows, 12 crows, 47 clucks, 0 crows outside a window, 1 rooster. Per window: day 1 3 crows (window open at game start, closes 9:00 AM); day 2 3 crows (closes 8:39 AM storm); day 3 2 crows then storm at 7:54 AM, window reopens 8:20 AM after the storm and queues 1 more crow before 9:00 AM (3 crows that morning in total); day 4 3 crows. Seeds 1, 42, 99991: exit 0 each, 5 windows and 12 crows for all four seeds; clucks 43/47/48 differ by seed (cluck spacing uses Math.random, roostersound.ts:50). Answer to the run-12 question: the post-storm reset (left = 3, roostersound.ts:31-33) can in principle queue up to 3 more crows after a storm; in these seeds it queued 1 because the reopened window had 40 game-minutes left. Not drift; whether more than 3 crows in one morning should be possible stays a ruling for the audio owner. No tuning changed.
- 2026-12-18 07:26 ET CLOCK-ROOSTER-PASS-001 (clock-tier-simulator run 14, Implemented - unverified): folded sim/rooster-crows.ts (seed 7151, 2880 s, dt 0.05) into sim/daily-pass.sh with the same missing-baseline exit-3 guard as day and multiday. `bash sim/daily-pass.sh 20261218 20261217 /tmp/cts-routes-BuT8CCZ0.js` exit 0 "clean" on main 8670ec3 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, all no drift vs 20261217; live routes-BuT8CCZ0.js clock constants match source). `bash sim/seed-sweep.sh 20261218` exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clock/save tests 26/26 pass; npm test exit 0 (195 + 260 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

- 2026-12-19 07:26 ET CLOCK-ROOSTER-OVER3-001 (clock-tier-simulator run 15, Implemented - unverified): new read-only sim/rooster-over3.ts runs unmodified createGame() + step() + takeCrows() for 14400 real s (19 game days, dt 0.05) across seeds 7151, 1, 42, 99991. Proves empirically that a single 6-9 AM morning exceeds the documented 3 crows (roostersound.ts:22) when a mid-morning storm ends early enough: on day 12 (storm 7:46-8:05 AM resets left=3 at roostersound.ts:31-33), seed 1 queues 4 crows (6:50, 7:38, 8:08, 8:49 AM; md5 27a73703) and seed 42 queues 4 crows (6:50, 7:26, 8:08, 8:55 AM; md5 93883bd2); seeds 7151 and 99991 max at 3 crows. Filed DEF-CTS-ROOSTER-OVER3-001; no tuning changed. Standing `bash sim/daily-pass.sh 20261219 20261218 /tmp/cts-full-routes-BuT8CCZ0.js` exit 0 "clean" on main 171b8a1 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, all no drift vs 20261218; live routes-BuT8CCZ0.js clock constants match source). `bash sim/seed-sweep.sh 20261219` exit 0 "seed-independent" (md5 4cb15680 x4). Clock/save tests 26/26 pass; npm test exit 0 (195 + 260 pass, 0 fail). Verifier: Needs & Autonomy Tuner, pending.

- 2026-12-20 07:19 ET CLOCK-BIRDSONG-TIERS-001 (clock-tier-simulator run 16, Implemented - unverified): new read-only sim/birdsong-tiers.ts runs unmodified createGame() + step() + takeSongs() (birdsong.ts:165, logic.ts:2405) for 960 s (1 day, seed 7151) and 2880 s (3 days, dt 0.05) across seeds 7151, 1, 42, 99991. All 4 non-storm clock tiers trigger (missingTiers=none), storm silence holds (stormSongs=0 over 344.5 real s), and night dove-only gating holds (nightNonDoveSongs=0 over 10.4 real s; 1 night takeoff alarm from threatened dove). Across all 4 seeds, counts are 100% seed-independent (dawn 859 songs / 221 full / 1 heal, day 2849 / 742 / 5 heal, dusk 908 / 232 / 3 heal, night 7 / 1 / 0 heal, storm 0; birdsong uses b.seed LCG at birdsong.ts:289 and unitRand, not Math.random). Standing `bash sim/daily-pass.sh 20261220 20261219 /tmp/cts-routes-20261220.js` exit 0 "clean" on main aac6672 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, all no drift vs 20261219; live routes-BuT8CCZ0.js clock constants match source). `bash sim/seed-sweep.sh 20261220` exit 0 "seed-independent" (md5 4cb15680 x4). Clock/save tests 26/26 pass; npm test exit 0 (195 + 260 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

- 2026-12-21 07:20 ET CLOCK-BIRDSONG-PASS-001 (clock-tier-simulator run 17, Implemented - unverified): folded sim/birdsong-tiers.ts (seed 7151, 2880 s, dt 0.05) into sim/daily-pass.sh with the same missing-baseline exit-3 guard as day, multiday, and rooster-crows (accepting run-16's birdsong-tiers-20261220-seed7151.txt fallback for 20261220 and emitting birdsong-tiers-YYYYMMDD.txt going forward).  exit 0; missing-baseline guard checks exit 3 for 19990101 (day missing) and 20261219 (birdsong-tiers missing); day: no drift vs 20261220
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
daily-pass result: clean exit 0 "clean" on main aac6672 (day md5 f7cd8877, multiday md5 49e92d63, rooster-crows md5 283121e2, birdsong-tiers md5 9e9ac1c0, all no drift vs 20261220; live routes-BuT8CCZ0.js clock constants match source). seed 7151: 15 clock-tier transitions, md5 4cb15680
seed 1: 15 clock-tier transitions, md5 4cb15680
seed 42: 15 clock-tier transitions, md5 4cb15680
seed 99991: 15 clock-tier transitions, md5 4cb15680
seed-sweep result: seed-independent exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 4cb15680 across seeds 7151, 1, 42, 99991). Clock/save tests 26/26 pass; npm test exit 0 (195 + 260 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

### 2026-12-22 07:27 ET (run 18, main 08c0253, slice CLOCK-NIGHTBED-TIERS-001)
- `bash sim/daily-pass.sh 20261222 20261221 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, birdsong-tiers md5 `9e9ac1c0`, all no drift vs 20261221; live `routes-BuT8CCZ0.js` clock constants match source).
- `bash sim/seed-sweep.sh 20261222`: exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 `4cb15680` across seeds 7151, 1, 42, 99991).
- `node --experimental-strip-types sim/night-bed-tiers.ts 7151 2880 0.05 > sim/out/night-bed-tiers-20261222.txt`: exit 0, md5 `159c9ca7f749a3def256c2fba35c5425` (nightOnsets=3, sleepRolls=3, maxTravelSec=5.45, timeCapHits=0, nonNightRolls=0, badWakeTimes=0, missingSaveEvents=0; identical summary across seeds 7151, 1, 42, 99991).
- Clock/save tests 32/32 pass (including 4 new tests in `src/game/clock-nightbed.test.ts`); `npm test` exit 0 (195 + 264 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

### 2026-12-23 07:21 ET (run 19, main d3e70c1, slice CLOCK-NIGHTBED-PASS-001)
- `bash sim/daily-pass.sh 20261223 20261222 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, night-bed-tiers md5 `159c9ca7`, birdsong-tiers md5 `9e9ac1c0`, all no drift vs 20261222; live `routes-BuT8CCZ0.js` clock constants match source).
- Missing-baseline guard check: `bash sim/daily-pass.sh 20261223 20261221 sim/live/routes-BuT8CCZ0.js` -> exit 3 (`night-bed-tiers: BASELINE MISSING sim/out/night-bed-tiers-20261221.txt`).
- `bash sim/seed-sweep.sh 20261223`: exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 `4cb15680` across seeds 7151, 1, 42, 99991).
- Clock/save tests 32/32 pass; `npm test` exit 0 (195 + 264 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

### 2026-12-24 07:23 ET (run 20, main c74c254, slice CLOCK-LIVESTOCK-NIGHT-001)
- `bash sim/daily-pass.sh 20261224 20261223 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, night-bed-tiers md5 `159c9ca7`, birdsong-tiers md5 `9e9ac1c0`, all no drift vs 20261223; live `routes-BuT8CCZ0.js` clock constants match source).
- `bash sim/seed-sweep.sh 20261224`: exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 `4cb15680` across seeds 7151, 1, 42, 99991).
- `node --experimental-strip-types sim/livestock-night.ts 7151 2880 0.05 > sim/out/livestock-night-20261224.txt`: exit 0, md5 `3667a5b9a79a4ee2b9dd3ab89ee283e4` (homestead-3d: bleats=39, maxBleatHour=19.977, moos=0; homestead-fullday: nightSec=120.00, bleats=12, maxBleatHour=18.855, moos=0; cow-direct-fullday: nightSec=120.00, moos=19, maxMooHour=19.562; nightViolations=0, stormViolations=0 across seeds 7151, 1, 42, 99991). Caught unreachable `tickCow(s)` gate mismatch (`logic.ts:2404` `wing === 0` vs `cowsound.ts:35` `wing !== 2`), filed as `DEF-CTS-COW-UNREACHABLE-001`.
- Clock/save tests 36/36 pass (including 4 new tests in `src/game/clock-livestock-night.test.ts`); `npm test` exit 0 (195 + 268 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

### 2026-12-25 07:19 ET (run 21, main c74c254, slice CLOCK-LIVESTOCK-PASS-001)
- Folded `sim/livestock-night.ts` baseline diff and missing-baseline guard into `sim/daily-pass.sh` (`CLOCK-LIVESTOCK-PASS-001`).
- `bash sim/daily-pass.sh 20261225 20261224 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, night-bed-tiers md5 `159c9ca7`, livestock-night md5 `3667a5b9`, birdsong-tiers md5 `9e9ac1c0`, all no drift vs 20261224; live `routes-BuT8CCZ0.js` clock constants match source).
- Missing-baseline guard check: `bash sim/daily-pass.sh 20261225 20261223 sim/live/routes-BuT8CCZ0.js` -> exit 3 (`livestock-night: BASELINE MISSING sim/out/livestock-night-20261223.txt`).
- `bash sim/seed-sweep.sh 20261225`: exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 `4cb15680` across seeds 7151, 1, 42, 99991).
- Clock/save tests `node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts` 32/32 pass; `npm test` exit 0 (195 + 268 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.
### 2026-12-26 07:23 ET (run 22, main 6025ffb, slice CLOCK-WIND-TOLL-001)
- Merged `github/main` (`6025ffb`: `CHANGELOG-021`, `PROCESS-011`, `REL-004`; no `src/game/` changes) into `bot/clock-tier-simulator/daily` (`2877291`).
- Added read-only headless probe `sim/wind-toll-tiers.ts` and 4 contract tests in `src/game/clock-wind-toll.test.ts` (wired into `package.json` `npm test`) covering `heavyWind(time, day)` (`src/game/audio.ts:108-112`) and `tollHour(time)` (`src/game/audio.ts:968-982`) (`CLOCK-WIND-TOLL-001`).
- `node --experimental-strip-types sim/wind-toll-tiers.ts 7151 2880 0.05`: exit 0, md5 `915d0aa3e7c3b173905cc81aad3ed6ec` (toll: 10 strikes across 3+ days, 0 throws, byDay `{"1":2,"2":3,"3":3,"4":2}`; wind: 8 gust windows, 1193.30s active, maxWind 1.0000, 0 range violations; body md5 `3c623a9f` identical across seeds 7151, 1, 42, 99991).
- `bash sim/daily-pass.sh 20261226 20261225 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day md5 `f7cd8877`, multiday md5 `49e92d63`, rooster-crows md5 `283121e2`, night-bed-tiers md5 `159c9ca7`, livestock-night md5 `3667a5b9`, birdsong-tiers md5 `9e9ac1c0`, all no drift vs 20261225; live `routes-BuT8CCZ0.js` clock constants match source).
- `bash sim/seed-sweep.sh 20261226`: exit 0 "seed-independent" (15 clock-tier transitions per seed, md5 `4cb15680` across seeds 7151, 1, 42, 99991).
- Clock/save tests `node --test --experimental-strip-types src/game/clock*.test.ts src/game/save.test.ts` 36/36 pass; `npm test` exit 0 (195 + 272 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.

### 2026-12-27 07:24 ET (run 23, main 6025ffb, slice CLOCK-WIND-TOLL-PASS-001)
- `sim/daily-pass.sh` now runs `sim/wind-toll-tiers.ts 7151 2880 0.05`, guards its baseline (exit 3 when missing) and diffs it daily.
- `bash sim/daily-pass.sh 20261227 20261226 sim/live/routes-BuT8CCZ0.js`: exit 0 "clean" (day `f7cd8877`, multiday `49e92d63`, rooster-crows `283121e2`, night-bed-tiers `159c9ca7`, livestock-night `3667a5b9`, wind-toll-tiers `915d0aa3`, birdsong-tiers `9e9ac1c0`, all no drift vs 20261226; live constants match).
- `bash sim/seed-sweep.sh 20261227`: exit 0 "seed-independent" (md5 `4cb15680` x4). `npm test` exit 0 (195 + 272 pass, 0 fail). No tuning changed. Verifier: Needs & Autonomy Tuner, pending.
