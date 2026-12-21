## art-technical-artist PORTAL-GFX-001 2026-12-05 10:29 ET

- Work order: PORTAL-GFX-001 (Skill Grove, wing 2, graphics). Owner authorization as relayed by Chief of Staff: D-2026-12-05-A addendum (not re-read by this lane).
- Status: Blocked (fence cannot be met with manifest-confirmed pack art already in tree). No code written. No commit. Push: none (nothing to push; held pending direct owner approval in any case).
- Base: origin/main a52ccc36b2cd2baeb86901a5c31fa1191058e320, fresh clone /workspace/scratch/art-technical-artist/repo, local branch bot/art-technical-artist/daily created at that sha, clean. 83ce135 is not a valid object in this clone.
- Baseline verified (read-only, a52ccc3): draw.ts drawGrove/ensureGrove tiles landGrass (/game/land/grass.png) and stamps 12 sheets (landGrass, landSoil, landTilled, landWater, greens, tomato, cabbage, flowers, rocks, treePine, treeStump, campfire); grove.png used only as fallback (draw.ts:4565); TILE=8 (content.ts:35); GROVE_PLOTS 14/14 and GROVE_SOLIDS 10/10 off-lattice.
- grove.png verdict: licence UNKNOWN (DRUIDI_ASSET_MANIFEST.md L352). Not usable.
- Manifest licence status (DRUIDI_ASSET_MANIFEST.md / .csv) of the in-tree art needed for ground, edges and props:
  - land/grass.png, land/soil.png, land/tilled.png: UNKNOWN (md L351/L358/L362; csv "UNVERIFIED: no proof of source on file").
  - land/water.png: md L364 "Farm Life terms", but csv L94 "UNVERIFIED: claimed Farm Life derivative/edit". Conflict between the two records.
  - crops/flowers.png: "NOT Farm Life", HERB-001 art ON HOLD (md, LIC_flowers_png.md).
  - crops/tomato, cabbage, greens; props/seam-rocks; props/trees/* (pine, stump, oak, birch, apple, sapling); covers/*; props/firepit.png, campsite, tent, log-seat, homestead-house; grass/*: UNKNOWN or UNVERIFIED.
  - Confirmed Farm Life in tree and relevant: fx/campfire.png, fx/firepit.png, animals/butterfly.png, animals/bee.png. Not enough for ground or edges.
- Pack tiles the scope needs that are NOT in tree (raw pack paths under analysis/farm-life-src/Farm Life/): Terrain/Terrain.png (320x272; grass/dirt fill and transition edges), Pond/PondBorders.png (96x96; water edges), Terrain/Garden beds.png (176x80; herb garden / Flower Bed), Plants/Flowers/Flowers.png (64x32), Plants/Bushes/Bushes.png (64x96), Plants/Grass/Grass.png (80x80), Terrain/Decoration.png (112x64), Terrain/Stones.png (144x32), Fences/Low Fence/Low fence.png (48x48), Tools/Workbenches.png (304x80), Plants/Trees/Fir.png and Common tree.png. Exact cells needed: UNKNOWN until a cut list is approved.
- Evidence for the licensing lane (UNVERIFIED by this lane; not written into the manifest; no self-verification): decoded-RGBA pixel search found land/grass.png identical to Terrain/Terrain.png cell at (80,16), and land/water.png identical to Pond/Water tile animation.png at (0,0). land/soil.png, land/tilled.png, land/grass-001.png, props/firepit.png, props/log-seat.png, props/tent.png, props/campsite.png: no pixel-exact match in the pack.
- Exit codes: npm test, npx tsc --noEmit, npm run build:ci not run (no change to test). Screenshots: none taken.
- Guards (amendment 3): not run as a push gate (no commit). Guard 1 precondition: 83ce135 invalid object in the clone (pass).
- Files changed in repo: none. /workspace/druidi changed: this file only (new file; no prior version to back up).
- Structural reviewer Geometry & Socket Checker: not applicable yet. Verifier QA & Playtest: not applicable yet.
- Risks: the current happy path already ships UNKNOWN-licence art in the Grove (grass, soil, tilled, flowers, trees, rocks, crops). Licence of the existing Grove art is unresolved, not new.
- Options to unblock (owner or licensing decision, not taken here): (a) licensing lane records land/grass.png and land/water.png as Farm Life in the manifest, and owner approves adding derived 16x16 crops of Terrain.png, PondBorders.png, Garden beds.png and Flowers.png to the repo under art/derived (same pattern as offering-petals-pink.png); (b) narrow the slice to lattice-aligned layout only, using existing art, with no new ground or edge tiles; (c) Deferred.
- Next slice: once (a) is decided, cut list of exact Terrain.png / PondBorders.png cells for Grove ground and edges, then implement Grove-only draw.

## art-technical-artist daily 2026-12-05 11:31 ET, run 1
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; branch absent from origin in my clone: `git show origin/cos/doc-copy-fixes-20261203:...` exit 128). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (lines 150-220 read: Dec 4 boundaries, 4:15 PM sections, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main a52ccc36b2cd2baeb86901a5c31fa1191058e320 (2026-12-04 20:25:07 -0500, CHANGELOG-015); `git branch -r` 12 remote branches incl. bot/audio-lead (0b25a033), bot/geometry-socket-checker (fc30f089), bot/contract-to-engine-coder, bot/hud-watcher-builder, bot/paper-doll-builder, bot/repo-engine-auditor. Live https://Xdruidi.grok.me: `curl -sS -L` exit 0, HTML 2919 bytes, sha256 c7dd9b090517d30d4a6b722e91231152ca1b567a369388f5b48ed0c03a19ad55 (first fetch) and 339099382b9b9b7e94802192c272e8d974637a7ab20810a3fba1b5aaa424ca8d (second fetch with --compressed; HTML hash varies between fetches); main bundle /assets/index-PZ4BeOms.js 431961 bytes, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d. Docs (sha256 before this run's appends): DRUIDI_ASSET_USAGE.md 339 lines 8adfdbce144d…; DRUIDI_ASSET_MANIFEST.md 457 lines b8ee5d9b537e… (rows 313-316, 320, 372, 377, 379 read); VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1…; DRUIDI_RISK_REGISTER.md 112 lines a24fed990b08… (tail read); daily/art-technical-artist_DAILY.md 22 lines f81b105323ff… (PORTAL-GFX-001 10:29 ET record). Partner records: geometry-socket-checker 07:07 ET run 2, asset-manifest-generator 07:45 ET run 1, audio-lead 08:19 ET run 1. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 folders, 77 files (`find -type f | wc -l`).
- Slice: ART-GRID-001, Skill Grove station props draw at integer 1x (option (b) from the PORTAL-GFX-001 record: lattice work with existing in-tree art only, no new art)
- Pillar: tile-click world (readability: station props keep every source pixel; multi-skill stations read by shape)
- Work done: Found that sitSprite (draw.ts) shrank station sprites by fractional factors: Flower Bed flowers 16x16 drawn 14x14 (scale 0.875, 196/256 px kept), Stone Pile rocks 48x48 drawn 26x26 (0.5417, 676/2304), Cairn rocks 24x24 (0.5, 576/2304), Cook Fire campfire 48x40 drawn 26x22 (0.55, 572/1920). Added src/game/spriteFit.ts (pure fitSprite: "integer" = 1x, centred, standing 1 px above the plot's bottom edge, may overhang; "legacy-fit" = the old rule). sitSprite now calls fitSprite, default integer; props/trees/pine.png (195x308) and props/trees/stump.png (146x122) pass "legacy-fit" explicitly, so they look as before (not pack-scale art; cannot stand at 1x in a station). Collision (GROVE_SOLIDS) and interaction (GROVE_PLOTS rects) unchanged; nothing derived from sprite bounds. Added src/game/spriteFit.test.ts (4 tests) and appended it to package.json "test". Clone /workspace/scratch/art-technical-artist/repo, local branch bot/art-technical-artist/daily from origin/main a52ccc3; patch via `python3 ../patch_spritefit.py` exit 0 (anchor counts 1,1,1); `git commit` exit 0 → 52278839605cbf1309e91b2dc65d4317e2be0b23 (4 files, +106 −7). Not visible at https://Xdruidi.grok.me (not deployed; no screenshot taken).
- Tests: `npm ci` exit 0 (431 packages). `node --experimental-strip-types --test --test-reporter=tap src/game/spriteFit.test.ts` exit 0, tests 4 pass 4 fail 0. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 109 pass 109 fail 0 (src; 105 on a52ccc3 per partner records, +4). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(31,10) TS1003 and (31,113) TS1382, pre-existing on a52ccc3 (RISK-AMG-TSC-BASELINE-001), 0 in changed files. `npx eslint src/game/spriteFit.ts src/game/spriteFit.test.ts src/game/draw.ts` exit 0, 0 errors 35 warnings; draw.ts alone on a52ccc3 (stashed) exit 0, 35 warnings (no new warnings). `npm run build:ci` exit 1: "Error transforming route file src/routes/changelog.tsx: SyntaxError: Unexpected token (31:9)", the same pre-existing changelog.tsx defect, not this slice. Pixel check `python3 pixelcheck_spritefit.py` exit 0: 12 station cells cropped from the real PNGs and composited at 1x, 12/12 pixel-identical, 0 mismatches.
- Status: Implemented - unverified   Evidence: commit 5227883 on bot/art-technical-artist/daily; spriteFit.test.ts exit 0, 4/4 pass; npm test exit 0, 195/195 and 109/109; pixel check 12/12 identical
- Next increment: ART-GRID-002, Tilled Bed crops. The same pixel check found the station draw cuts a 16x16 cell at (0,0) from crops/greens.png and crops/tomato.png (manifest frame 32x64, pivot (16,63)) and crops/cabbage.png (frame 32x32, pivot (16,31)): opaque pixels 0, 0 and 7, so the Tilled Bed crops draw almost nothing on a52ccc3. Cut whole manifest frames at 1x instead, frame index taken from the manifest's stage list, plus a test that each drawn cell has opaque pixels.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 7/7 pass at 7c51977": Confirmed. `git worktree add --detach` at 7c519778550c56f3dde851f35750c19e98e0759c (object type commit; origin tip now fc30f089), `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 7 pass 7 fail 0. (2) audio-lead "103 audio files under public/game/audio/ on a52ccc3; audio-registry.test.ts 5/5 on 80232518": Confirmed. `git ls-tree -r --name-only origin/main public/game/audio | wc -l` = 103; worktree at 80232518eedbe27cd9c72f1535dddc910a761a42, `node --experimental-strip-types --test --test-reporter=tap src/game/audio-registry.test.ts` exit 0, tests 5 pass 5 fail 0. (3) asset-manifest-generator "311 public files vs 314 rows": Confirmed. `git ls-tree -r --name-only origin/main public | wc -l` = 311; `tail -n +2 docs/DRUIDI_ASSET_MANIFEST.csv | wc -l` = 314. AMG test commit 646512b is local to its clone: not re-run (Could not check from origin).
- Provenance (assets whose drawing changed or was checked; from DRUIDI_ASSET_MANIFEST.md, not changed here): verified: public/game/fx/campfire.png (Farm Life by sophi-x-x, manifest L320; frame cut 0,56,48,40 is the existing code's, frame data UNKNOWN in manifest). Unknown: public/game/crops/flowers.png (UNKNOWN/UNVERIFIED, not Farm Life, L314), public/game/props/seam-rocks.png (L372), public/game/crops/greens.png (L315), tomato.png (L316), cabbage.png (L313), public/game/props/trees/pine.png (L377), props/trees/stump.png (L379; both unchanged on screen). Credited-unverified: none. Owner custom: none. No pack files copied; no new assets.
- Autonomy: ran without stopping
- Blockers and escalations: build:ci and tsc fail on origin/main a52ccc3 in src/routes/changelog.tsx:31 (pre-existing, Lead Engineer lane, already RISK-AMG-TSC-BASELINE-001). The larger 1x draw makes UNKNOWN-licence rocks and flowers more prominent in the Grove; that art already ships (risk logged by PORTAL-GFX-001 10:31 ET). Geometry-socket-checker's request for an Art ruling on 16-grid foot anchors: not ruled this run.
- Pushed (addendum to the 11:31 ET run 1 record above): 9c1a8c5b30e005479d1e54c9a1f04db10aa217e7 bot/art-technical-artist/daily 11:31 ET (new branch, non-force; `git ls-remote` tip matches; contains code commit 52278839 and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN in tree = 0 PASS (not opened); (4) secret-pattern lines in diff = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-06 11:29 ET, run 2
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 150-220 re-read: Dec 4 boundaries, 4:15 PM ET sections, boundary 11, Amendment 3/3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d (2026-12-06 05:10:11 -0500, DEF-COPY-CHANGELOG-PROCESS-001); `git branch -r | wc -l` 17; heads incl. bot/art-technical-artist/daily 9c1a8c5, bot/audio-lead/daily e1c4349, bot/geometry-socket-checker/daily fc30f08, bot/paper-doll-builder/daily 43c7f38, bot/repo-engine-auditor/daily df1d82c. Live https://Xdruidi.grok.me: `curl -sS -L` exit 0, HTML 2919 bytes, sha256 b9528f98d8ef5d95c3d9cad80faf518e4751938aa31fcb2941f14f0da683dddd (HTML hash varies between fetches, as recorded before); main bundle /assets/index-PZ4BeOms.js (`curl --compressed` exit 0) 431961 bytes, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d (unchanged). Docs (before this run's appends): DRUIDI_ASSET_USAGE.md 357 lines sha256 75dd5a181396…; DRUIDI_ASSET_MANIFEST.md 472 lines fdc9bf9c5e41… (rows L313, L315, L316 read); VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1…; DRUIDI_RISK_REGISTER.md 151 lines c883fc0ebc87…; daily/art-technical-artist_DAILY.md 38 lines 3d07b938acfa… (2026-12-05 11:31 ET run 1). Partner records: geometry-socket-checker 2026-12-06 06:59 ET run 3, asset-manifest-generator 2026-12-06 07:48 ET run 2, audio-lead 2026-12-06 08:34 ET run 2. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files (`find -type f | wc -l`). src/game/draw.ts drawPlotCrop and paintGrovePlots at 10d2d32 read.
- Slice: ART-GRID-002, Tilled Bed (g-farm) station crops draw whole manifest frames at 1x (next increment named in run 1)
- Pillar: tile-click world and multi-skill (readability: the farming station shows real crops instead of near-empty cuts)
- Work done: On 10d2d32 the Tilled Bed drew sitSprite cuts of 16x16 at (0,0) from crops/greens.png, tomato.png and cabbage.png; those cuts hold 0, 0 and 7 opaque pixels (pixel check below), so the bed showed almost no crop. Now it draws the last (ripe) 32-px frame of each strip at 1x, pivot (16, frameH-1) from the manifest (greens/tomato 32x64 pivot (16,63), cabbage 32x32 pivot (16,31)), the same frame width and pivot drawPlotCrop uses. Frames sit in three equal slots across the 88-px bed with feet on the row 1 px above the bed's bottom edge. Frame index rule: last frame = floor(width/32)-1, as drawPlotCrop clamps the stage; left-to-right stage order is backed by opaque-pixel counts rising per frame (greens 28,148,517,827,897,893; tomato 30,255,249,498,704,710; cabbage 28,185,159,384,485,736). Added pure helpers stationCropRects and lastStripFrame in src/game/spriteFit.ts, constant CROP_FRAME_W = 32 in draw.ts, 2 tests in src/game/spriteFit.test.ts. GROVE_PLOTS, GROVE_SOLIDS and every collision/interaction/navigation rect unchanged; nothing derived from sprite bounds. Clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily: `git merge --no-edit origin/main` exit 1 (one conflict, package.json "test"), resolved by taking 10d2d32's script and appending src/game/spriteFit.test.ts; merge commit fffa989456f8e0000e60123b25fd7058f378104e exit 0. Patch `python3 ../patch_cropframes.py` exit 0 (anchor counts 1,1,1). `git commit` exit 0 → d025e6fd8a3300011486e22117aaed46253004db (3 files, +68 −5). Not visible at https://Xdruidi.grok.me (not deployed; no screenshot of the running game taken).
- Tests: `npm ci` exit 0. `node --experimental-strip-types --test --test-reporter=tap src/game/spriteFit.test.ts` exit 0, tests 6 pass 6 fail 0. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 248 pass 248 fail 0 (src). `npx tsc --noEmit` exit 0, 0 errors (the changelog.tsx baseline error is gone on 10d2d32). `npx eslint src/game/spriteFit.ts src/game/spriteFit.test.ts src/game/draw.ts` exit 0, 0 errors 35 warnings (same 35 as run 1's draw.ts baseline). `npm run build:ci` exit 0. Pixel check `python3 ../pixelcheck_cropframes.py` exit 0: 3 cells, 0 fails; greens frame 5 dest (38,35) opaque 893 (old cut 0), tomato frame 5 dest (68,35) opaque 710 (old 0), cabbage frame 5 dest (97,67) opaque 736 (old 7); 0 pixel mismatches at 1x; lowest opaque rows 95/93/98, all above plot bottom row 99. Preview image (offline composite, not the running game): /workspace/scratch/art-technical-artist/cropframes-20261206.png.
- Status: Implemented - unverified   Evidence: commit d025e6f on bot/art-technical-artist/daily; spriteFit.test.ts exit 0, 6/6 pass; npm test exit 0, 195/195 and 248/248; tsc exit 0, 0 errors; build:ci exit 0; pixel check exit 0, 3 cells 0 fails
- Next increment: ART-GRID-003, Flower Bed (g-herb): crops/flowers.png is licence UNKNOWN and "NOT Farm Life" (HERB-001 art on hold), so do not enlarge it; instead record the 6 station cells' frame data against the manifest row and, in the clone, add a test that every grove station cut lies inside its sheet and has opaque pixels (catches empty cuts like the one fixed today), with no art change.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 10 tests, 10 pass" at local a6fe149: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-06:refs/remotes/gsc/daily-2026-12-06` exit 0 (tip now b25d9cd; a6fe149 type commit), detached worktree at a6fe149, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 10 pass 10 fail 0 (worktree removed). (2) asset-manifest-generator "311 public files vs 314 rows" on 10d2d32: Confirmed. `git ls-tree -r --name-only origin/main public | wc -l` = 311; `tail -n +2 docs/DRUIDI_ASSET_MANIFEST.csv | wc -l` = 314. (3) audio-lead "Pushed e1c4349 bot/audio-lead/daily; audio-load-paths.test.ts 4/4": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` exit 0 → e1c434950c051e429fb32d6b036db2c560a2b913; detached worktree at e1c4349, `node --experimental-strip-types --test --test-reporter=tap src/game/audio-load-paths.test.ts` exit 0, tests 4 pass 4 fail 0 (worktree removed).
- Provenance (assets touched; from DRUIDI_ASSET_MANIFEST.md, not changed here): unknown: public/game/crops/greens.png (L315), public/game/crops/tomato.png (L316), public/game/crops/cabbage.png (L313), each licence/source UNKNOWN. Verified: none touched. Credited-unverified: none. Owner custom: none. Unknowns list: greens.png, tomato.png, cabbage.png. No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none new. Risk (information): the 1x crops make three UNKNOWN-licence sheets more visible in the Grove; that art already ships (RISK logged 2026-12-05 by PORTAL-GFX-001). Greens and tomato ripe frames overhang the bed top by up to 9 px (tops at y 55/54 vs bed y 64); overlap with neighbouring props not observed in the running game. Geometry-socket-checker's 16-grid foot-anchor ruling request: not ruled this run.
- Pushed (addendum to the 2026-12-06 11:29 ET run 2 record above): 077b75d10df6326299cf4ab8bf5a018333aa0d3d bot/art-technical-artist/daily 11:29 ET (fast-forward 9c1a8c5..077b75d, non-force; `git ls-remote` tip matches; contains merge fffa989, code commit d025e6f and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN in tree = 0 PASS (not opened); (4) secret-pattern lines in diff = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-07 11:33 ET, run 3
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 158-220 re-read: COS-2 prohibitions, 4:15 PM ET sections, boundary 11, Amendment 3/3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d (2026-12-06 05:10:11 -0500, unchanged); `git branch -r | wc -l` 18; heads incl. bot/art-technical-artist/daily 077b75d, bot/audio-lead/daily e518961, bot/contract-to-engine-coder/daily 04d7bd3, bot/geometry-socket-checker/daily fc30f08, bot/hud-watcher-builder/daily 1aded31, bot/lead-engineer/daily 2fd494f, bot/paper-doll-builder/daily 43c7f38, bot/repo-engine-auditor/daily c18a9cf. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 2919 bytes, sha256 cd041904fc0c6bfdbe075f316fef544248df5d810c58c64c4ddbb8b93afc7571 (HTML hash varies per fetch, as recorded before); main bundle /assets/index-PZ4BeOms.js exit 0, 431961 bytes, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d (unchanged). Docs (sha256 before this run's appends): DRUIDI_ASSET_USAGE.md 373 lines 3cc41247939a…; DRUIDI_ASSET_MANIFEST.md 484 lines 0e3d6d50636a… (rows L314 flowers, L320 campfire, L372 seam-rocks read); VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1… (unchanged); DRUIDI_RISK_REGISTER.md 155 lines 46244b9cfbd9…; daily/art-technical-artist_DAILY.md 54 lines 759fccce96ee… (2026-12-06 11:29 ET run 2). Partner records: geometry-socket-checker 2026-12-07 07:07 ET run 4 (completing entry), asset-manifest-generator 2026-12-07 07:41 ET run 3, audio-lead 2026-12-07 08:17 ET run 3. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files (`find -type f | wc -l`). src/game/draw.ts paintGrovePlots/sitSprite, src/game/spriteFit.ts, src/game/assets.ts L74/L87/L105 read at 077b75d.
- Slice: ART-GRID-003, grove station source cuts as checked data (next increment named in run 2): every sitSprite cut in paintGrovePlots moves into one exported table GROVE_STATION_CUTS, and a test decodes the real sheets and fails on any cut that leaves its sheet or holds no opaque pixels (the empty-cut class of bug fixed in ART-GRID-002). No art change, flowers.png not enlarged.
- Pillar: tile-click world and multi-skill (readability: Flower Bed, Stone Pile, Cairn and Cook Fire stations are guarded against drawing empty or off-sheet cuts)
- Work done: src/game/spriteFit.ts: added type SheetCut, const GROVE_STATION_CUTS (herbFlowers 6 cuts of 16x16 at cols 0-2, rows 0-1 of /game/crops/flowers.png; buildRocks (0,0,48,48) and trackRocks (48,0,48,48) of /game/props/seam-rocks.png; cookFire (0,56,48,40) of /game/fx/campfire.png; values copied from the existing draw.ts calls, so the drawn picture is unchanged) and pure cutInSheet(). src/game/draw.ts: the g-herb, g-build/g-track and g-cook branches read their cuts from GROVE_STATION_CUTS (same numbers). New src/game/stationCuts.test.ts (4 tests; test-only 8-bit RGBA PNG decoder on node:zlib) appended to package.json "test". GROVE_PLOTS, GROVE_SOLIDS and every collision/interaction/navigation rect unchanged; nothing derived from sprite bounds. Clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily (on 077b75d, which contains origin/main 10d2d32): `python3 ../patch_stationcuts.py` exit 0 (anchor counts 1,1,1,1, package.json 1); `git commit` exit 0 → 154babbff4faf38a10686e08f4a56a6c0bf5712f (4 files, +130 −5). Not visible at https://Xdruidi.grok.me (not deployed; no screenshot of the running game taken).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/stationCuts.test.ts src/game/spriteFit.test.ts` exit 0, tests 10 pass 10 fail 0. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 252 pass 252 fail 0 (src; 248 in run 2, +4). `npx tsc --noEmit` exit 0, 0 errors. `npx eslint src/game/spriteFit.ts src/game/stationCuts.test.ts src/game/draw.ts` exit 0, 0 errors 35 warnings (same 35 as the draw.ts baseline). `npm run build:ci` exit 0. Independent pixel check `python3 ../pixelcheck_stationcuts.py` (Pillow, not the test's decoder) exit 0: 9 cuts, 0 fails; opaque pixels flowers 16/22/34/16/22/34, seam-rocks (0,0) 748, (48,0) 586, campfire (0,56,48,40) 640; all inside their sheets (48x48, 192x48, 192x96).
- Status: Implemented - unverified   Evidence: commit 154babb on bot/art-technical-artist/daily; stationCuts+spriteFit tests exit 0, 10/10 pass; npm test exit 0, 195/195 and 252/252; tsc exit 0; build:ci exit 0; pixel check exit 0, 9 cuts 0 fails
- Next increment: ART-GRID-004, rule on geometry-socket-checker's open 16-grid question (45 manifest rows, 12 sockets, 56 wing rects) as a written Art ruling in VISUAL_STYLE_GUIDE.md terms: which coordinates must sit on the 16 lattice (tile-anchored ground and solids) and which are sprite-local pivots that legitimately do not (character pivots (35,95)/(37,95) on 80x112 frames, prop pivots from the manifest), with a static test in the clone pinning the agreed rule for GROVE_SOLIDS only.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 12 tests, 12 pass" at local bf444a9: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-07:refs/remotes/gsc/daily-2026-12-07` exit 0, bf444a9 type commit; detached worktree at bf444a9, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 12 pass 12 fail 0 (worktree removed). (2) asset-manifest-generator "asset-ids.test.ts exit 0, tests 5 pass 5" at local ba6f190: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/asset-id-table-20261207:...` exit 0, ba6f190 type commit; detached worktree, `node --experimental-strip-types --test --test-reporter=tap src/game/asset-ids.test.ts` exit 0, tests 5 pass 5 fail 0 (worktree removed). (3) audio-lead "Pushed e5189615 bot/audio-lead/daily; audio-load-paths.test.ts 6/6 on 34d41d0e": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` → e51896150ed8c93351051942f848e58f76242272; `git merge-base --is-ancestor 34d41d0e e5189615` exit 0; detached worktree at 34d41d0e, `node --experimental-strip-types --test --test-reporter=tap src/game/audio-load-paths.test.ts` exit 0, tests 6 pass 6 fail 0 (worktree removed).
- Provenance (assets whose cuts were checked; from DRUIDI_ASSET_MANIFEST.md, not changed here): verified: public/game/fx/campfire.png (Farm Life by sophi-x-x, L320; frame data UNKNOWN in the manifest, cut (0,56,48,40) is the existing code's). Unknown: public/game/crops/flowers.png (L314, UNKNOWN/UNVERIFIED, NOT Farm Life; manifest frame 16x16 pivot (8,15)), public/game/props/seam-rocks.png (L372, licence UNKNOWN; manifest 4 frames 48x48 pivot (24,40)), public/game/crops/greens.png, tomato.png, cabbage.png (ripe-frame check only; L315/L316/L313, UNKNOWN). Credited-unverified: none. Owner custom: none. Unknowns list: flowers.png, seam-rocks.png, greens.png, tomato.png, cabbage.png; campfire frame data. No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none new. The 16-grid ruling requested by geometry-socket-checker is taken as next increment, not ruled this run.
- Pushed (addendum to the 2026-12-07 11:33 ET run 3 record above): 95b5b3f94cb990937004cd54662a030c714a0316 bot/art-technical-artist/daily 11:33 ET (fast-forward 077b75d..95b5b3f, non-force; `git ls-remote` tip matches; contains code commit 154babb and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN in tree = 0 PASS (not opened); (4) secret-pattern lines in diff 077b75d..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-08 11:30 ET, run 4
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 200-220 re-read: live-deploy step C, supersession D, Amendment 3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 79856bd15b5cc5b0d2bf0264b1377040e1a498b1 (2026-12-07 20:23:14 -0500, CHANGELOG-011, src/routes/changelog.tsx only; was 10d2d32); `git branch -r | wc -l` 20; heads incl. bot/art-technical-artist/daily 95b5b3f, bot/audio-lead/daily 9cede76, bot/contract-to-engine-coder/daily d824c78, bot/geometry-socket-checker/daily fc30f08, bot/hud-watcher-builder/daily 1aded31, bot/lead-engineer/daily 2fd494f, bot/paper-doll-builder/daily 43c7f38, bot/repo-engine-auditor/daily 881aaad. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 2919 bytes, sha256 8d6f1ac29e9b3b868939ef080ffb200d5d44bb87148137a43dbc4d991f79bd41 (varies per fetch); main bundle /assets/index-PZ4BeOms.js exit 0, 431961 bytes, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d (unchanged). Docs (sha256 before this run's appends): DRUIDI_ASSET_USAGE.md 389 lines 9352df2990dd…; DRUIDI_ASSET_MANIFEST.md 498 lines 15cdc33b15a0…; VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1… (G1-G5, R3, R7 re-read); DRUIDI_RISK_REGISTER.md 155 lines 46244b9cfbd9… (unchanged); daily/art-technical-artist_DAILY.md 70 lines e29359db2483… (2026-12-07 11:33 ET run 3). Partner records: geometry-socket-checker 2026-12-08 07:01 ET run 5, asset-manifest-generator 2026-12-08 07:44 ET run 4, audio-lead 2026-12-08 08:24 ET run 4. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files. src/game/content.ts GROVE_PLOTS / GROVE_SOLIDS (L1937-1948) / groveFeet read at 55d5e2d.
- Slice: ART-GRID-004, Art ruling on geometry-socket-checker's open 16-grid question (next increment named in run 3). Ruling: L1 lattice (multiple of 16) governs sheet dimensions and frame cells; L2 collision / interaction / navigation rects and door landings are integer-pixel footprint geometry, not lattice (a "not on 16 grid" result for them is not a defect, and art must not snap them); L3 pivots and sockets are sprite-local integers inside the cell, not lattice ((35,95)/(37,95) on 80x112); L4 draw positions integer at integer scale. Static test pins the rule for GROVE_SOLIDS only. No art change, no geometry change.
- Pillar: tile-click world (readability: grid checks now separate real lattice failures from footprint geometry, so collision is not moved for a visual reason)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily: `git merge --no-edit origin/main` exit 0 → merge 55d5e2d386be4ae52a0dcff6c5fa630dd1c7aaaf. New src/game/gridRuling.test.ts (4 tests: GROVE_SOLIDS integer, positive, inside the groveFeet field 20-328 x 40-512; all 10 GROVE_SOLIDS values pinned; 80x112 cell on lattice and pivots integer inside it; observation that 3 solids equal their station's interaction rect exactly: g-build, g-explore, g-magic), added to package.json "test" (`python3 ../patch_gridruling.py` exit 0, anchor count 1). Ruling appended as a dated section to the clone's docs/VISUAL_STYLE_GUIDE.md (append only; the /workspace/druidi copy not edited). `git commit` exit 0 → 8b196d213dc9488cd5a8911f96b093d87ce60cd6 (3 files, +59 −1). Not visible at https://Xdruidi.grok.me (test and doc only; not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/gridRuling.test.ts` exit 0, tests 4 pass 4 fail 0 (first run: pass 3 fail 1, the observation list was missing g-build; corrected to the observed list). Mutation probe: GROVE_SOLIDS[0] snapped to {240,96,16,16} with sed → exit 1, pass 3 fail 1; content.ts restored from copy (`git diff --stat` 0 lines). `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 256 pass 256 fail 0 (src; 252 in run 3, +4). `npx tsc --noEmit` exit 0, 0 errors. `npx eslint src/game/gridRuling.test.ts` exit 0. `npm run build:ci` exit 0. Grid check (Pillow, /tmp/ata_grid.py) exit 0: public/game/char 64 PNGs, 7 with dimensions not divisible by 16: goddess-back.png and goddess-back-3.png 494x67, goddess-front.png and goddess-front-3.png 429x67, maid/north.png and maid/south.png 432x72, maid/west.png 360x72 (flagged under L1, not changed).
- Status: Implemented - unverified   Evidence: commit 8b196d2 on bot/art-technical-artist/daily; gridRuling.test.ts exit 0, 4/4 pass; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 256/256; tsc exit 0; build:ci exit 0; grid check exit 0, 64 char PNGs, 7 off-lattice
- Next increment: ART-GRID-005, for the 7 off-lattice char sheets (goddess-*, maid/*): read each file's manifest row and the code that cuts it, record frame size/count only where the manifest or source states it, and add them to the grid test as a pinned known-exception list (UNKNOWN frame data stays unused); no art change.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 14 tests, 13 pass, 0 fail, 1 todo" at local d5cba1c: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-08:refs/remotes/gsc/daily-2026-12-08` exit 0, d5cba1c type commit; detached worktree, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 14 pass 13 fail 0 todo 1 (worktree removed). (2) asset-manifest-generator "asset-refs.test.ts exit 0, tests 4 pass 4" at local 9446a90: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/css-js-refs-20261208:...` exit 0, 9446a90 type commit; detached worktree, `node --experimental-strip-types --test --test-reporter=tap src/game/asset-refs.test.ts` exit 0, tests 4 pass 4 fail 0 (worktree removed). (3) audio-lead "Pushed 9cede76 bot/audio-lead/daily; audio-mute-gate.test.ts 5/5 on bff4ba04": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` → 9cede76985a26e7fd315e388645c66f824cd13aa; `git merge-base --is-ancestor bff4ba04 origin/bot/audio-lead/daily` exit 0; detached worktree at bff4ba04, `node --experimental-strip-types --test --test-reporter=tap src/game/audio-mute-gate.test.ts` exit 0, tests 5 pass 5 fail 0 (worktree removed). Ruling for geometry-socket-checker: its "on 16 grid" fails for wing solids (56), landings (18) and sockets (12) fall under L2/L3 and are not defects; manifest-row grid results fall under L1.
- Provenance (assets whose dimensions were read; no asset changed): public/game/char/*.png 64 files, licence per DRUIDI_ASSET_MANIFEST.md rows (not re-classified this run; classification per file not read this run: UNKNOWN in this record). Verified: none touched. Credited-unverified: none. Owner custom: none. Unknowns list: the 7 off-lattice char sheets' frame data. No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none. Observation for the geometry lane: g-build, g-explore and g-magic solids equal their interaction rects (collision and interaction not separated); not changed by art.
- Pushed (addendum to the 2026-12-08 11:30 ET run 4 record above): b26228c1191e38546bda50eb906ab594f94c71b1 bot/art-technical-artist/daily 11:30 ET (fast-forward 95b5b3f..b26228c, non-force; `git ls-remote` tip matches; contains merge 55d5e2d, code commit 8b196d2 and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN in tree = 0 PASS (not opened); (4) secret-pattern lines added in diff 95b5b3f..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-09 11:35 ET, run 5
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 195-220 re-read: B push verification, C live-deploy step, D supersession, Amendment 3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 63305bfb0ec4ef71b7c066994c05f071c1a1d802 (2026-12-09 01:04:16 -0500, PIPELINE-005; was 79856bd; 9fe5dcc PROCESS-007 also new); `git branch -r | wc -l` 22; origin bot/art-technical-artist/daily b26228c (ls-remote matches); bot/audio-lead/daily d463798; bot/contract-to-engine-coder/daily 31f3ba8. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 4543 bytes, sha256 8a5afb0013f29206a6b1ba57fba1e3a9f5acaf64e1517db72cf2d1cc2cb5ff66 (varies per fetch); main bundle CHANGED to /assets/index-Cx-yklI6.js (was index-PZ4BeOms.js on 2026-12-08), exit 0, 431982 bytes, sha256 98fcc65feea4344fa957ba176e1b26d757b2d7966093daf17b3f8ef60a042591 (same sha audio-lead recorded 08:25 ET). Docs (before this run's appends): DRUIDI_ASSET_USAGE.md 405 lines 3aee7db3fd38…; DRUIDI_ASSET_MANIFEST.md 511 lines a4eb5c031560… (rows L242-246 goddess, L264-266 maid read); VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1… (unchanged); DRUIDI_RISK_REGISTER.md 159 lines eb804e1f43ec…; daily/art-technical-artist_DAILY.md 86 lines 952a1ec05f3d… (2026-12-08 11:30 ET run 4). Partner records: geometry-socket-checker 2026-12-09 07:02 ET run 6, asset-manifest-generator 2026-12-09 07:46 ET run 5, audio-lead 2026-12-09 08:25 ET run 5. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files. Code read: src/game/assets.ts L17-21, L157-159, L185-189; src/game/draw.ts paintMaid (L1727-1738).
- Slice: ART-GRID-005, off-lattice character sheets pinned as a known-exception list (next increment named in run 4). Findings from manifest + code: maid/north, maid/south 432x72 and maid/west 360x72 = 6/6/5 frames of 72x72, pivot (36,70), 8 fps (manifest L264-266), and draw.ts paintMaid cuts exactly 72x72 cells with pivot (36,70), so frame data is consistent; 72 is off the 16 lattice (L1 exception, flagged not rescaled). goddess-front/-front-3 429x67 and goddess-back/-back-3 494x67: frame data UNKNOWN in the manifest; draw.ts has 0 references (`grep -c goddess src/game/draw.ts` = 0), only the asset key list in assets.ts, so they stay uncut. New finding (not changed): paintMaid blits at scale 0.46, a fractional scale against the integer-scale rule.
- Pillar: tile-click world (readability: a new or resized off-lattice character sheet now fails the build's test instead of slipping in; UNKNOWN goddess frame data cannot be cut silently)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily: `git merge --no-edit origin/main` (first try exit 128, no git identity on the box; re-run with the lane's identity via `git -c user.name/user.email`) exit 0 → merge 4125d63de74a301733613429b34a95db91eede11 (docs only). New src/game/offLattice.test.ts (3 tests: off-lattice PNGs under public/game/char read from IHDR equal exactly the 7-entry list; maid sheets 72 high, width/72 = 6/6/5, draw.ts maid cut and pivot (36,70) unchanged; draw.ts does not reference goddess), added to package.json "test" (sed, `grep -c offLattice package.json` 1). `git commit` exit 0 → 83984aad6383ecb728e9529b45818a33ab95264c (2 files, +64 −1). No art, geometry, save or asset change. Not visible at https://Xdruidi.grok.me (test only; not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/offLattice.test.ts` exit 0, tests 3 pass 3 fail 0. Mutation probe (maid/west removed from the pinned list, restored from copy, `cmp` exit 0) exit 1, pass 2 fail 1. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 259 pass 259 fail 0 (src; 256 in run 4, +3). `npx tsc --noEmit` exit 0, 0 errors. `npx eslint src/game/offLattice.test.ts` exit 0. `npm run build:ci` exit 0. Independent grid check (Pillow) exit 0: public/game/char 64 PNGs, 7 off-lattice, same 7 as the test list.
- Status: Implemented - unverified   Evidence: commit 83984aa on bot/art-technical-artist/daily; offLattice.test.ts exit 0, 3/3 pass; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 259/259; tsc exit 0; build:ci exit 0; Pillow grid check exit 0, 64 PNGs, 7 off-lattice
- Next increment: ART-SCALE-006, inventory every blit/drawImage scale literal in src/game/draw.ts (maid 0.46, XIANG64_SCALE, STABLE_SCALE 0.18 and others), classify each as integer or fractional against the integer nearest-neighbour rule, and pin the current list in a static test as known exceptions; no scale change (a change is a visual change needing QA and owner-visible review).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 15 tests, 14 pass, 0 fail, 1 todo" at local f042f42: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-09:refs/remotes/ata-v/gsc` exit 0, f042f42 type commit; detached worktree, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 15 pass 14 fail 0 todo 1 (worktree removed, exit 0). (2) asset-manifest-generator "realm-sprite-grid.test.ts exit 0, tests 3 pass 3" at local b1d1323: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/angel-demon-grid-20261209:...` exit 0, b1d1323 type commit; detached worktree, same node command on src/game/realm-sprite-grid.test.ts exit 0, tests 3 pass 3 fail 0 (worktree removed). (3) audio-lead "Pushed d4637980 bot/audio-lead/daily; audio-queue-drain.test.ts 3/3 at 53cfa415": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` → d4637980f9d4d398801485d243ebbb4d9b8053b7; `git merge-base --is-ancestor 53cfa415 origin/bot/audio-lead/daily` exit 0; detached worktree at 53cfa415, src/game/audio-queue-drain.test.ts exit 0, tests 3 pass 3 fail 0 (worktree removed). Ruling restated for geometry-socket-checker's repeat request: per ART-GRID-004 (run 4, VISUAL_STYLE_GUIDE section in clone commit 8b196d2), sockets (35%16, 37%16, 95%16), wing and mansion solids and landings are L2/L3 integer geometry, not lattice; their "on 16 grid" fails are not defects.
- Provenance (assets whose dimensions or rows were read; no asset changed): maid/north.png, maid/south.png, maid/west.png: credited-unverified (manifest: UNVERIFIED, credited CSAF "Farmstead 01: Byre and Barn" per in-game credit, not pixel-verified). goddess-front.png, goddess-front-3.png, goddess-back.png, goddess-back-3.png: unknown (manifest licence UNKNOWN; no same-size Farm Life image). Verified: none touched. Owner custom: none. Unknowns list: the 4 goddess sheets (licence, frame size, frame count, pivot). No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none. Notes: live main bundle changed to index-Cx-yklI6.js with no deploy record read by this lane (also noted by geometry-socket-checker and asset-manifest-generator; for Release Gate Reporter). Box git has no global identity; commits use the lane identity per command.
- Pushed (addendum to the 2026-12-09 11:35 ET run 5 record above): 6956e91bf4a1836412bf4b7363627d50a88d61c3 bot/art-technical-artist/daily 11:36 ET (fast-forward b26228c..6956e91, non-force; `git ls-remote` tip matches; contains merge 4125d63, code commit 83984aa and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN file in tree = 0 PASS (not opened); (4) secret-pattern grep on lines added in diff b26228c..HEAD = 2 hits, both the guard-label text of the run 4 addendum in the record copy (no secret value) PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-10 11:28 ET, run 6
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 200-220 re-read: C live-deploy step, D supersession, Amendment 3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main a719e9201a0918faf85a50e40722bf58f0bb99bd (2026-12-09 20:23:28 -0500, CHANGELOG-012; was 63305bf); `git branch -r | wc -l` 26; origin bot/art-technical-artist/daily 6956e91; bot/audio-lead/daily b20398e; bot/clock-tier-simulator/daily 9ff72e8 (new); bot/contract-to-engine-coder/daily 8beadcd; bot/geometry-socket-checker/daily fc30f08. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 4543 bytes, sha256 eccb38e46316caeb12171c4a781d6e762bf4493a3e09c8a6164f1c04d6d1d83e (varies per fetch); main bundle /assets/index-Cx-yklI6.js exit 0, 431982 bytes, sha256 98fcc65feea4344fa957ba176e1b26d757b2d7966093daf17b3f8ef60a042591 (unchanged since 2026-12-09). Docs (before this run's appends): DRUIDI_ASSET_USAGE.md 421 lines 98ab0380b1e6…; DRUIDI_ASSET_MANIFEST.md 526 lines 2386f05e74f5…; VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1… (unchanged); DRUIDI_RISK_REGISTER.md 170 lines af4d6201c970…; daily/art-technical-artist_DAILY.md 102 lines 584a393a9449… (2026-12-09 11:35 ET run 5). Partner records: geometry-socket-checker 2026-12-10 07:02 ET run 7, asset-manifest-generator 2026-12-10 07:39 ET run 6, audio-lead 2026-12-10 08:25 ET run 6. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files. Code read: src/game/draw.ts blit (L30-52), blitAether (L1297-1312), every blit/blitAether call site, CHAR (L14), XIANG64_SCALE (L1714), STABLE_SCALE/STABLE_CELLS (L1742-1743), animal scale param (L1580-1588), angel scale literals (L3945-3986).
- Slice: ART-SCALE-006, scale-literal inventory pinned as known exceptions (next increment named in run 5). Findings: draw.ts has 21 blit() calls and 1 blitAether() call. Integer literal scale: 6 (all "1": L1566 strip frame, L1680, L4045 bird, L5690, L5706 bee, L5711 butterfly). Fractional literal: 9 (L71 0.9, L1350 0.4, blitAether L1340 0.4, L1528 1.6, L1711 hand 0.36, L1738 maid 0.46, L4050 demon 0.7, L5755 black cat 0.32, L5772 cat 0.36). Named/computed: 7 (L115 and L1446 CHAR = 0.42 (druid body and hat); L1724 XIANG64_SCALE = 0.67; L1818 show/STABLE_CELLS = round(144*0.18)/14 = 26/14; L1588 animal `scale` parameter; L3998 angel a.scale, literals 0.56/0.64/0.78 at L3945-3986; L5781 rocks r.s, value source not traced: UNKNOWN). blit and blitAether set imageSmoothingEnabled = false and round dest size/offset, so sampling is nearest-neighbour but 15 of 22 draws resample at non-integer scale (against the integer-scale rule; flagged, not changed). draw.ts also holds 65 direct drawImage( calls, not inventoried this run.
- Pillar: tile-click world (readability: any new or changed sprite scale in the world view now fails the build's test until it is reviewed on purpose; the 15 off-rule scales are on record for a reviewed fix)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily: `git -c user.name/user.email merge --no-edit origin/main` exit 0 → merge 564768e87af46525f2959ad702f763597c03ad1f (src/routes/changelog.tsx only). New src/game/blitScale.test.ts (5 tests: blit scale multiset equals the pinned 21-entry list; blitAether equals ["0.4"]; split 6 integer / 9 fractional / 7 named-computed; CHAR 0.42, XIANG64_SCALE 0.67, STABLE_SCALE 0.18, STABLE_CELLS 14; blit and blitAether keep imageSmoothingEnabled = false and Math.round(sw * scale)); added to package.json "test" (sed, `grep -c blitScale package.json` 1). `git commit` exit 0 → 1de269803b5597c88d87658963e57436e3763b95 (2 files, +90 −1). No scale, art, geometry, save or asset change. Not visible at https://Xdruidi.grok.me (test only; not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/blitScale.test.ts` exit 0, tests 5 pass 5 fail 0. Mutation probe (maid scale 0.46 → 0.5 with sed, restored from copy, `cmp` exit 0) exit 1, pass 4 fail 1. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 264 pass 264 fail 0 (src). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(73,10) TS1003 and (73,235) TS1382, from origin/main a719e92 (`git diff origin/main --stat -- src/routes/changelog.tsx` 0 lines; already RISK-AMG-MAIN-TSC-001). `npx eslint src/game/blitScale.test.ts` exit 0. `npm run build:ci` exit 1: "Error transforming route file src/routes/changelog.tsx: SyntaxError: Unexpected token (73:9)"; the same command in a detached worktree at origin/main a719e92 (without this lane's commits) also exit 1 with the same error, so origin/main does not build; not this lane, not fixed here.
- Status: Implemented - unverified   Evidence: commit 1de2698 on bot/art-technical-artist/daily; blitScale.test.ts exit 0, 5/5 pass; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 264/264; tsc exit 2 and build:ci exit 1, both from origin/main changelog.tsx:73 (reproduced on bare origin/main)
- Next increment: ART-SCALE-007, inventory the 65 direct drawImage( calls in src/game/draw.ts the same way (dest size vs source size → integer or fractional ratio, and whether imageSmoothingEnabled is false on that path) and pin them in blitScale.test.ts; no scale change.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 16 tests, 15 pass, 0 fail, 1 todo" at local 7ccba40: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-10:refs/remotes/ata-v/gsc10` exit 0, 7ccba40 type commit; detached worktree, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 16 pass 15 fail 0 todo 1 (worktree removed, exit 0). (2) asset-manifest-generator "Lane tests (asset-refs, asset-ids, realm-sprite-grid, player-sheet-grid) exit 0, tests 16 pass 16" at a23cf1c: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/rebase-check-20261210:refs/remotes/ata-v/amg10` exit 0, a23cf1c type commit; detached worktree, same 4 files with node --test exit 0, tests 16 pass 16 fail 0 (worktree removed, exit 0). (3) audio-lead "Pushed b20398e2 bot/audio-lead/daily; routes chunk AudioContext 2, createGain 19, /game/audio/ 15, new Audio( 1": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` → b20398e2a3a5f1ba1b2e2a35386e9c674539dfce; `git merge-base --is-ancestor 6f08fb9e origin/bot/audio-lead/daily` exit 0; docs/reviews/AUDIO_LIVE-001_2026-12-10.md in tree 1; live /assets/routes-DloImFXU.js curl exit 0, `grep -oF | wc -l`: AudioContext 2, createGain 19, /game/audio/ 15, new Audio( 1. Ruling restated for geometry-socket-checker's repeat 16-grid request: per ART-GRID-004 (run 4), sockets (35%16, 37%16, 95%16), wing solids and landings are L2/L3 integer geometry, not lattice; their "on 16 grid" fails are not defects; manifest-row grid results fall under L1.
- Provenance: no asset touched or read this run (the test reads only src/game/draw.ts). Verified: none. Credited-unverified: none. Owner custom: none. Unknown: none touched. Unknowns list: rocks r.s scale value source (code, not asset). No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Note for Chief of Staff / Release Gate Reporter: origin/main a719e92 fails `npm run build:ci` (exit 1, src/routes/changelog.tsx:73), not only typecheck, reproduced on bare origin/main; extends RISK-AMG-MAIN-TSC-001 (changelog lane).
- Pushed (addendum to the 2026-12-10 11:28 ET run 6 record above): cabd43514b96843c6cf028d5b1bef7ba6b649040 bot/art-technical-artist/daily 11:28 ET (fast-forward 6956e91..cabd435, non-force; `git ls-remote` tip matches; contains merge 564768e, code commit 1de2698 and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN file in tree = 0 PASS (not opened); (4) secret-pattern lines added in diff 6956e91..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-11 11:29 ET, run 7
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch head 092b219eb519c1169a64d9c9dab970014c98b74a; exit 0; 157 lines; sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317, unchanged). /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines, sha256 e4075049ea22e3e1468512d39de99e525c158bee38431eb720b8d2d1cf713dde (unchanged; lines 150-220 re-read: Dec 4 autonomy, daily game development, multi-year, missed-window, progress report, boundary 11, Amendment 3 A-D, Amendment 3a; no newer section). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d (2026-12-11 02:08:15 -0500, ERR-002; was a719e92); `git branch -r | wc -l` 29; bot heads: art-technical-artist cabd435, audio-lead 964a7ad, clock-tier-simulator 0f84132, contract-to-engine-coder bcce5a1, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner 43ad84c (new). Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 4543 bytes, sha256 91d26122143463774f57a7be34afa97fae1941199ab722511cf6a0757af0116b (varies per fetch); main bundle CHANGED to /assets/index-BbO0e1p3.js (was index-Cx-yklI6.js on 2026-12-10), exit 0, 431982 bytes, sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18; deploy record for it not read by this lane. Docs (before this run's appends, sha256): DRUIDI_ASSET_USAGE.md 437 lines 44c9f0ec2d4d…; DRUIDI_ASSET_MANIFEST.md 541 lines 695bafb16e77…; VISUAL_STYLE_GUIDE.md 120 lines 4a12aed8b0e1… (unchanged); DRUIDI_RISK_REGISTER.md 175 lines 4b9d1468965c…; daily/art-technical-artist_DAILY.md 118 lines 83cdc2e51ad2… (2026-12-10 11:28 ET run 6). Partner records: geometry-socket-checker 2026-12-11 07:03 ET run 8, asset-manifest-generator 2026-12-11 07:42 ET run 7, audio-lead 2026-12-11 08:19 ET run 7. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files. Code read: src/game/draw.ts (5973 lines) every `.drawImage(` call (65) with arguments, the 30 imageSmoothingEnabled = false lines, drawCampfire (L3102-3113), fitStamp (L4159-4177), sitSprite (L4215-4233), veil draw (L165-176), spell pool (L1266-1273).
- Slice: ART-SCALE-007, direct drawImage( inventory pinned as known exceptions (next increment named in run 6). Findings: 65 calls. 32 native 3-arg blits (1:1, on-rule). 17 nine-arg 1:1 crops (source size text equals dest size text). 4 five-arg stretches: veil (CHAR 0.42 body overlay, L170), space (WORLD_W x WORLD_H-FARM_H, L2764), two sky sheets (WORLD_W x h, L3721; WORLD_W x hSky()-16, L3731); ratio depends on runtime image size, not determined statically. 2 literal resamples off the integer-scale rule: L1272 spell-pool sheet 72x72 -> 36x20 (x 0.5, y 0.278, non-uniform squash) and L3112 campfire 48x40 -> 32x27 (x 0.667, y 0.675). 10 runtime-sized nine-arg calls (blit L51, blitAether 5 at L1320-1325, L1884, fitStamp L4176, sitSprite L4232, crop L4267). 4 resampling calls have no imageSmoothingEnabled = false inside their own function (drawCampfire L3112, fitStamp L4176, sitSprite L4232 and L4267); they may inherit the caller's context state, not determined statically (flagged, not changed).
- Pillar: tile-click world (readability: any new or changed drawImage size in the world view now fails the build's test until reviewed on purpose; the campfire and spell-pool resamples are on record for a reviewed integer-scale fix)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily: `git -c user.name/user.email merge --no-edit origin/main` exit 0 -> merge ed8bc05cab77ff4496de7764b9371c807477b175 (docs/ERROR_RESILIENCE.md, docs/SYSTEM_MAPS.md, docs/DRUIDI_BOT_CONTRACT.md; 3 files +38 -2). node_modules was empty (first npm test exit 1, 222 src tests 2 fail; eslint and vite not found); `npm ci` exit 0. New src/game/drawImageScale.test.ts (5 tests: total 65; class split a3 32 / a5 4 / a9eq 17 / a9lit 2 / a9var 10; literal resamples equal ["72x72x36x20","48x40x32x27"]; the 4 stretches pinned by target; resampling calls without local smoothing-off equal the pinned 4) added to package.json "test" after blitScale.test.ts (sed, `grep -c drawImageScale package.json` 1). Kept as its own file rather than inside blitScale.test.ts. `git commit` exit 0 -> 9cb7140e690ba1d1ee7d8bc4864565b831730253 (2 files, +115 -1). No scale, art, geometry, save or asset change. Not visible at https://Xdruidi.grok.me (test only; not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/drawImageScale.test.ts` exit 0, tests 5 pass 5 fail 0. Mutation probe (campfire dest 32, 27 -> 32, 28 at L3112 with sed, restored from copy, `cmp` exit 0) exit 1, pass 4 fail 1. `npm test` (after npm ci) exit 0: tests 195 pass 195 fail 0 (scripts); tests 269 pass 269 fail 0 (src). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(73,10) TS1003 and (73,235) TS1382 (origin/main; RISK-AMG-MAIN-TSC-001). `npx eslint src/game/drawImageScale.test.ts` exit 0 (first try exit 1, 4 no-var errors, fixed by moving pins to const before commit). `npm run build:ci` exit 1: "Error transforming route file src/routes/changelog.tsx: SyntaxError: Unexpected token (73:9)"; same command in a detached worktree at origin/main 6f6f04d (lane changes stashed, worktree removed exit 0) exit 1 with the same error. Grid check (Pillow) exit 0: public/game/char 64 PNGs, 7 off-lattice (same 7 as offLattice.test.ts).
- Status: Implemented - unverified   Evidence: commit 9cb7140 on bot/art-technical-artist/daily; drawImageScale.test.ts exit 0, 5/5; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 269/269; eslint exit 0; tsc exit 2 and build:ci exit 1, both from origin/main changelog.tsx:73 (reproduced on bare origin/main)
- Next increment: ART-SCALE-008, trace the runtime sizes behind the 4 five-arg stretches (veil, space, two sky sheets) from their asset files' IHDR and the WORLD_W/WORLD_H/FARM_H/hSky constants, and the callers of drawCampfire/fitStamp/sitSprite for inherited imageSmoothingEnabled state; record each as integer or fractional ratio and pin; no scale change.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 17 tests, 16 pass, 0 fail, 1 todo" at local c9c2642: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-11:refs/remotes/ata-v/gsc11` exit 0 (head d073e03), c9c2642 type commit; detached worktree at c9c2642, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 17 pass 16 fail 0 todo 1 (worktree removed exit 0). (2) asset-manifest-generator "Lane tests (asset-refs, asset-ids, realm-sprite-grid, player-sheet-grid) exit 0, tests 16 pass 16" on amg/locale-trace-20261211: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/locale-trace-20261211:refs/remotes/ata-v/amg11` exit 0, head 676029b; detached worktree, same 4 files with node --test exit 0, tests 16 pass 16 fail 0 (worktree removed exit 0). (3) audio-lead "Pushed 964a7adc bot/audio-lead/daily; routes chunk AudioContext 2, createGain 19, /game/audio/ 15, new Audio( 0": push Confirmed (`git ls-remote origin refs/heads/bot/audio-lead/daily` -> 964a7adc5fc3faac144bb9066c1ad9a0e503ce8a); counts partly Not confirmed: live /assets/routes-BuT8CCZ0.js (the routes chunk named in index-BbO0e1p3.js) `curl -sS --compressed` exit 0, `grep -aoF | wc -l`: AudioContext 2, createGain 19, /game/audio/ 15 (match), new Audio( 1 (record says 0; this lane counted 1 on 2026-12-10 too). Ruling for geometry-socket-checker's repeated 16-grid request: unchanged from ART-GRID-004 (run 4): sockets (35%16, 37%16, 95%16), wing solids and landings are L2/L3 integer geometry, not lattice; their "on 16 grid" fails are not defects.
- Provenance: no asset file changed or opened; the test reads only src/game/draw.ts. Pillow read dimensions of public/game/char/*.png (64), classification as in run 5. Verified: none touched. Credited-unverified: none touched. Owner custom: none. Unknown: none touched. Unknowns list: runtime image sizes of the veil, space and sky-sheet stretches (code-level, resolved next increment). No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Notes for Chief of Staff / Release Gate Reporter: live main bundle changed to index-BbO0e1p3.js with no deploy record read by this lane; origin/main 6f6f04d still fails `npm run build:ci` (changelog.tsx:73, RISK-AMG-MAIN-TSC-001); audio-lead's "new Audio( 0" count differs from this lane's 1.
- Pushed (addendum to the 2026-12-11 11:29 ET run 7 record above): 60e926e5ba2dd7b19d693146b24a2eaa5c2d1b33 bot/art-technical-artist/daily 11:30 ET (fast-forward cabd435..60e926e, non-force; `git ls-remote` tip matches; contains merge ed8bc05, code commit 9cb7140 and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) LIVE_RECON_NITRO_TOKEN file in tree = 0 PASS (not opened); (4) secret-pattern lines added in diff cabd435..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-12 11:32 ET, run 8
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo exit 0, ref 092b219eb519c1169a64d9c9dab970014c98b74a, 157 lines, sha256 5c691424bc5e214a… (unchanged); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines sha256 e4075049ea22e3e1… (sections 133-220 re-read; newest dated section Amendment 3a 2026-12-04 8:26 PM ET). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d (2026-12-11 02:08:15 -0500, ERR-002; unchanged, ancestor of HEAD exit 0); `git branch -r | wc -l` 31; bot heads: art-technical-artist 60e926e, audio-lead 02873c7, clock-tier-simulator b9f2d91, contract-to-engine-coder 400ac9e, geometry-socket-checker fc30f08, hud-watcher-builder 1aded31, lead-engineer 2fd494f, paper-doll-builder 43c7f38, repo-engine-auditor 881aaad, test-suite-runner c7eea19. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 4543 bytes, sha256 784cdb50a9ecd3280534028f69ecf6fcf8bf95c8e39460e7c25d0c61b1caca98 (varies per fetch, SSR timestamp); main bundle /assets/index-BbO0e1p3.js (unchanged) exit 0, 431982 bytes, sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same as 2026-12-11). Docs before this run's appends (lines, sha256 prefix): DRUIDI_ASSET_USAGE.md 453 8d25377f2ae5; DRUIDI_ASSET_MANIFEST.md 550 e9258243dbb9; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1 (unchanged); DRUIDI_RISK_REGISTER.md 180 72f99fb9ddb0; daily/art-technical-artist_DAILY.md 134 d7b617c6caa2 (run 7). Partner records: geometry-socket-checker 2026-12-12 07:06 ET run 9, asset-manifest-generator 2026-12-12 07:47 ET run 8, audio-lead 2026-12-12 08:20 ET run 8. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files. Code read: src/game/draw.ts courtChakra (L126-137), veil stamp (L160-176), drawSpace (L2759-2765), hSky (L3345-3347), drawHeavenBelow/drawEvilBelow (L3716-3735), paintGrovePlots (L4238-4298), ensureGrove/ensureCombat/ensureSmith, drawWorld L5624 and L5842/5856; src/game/content.ts WORLD_W/WORLD_H/MEADOW/CHAR_W/CHAR_H/CHAR_FOOT_Y; src/game/assets.ts L10-13; PNG IHDR of public/game/land/space.png, heaven-isle.png, hell-isle.png.
- Slice: ART-SCALE-008, runtime ratios behind the 4 five-arg drawImage stretches and the inherited smoothing state of the 4 resampling calls without a local imageSmoothingEnabled = false (next increment named in run 7). Findings: space.png IHDR 347x432 -> dest WORLD_W x (WORLD_H - FARM_H) = 347 x (960-528) = 347x432, ratio 1:1; heaven-isle.png and hell-isle.png IHDR 347x416 -> dest WORLD_W x (hSky() - 16) = 347 x (960-528-16) = 347x416, ratio 1:1 each. So 3 of the 4 "stretches" are 1:1 blits at runtime (on-rule). Veil: courtChakra canvas 80x112 (CHAR_W x CHAR_H) -> round(80*0.42) x round(112*0.42) = 34x47, x 0.425 / y 0.4196, fractional and non-uniform: the one real off-rule stretch of the 4, pinned as a known exception (it is the CHAR 0.42 overlay that matches the 0.42 body draw; not changed). Smoothing: no line under src/ sets imageSmoothingEnabled = true (0 files); drawWorld calls drawSpace (which sets ctx.imageSmoothingEnabled = false first) at top level (not inside save/restore) at L5624, before both drawCampfire calls (L5842, L5856), so the campfire 48x40 -> 32x27 resample runs with smoothing off on that path; paintGrovePlots (sitSprite L4232 and crop L4267) has one caller, ensureGrove L4392, which sets g.imageSmoothingEnabled = false at L4371 first; fitStamp's 3 callers (ensureGrove, ensureCombat, ensureSmith) each set it false first (L4371, L4465, L4679). All 4 resampling calls therefore run nearest-neighbour as read statically; the campfire and spell-pool non-integer ratios remain (run 7 pins). Side finding (not changed): the 3 land plates are 347 px wide, 347 % 16 = 11, off the 16 lattice; Pillow over public/game/land/*.png: 18 files, 13 off-16 (full-map plates, recorded since the 2026-11 audits as non-pack art, DRUIDI_ASSET_USAGE.md L14).
- Pillar: tile-click world (readability: the world backdrop and both realm skies are now proven 1:1 and guarded; any change to their PNG size or to WORLD_W/WORLD_H/MEADOW/ABYSS, or a smoothing-on line, fails the test suite)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily (HEAD was 60e926e = origin tip; origin/main already an ancestor, no merge needed). New src/game/drawImageStretch.test.ts (6 tests: constants pinned [347,960,528,528,0.42,80,112] and hSky body; space/heaven/hell IHDR equal their destination; veil 80x112 -> 34x47; no smoothing-on line in src; drawCampfire after drawSpace in drawWorld at top level; paintGrovePlots only from ensureGrove after smoothing off, fitStamp callers smoothing off first) added to package.json "test" after drawImageScale.test.ts (sed, `grep -c drawImageStretch package.json` 1). First eslint exit 1 (no-regex-spaces), fixed before commit. `git commit` exit 0 -> c9feb569a5ab3f5a6273fe4dd17079d10f048da2 (2 files, +93 -1). No scale, art, geometry, save or asset change. Not visible at https://Xdruidi.grok.me (test only; not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/drawImageStretch.test.ts` exit 0, tests 6 pass 6 fail 0. Mutation probe (drawWorld L5624 wrapped as `if (s) drawSpace(...)` with sed, restored from copy, `git diff --quiet src/game/draw.ts` exit 0) exit 1, tests 6 pass 5 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 275 pass 275 fail 0 (src; was 269). `npx eslint src/game/drawImageStretch.test.ts` exit 0. `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(73,10) TS1003 and (73,235) TS1382 (origin/main; RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1: "Error transforming route file src/routes/changelog.tsx: SyntaxError: Unexpected token (73:9)" (same as origin/main in run 7). Grid check (Pillow) exit 0: public/game/land 18 PNGs, 13 off-16; space 347x432, heaven-isle 347x416, hell-isle 347x416.
- Status: Implemented - unverified   Evidence: commit c9feb56 on bot/art-technical-artist/daily; drawImageStretch.test.ts exit 0, 6/6; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 275/275; eslint exit 0; tsc exit 2 and build:ci exit 1, both from origin/main changelog.tsx:73
- Next increment: ART-SCALE-009, the campfire resample (48x40 -> 32x27, L3112): read the campfire sheet's IHDR and frame data from the file and the Farm Life listing, and if a frame is 48x40 propose (not ship) a 1:1 or integer draw with its pivot from the file and its collision left untouched; record before/after drawn size; no art replacement.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 18 tests, 17 pass, 0 fail, 1 todo" at local 16f1b57: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-12:refs/remotes/ata-v/gsc12` exit 0 (head 6acd765; 16f1b57 type commit); detached worktree at 16f1b57, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 18 pass 17 fail 0 todo 1 (worktree removed exit 0). (2) asset-manifest-generator "lane tests angel-unref, asset-refs, asset-ids, realm-sprite-grid, player-sheet-grid exit 0, tests 18 pass 18" at local c02507a: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/angel-unref-20261212:refs/remotes/ata-v/amg12` exit 0, head c02507a; detached worktree, 5 files present, same 5 files with node --test exit 0, tests 18 pass 18 fail 0 (worktree removed exit 0). (3) audio-lead "Pushed 02873c72… bot/audio-lead/daily" and F1 "heal scheduled only when not silent (birdsong.ts:277; silent = muted or volume < 0.02, logic.ts:2405)": Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> 02873c724f7c153b72c4734aa65e30f2c02e7999; `git show origin/main:src/game/birdsong.ts` L277 reads `const secret = voice === "blackbird" && !silent && near && ...`; logic.ts L2405 passes `soundState().muted || soundState().volume < 0.02` to tickBirdsong. Ruling for geometry-socket-checker's repeated 16-grid question: unchanged from ART-GRID-004 (run 4): sockets, wing solids, door triggers and landings are integer world geometry, not lattice-bound; their "on 16 grid" fails are not defects.
- Provenance: assets read (IHDR/Pillow size only, not modified, not copied): public/game/land/space.png, heaven-isle.png, hell-isle.png. Classification: unknown for all three (manifest rows L353/355/359 licence and provenance UNKNOWN; DRUIDI_ASSET_USAGE.md L166/167/170 "no match" to pack tiles, source unknown). Verified: none touched. Credited-unverified: none. Owner custom: none established. Unknowns list: space.png, heaven-isle.png, hell-isle.png (source and licence). No pack files copied; no new assets; no PNG in the diff.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 6f6f04d still fails tsc and `npm run build:ci` (changelog.tsx:73, RISK-AMG-MAIN-TSC-001).
- Pushed (addendum to the 2026-12-12 11:32 ET run 8 record above): ba3a4fbaf5ec095585397123d28642c571b05719 bot/art-technical-artist/daily 11:32 ET (fast-forward 60e926e..ba3a4fb, non-force; `git ls-remote` tip matches; contains code commit c9feb56 and the record copy). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret scan of added lines 60e926e..HEAD: 0 token or key values; 3 hits on the pattern nitro.?token are earlier records' guard lines naming the doc file, not tokens, PASS; (5) non-force, not main; (6) PNG/audio/pack/stockpile files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This addendum line is not in the pushed copy.

## art-technical-artist daily 2026-12-13 11:39 ET, run 9
- Window: slot 11:25, grace to 12:24
- Inputs read: contract `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo exit 0, ref 092b219eb519c1169a64d9c9dab970014c98b74a, 157 lines, sha256 5c691424bc5e214a… (unchanged); /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines sha256 e4075049ea22… (unchanged; newest dated section still 2026-12-04 Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 0743609522e81ef96a7254eb5cf730e1af1a1aaf (2026-12-12 20:22:43 -0500, CHANGELOG-013; new since run 8); `git branch -r | wc -l` 33; fetched updates to bot/clock-tier-simulator 7394f00, bot/contract-to-engine-coder f4c1dc2, bot/test-suite-runner c7f7f5c. Live https://Xdruidi.grok.me: `curl -sS -L --compressed` exit 0, HTML 4543 bytes, sha256 9b6ab31b537dc3171d5675fb10d4b7fda751ba0b42cd56c47f35ddfc684638c0 (varies per fetch); main bundle /assets/index-BbO0e1p3.js exit 0, 431982 bytes, sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (unchanged since 2026-12-11). Docs before this run's appends (lines, sha256 prefix): DRUIDI_ASSET_USAGE.md 469 d3bf65bdba19; DRUIDI_ASSET_MANIFEST.md 564 4267f6787d06 (row L320 campfire, L324 firepit read); VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1 (unchanged); DRUIDI_RISK_REGISTER.md 186 8b6dfc1124c6; daily/art-technical-artist_DAILY.md 150 6c01beab2be0 (run 8). Partner records: geometry-socket-checker 2026-12-13 07:01 ET run 10, asset-manifest-generator 2026-12-13 07:48 ET run 9, audio-lead 2026-12-13 08:20 ET run 9. Pack listing /workspace/druidi/analysis/farm-life-src/Farm Life: 14 entries, 77 files; Campfire/ holds "Campfire animation.png" (192x96) and "Fire animation.png" (192x96). public/game/fx/campfire.png 192x96 RGBA, sha256 09fbc0ef4864e80a = pack Campfire animation.png. Code read: src/game/draw.ts drawCampfire (L3102-3113 before change) and its 2 callers (L5842, L5856); src/game/spriteFit.ts GROVE_STATION_CUTS.cookFire (L86); src/game/drawImageScale.test.ts pins.
- Slice: ART-SCALE-009, campfire frame data and pivot from the file (next increment named in run 8). Findings (Pillow alpha bboxes, exit 0): sheet = 4 x 2 cells of 48x48; row 0 col 0 unlit (bbox 4,11,43,48), row 0 cols 1-3 empty; row 1 = 4 lit frames, bboxes (4,7,44,48) (4,11,43,48) (4,11,43,48) (4,10,43,48); base row 47 in every cell, body centre 23 -> pivot (23,47), same convention as the manifest firepit row L324. The yard cut (frame*48, 56, 48, 40) keeps the base row but starts at sheet y 56, so frame 0's top flame row (y 55) is clipped by 1 px (frames 1-3 unclipped). Drawn 48x40 -> 32x27 (x 0.667 / y 0.675), unchanged. A 1:1 draw (full 48x48 cell, pivot on the same foot point 43,84 -> dest 20,37,48,48) is proposed in code, NOT wired: it would make the fire about as tall as the 0.42-scale man (47 px), a size conflict between the integer-scale rule and the man's scale that needs a visual ruling before it ships.
- Pillar: tile-click world (readability: the yard fire's frames, order and pivot now come from one file-checked module; a sheet edit, a re-cut or a different frame cycle fails the suite)
- Work done: clone /workspace/scratch/art-technical-artist/repo, branch bot/art-technical-artist/daily. Merged origin/main 0743609 (`git merge --no-edit origin/main` exit 0 -> 0b8294c8b6762068ed4058f4347a0de9b4921eb3; first attempt exit 128 on unset git identity, redone with the branch's prior author identity). New src/game/campfireFrames.ts (CAMPFIRE_SHEET with pivot 23,47; CAMPFIRE_YARD_FPS 6; CAMPFIRE_YARD_CUT; CAMPFIRE_YARD_DEST; campfireFrameIndex; campfireYardSrc; campfireIntegerPlacement, proposal only). src/game/draw.ts drawCampfire now reads frame, cut and dest from it (same numbers, same picture) plus 1 import line. New src/game/campfireFrames.test.ts (6 tests, test-only RGBA PNG decoder on node:zlib: sheet size; 4 lit frames and pivot from every cell, unlit cell, empty cells; cut keeps base row and clips only frame 0 y 55; 6 fps cycle and dest; proposed placement 1:1; drawCampfire uses the module). src/game/drawImageScale.test.ts pins updated for the moved call (a9lit 2->1, a9var 10->11, literal list drops 48x40x32x27, now pinned in campfireFrames.test.ts; no-local-smooth list sheet:a9lit -> sheet:a9var). package.json "test" gains campfireFrames.test.ts. `git commit` exit 0 -> d2a60e66d2c030f8f1f59a7007c1d44b40576aba (5 files, +136 -6). No scale, art, collision, interaction, navigation, save or asset change. Not visible at https://Xdruidi.grok.me (not deployed; picture unchanged by design).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 6 pass 6 fail 0. Mutation probe (drawCampfire frame line reverted to the literal with sed, restored from copy, `git diff --stat src/game/draw.ts` unchanged 5+/2-): tests 6 pass 5 fail 1 as intended. First `npm test` exit 1: 281 tests, 278 pass, 3 fail (the 3 drawImageScale.test.ts pins for the moved call), fixed as above; second `npm test` exit 0: tests 195 pass 195 fail 0 (scripts); tests 281 pass 281 fail 0 (src; was 275). `npx eslint src/game/drawImageScale.test.ts src/game/campfireFrames.ts src/game/campfireFrames.test.ts` exit 0; with draw.ts: 0 errors, 35 warnings (unused draw* functions, not in this diff). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(86,10) TS1003 and (86,235) TS1382 (origin/main; RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1: "Error transforming route file src/routes/changelog.tsx: SyntaxError: Unexpected token (86:9)" (origin/main). Grid/pixel check: Pillow and the test decoder both read 192x96, 48-px cells (48 % 16 = 0), pivot (23,47).
- Status: Implemented - unverified   Evidence: commit d2a60e6 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 6/6; mutation probe 1 fail as expected; npm test exit 0, 195/195 and 281/281; eslint 0 errors; tsc exit 2 and build:ci exit 1, both from origin/main changelog.tsx:86
- Next increment: ART-SCALE-010, the frame-0 clip and timing: propose (not ship) a yard cut that starts at sheet y 55 (or the full cell) with the dest re-anchored on the pivot so the foot row stays at y 84, and compare the yard's 6 fps cycle with the 200 ms/frame (5 fps) rate the manifest records for the sibling firepit (L324); record before/after drawn size; no art replacement.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 19 tests, 18 pass, 0 fail, 1 todo" at local 6e86be9: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-13:refs/remotes/ata-v/gsc13` exit 0 (head 236ee84; 6e86be9 type commit); detached worktree at 6e86be9, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 19 pass 18 fail 0 todo 1 (worktree removed exit 0). (2) asset-manifest-generator "lane tests angel-unref, asset-refs, asset-ids, realm-sprite-grid, player-sheet-grid exit 0, tests 18 pass 18" at head 9a0822a: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/stockpile-rows-20261213:refs/remotes/ata-v/amg13` exit 0, head 9a0822a; detached worktree, the 5 files present, node --test exit 0, tests 18 pass 18 fail 0 (worktree removed exit 0). (3) audio-lead "Pushed ba1e4b09… bot/audio-lead/daily" and "birdsong.test.ts tests 5 pass 5 fail 0" with "!silent" removed at 1a2b0c5: Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> ba1e4b0997a81881802d2f6245431c51808816c9; `git merge-base --is-ancestor 1a2b0c5 origin/bot/audio-lead/daily` exit 0; detached worktree at 1a2b0c5, birdsong.test.ts exit 0, tests 5 pass 5 fail 0; `grep -c '!silent' src/game/birdsong.ts` 0. (Licence side: the slice touches no audio file.) Ruling for geometry-socket-checker's 16-grid fails: unchanged from ART-GRID-004 (run 4).
- Provenance: asset read (Pillow and PNG decode only, not modified, not copied): public/game/fx/campfire.png. Classification: verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png, sha256 09fbc0ef4864e80a, manifest L320 and DRUIDI_ASSET_USAGE.md L139). Frame data and pivot now determined from the file (manifest L320 still lists them UNKNOWN; delta for asset-manifest-generator: frames 4 lit in row 1 + 1 unlit at row 0 col 0, cell 48x48, pivot (23,47), yard rate 6 fps from code, pack rate not determined from the files). Credited-unverified: none. Owner custom: none. Unknown: none touched. No pack files copied; no new assets; no PNG in the diff (g6 count 0). Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 0743609 still fails tsc and `npm run build:ci` (changelog.tsx now line 86, RISK-AMG-MAIN-TSC-001). Visual ruling wanted before ART-SCALE-009's 1:1 campfire ships: integer scale vs the 0.42-scale man (proposal only, not a stop).
- Pushed: d2a60e66d2c030f8f1f59a7007c1d44b40576aba bot/art-technical-artist/daily (fast-forward ba3a4fb..d2a60e6, non-force; `git ls-remote` tip matches; contains merge 0b8294c and code commit d2a60e6; record copy not in the pushed tree). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added ba3a4fb..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened.

## art-technical-artist daily 2026-12-14 11:34 ET, run 10
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256 e4075049ea22e3e1…), appended sections L158-220 read (Dec 4 hard constraint, daily dev, horizon, alerting, report, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (2026-12-13 20:26:41 -0500, CHANGELOG-014); `git branch -r | wc -l` 35; origin/bot/art-technical-artist/daily = HEAD = d2a60e6 before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 46b1eb8de7d38f3f8106e2278df7ca833b899d9017704279133f082ddc8a25d0; main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (also referenced: /assets/routes-BuT8CCZ0.js). Docs (lines, sha256/16): DRUIDI_ASSET_USAGE.md 485 69893dd125b0eac7; DRUIDI_ASSET_MANIFEST.md 574 abae4058eb787d50 (L320 campfire row, L324 firepit row); VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 193 0db8bb3e3ecbeb95; daily/art-technical-artist_DAILY.md 166 e35bbdd261c9da52 (last record run 9, 2026-12-13). Farm Life listing analysis/farm-life-src/Farm Life: 14 entries, 77 files; Campfire/ holds "Campfire animation.png" and "Fire animation.png", no preview GIF. Latest records of geometry-socket-checker (run 11), asset-manifest-generator (run 10), audio-lead (run 10).
- Slice: ART-SCALE-010, campfire frame-0 clip and timing (named as next increment in run 9). Pinned proposals, not wired: campfireYardCutNoClipProposal() cuts from sheet y 55 (sh 41) so frame 0's top flame row is kept, dest re-anchored dy 57 / dh 28 so the foot row stays at canvas y 84 (current 58+27-1 = 84), dx 28 / dw 32 unchanged; drawn size before 32x27, proposed 32x28 (y scale 0.675 -> 0.683, still the known fractional exception). Timing: yard 4 frames at 6 fps = ~667 ms cycle (~167 ms/frame) vs the CoS-ratified sibling fx/firepit.png 200 ms/frame = 800 ms cycle (manifest L324). The campfire's own pack rate is not in the local pack files (no GIF), so no rate change was made.
- Pillar: tile-click world (yard readability of the cook fire); survival (fire as the warmth/cooking cue)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily: `git -c user.name=… merge --no-edit origin/main` exit 0 -> merge 83f79e2 (first plain merge refused: no git identity). Appended to src/game/campfireFrames.ts (+24: CAMPFIRE_LIT_TOP_SHEET_Y 55, CAMPFIRE_YARD_FOOT_ROW, FIREPIT_RATIFIED_FRAME_MS 200, campfireYardCutNoClipProposal, campfireCycleMs) and src/game/campfireFrames.test.ts (+26, 2 tests). drawCampfire and draw.ts untouched; picture unchanged. `git commit` exit 0 -> 82526c8492041fbc081ef5ded10f71e0bd77f370 (2 files, +50). No art, scale, collision, interaction, navigation, save or asset change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 8 pass 8 fail 0 (was 6). Mutation probe (CAMPFIRE_LIT_TOP_SHEET_Y 55->56 by sed, restored from copy): tests 8 pass 7 fail 1 as intended. Clone had no node_modules (first npm test exit 1, 236 tests 234 pass 2 fail; tsc/vite not found); `npm ci` exit 0; then `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 283 pass 283 fail 0 (src; was 281). `npx eslint src/game/campfireFrames.ts src/game/campfireFrames.test.ts` exit 0. `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(99,10) TS1003 and (99,235) TS1382 (origin/main, RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx" (origin/main). Pixel/grid check (Pillow): campfire.png 192x96, 192%16 = 0, 96%16 = 0; lit-cell alpha bboxes (4,7,44,48) (4,11,43,48) (4,11,43,48) (4,10,43,48); frame 0 has 1 opaque pixel on sheet row 55.
- Status: Implemented - unverified   Evidence: commit 82526c8 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 8/8; mutation probe 1 fail as expected; npm test exit 0, 195/195 and 283/283; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:99
- Next increment: ART-SCALE-011, wire the no-clip cut behind a pinned before/after pixel test (render both cuts to a test canvas buffer with the test decoder and nearest-neighbour sampling, compare foot row and top-row coverage), and update the drawImageScale.test.ts pins for 55/41 -> 57/28; still no rate change until a pack file shows the campfire rate.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 20 tests, 19 pass, 0 fail, 1 todo" at local 83103a0: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-14` exit 0; detached worktree at 83103a0, `node --experimental-strip-types --test --test-reporter=tap src/game/geometry.test.ts` exit 0, tests 20 pass 19 fail 0 todo 1 (worktree removed exit 0). (2) asset-manifest-generator "lane tests angel-unref, asset-refs, asset-ids, realm-sprite-grid, player-sheet-grid exit 0, tests 18 pass 18" at head 8f71362: Confirmed. `git fetch /workspace/scratch/asset-manifest-generator/repo refs/heads/amg/stockcheck-20261214` exit 0, tip 8f71362; the 5 test files present; node --test exit 0, tests 18 pass 18 fail 0 (worktree removed exit 0). (3) audio-lead "Pushed c1676d1… bot/audio-lead/daily" and "animal-cue-silence.test.ts tests 6 pass 6 fail 0" at bc053c4: Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> c1676d1ad29358b9f0272a6a61cf38fedb82e3f3; `git merge-base --is-ancestor bc053c4 FETCH_HEAD` exit 0; detached worktree at bc053c4, test exit 0, tests 6 pass 6 fail 0; commit diff 2 files, +71 -1 (test + package.json). Licence side: that slice adds no audio file.
- Provenance: asset read only (Pillow, test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest L320). Credited-unverified: none. Owner custom: none. Unknown: none touched; the campfire pack frame rate remains UNKNOWN (no rate file in the local pack). Manifest delta for asset-manifest-generator (unchanged from run 9 plus): frame-0 top row sheet y 55; yard rate 6 fps from code. No pack files copied, no new assets, no PNG in the diff (g6 0). Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 3e7cdfc still fails tsc and `npm run build:ci` (changelog.tsx now line 99, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before any campfire scale change ships (integer 1:1 vs fractional yard cut; proposal only, not a stop).
- Pushed: 82526c8492041fbc081ef5ded10f71e0bd77f370 bot/art-technical-artist/daily 11:34 ET by box clock (fast-forward d2a60e6..82526c8, non-force; `git ls-remote` tip matches; contains merge 83f79e2 and code commit 82526c8; record copy not in the pushed tree). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added d2a60e6..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened.

## art-technical-artist daily 2026-12-15 11:28 ET, run 11
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1), appended sections L157-220 read (Dec 4 hard constraint, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0; origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (2026-12-13 20:26:41 -0500, CHANGELOG-014, unchanged since run 10); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = 82526c8 before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 19b6a26bbbaa2b85c1525b8a70773da3c4d594adb702093947063c4e8b272f50 (differs from run 10's 46b1eb8d…, same size); main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as run 10). Docs (lines, sha256/16): DRUIDI_ASSET_USAGE.md 501 ebd28da5f6b2f859; DRUIDI_ASSET_MANIFEST.md 587 6ce94cfe41e2727c; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 200 28998f8a0601da2e; daily/art-technical-artist_DAILY.md 182 9ef95c8dfec918e3 (last record run 10, 2026-12-14). Farm Life listing analysis/farm-life-src/Farm Life (campfire sheet frame data as recorded runs 9-10; no campfire rate file). Latest records: geometry-socket-checker run 12 (06:59 ET), asset-manifest-generator run 11 (07:40 ET), audio-lead run 11 (08:19 ET).
- Slice: ART-SCALE-011, campfire no-clip yard cut wired (the next increment named in run 10)
- Pillar: tile-click world (yard readability of the cook fire); survival (fire as warmth/cooking cue)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily (origin/main already contained). src/game/campfireFrames.ts: CAMPFIRE_YARD_CUT {sy 56, sh 40} -> {sy 55, sh 41}; CAMPFIRE_YARD_DEST {dy 58, dh 27} -> {dy 57, dh 28}; dx 28 / dw 32 / sw 48 unchanged. Player-visible effect (once deployed): frame 0's top flame pixel row is no longer cut off; the fire grows by 1 canvas px at the top; foot row stays at canvas y 84 (57+28-1); y scale 0.675 -> 0.683, still the known fractional exception. drawCampfire in draw.ts unchanged (reads these constants). src/game/campfireFrames.test.ts: clip test now asserts no lit pixel above the cut in all 4 frames; dest pin updated; renderer cut asserted equal to campfireYardCutNoClipProposal for all frames; new nearest-neighbour before/after pixel test (pixel-centre sampling, test PNG decoder): after-cut top dest row reads sheet row 55, before-cut never samples row 55, foot row (sheet row 95) identical before and after, base drawn in all 4 frames. src/game/drawImageScale.test.ts: comment only (class still a9var, PINNED_CLASSES unchanged). `git commit` exit 0 -> 654882891636a7e1b28c35aad973481cba1f49dd (3 files, +46 -11). Frame rate unchanged (6 fps): campfire pack rate still UNKNOWN. No asset, collision, interaction, navigation or save change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 9 pass 9 fail 0 (was 8). Mutation probe (cut reverted to sy 56/sh 40 by sed, restored from copy): exit 1, tests 9 pass 7 fail 2 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 284 pass 284 fail 0 (src; was 283). `npx eslint` on the 3 files exit 0. `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(99,10) TS1003 and (99,235) TS1382 (origin/main, RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1 (same origin/main changelog.tsx). Pixel/grid check: in-test nearest-neighbour render, 28 dest rows per frame, sheet 192x96 on the 48-cell grid (192%16 = 0, 96%16 = 0). Logs: /workspace/scratch/art-technical-artist/{npmtest,lint,tsc,build}-20261215.log.
- Status: Implemented - unverified   Evidence: commit 6548828 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 9/9; mutation probe exit 1, 2 fails as expected; npm test exit 0, 195/195 and 284/284; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:99
- Next increment: ART-SCALE-012, campfire glow anchor: the additive glow arc in drawCampfire is a hard-coded circle at (44,78) r 7; derive its centre from the campfire file pivot (23,47) mapped through the yard cut/dest, pin it in campfireFrames.test.ts, and keep the arc's visual unchanged unless the derived point differs (report the delta, no rate change).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 21 tests, 21 pass, 0 fail, 0 todo" at local 3781ffc: Confirmed. `git fetch /workspace/scratch/geometry-socket-checker refs/heads/geometry-socket-checker/daily-2026-12-15` exit 0, tip 208df47; `git merge-base --is-ancestor 3781ffc FETCH_HEAD` exit 0; detached worktree at 3781ffc, test exit 0, tests 21 pass 21 fail 0 todo 0; commit 2 files, +30 -5 (matches record); worktree removed exit 0. (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 … 200 dims checked, 0 mismatches, 283/230 licence/provenance unknown, stockpile 4 ok 0 bad": Confirmed. Re-run in /workspace/scratch/asset-manifest-generator: exit 0, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []. (A "fatal: not a git repository" line appeared on stderr from my shell's cwd handling; the gate's own output and exit were as above.) (3) audio-lead "Pushed 6d58d6b… bot/audio-lead/daily" and "animal-cue-silence-2.test.ts tests 6 pass 6 fail 0" at 4eae610: Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> 6d58d6bc8a0d450822e335421ce8bfc1eb95fe71; `git merge-base --is-ancestor 4eae610 FETCH_HEAD` exit 0; detached worktree at 4eae610, test exit 0, tests 6 pass 6 fail 0; commit 2 files (package.json, the test); audio files in commit 0. Licence side: no audio asset added.
- Provenance: asset read only (test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest campfire row). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate remains UNKNOWN. Manifest delta for asset-manifest-generator: campfire yard cut now (frame*48, 55, 48, 41) -> (28, 57, 32, 28), foot row 84, 6 fps from code. No PNG in the diff (g6 0). Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 3e7cdfc still fails tsc and `npm run build:ci` (changelog.tsx:99, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: 654882891636a7e1b28c35aad973481cba1f49dd bot/art-technical-artist/daily by box clock ~11:3x ET (fast-forward 82526c8..6548828, non-force; `git ls-remote` tip matches). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added 82526c8..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. Record copy not in the pushed tree.

## art-technical-artist daily 2026-12-16 11:36 ET, run 12
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L157-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0 (updated clock-tier-simulator, contract-to-engine-coder, test-suite-runner daily heads); origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (2026-12-13 20:26:41 -0500, CHANGELOG-014, unchanged); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = 6548828 before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 6e38b87ab0f578833f987304093de07bc1a37698f57e3d1d3b83db843d08f2c3 (differs from run 11's 19b6a26b…, same size); main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-11). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 517 ddab06a38774aaf8; DRUIDI_ASSET_MANIFEST.md 598 8112365fe0720d78 (campfire row L320, firepit row L324); VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 208 5aa62f344ca1d9cb; daily/art-technical-artist_DAILY.md 198 2742c51c421106ac (last record run 11, 2026-12-15). Farm Life listing analysis/farm-life-src/ (campfire frame data as recorded runs 9-11; still no campfire rate file). Latest partner records: geometry-socket-checker run 13 (2026-12-16 07:00 ET), asset-manifest-generator run 12 (07:47 ET), audio-lead run 12 (08:22/08:27 ET).
- Slice: ART-SCALE-012, campfire glow anchor derived from the file pivot (the next increment named in run 11)
- Pillar: tile-click world (yard fire readability: the light sits on the fire the file defines); survival (fire as warmth/cooking cue)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily (origin/main already contained). src/game/campfireFrames.ts: new campfirePivotOnYard() maps the file pivot (23,47) pixel centre through the wired cut (sy 55, sw 48, sh 41) and dest (28,57,32,28): canvas (43.667, 84.659), floor y 84 = foot row; new CAMPFIRE_YARD_GLOW {x: round(43.667) = 44, y 78, r 7}. Derived x vs the old literal 44: delta 0, so the arc's visual is unchanged. Glow y 78 and r 7 are kept from code and pinned; their origin is in no pack file (UNKNOWN), so not derived. src/game/draw.ts drawCampfire: `ctx.arc(44, 78, 7, …)` -> `ctx.arc(CAMPFIRE_YARD_GLOW.x, CAMPFIRE_YARD_GLOW.y, CAMPFIRE_YARD_GLOW.r, …)` plus the import (2 lines). src/game/campfireFrames.test.ts: 1 new test (pivot mapping, foot row, glow pin, delta 0, glow inside the drawn fire, drawCampfire reads the constant, no literal arc centre left). Commit (`git -c user.name/-c user.email commit`, identity from prior commit) exit 0 -> 4a5a9f22e1ff1749f754c84579887fcffdb3dc2f (3 files, +38 -2). (A first `git commit` exited 128, no identity; nothing committed.) Rate unchanged (6 fps), campfire pack rate still UNKNOWN. No asset, collision, interaction, navigation or save change. Not visible at https://Xdruidi.grok.me (not deployed; and no pixel change intended).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 10 pass 10 fail 0 (was 9). Mutation probe (drawCampfire arc reverted to literal (44, 78, 7) by sed, restored from copy): exit 1, tests 10 pass 9 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 285 pass 285 fail 0 (src; was 284). `npx eslint` on the 3 files exit 0 (0 errors, 35 warnings; draw.ts now in the lint set, warnings not attributed per line this run). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(99,10) TS1003 and (99,235) TS1382 (origin/main, RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx" (origin/main). Pixel/grid check: sheet 192x96 on the 48-cell grid (192%16 = 0, 96%16 = 0, pinned by the existing "sheet size matches the file" test, pass); no draw-geometry pixel change in this slice (glow centre delta 0). Logs: /workspace/scratch/art-technical-artist/{npmtest,lint,tsc,build}-20261216.log.
- Status: Implemented - unverified   Evidence: commit 4a5a9f2 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 10/10; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 285/285; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:99
- Next increment: ART-LIGHT-013, campfire glow follows cause: tie the glow alpha to the drawn frame (frame 0..3 lit-pixel count read from the file via the test decoder) instead of the free sin(clock*9) flicker, pinned in campfireFrames.test.ts; no rate change, no new asset. Also give geometry-socket-checker the 16-grid ruling it has asked for (record only).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 22 tests, 22 pass, 0 fail, 0 todo" at local 9ce5edf: Confirmed. `git rev-parse --verify 9ce5edf^{commit}` -> 9ce5edfd00368f6dace6da237a87d86b69357dfe in /workspace/scratch/geometry-socket-checker; detached worktree add exit 0; TAP tests 22 pass 22 fail 0 todo 0 (process exit code not captured: my PIPESTATUS echo was escaped); commit 1 file, +20 -1 (matches record); worktree removed exit 0. (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 … 200 dims checked, 0 mismatches, 283/230 licence/provenance unknown, stockpile 4 ok 0 bad" and "package.json test script now lists angel-unref and angel-cell at d9b7a7b": Confirmed. Re-run exit 0: public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; `git show d9b7a7b:package.json` lists angel-cell.test.ts 1x, angel-unref.test.ts 1x. (3) audio-lead "Pushed 5030a4c… bot/audio-lead/daily" and "rooster-cluck.test.ts tests 5 pass 5 fail 0" at 6ef7717: Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> 5030a4c3e766a3c12b7c27a5cf3e0ebd03b4de75; `git merge-base --is-ancestor 6ef7717 FETCH_HEAD` exit 0; detached worktree at 6ef7717, TAP tests 5 pass 5 fail 0 (exit code not captured, same cause); commit 2 files (package.json, the test), +60 -1; audio files in commit 0; worktree removed exit 0. Licence side: no audio asset added.
- Provenance: asset read only (test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest L320). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate and the glow y/r origin remain UNKNOWN. Manifest delta for asset-manifest-generator: campfire yard glow centre (44,78) r 7, x derived from pivot (23,47) -> canvas 43.667 (delta 0), y/r from code; cut/dest/rate unchanged from run 11. No PNG in the diff (g6 0). Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 3e7cdfc still fails tsc and `npm run build:ci` (changelog.tsx:99, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: 4a5a9f22e1ff1749f754c84579887fcffdb3dc2f bot/art-technical-artist/daily 11:35 ET by box clock (fast-forward 6548828..4a5a9f2, non-force; `git ls-remote` tip matches). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added 6548828..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. Record copy not in the pushed tree.
## art-technical-artist daily 2026-12-17 11:29 ET, run 13
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L157-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, missed-window rule, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch origin` exit 0 (main 3e7cdfc..2fe299e; audio-lead, clock-tier-simulator, contract-to-engine-coder, test-suite-runner daily heads moved); origin/main 2fe299e2be43a787e7edb9fb2d3b0c0f0b5dd432 (2026-12-17 02:34:23 -0500, DOCS-009; new: e02f77f CHANGELOG-015, 2fe299e; docs/README.md, src/routes/changelog.tsx and 1 more file, 3 files +22 -7); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = 4a5a9f2 before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 fd50d0f6aaf90033301ffabb98aace62491f653d866338fa3b54e881f16c2a69 (differs from run 12's 6e38b87a…, same size); main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-12). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 533 f52c53abbf8eb7db; DRUIDI_ASSET_MANIFEST.md 607 7406cd7d26f1dc35; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 214 759015aaf13db0f1; daily/art-technical-artist_DAILY.md 214 5097fe94c8dced7e (last record run 12, 2026-12-16). Farm Life listing analysis/farm-life-src/Farm Life (14 entries; campfire sheet as recorded runs 9-12; still no campfire rate file). Latest partner records: geometry-socket-checker run 14 (2026-12-17 07:05 ET), asset-manifest-generator run 13 (07:40 ET), audio-lead run 13 (08:24 ET).
- Slice: ART-LIGHT-013, campfire glow follows cause (the next increment named in run 12)
- Pillar: survival (the fire's light now pulses with the flame actually drawn, a warmth/cooking cue with a real cause); tile-click world (yard fire readability)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily. First `git -c user.name/-c user.email merge --no-edit origin/main` exit 0 -> merge commit 9f7869951ece3e239563380b6bfe0eb509c96518 (brings in e02f77f, 2fe299e; non-force, no conflicts). Lit-pixel count per lit cell read from public/game/fx/campfire.png (Pillow, alpha > 0, 48x48 cells in row 1; size 192x96): frame 0 641, frame 1 638, frame 2 638, frame 3 640. src/game/campfireFrames.ts: new CAMPFIRE_LIT_PIXELS [641,638,638,640], CAMPFIRE_GLOW_ALPHA_MIN 0.05 / MAX 0.09 (the old flicker's range 0.05 + 0..1 * 0.04, kept) and campfireGlowAlpha(frame) mapping the count linearly onto that range: frame 0 0.09, frame 1 0.05, frame 2 0.05, frame 3 0.0767. src/game/draw.ts drawCampfire: removed `const flick = 0.5 + 0.5 * Math.sin(clock * 9)`; fill alpha now `campfireGlowAlpha(frame)` (frame = the frame being drawn), import updated (3 lines changed). Player-visible effect once deployed: the yard glow no longer pulses on its own sine clock; it steps with the drawn flame at 6 fps, brightest on the tallest frame. src/game/campfireFrames.test.ts: 1 new test (counts re-read from the PNG via the test decoder and must equal CAMPFIRE_LIT_PIXELS; alpha in range; max count -> max alpha, min count -> min alpha; wraps at frame 4; drawCampfire calls campfireGlowAlpha(frame); no Math.sin left in drawCampfire). Script /workspace/scratch/art-technical-artist/slice-20261217.sh. Commit exit 0 -> d67dbc0fa4a18cd73083678b620f325d545bcfb7 (3 files, +39 -3). Glow centre (44,78) and radius 7 unchanged; rate unchanged (6 fps), campfire pack rate still UNKNOWN. No asset, collision, interaction, navigation or save change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 11 pass 11 fail 0 (was 10). Mutation probe (drawCampfire alpha replaced by literal 0.07 via sed, restored from copy): exit 1, tests 11 pass 10 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 286 pass 286 fail 0 (src; was 285). `npx eslint` on the 3 files exit 0 (0 errors, 35 warnings, same count as run 12). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(108,10) TS1003 and (108,235) TS1382; with my diff stashed the count is also 2 (origin/main, RISK-AMG-MAIN-TSC-001). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx: SyntaxError: Unexpected token (108:9)" (origin/main). Pixel/grid check: sheet 192x96 on the 48-cell grid (192%16 = 0, 96%16 = 0, existing "sheet size matches the file" test pass); no sprite geometry change (cut/dest/glow centre untouched); lit counts pinned to the file. Logs: /workspace/scratch/art-technical-artist/{npmtest,lint,tsc,build}-20261217.log.
- Status: Implemented - unverified   Evidence: commit d67dbc0 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 11/11; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 286/286; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:108
- Next increment: ART-LIGHT-014, night/day glow cause: scale the campfire glow alpha range by the existing time-of-day darkness the renderer already computes (read from draw.ts, not restated), so the fire reads brighter at night and near-invisible at noon, pinned in campfireFrames.test.ts; no new asset, no rate change. Also review asset-manifest-generator's 7 lane commits on amg/lane-20261217 (head 585adac), which that lane asked for.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "geometry.test.ts exit 0, 23 tests, 23 pass, 0 fail, 0 todo" at local ee5f634, "1 file, +25": Confirmed. `git rev-parse --verify ee5f634^{commit}` exit 0 -> ee5f6345724d893daa0c4d15b945bf3a8533c2af in /workspace/scratch/geometry-socket-checker; detached worktree add exit 0; TAP exit 0, tests 23 pass 23 fail 0 todo 0; commit 1 file, +25; worktree removed exit 0. (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 (311 files vs 314 rows, 1 unlisted, 4 no-file, 200 dims checked, 0 mismatches, stockpile 4/4 ok)" and "cherry-pick … 7 commits, head 585adac" on amg/lane-20261217: Confirmed. Re-run in /workspace/scratch/asset-manifest-generator exit 0: ref 2fe299e, public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; `git rev-parse amg/lane-20261217` 585adacfaea510039c87ad78fe5ab3018518f2d4, `git rev-list --count 2fe299e..amg/lane-20261217` 7, 2fe299e is ancestor (exit 0). (3) audio-lead "Pushed a55cb4ef… bot/audio-lead/daily" and "cow-moo.test.ts exit 0: tests 6 pass 6 fail 0" at 9451e86: Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> a55cb4ef3a377b10cabe33c3fd0340b208b1d4d7; `git merge-base --is-ancestor 9451e86… FETCH_HEAD` exit 0; detached worktree at 9451e86, TAP exit 0, tests 6 pass 6 fail 0; commit 2 files, +69 -1; audio files in commit 0 (licence side: no audio asset added); worktree removed exit 0.
- Provenance: asset read only (Pillow and the test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest campfire row). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate and the glow y/r origin remain UNKNOWN. Manifest delta for asset-manifest-generator: campfire lit-pixel counts per lit frame 641/638/638/640 (alpha > 0); yard glow alpha now frame-driven 0.05..0.09; centre/radius/cut/dest/rate unchanged. No PNG in the diff. Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 2fe299e still fails tsc and `npm run build:ci` (changelog.tsx:108, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: be535e73f3238cd4c637e0d10ff15a5077592290 bot/art-technical-artist/daily 11:29 ET by box clock (fast-forward 4a5a9f2..be535e7, non-force; includes merge 9f78699 of origin/main, slice d67dbc0, record commit). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added 4a5a9f2..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This Pushed line is not in the pushed tree.
## art-technical-artist daily 2026-12-18 11:37 ET, run 14
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L155-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, missed-window rule, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch --all --prune` exit 0 (main 2fe299e..8670ec3; audio-lead, clock-tier-simulator, contract-to-engine-coder, test-suite-runner daily heads moved); origin/main 8670ec3b41d43c5dee4c903afa7fd3b619f8fbf5 (PROCESS-009; new: e3441e8 CHANGELOG-016, 8670ec3; docs/DRUIDI_BOT_CONTRACT.md, src/routes/changelog.tsx, 2 files +16 -2); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = be535e73f3238cd4c637e0d10ff15a5077592290 before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 017070b91c1a8678c7281a5bb4254d098b285efd5c1713bd4404485de834231e; main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-13). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 549 7e25faf419f2b0f8; DRUIDI_ASSET_MANIFEST.md 618 bb300be7d3279112; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 221 687c2d62553dc6d4; daily/art-technical-artist_DAILY.md 230 609228d1e7532b8e (last record run 13, 2026-12-17). Farm Life listing /workspace/druidi/analysis/farm-life-src/Farm Life (14 entries; campfire sheet unchanged; still no campfire rate file). Latest partner records: geometry-socket-checker run 15 (2026-12-18 07:11 ET), asset-manifest-generator run 14 (2026-12-18 07:49 ET), audio-lead run 14 (2026-12-18 08:26 ET).
- Slice: ART-LIGHT-014, night/day glow cause (the next increment named in run 13)
- Pillar: survival (cook-fire warmth/light cue reads clearly at night and stays unobtrusive at noon); tile-click world (yard readability across the day-night cycle)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily. First `git -c user.name="art-technical-artist" -c user.email="art-technical-artist@druidi.local" merge --no-edit origin/main` exit 0 -> merge commit 9f1c2599cf24b73203ccd49b6fdd8ac264be5bea (brings in e3441e8, 8670ec3; non-force, no conflicts). src/game/campfireFrames.ts (+13): added CAMPFIRE_SKY_WASH_MAX = 0.62 (pinned to draw.ts skyWash night cap), CAMPFIRE_GLOW_DAY_SCALE = 0.25, CAMPFIRE_GLOW_NIGHT_SCALE = 2.5, and campfireDayNightScale(washAlpha) clamping washAlpha/0.62 to [0,1] and mapping linearly onto 0.25..2.5. src/game/draw.ts (+6 -6): imported campfireDayNightScale; drawCampfire(ctx, sheet, clock, washAlpha = 0) now multiplies campfireGlowAlpha(frame) by campfireDayNightScale(washAlpha); hoisted `const wash = skyWash(s.time)` once above the yard draw calls and passed `wash?.alpha ?? 0` to both drawCampfire call sites (reading draw.ts's existing time-of-day wash, not restating it). Player-visible effect once deployed: at noon (washAlpha 0) the fire's additive halo dims to 0.0125..0.0225 (near-invisible); at dusk (0.28) it rises smoothly; at full night (0.62) it brightens to 0.125..0.225 while still stepping with the drawn frame's lit-pixel count. src/game/campfireFrames.test.ts (+25): 1 new test pinning CAMPFIRE_SKY_WASH_MAX to draw.ts skyWash's Math.min cap, day/dusk/night scales, clamping, noon < 0.03 and night bounded <= 0.25 for all 4 lit frames, and both drawCampfire call sites passing wash?.alpha ?? 0. Commit exit 0 -> d2c56d83378afa4d3f04d523beb9e0f2208cfe64 (3 files, +44 -6). Glow centre (44,78), radius 7, cut/dest, and rate (6 fps; campfire pack rate still UNKNOWN) unchanged. No asset, collision, interaction, navigation, or save change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 12 pass 12 fail 0 (was 11). Mutation probe (campfireDayNightScale(washAlpha) replaced with 1 in draw.ts via sed, restored from copy): exit 1, tests 12 pass 11 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 287 pass 287 fail 0 (src; was 286). `npx eslint src/game/campfireFrames.ts src/game/campfireFrames.test.ts src/game/draw.ts` exit 0 (0 errors, 35 warnings, unchanged). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(121,10) TS1003 and (121,235) TS1382 (origin/main 8670ec3, RISK-AMG-MAIN-TSC-001, shifted from line 108 by e3441e8). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx: SyntaxError: Unexpected token (121:9)" (origin/main). Pixel/grid check (Pillow): public/game/fx/campfire.png 192x96, 192%16 = 0, 96%16 = 0; lit_counts [641, 638, 638, 640]; no sprite geometry change. Logs: /workspace/scratch/art-technical-artist/{tap,npmtest,lint,tsc,build}-20261218.log.
- Status: Implemented - unverified   Evidence: commit d2c56d8 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 12/12; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 287/287; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:121
- Next increment: ART-LIGHT-015, weather/wetness glow cause: damp the campfire yard glow alpha slightly when rain/storm or high ground wetness (s.weather / s.wet already in GameState, read in draw.ts) is active, pinned in campfireFrames.test.ts; no new asset, no rate change. Also complete visual review of asset-manifest-generator's 8 lane commits on amg/lane-20261218 (head 98430f3).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "local commit 23a1cff … geometry.test.ts (+34, test only) … exit 0, 25 tests, 24 pass, 0 fail, 1 todo": Confirmed. `git rev-parse --verify 23a1cff^{commit}` -> 23a1cfff6f0317113552b99accca98d10ec31a20 in /workspace/scratch/geometry-socket-checker (1 file, +34); detached worktree TAP exit 0, tests 25 pass 24 fail 0 todo 1; worktree removed. (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 (311 public files vs 314 rows, 1 unlisted, 4 no-file, 200 dims checked, 0 mismatches, 283/230 licence/source unknown, stockpile 4 ok 0 bad)", "amg/lane-20261218 … 98430f3 (8 lane commits on 8670ec3)", and "manifest-public-files.test.ts exit 0, tests 3 pass 3 fail 0": Confirmed. Re-run in /workspace/scratch/asset-manifest-generator exit 0: ref 8670ec3b41d43c5dee4c903afa7fd3b619f8fbf5, public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; `git rev-parse amg/lane-20261218` = 98430f37f845ee560956c172938986167dcf080d, count 8, 8670ec3 ancestor exit 0; detached worktree TAP exit 0, tests 3 pass 3 fail 0; worktree removed. (3) audio-lead "Pushed c766d561… bot/audio-lead/daily", slice commit f423934 ("cat-cry.test.ts … exit 0: tests 6 pass 6 fail 0"), licence side ("no audio file added"): Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> c766d5612aca9e62705e745dfdf2521b17ac29fe; f423934e2867e427d771d854a021ad340481fc88 is ancestor (exit 0), 2 files +114 -1, audio files in commit 0; detached worktree TAP exit 0, tests 6 pass 6 fail 0; worktree removed.
- Provenance: asset read only (Pillow and the test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest campfire row). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate and the glow y/r origin remain UNKNOWN. Manifest delta for asset-manifest-generator: campfire yard glow alpha now scales with draw.ts skyWash(s.time) darkness (0.25x at noon -> 0.0125..0.0225; 2.5x at night wash 0.62 -> 0.125..0.225); lit-pixel counts 641/638/638/640, centre (44,78), radius 7, cut/dest, and rate (6 fps) unchanged. No PNG in the diff. Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 8670ec3 still fails tsc and `npm run build:ci` (changelog.tsx:121, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: acb03341c001185ee96d39cd2a49490c5242315d bot/art-technical-artist/daily 11:37 ET by box clock (fast-forward be535e7..acb0334, non-force; includes merge 9f1c259 of origin/main, slice d2c56d8, record commit; ls-remote confirms tip). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added be535e7..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This Pushed line is not in the pushed tree.
## art-technical-artist daily 2026-12-19 11:31 ET, run 15
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L155-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, missed-window rule, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch --all --prune` exit 0 (main 8670ec3..171b8a1; audio-lead, clock-tier-simulator, contract-to-engine-coder, test-suite-runner daily heads moved); origin/main 171b8a1784b9702240e530d2d6a5d03d12491649 (PROCESS-010; docs/DRUIDI_BOT_CONTRACT.md, 1 file +3 -2); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = acb03341c001185ee96d39cd2a49490c5242315d before work. Live https://Xdruidi.grok.me: curl exit 0, HTML 4543 bytes sha256 a7f09270a9dbe47db2657a6a3243b24e3c54593924ddac67177081a238773b68; main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-14). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 563 d0ecbc5bd4777694; DRUIDI_ASSET_MANIFEST.md 629 f9baff9c14821833; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 228 c1efefc6bbff8eb1; daily/art-technical-artist_DAILY.md 244 b1413776b218f459 (last record run 14, 2026-12-18). Farm Life listing /workspace/druidi/analysis/farm-life-src/Farm Life (14 entries; campfire sheet unchanged; still no campfire rate file). Latest partner records: geometry-socket-checker run 16 (2026-12-19 07:03 ET), asset-manifest-generator run 15 (2026-12-19 07:43 ET), audio-lead run 15 (2026-12-19 08:23 ET).
- Slice: ART-LIGHT-015, weather/wetness glow cause (the next increment named in run 14)
- Pillar: survival (cook-fire warmth/light cue responds visibly to rain, storm, and damp ground); tile-click world (weather readability across the yard)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily. First `git -c user.name="art-technical-artist" -c user.email="art-technical-artist@druidi.local" merge --no-edit origin/main` exit 0 -> merge commit a8a483475c2c937ca0372d97a1f976c0b7935000 (brings in 171b8a1; non-force, no conflicts). src/game/campfireFrames.ts (+17): added CAMPFIRE_WET_DAMP_MAX = 0.15, CAMPFIRE_WEATHER_SCALE = { clear: 1, rain: 0.85, storm: 0.7 } (pinned to content.ts Sky union), CAMPFIRE_WEATHER_DAMP_FLOOR = 0.55, CampfireWeather type, and campfireWeatherScale(weather, wet) clamping wet to [0,1] (non-finite -> 0) and combining skyFactor * (1 - wet * 0.15) with floor 0.55. src/game/draw.ts (+5 -5): imported campfireWeatherScale and CampfireWeather; drawCampfire(ctx, sheet, clock, washAlpha = 0, weather = "clear", wet = 0) multiplies campfireGlowAlpha(frame) * campfireDayNightScale(washAlpha) * campfireWeatherScale(weather, wet); both drawCampfire call sites pass s.weather and s.wet from GameState (reading existing state, never restating it). Player-visible effect once deployed: clear dry yard keeps exact ART-LIGHT-014 parity (1.0x); rain damps the halo to 0.85x (0.7225x when soaked) and storm to 0.70x (0.595x when soaked), keeping a lit night fire readable (0.074..0.134) while clearly reflecting wet weather. src/game/campfireFrames.test.ts (+37 -1): relaxed ART-LIGHT-014 call-site regex to accept trailing weather/wet args and added ART-LIGHT-015 test pinning Sky union keys, dry/soaked/rain/storm scales, clamping, monotonicity, storm-night readability bounds, and both drawCampfire call sites passing s.weather and s.wet. Commit exit 0 -> ab70a5c648d305ee3ac0e0d884e5bca4c69a4147 (3 files, +59 -6). Glow centre (44,78), radius 7, cut/dest, and rate (6 fps; campfire pack rate still UNKNOWN) unchanged. No asset, collision, interaction, navigation, or save change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 13 pass 13 fail 0 (was 12). Mutation probe (campfireWeatherScale(weather, wet) replaced with 1 in draw.ts via sed, restored from copy): exit 1, tests 13 pass 12 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 288 pass 288 fail 0 (src; was 287). `npx eslint src/game/campfireFrames.ts src/game/campfireFrames.test.ts src/game/draw.ts` exit 0 (0 errors, 35 warnings, unchanged). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(121,10) TS1003 and (121,235) TS1382 (origin/main 171b8a1, RISK-AMG-MAIN-TSC-001; 0 errors in our files). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx: SyntaxError: Unexpected token (121:9)" (origin/main). Pixel/grid check (Pillow): public/game/fx/campfire.png 192x96, 192%16 = 0, 96%16 = 0; lit_counts [641, 638, 638, 640]; no sprite geometry change. Logs: /workspace/scratch/art-technical-artist/{tap,npmtest,lint,tsc,build}-20261219.log.
- Status: Implemented - unverified   Evidence: commit ab70a5c on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 13/13; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 288/288; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:121
- Next increment: ART-LIGHT-016, campfire warm-rim / wet-ground contrast check or pixel-grid audit of yard/crop-bed overlay props in draw.ts (checking integer placement and weather readability, no new asset, no rate change). Also complete visual review of asset-manifest-generator's 9 lane commits on amg/lane-20261219 (head 31969f0).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "local commit 6993286 … geometry.test.ts … exit 0: 26 tests, 25 pass, 0 fail, 1 todo" and "check-20261206.py exit 0: 559 checked, 387 pass, 107 fail, 65 unknown": Confirmed. `git rev-parse --verify 6993286^{commit}` -> 6993286ba0f96bfa37db4cc9eebd19805bf37d02 in /workspace/scratch/geometry-socket-checker (1 file, +48); detached worktree TAP exit 0, tests 26 pass 25 fail 0 todo 1; worktree removed; check-20261206.py exit 0: 559 Counter({'PASS': 387, 'FAIL': 107, 'UNKNOWN': 65}). (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 (311 public files vs 314 rows, 1 unlisted, 4 no-file, 200 dims checked, 0 mismatches, 283/230 licence/source unknown, stockpile 4 ok 0 bad)", "amg/lane-20261219 … 31969f0 (9 lane commits on 171b8a1)", and "manifest-png-dims.test.ts exit 0, tests 2 pass 2 fail 0": Confirmed. Re-run in /workspace/scratch/asset-manifest-generator exit 0: ref 171b8a1784b9702240e530d2d6a5d03d12491649, public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; `git rev-parse amg/lane-20261219` = 31969f002bd461b13b5cf7676d0bd52daccdce26, count 9, 171b8a1 ancestor exit 0; detached worktree TAP exit 0, tests 2 pass 2 fail 0; worktree removed. (3) audio-lead "Pushed dd3392d9… bot/audio-lead/daily", slice commit 78384d0 ("goat-bleat.test.ts … exit 0: tests 6 pass 6 fail 0"), licence side ("no audio file added"): Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> dd3392d9b1118177771e8688bd9e271b157b10a0; 78384d07c6a35801abdc87badc58a3eba96142cf is ancestor (exit 0), 2 files +82 -1, audio files in commit 0; detached worktree TAP exit 0, tests 6 pass 6 fail 0; worktree removed.
- Provenance: asset read only (Pillow and the test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest campfire row). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate and the glow y/r origin remain UNKNOWN. Manifest delta for asset-manifest-generator: campfire yard glow alpha now also scales with s.weather (clear 1.0x, rain 0.85x, storm 0.70x) and s.wet (up to -15%, floor 0.55x) on top of draw.ts skyWash(s.time) darkness; lit-pixel counts 641/638/638/640, centre (44,78), radius 7, cut/dest, and rate (6 fps) unchanged. No PNG in the diff. Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main 171b8a1 still fails tsc and `npm run build:ci` (changelog.tsx:121, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: 8c9406c4f8cb14212d35f752f9f5356bf34b2c65 bot/art-technical-artist/daily 11:31 ET by box clock (fast-forward acb0334..8c9406c, non-force; includes merge a8a4834 of origin/main, slice ab70a5c, record commit; ls-remote confirms tip). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added acb0334..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This Pushed line is not in the pushed tree.
## art-technical-artist daily 2026-12-20 11:39 ET, run 16
- Window: slot 11:25, grace to 12:24
- Inputs read: `git show cos/doc-copy-fixes-20261203:docs/DRUIDI_BOT_CONTRACT.md` in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L155-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, missed-window rule, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo: `git fetch --all --prune` exit 0; origin/main aac66726d7bb24dcd65cfa993e163426bd26bb2e (CHANGELOG-017; src/routes/changelog.tsx, 1 file +13); `git branch -r | wc -l` 37; origin/bot/art-technical-artist/daily = HEAD = 8c9406c4f8cb14212d35f752f9f5356bf34b2c65 before work. Live https://Xdruidi.grok.me: HTTP 200, HTML 4543 bytes sha256 eaf5836bcacaec50c4bb6f8eecf73b1e0ed7c376e5206ed678fbe1e69de581f1; main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-15). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 578 c94654a29364a87d; DRUIDI_ASSET_MANIFEST.md 640 c5059a83d027ecf6; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 234 5f3e263bbd45938f; daily/art-technical-artist_DAILY.md 259 04e10ed153590214 (last record run 15, 2026-12-19). Farm Life listing /workspace/druidi/analysis/farm-life-src/Farm Life (14 entries; campfire sheet unchanged; still no campfire rate file). Latest partner records: geometry-socket-checker run 17 (2026-12-20 07:05 ET), asset-manifest-generator run 16 (2026-12-20 07:46 ET), audio-lead run 16 (2026-12-20 08:21 ET).
- Slice: ART-LIGHT-016, campfire warm ground rim and wet-ground specular contrast (the next increment named in run 15)
- Pillar: survival (hearth warmth and wet-vs-dry ground material response around the cook-fire); tile-click world (integer pixel-stepped ground light pool anchored to the file-derived campfire foot row)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily. First `git -c user.name="art-technical-artist" -c user.email="art-technical-artist@druidi.local" merge --no-edit origin/main` exit 0 -> merge commit f56af94b5084f4dc5b886fc91d887b9fcbee1007 (brings in aac6672; non-force, no conflicts). src/game/campfireFrames.ts (+29): added CAMPFIRE_GROUND_RIM = { x: CAMPFIRE_YARD_GLOW.x (44), y: CAMPFIRE_YARD_FOOT_ROW (84), rx: 12, ry: 4 }, CAMPFIRE_RIM_DRY_RATIO = 0.45, CAMPFIRE_RIM_WET_BOOST = 0.5, and campfireGroundRimAlpha(frame, washAlpha, weather, wet) combining base halo alpha * 0.45 * (1 + clamp01(wet) * 0.5). src/game/draw.ts (+10 -1): imported CAMPFIRE_GROUND_RIM and campfireGroundRimAlpha; drawCampfire now draws the integer pixel-stepped warm ground rim via fillOval(ctx, CAMPFIRE_GROUND_RIM.x, CAMPFIRE_GROUND_RIM.y, CAMPFIRE_GROUND_RIM.rx, CAMPFIRE_GROUND_RIM.ry, rgba(255, 132, 42, campfireGroundRimAlpha(frame, washAlpha, weather, wet))) inside the existing additive block before the flame halo. Player-visible effect once deployed: dry soil gets a subtle matte hearth pool (0.010 at noon, 0.101 at night frame 0) while wet ground reflects firelight warmer (0.129 wet clear night, 1.275x vs dry under the same sky; 0.090 soaked storm night vs 0.071 dry storm night), giving clear wet-vs-dry material contrast with zero sub-pixel smoothing. src/game/campfireFrames.test.ts (+36): added ART-LIGHT-016 test pinning integer rim geometry (x=44, y=84, rx=12, ry=4 inside yard dest), noon/night bounds, 1.275x wet/dry clear contrast, storm-night readability, clamping, and drawCampfire fillOval wiring. Commit exit 0 -> 83a05c299763b695168a50f0c45e6113e07053e5 (3 files, +74 -1). Glow centre (44,78), radius 7, cut/dest, and rate (6 fps; campfire pack rate still UNKNOWN) unchanged. No asset, collision, interaction, navigation, or save change. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: `node --experimental-strip-types --test --test-reporter=tap src/game/campfireFrames.test.ts` exit 0, tests 14 pass 14 fail 0 (was 13). Mutation probe (campfireGroundRimAlpha(frame, washAlpha, weather, wet) replaced with 0 in draw.ts via sed, restored from copy): exit 1, tests 14 pass 13 fail 1 as intended. `npm test` exit 0: tests 195 pass 195 fail 0 (scripts) and tests 289 pass 289 fail 0 (src; was 288). `npx eslint src/game/campfireFrames.ts src/game/campfireFrames.test.ts src/game/draw.ts` exit 0 (0 errors, 35 warnings, unchanged). `npx tsc --noEmit` exit 2, 2 errors, both src/routes/changelog.tsx(134,10) TS1003 and (134,235) TS1382 (origin/main aac6672, RISK-AMG-MAIN-TSC-001; 0 errors in our files). `npm run build:ci` exit 1, "Error transforming route file …changelog.tsx: SyntaxError: Unexpected token (134:9)" (origin/main). Pixel/grid check (Pillow): public/game/fx/campfire.png 192x96, 192%16 = 0, 96%16 = 0; lit_counts [641, 638, 638, 640]; fillOval rim spans 7 integer rows (y 81..87, x 32..56); no sprite geometry change. Logs: /workspace/scratch/art-technical-artist/{tap,npmtest,lint,tsc,build}-20261220.log.
- Status: Implemented - unverified   Evidence: commit 83a05c2 on bot/art-technical-artist/daily; campfireFrames.test.ts exit 0, 14/14; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 289/289; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:134
- Next increment: ART-GRID-017, pixel-grid audit of yard/crop-bed overlay props in draw.ts (checking integer placement and weather readability, no new asset, no rate change), plus visual review of asset-manifest-generator's 10 lane commits on amg/lane-20261220 (head e0233be).
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker "local commit 9b3c3f2 … geometry.test.ts … exit 0: 27 tests, 26 pass, 0 fail, 1 todo": Confirmed. `git rev-parse --verify 9b3c3f2^{commit}` -> 9b3c3f20b1acfa5dbf30e3bc9e9bed619e111106 in /workspace/scratch/geometry-socket-checker (1 file, +64); detached worktree TAP exit 0, tests 27 pass 26 fail 0 todo 1; worktree removed. (2) asset-manifest-generator "`python3 daily_gate.py origin/main` exit 0 (311 public files vs 314 rows, 1 unlisted, 4 no-file, 200 dims checked, 0 mismatches, 283/230 licence/source unknown, stockpile 4 ok 0 bad)", "amg/lane-20261220 … e0233be (10 lane commits on aac6672)", and "manifest-sha256.test.ts exit 0, tests 2 pass 2 fail 0": Confirmed. Re-run in /workspace/scratch/asset-manifest-generator exit 0: ref aac66726d7bb24dcd65cfa993e163426bd26bb2e, public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; `git rev-parse amg/lane-20261220` = e0233bea301f5fae7b83a8d705759d1d9bcadbac, count 10, aac6672 ancestor exit 0; detached worktree TAP exit 0, tests 2 pass 2 fail 0; worktree removed. (3) audio-lead "Pushed 1c5f8994… bot/audio-lead/daily", slice commit f689a7a ("birdsong-cues.test.ts … exit 0: tests 6 pass 6 fail 0"), licence side ("no audio file added"): Confirmed. `git ls-remote origin refs/heads/bot/audio-lead/daily` -> 1c5f899437b75e112bebec79fc08f627cea81ba5; f689a7aeee5d123ef69367a3108a99a046d9be0a is ancestor (exit 0), 2 files +237 -1, audio files in commit 0; detached worktree TAP exit 0, tests 6 pass 6 fail 0; worktree removed.
- Provenance: asset read only (Pillow and the test decoder; not modified, not copied): public/game/fx/campfire.png, verified (Farm Life by sophi-x-x, byte-identical to pack Campfire/Campfire animation.png per manifest campfire row). Credited-unverified: none. Owner custom: none. Unknown: none touched; campfire pack frame rate and the glow y/r origin remain UNKNOWN. Manifest delta for asset-manifest-generator: drawCampfire now adds an integer pixel-stepped warm ground rim (fillOval at (44,84) rx 12 ry 4, anchored to pivot-derived x and wired foot row y=84) scaling with frame/time/weather and wet-ground specular boost (1.5x at wet=1, net 1.275x vs dry under the same sky); lit-pixel counts 641/638/638/640, halo centre (44,78), radius 7, cut/dest, and rate (6 fps) unchanged. No PNG in the diff. Credit: sophi-x-x.
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main aac6672 still fails tsc and `npm run build:ci` (changelog.tsx:134, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
- Pushed: 0f230de904935730ddc4056f2c157748c23782b6 bot/art-technical-artist/daily 11:39 ET by box clock (fast-forward 8c9406c..0f230de, non-force; includes merge f56af94 of origin/main, slice 83a05c2, record commit; ls-remote confirms tip). Guards: (1) `git merge-base --is-ancestor 83ce135 HEAD` exit 128 (object absent) PASS; (2) `git rev-list --objects HEAD | grep -c ^2bd98464` = 0 PASS; (3) token doc in tree = 0 PASS (not opened); (4) secret-pattern lines added 8c9406c..HEAD = 0 PASS; (5) non-force, not main; (6) PNG/audio/pack files in diff vs origin/main = 0 PASS. Not a deploy; no PR opened. This Pushed line is not in the pushed tree.
## art-technical-artist daily 2026-12-21 11:34 ET, run 17
- Window: slot 11:25, grace to 12:24
- Inputs read:  in /workspace/druidi-repo (branch tip 092b219eb519c1169a64d9c9dab970014c98b74a): 157 lines, sha256 5c691424bc5e214a830b82f3056742f4b839335847996c3bddbc0d7b72cb3317; /workspace/druidi/docs/DRUIDI_BOT_CONTRACT.md 220 lines (sha256/16 e4075049ea22e3e1, unchanged), appended sections L155-220 read (Dec 4 hard constraint, daily game development, multi-year horizon, missed-window rule, boundary 11, Amendment 3/3a). Clone /workspace/scratch/art-technical-artist/repo:  exit 0; origin/main aac66726d7bb24dcd65cfa993e163426bd26bb2e (CHANGELOG-017, already merged via f56af94); 37 37; origin/bot/art-technical-artist/daily = HEAD = 0f230de904935730ddc4056f2c157748c23782b6 before work. Live https://Xdruidi.grok.me: HTTP 200, HTML 4543 bytes sha256 04c880be1dea2098bca7f25073945bb148ecc0f8633f18eda5eebb9ca9143f9b; main bundle /assets/index-BbO0e1p3.js 431982 bytes sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18 (same bundle as runs 10-16). Docs (lines, sha256/16, before append): DRUIDI_ASSET_USAGE.md 593 b453f6752674526a; DRUIDI_ASSET_MANIFEST.md 649 ba633a822f0e29ba; VISUAL_STYLE_GUIDE.md 120 4a12aed8b0e1f20c; DRUIDI_RISK_REGISTER.md 241 c15da05b2de6dc37; daily/art-technical-artist_DAILY.md 274 a06ab0c29ca1321f (last record run 16, 2026-12-20). Farm Life listing /workspace/druidi/analysis/farm-life-src/Farm Life (77 files total under farm-life-src; unchanged). Latest partner records: geometry-socket-checker run 18 (2026-12-21 07:04 ET), asset-manifest-generator run 17 (2026-12-21 07:41 ET), audio-lead run 17 (2026-12-21 08:25 ET).
- Slice: ART-GRID-017, crop-bed integer pixel alignment and wet-vs-dry tilled soil material response (from run 16's next increment: pixel-grid audit of yard/crop-bed overlay props in draw.ts for integer placement and weather readability)
- Pillar: survival (readable wet-vs-dry tilled soil material response from hand watering and rain); tile-click world (integer pixel-grid alignment for crop-bed soil rects and watered-crop droplet overlays)
- Work done: in /workspace/scratch/art-technical-artist/repo on local branch bot/art-technical-artist/daily (origin/main aac6672 already merged at f56af94). Audit of BEDS in src/game/content.ts and drawPlotSoil/drawPlotCrop/drawWorld in src/game/draw.ts found two presentation defects: (a) odd-height beds bed-w (h=29) and bed-c (h=29) give half-pixel centre y=135.5, so drawWorld's watered-crop droplet  drew at fractional y=128.5/129.5 (sub-pixel blur); (b) drawPlotSoil rendered tilled soil identically whether dry, rain-wet, or hand-watered. Added src/game/plotSoil.ts (+59): pure helpers  (integer soil rect matching BEDS x0/y0/w/h),  (0 dry, 0..0.18 rain-only, 0.22..0.30 hand-watered), and  (strictly integer x/y with 1px bob). Updated src/game/draw.ts (+12 -12): drawPlotSoil accepts , uses , and applies a clipped integer warm dark-loam tint () when ; drawPlotCrop shares ; drawWorld passes  to drawPlotSoil and renders the watered droplet at integer . Added src/game/plotSoil.test.ts (+101, 5 tests) and wired it into package.json "test" (+1 -1). Commit exit 0 -> a591cb47ee82e4f49d198946676fbda2798aa95d (4 files, +173 -13). Also visually reviewed asset-manifest-generator's amg/lane-20261221 (11 commits on aac6672, head 99e1985): test/manifest guards only, 0 art/render changes, no art-gate defect. No PNG, scale, rate, collision, interaction, navigation, or save change; flowers.png (ON HOLD) untouched. Not visible at https://Xdruidi.grok.me (not deployed).
- Tests: TAP version 13
# Subtest: ART-GRID-017: tilled soil and crop sheets sit on the 16x16 lattice
ok 1 - ART-GRID-017: tilled soil and crop sheets sit on the 16x16 lattice
  ---
  duration_ms: 1.776298
  type: 'test'
  ...
# Subtest: ART-GRID-017: plotRect returns exact integer BEDS rectangles even for odd-height beds
ok 2 - ART-GRID-017: plotRect returns exact integer BEDS rectangles even for odd-height beds
  ---
  duration_ms: 0.381079
  type: 'test'
  ...
# Subtest: ART-GRID-017: plotWateredDropPos stays on integer pixels across odd-height beds
ok 3 - ART-GRID-017: plotWateredDropPos stays on integer pixels across odd-height beds
  ---
  duration_ms: 0.326824
  type: 'test'
  ...
# Subtest: ART-GRID-017: plotSoilWetAlpha separates dry, rain-wet, and hand-watered soil cleanly
ok 4 - ART-GRID-017: plotSoilWetAlpha separates dry, rain-wet, and hand-watered soil cleanly
  ---
  duration_ms: 0.219488
  type: 'test'
  ...
# Subtest: ART-GRID-017: draw.ts wires plotRect, plotSoilWetAlpha, and integer plotWateredDropPos
ok 5 - ART-GRID-017: draw.ts wires plotRect, plotSoilWetAlpha, and integer plotWateredDropPos
  ---
  duration_ms: 1.254341
  type: 'test'
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 143.845305 exit 0, tests 5 pass 5 fail 0. Mutation probe ( replaced with 0 in draw.ts via sed, restored from copy): exit 1, tests 5 pass 4 fail 1 as intended. 
> test
> node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/app-data/readiness-schedule.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/sign-in-gate.test.ts src/game/logic.test.ts src/game/modding.test.ts src/game/birdsong.test.ts src/game/tiles.test.ts src/game/house.test.ts src/game/audio.test.ts src/lib/sentry/options.test.ts src/game/save.test.ts src/game/anim.test.ts src/game/save.migration.test.ts src/game/errorLog.test.ts src/game/telemetry.test.ts src/game/spriteFit.test.ts src/game/stationCuts.test.ts src/game/gridRuling.test.ts src/game/offLattice.test.ts src/game/blitScale.test.ts src/game/drawImageScale.test.ts src/game/drawImageStretch.test.ts src/game/campfireFrames.test.ts src/game/plotSoil.test.ts

✔ non-canvas app with no custom card gets a soft BRAND NOTE (utility exception) (2.443682ms)
✔ non-canvas app with a compliant card is silent (1.759571ms)
✔ card file without site.json card=custom warns (1.206321ms)
✔ card file with missing site.json warns for card=custom (1.097189ms)
✔ card file with invalid site.json warns for card=custom (0.867186ms)
✔ oversized card warns for non-canvas apps too (1.34888ms)
✔ canvas app with no card warns 'missing' and missing og:type (0.828822ms)
✔ canvas card without type still warns for og:type (1.875235ms)
✔ oversized card warns on the scraper budget (jpg and legacy png) (4.964557ms)
✔ compliant game (custom card + site.json type + x-banner) is silent (2.525701ms)
✔ __root.tsx og:type no longer satisfies the canvas gate (1.575308ms)
✔ oversized x-banner warns on the same scraper budget as og.jpg (2.446062ms)
✔ legacy png + site.json type still needs the X feed card (1.027825ms)
✔ siteDeclaresOgTypeGame reads the site contract (0.660912ms)
✔ a fresh og-pending marker silences the whole gate view (0.675944ms)
✔ a stale og-pending marker is ignored and the warnings return (0.613725ms)
✔ the marker goes stale on the clock, not on the file (0.738173ms)
✔ no marker means nothing is in flight (0.677359ms)
✔ parseBrandCheckArgs takes --game, --placeholder-ok and --root, and rejects the rest (0.293521ms)
✔ cli: a game missing its card reports JSON and exits 1 (50.348813ms)
✔ cli: a compliant game passes (42.543282ms)
✔ cli: the task's own marker is reported, not honoured (43.695171ms)
✔ cli: a bad argument fails with JSON on stderr (30.282635ms)
✔ cli: a non-game with no card fails too — the pass exists to produce one (34.560521ms)
✔ cli: --placeholder-ok is how a plain-utility pass reports no card as expected (70.00318ms)
✔ cli: a non-game with a compliant card passes (33.031573ms)
✔ SKILL.md and AGENTS.md name the marker path and bound this script uses (0.558157ms)
✔ the sections that own the brand-task prohibition never affirm a wait (0.916854ms)
✔ SKILL.md tells the pass to self-check with the flag this CLI accepts (0.244582ms)
✔ normalizes whitespace before hashing (1.854882ms)
✔ nullish and blank body text normalize to the empty string (0.166783ms)
✔ body text prefix is normalized and capped (0.117676ms)
✔ identical runs do not diverge (0.79819ms)
✔ status change diverges (0.261809ms)
✔ title change diverges (0.128763ms)
✔ title comparison is skipped when either side lacks one (0.110972ms)
✔ canvas disappearing diverges; canvas appearing does not (0.227104ms)
✔ horizontal overflow appearing diverges; clearing does not (0.220252ms)
✔ new console errors diverge (0.335538ms)
✔ errors already present in the baseline do not re-diverge (0.123015ms)
✔ body text collapse diverges (0.092921ms)
✔ body text dropping to zero reports collapse (0.085881ms)
✔ zero-length baseline reports growth via the hash branch, not collapse (0.084821ms)
✔ hash mismatch with a trivial length delta and same page start is tolerated (0.08204ms)
✔ hash mismatch with a trivial length delta but changed page start diverges (0.077488ms)
✔ prefix check is skipped when either side lacks a prefix (0.172006ms)
✔ length-delta tolerance boundary: 50 tolerated, 51 diverges (500-char baseline) (0.103793ms)
✔ length-delta floor dominates small baselines: 20 tolerated, 21 diverges (100-char baseline) (0.064892ms)
✔ collapse boundary: exactly half is 'changed', one below is 'collapsed' (0.079858ms)
✔ missing baseline viewport diverges (0.082169ms)
✔ empty or null baseline diverges for every viewport (0.090949ms)
✔ degenerate current verdict fails closed (0.188376ms)
✔ multiple signals across viewports all accumulate (0.083065ms)
✔ baselineComparison round-trips a valid baseline (0.13411ms)
✔ baselineComparison fails closed on malformed or wrong-shape baselines (0.217483ms)
✔ parseSmokeArgs defaults (0.149446ms)
✔ parseSmokeArgs consumes --baseline without shifting positionals (0.059922ms)
✔ parseSmokeArgs rejects a trailing --baseline flag (0.045702ms)
✔ parseSmokeArgs supports the --baseline= form (0.053794ms)
✔ parseSmokeArgs rejects unknown flags instead of treating them as positionals (0.052286ms)
✔ parseSmokeArgs env fallback and flag precedence (0.057407ms)
✔ derivedPaths handles .png, .PNG, and extensionless inputs (0.156023ms)
✔ exitCodeFor: clean run exits 0 (0.111241ms)
✔ exitCodeFor: errors in any single viewport exit 2 (0.060967ms)
✔ exitCodeFor: navigation failure in any viewport exits 1, beating errors (0.06463ms)
✔ exitCodeFor: 4xx boundary and missing status (0.054344ms)
✔ exitCodeFor: no viewport data is a failure (0.068538ms)
✔ browser-smoke wires the guard and verdict helpers (0.333491ms)
✔ browser-smoke file I/O only touches guarded paths (0.380721ms)
✔ the flag predicate matches src/lib/auth (1.840294ms)
✔ reads the value a live dev server resolved (0.385698ms)
✔ a server started without the flag reads as sign-in on (0.153117ms)
✔ agreement passes (0.165934ms)
✔ divergence fails in either direction (0.322215ms)
✔ an unobservable dev server is indeterminate, not agreement (0.168663ms)
✔ a dev server that cannot be reached probes as null (0.259033ms)
✔ a server without the endpoint probes as null, not as agreement (0.344725ms)
✔ only a divergence warns the smoke verdict (1.018817ms)
✔ the build side resolves the template's shipped app-env (0.707133ms)
✔ the CLI reports rather than silently passing when run via a symlink (79.575214ms)
✔ injects before </head> (4.041849ms)
✔ injects the extensions script without a project id (0.489964ms)
✔ injects project id on the script and meta when provided (1.143524ms)
✔ does not duplicate grok:app_id (0.608079ms)
✔ omits x:creator tags without both creator values (0.919336ms)
✔ injects x:creator tags when both creator values are set (0.242342ms)
✔ escapes x:creator values (0.399122ms)
✔ does not duplicate x:creator tags (0.594244ms)
✔ platform chrome overwrites share-card metas and always sets og:title (1.27746ms)
✔ does not duplicate twitter:card or og:title (0.766658ms)
✔ a baked site.image is treated as a custom card (0.812667ms)
✔ baked identity does not need a workspace filesystem (0.664621ms)
✔ a public card file wins over a baked site without card=custom (0.596587ms)
✔ public/og.png wins when jpg is absent (0.676301ms)
✔ resolveOgCardAsset: disk file, then bake, then empty (placeholder) (0.80014ms)
✔ snapshotOgIdentity stamps card=custom from a public card file (0.608586ms)
✔ snapshotOgIdentity stamps banner from public/x-banner.jpg (0.625357ms)
✔ emits x:game:image for a public host when site.banner is set (0.247457ms)
✔ does not emit x:game:image without a public host or banner (0.229568ms)
✔ site title Grok App is a real name, not a sentinel (0.241136ms)
✔ published grok.me slug is still a title fallback (0.305809ms)
✔ rejects Vercel system hosts as og:image origins (0.159793ms)
✔ published VITE_PUBLIC_HOSTNAME wins over request Host for og:image (0.321101ms)
✔ vercel Host without a public hostname emits no og:image (0.168589ms)
✔ emits og:image for a public host and prefers a custom card (0.291259ms)
✔ placeholder og:image appends site.color when it is 6-digit hex (0.26337ms)
✔ document title entities are not double-escaped on og:title (0.284632ms)
✔ site.json title wins over the host slug (0.187407ms)
✔ injects into documents with no head element (0.415302ms)
✔ streaming injector matches </HEAD> case-insensitively (0.6831ms)
✔ does not duplicate the extensions script (0.512058ms)
✔ is idempotent (0.291202ms)
✔ uses the app name in the injected title tag (0.240402ms)
✔ streaming injector handles </head> split across chunks (1.171029ms)
✔ streaming injector passes post-head chunks through untouched (0.579534ms)
✔ streaming injector falls back when no </head> is seen (0.325838ms)
✔ detects install query (0.353134ms)
✔ filters non-document paths (0.30821ms)
✔ strips install params from the app link (0.146896ms)
✔ names the install page from host slug (0.075615ms)
✔ rejects hosts that are not plain slugs (0.063802ms)
✔ renders install page markup (0.358324ms)
✔ escapes host-derived values in the install page (0.149701ms)
✔ renders the manifest with the per-app name (0.142294ms)
✔ vite config keeps the nitro serverDir wiring (0.18307ms)
✔ nitro middleware and its bundled assets exist (0.916655ms)
✔ vite plugin bakes og identity as a virtual module (0.170429ms)
✔ _migrations keys on basename, not path (0.789138ms)
✔ a file already applied from another directory does not re-apply (0.709336ms)
✔ pending migrations are returned in name order (7.383698ms)
✔ non-.sql entries are dropped (readdir also yields the auth/ directory) (0.161872ms)
✔ the auth schema ships outside the globbed directory (0.45041ms)
✔ this workspace's auth schema copy is byte-identical to its source (0.305498ms)
✔ the copy check reads both files and catches an edit (0.977438ms)
✔ parsePreviewArgs accepts the two actions (2.509876ms)
✔ parsePreviewArgs rejects missing, unknown and extra arguments (0.354313ms)
✔ parsePid reads a pidfile and rejects junk (0.395144ms)
✔ parsePgid reads the pgrp field past a comm containing spaces (0.397371ms)
✔ parseListenerInodes picks LISTEN sockets on the wanted port only (0.636324ms)
✔ parseListenerInodes reads the tcp6 dump the same way (0.456505ms)
✔ looksLikePreviewProcess matches the npm wrapper and its vite child (0.560496ms)
✔ looksLikePreviewProcess spares the sibling scripts and re-used pids (0.386304ms)
✔ previewOwners trusts port owners and dedupes the pidfile pid (0.673687ms)
✔ previewOwners adds a pidfile pid whose command line is still the preview (0.707591ms)
✔ previewOwners drops a stale pidfile pid re-used by another process (1.453107ms)
✔ previewOwners drops a pidfile pid that no longer exists (0.275478ms)
✔ previewOwners on a free port with no pidfile signals nothing (0.145854ms)
✔ stopOutcome fails when a pid survives or the port is still held (2.150427ms)
✔ stopOutcome reports a verified free port (0.219601ms)
✔ stopOutcome fails on a listener whose owner cannot be attributed (0.151571ms)
✔ terminatePids SIGTERMs live pids and skips dead ones (0.341097ms)
✔ terminatePids escalates to SIGKILL when SIGTERM is ignored (0.282706ms)
✔ terminatePids reports a pid that survives SIGKILL as stubborn (0.314403ms)
✔ terminatePids on a free port signals nothing (0.094824ms)
✔ preview: a successful sign-out clears the token, then redirects (1.871332ms)
✔ preview: a rejected sign-out still clears the token and redirects (0.243263ms)
✔ preview: a sign-out that throws synchronously still clears and redirects (0.275404ms)
✔ preview: a sign-out that never settles clears and redirects once the wait expires (9.883305ms)
✔ preview: no bearer means nothing to invalidate, so no request is made (0.368133ms)
✔ preview: a stored bearer is still invalidated server-side (0.1644ms)
✔ deployed: a confirmed sign-out clears the token, then redirects (0.3561ms)
✔ deployed: a sign-out that never settles throws and does NOT redirect (20.749107ms)
✔ deployed: a rejected sign-out throws and does NOT redirect (0.621302ms)
✔ deployed: the timeout is distinguishable from a rejection (20.154322ms)
✔ settleWithin reports the outcome and never rejects (20.758748ms)
✔ settleWithin waits its full window, then gives up rather than hanging (0.758722ms)
✔ pre-sign-in: the preview clear gives up at the preview bound (0.626827ms)
✔ pre-sign-in: a deployed session gets the deployed window, not the preview one (0.660371ms)
✔ pre-sign-in: a failed clear never blocks sign-in (0.335982ms)
✔ pre-sign-in: the preview skips the request when there is no bearer (0.171094ms)
✔ every sign-out bound comes from one rule (0.151407ms)
✔ the defaults are bounded, and deployed waits longer than preview (0.284383ms)
✔ keeps VITE_-prefixed string entries (1.444507ms)
✔ drops non-VITE keys, non-string values and malformed documents (0.18447ms)
✔ a missing app-env.json is a clean no-op (0.456771ms)
✔ reads the app env from a workspace (0.439741ms)
✔ an explicit process-env override wins over the file (0.234975ms)
✔ the template ships auth off (0.226324ms)
✔ vite loadEnv resolves the wrapped value (0.424921ms)
✔ the wrapped command runs with the app env applied (69.055196ms)
✔ the wrapped command sees an explicit override, not the file value (69.926033ms)
✔ the wrapper propagates the command's exit code (55.995898ms)
✔ a signal-killed command is never reported as success (57.01728ms)
✔ the CLI still runs when invoked through a symlinked path (62.909811ms)
✔ parseWriteAtomicArgs needs exactly a staged file and a target (1.483114ms)
✔ stagingError refuses a temp inside public/ and a no-op move (0.255949ms)
✔ handOver replaces the target and clears the staged file (0.921936ms)
✔ handOver creates a missing target directory (0.642887ms)
✔ an interrupted pass leaves the target on its old bytes, temp-free (1.146229ms)
✔ a failed hand-over creates no directory for the target it never wrote (0.556908ms)
✔ a staged file on another filesystem is refused, not copied (0.955311ms)
✔ cli: hands the file over, and refuses a temp staged in public/ (69.452512ms)
✔ cli: relative paths follow the script's root, not the caller's cwd (32.783467ms)
✔ every hand-over the og skill prints is one this script accepts (1.073403ms)
✔ cli: a missing staged file fails without touching the target (31.895034ms)
ℹ tests 195
ℹ suites 0
ℹ pass 195
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 464.331586
✔ walk fps follows speed and stays inside the clamps (0.829996ms)
✔ a reset returns to frame 0, and a steady walk does not (0.415757ms)
✔ a mid-walk speed change does not rewind or skip a frame (0.15266ms)
✔ east and west put the pivot on the same world x (0.132699ms)
✔ getAnim is only offered when the url asks for qa (0.152851ms)
✔ the anim clock is not written into the save (17.799096ms)
✔ heavy wind stays in range and is not always on (0.724694ms)
✔ each bird has the song shape of a real species (0.958398ms)
✔ the old tone is the only phrase that climbs every pitch and returns (0.933165ms)
✔ a storm keeps them quiet and night leaves only the dove's coo (3.420139ms)
✔ the old tone mends only after it resolves, and only for someone close and hurt (0.74455ms)
✔ every blit() scale in draw.ts matches the pinned inventory (21 calls) (2.139517ms)
✔ every blitAether() scale in draw.ts matches the pinned inventory (1 call) (0.332515ms)
✔ integer vs fractional split: 6 integer literals, 9 fractional literals, 7 named/computed (0.62772ms)
✔ named scale constants keep their observed (fractional) values (0.458324ms)
✔ blit and blitAether keep nearest-neighbour sampling and rounded destinations (0.311253ms)
✔ sheet size matches the file (1.023151ms)
✔ 4 lit frames in row 1, pivot (23,47) from every lit cell (3.605127ms)
✔ yard cut keeps the base row and every lit pixel (ART-SCALE-011: frame 0 no longer clipped) (0.204807ms)
✔ frame index cycles 0-3 at 6 fps; yard dest re-anchored (foot row 84 kept) (0.805355ms)
✔ proposed integer placement is 1:1 with the file pivot on the foot point (0.345384ms)
✔ drawCampfire reads its cut and dest from campfireFrames.ts (0.719834ms)
✔ no-clip proposal keeps every lit pixel and the foot row at y 84 (0.545468ms)
✔ timing comparison: yard 6 fps cycle vs ratified firepit 200 ms/frame (0.264303ms)
✔ before/after: wired cut samples sheet row 55 on dest row 57, foot row 84 identical (1.28802ms)
✔ ART-SCALE-012: glow centre x derived from the file pivot, visual unchanged (44,78) r 7 (0.983939ms)
✔ ART-LIGHT-013: glow alpha follows the drawn frame's lit-pixel count read from the file (1.172094ms)
✔ ART-LIGHT-014: glow alpha scales with draw.ts skyWash darkness (dim at noon, brighter at night) (1.005512ms)
✔ ART-LIGHT-015: glow alpha damps with s.weather (rain/storm) and s.wet ground wetness (3.264246ms)
✔ ART-LIGHT-016: pixel-stepped warm ground rim anchored at foot row reflects brighter on wet ground (0.939172ms)
✔ draw.ts has exactly the pinned number of drawImage calls (0.730547ms)
✔ drawImage calls split into the pinned classes (0.736736ms)
✔ literal resamples are exactly the pinned known exceptions (off the integer-scale rule) (0.227738ms)
✔ 5-arg stretches are exactly the pinned list (0.153551ms)
✔ every resampling call (a5, a9lit, a9var) has imageSmoothingEnabled = false earlier in its function (5.606248ms)
✔ constants match observed 2026-12-12 (2.058953ms)
✔ space and both sky sheets are drawn 1:1 (IHDR equals destination) (2.449246ms)
✔ veil overlay is the one fractional stretch, pinned 80x112 -> 34x47 (0.300522ms)
✔ nothing in src turns image smoothing on (8.022138ms)
✔ drawCampfire inherits smoothing off from drawSpace inside drawWorld (5.303157ms)
✔ paintGrovePlots (sitSprite resamples) runs only on ensureGrove's smoothing-off context (9.885185ms)
[XDruid defect] {
  t: 1797870856709,
  message: 'test',
  stack: 'Error: test\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/errorLog.test.ts:20:24)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.start (node:internal/test_runner/test:1262:17)\n' +
    '    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)',
  stateSnapshot: undefined,
  context: 'unit',
  path: undefined
}
[XDruid defect] {
  t: 1797870856718,
  message: 'partial',
  stack: 'Error: partial\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/errorLog.test.ts:23:25)\n' +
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
  t: 1797870856719,
  message: 'boom',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'context',
  path: undefined
}
[XDruid defect] {
  t: 1797870856720,
  message: 'priv',
  stack: 'Error: priv\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/errorLog.test.ts:62:24)\n' +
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
  t: 1797870856721,
  message: 'fresh',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'c5',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856722,
  message: 'e0',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856722,
  message: 'e1',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856722,
  message: 'e2',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856722,
  message: 'e3',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e4',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e5',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e6',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e7',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e8',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e9',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e10',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e11',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e12',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e13',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e14',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e15',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e16',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856723,
  message: 'e17',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e18',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e19',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e20',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e21',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e22',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e23',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e24',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e25',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e26',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e27',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e28',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e29',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e30',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856724,
  message: 'e31',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e32',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e33',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e34',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e35',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e36',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e37',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e38',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856730,
  message: 'e39',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856731,
  message: 'e40',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856731,
  message: 'e41',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856731,
  message: 'e42',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856731,
  message: 'e43',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856731,
  message: 'e44',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e45',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e46',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e47',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e48',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e49',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e50',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856732,
  message: 'e51',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856733,
  message: 'e52',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856733,
  message: 'e53',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
[XDruid defect] {
  t: 1797870856733,
  message: 'e54',
  stack: undefined,
  stateSnapshot: undefined,
  context: 'cap',
  path: '/play/yard'
}
✔ safe snapshot does not throw on partial or null state (10.326328ms)
✔ recovery list includes an unreadable main save as damaged, with its reason (0.315891ms)
✔ every logged error files a defect record (0.351431ms)
✔ records carry the pathname only and no user-agent (0.563392ms)
✔ legacy records are sanitized on read and on the next write, none are dropped (1.477266ms)
✔ the 50-record cap and the storage key are kept (11.176543ms)
✔ ART-GRID-004: GROVE_SOLIDS are integer-pixel footprints inside the grove field (0.923631ms)
✔ ART-GRID-004: GROVE_SOLIDS are not lattice-snapped by art work (values pinned) (7.505392ms)
✔ ART-GRID-004: character frame cells are on the lattice, pivots are sprite-local integers inside the cell (0.246801ms)
✔ ART-GRID-004 observation: solids identical to their station's interaction rect (known, not fixed here) (0.176997ms)
✔ the locked yard square is grass and one rock, not a house (0.945031ms)
[XDruid defect] {
  t: 1797870856839,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:213:20)\n' +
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
  t: 1797870856842,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:225:3)\n' +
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
  t: 1797870856949,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:616:18)\n' +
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
  t: 1797870856951,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:630:3)\n' +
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
  t: 1797870856959,
  message: 'save readback',
  stack: 'Error: save readback\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:744:18)\n' +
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
  t: 1797870856960,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:759:17)\n' +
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
  t: 1797870856961,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:773:3)\n' +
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
  t: 1797870856964,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:823:18)\n' +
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
  t: 1797870856964,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:823:18)\n' +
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
  t: 1797870856965,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:823:18)\n' +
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
  t: 1797870856965,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:823:18)\n' +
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
  t: 1797870856965,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:840:3)\n' +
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
  t: 1797870856966,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:840:3)\n' +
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
  t: 1797870856966,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:840:3)\n' +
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
  t: 1797870856970,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:913:3)\n' +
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
  t: 1797870856971,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:921:3)\n' +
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
  t: 1797870857274,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2194:18)\n' +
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
  t: 1797870857276,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2216:3)\n' +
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
  t: 1797870857278,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2243:3)\n' +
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
  t: 1797870857280,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at arm (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2269:5)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2288:16)\n' +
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
  t: 1797870857283,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at arm (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2269:5)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2296:18)\n' +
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
  t: 1797870857284,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at arm (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2282:19)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2296:18)\n' +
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
  t: 1797870857285,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at arm (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2286:96)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2296:18)\n' +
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
  t: 1797870857286,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2312:18)\n' +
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
  t: 1797870857287,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2331:17)\n' +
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
  t: 1797870857288,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2333:17)\n' +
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
  t: 1797870857289,
  message: 'future',
  stack: 'Error: future\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2349:18)\n' +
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
  t: 1797870857291,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2366:18)\n' +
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
  t: 1797870857291,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2366:18)\n' +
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
  t: 1797870857293,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2404:17)\n' +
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
  t: 1797870857293,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2404:17)\n' +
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
  t: 1797870857293,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2416:18)\n' +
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
  t: 1797870857296,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2455:18)\n' +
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
  t: 1797870857296,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2455:18)\n' +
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
  t: 1797870857298,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2472:3)\n' +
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
  t: 1797870857299,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2501:18)\n' +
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
  t: 1797870857300,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2505:17)\n' +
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
  t: 1797870857301,
  message: 'shape',
  stack: 'Error: shape\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2529:20)\n' +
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
  t: 1797870857302,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2562:3)\n' +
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
  t: 1797870857302,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2567:19)\n' +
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
  t: 1797870857303,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2567:19)\n' +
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
  t: 1797870857303,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2567:19)\n' +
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
  t: 1797870857304,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2582:3)\n' +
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
  t: 1797870857305,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2589:17)\n' +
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
  t: 1797870857306,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2597:18)\n' +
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
  t: 1797870857306,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2608:3)\n' +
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
  t: 1797870857309,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2630:3)\n' +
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
  t: 1797870857309,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2630:3)\n' +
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
  t: 1797870857309,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2638:3)\n' +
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
  t: 1797870857310,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2638:3)\n' +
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
  t: 1797870857311,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2651:17)\n' +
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
  t: 1797870857313,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2695:18)\n' +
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
  t: 1797870857314,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2704:17)\n' +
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
  t: 1797870857314,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2713:18)\n' +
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
  t: 1797870857314,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2717:16)\n' +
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
  t: 1797870857316,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2727:3)\n' +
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
  t: 1797870857317,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2739:3)\n' +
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
  t: 1797870857318,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2752:18)\n' +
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
  t: 1797870857319,
  message: 'save index',
  stack: 'Error: save index\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2756:17)\n' +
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
  t: 1797870857321,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:2795:17)\n' +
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
  t: 1797870857335,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:3316:18)\n' +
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
  t: 1797870857335,
  message: 'save quota',
  stack: 'Error: save quota\n' +
    '    at writeSave (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:428:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:3320:17)\n' +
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
  t: 1797870857336,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/logic.test.ts:3331:3)\n' +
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
✔ spawn is open and the well blocks (2.719001ms)
✔ A moves left and D moves right (3.975805ms)
✔ watering then dawn advances a crop; a dry bed wilts (2.412641ms)
✔ floor shaves, notes weigh nothing, pack stays 28, coins stack (1.518906ms)
✔ fine can costs 48 and will not buy twice (0.460435ms)
✔ Q eats food on the hotbar and refuses a note (0.382503ms)
✔ watering keeps the painted bed, and night at the shed sleeps (0.775989ms)
✔ the house stores open at night and do not skip to dawn (0.334252ms)
✔ save checksum round trip, and a bad primary falls back without deleting the backup (11.701806ms)
✔ a swing out of reach stops at the contact marker and does not water (0.537529ms)
✔ a tool swing faces the work and plays every frame of the strip (0.320163ms)
✔ rain waters the beds and the grove (10.163172ms)
✔ he feeds himself when hungry and you are not steering (0.651084ms)
✔ farm trips stay on the rock (4.789813ms)
✔ he waters a dry bed on his own, and stops when autonomy is off (0.764975ms)
✔ clothes and tools can be equipped from the pack (0.449543ms)
✔ he strolls the yard on his own (4.328329ms)
✔ he fishes on his own once the beds are tended (3.009816ms)
✔ animal wander is the same for the same seed (26.00465ms)
✔ starting pack ids resolve, and the watcher names a dry bed (0.37918ms)
✔ the farm pond is not walkable, and a rod catches a fish from the bank (14.473548ms)
✔ he trains a spell on his own when magic is the lesson (11.797856ms)
✔ a dirty farmer leaves the pond and walks toward Svarga (10.813882ms)
✔ he crosses the fence gate without getting stuck (9.819141ms)
✔ mana refills like stamina when he is still (0.711277ms)
✔ the grim reaper does not walk the courtyard (3.866905ms)
✔ a new homestead archives the main save and leaves the backups (0.63682ms)
✔ a newer main save is kept, and nothing else is written (3.584011ms)
✔ a trial migration adds a field, keeps old values, and writes pre-migrate once (1.625033ms)
✔ autonomy is an intent applied on the next step (3.83103ms)
✔ autonomy sleep asks the game to save and keeps the day-14 summary (0.489498ms)
✔ a failed write is reported and does not remove the previous main (2.250322ms)
✔ new game clears a save lock only when the main key is not a newer save (1.503623ms)
✔ a bad main is not copied into the backups (1.225641ms)
✔ the title probe reads a day and writes nothing (0.575753ms)
✔ T1 every bad copy shows a recovery notice and keeps each source (1.481958ms)
✔ T2 identical backups are both recorded and share one copy (0.616502ms)
✔ T3 each good save recopies bak2 from the previous bak1 (1.656384ms)
✔ T4 enter does not leave the yard (0.091889ms)
✔ a deleted or superseded save does not come back on load (1.967305ms)
✔ T5 a title wait does not restore deleted quarantine keys (1.465352ms)
✔ T6 a load keeps a valid stable hand and fills stablePlace (3.295883ms)
✔ T7 continue keeps the day and drops the message (1.174429ms)
✔ T8 save version and key stay put (1.20312ms)
✔ U1 strain never drops health below 10 and faints on that step (12.821823ms)
✔ U2 stamina 0 cancels the action and does not drop the pack (0.290269ms)
✔ U3 a faint at 0.30 wakes at 0.55 in the same place (0.151617ms)
✔ U4 faint drift is a quarter of the tend rates over 240s (0.130806ms)
✔ U5 a faint after 18:00 rolls the day and is not a sleep (0.173464ms)
✔ U6 a ring bite stays at 20 and does not faint (0.687014ms)
✔ U7 the same faint resolves the same way at 60fps and 20fps (9.683732ms)
✔ U8 a mid-faint save resumes to the same wake time (2.542774ms)
✔ U9 an old downed save stands up and names the backpack (2.754404ms)
✔ U10 wake grace holds health at 25 and halves stamina regen (209.341947ms)
✔ U11 exhaustion is 0.7 speed for 30s and drops nothing (11.823052ms)
✔ U12 a faint rollover wilts an unwatered bed (0.279808ms)
✔ U13 a day-14 faint does not open the summary; the next sleep does (0.189083ms)
✔ U14 a faint at 0.95 wakes at 06:48 plus the leftover (0.140731ms)
✔ U15 a faint does not write pāpa (0.091924ms)
✔ U16 wake grace round trips, and a save without it loads false (1.332887ms)
✔ load keeps a message that is still in the envelope (0.99193ms)
✔ a faint save requests a save and does not keep the overlay (0.760136ms)
✔ a new game starts healthy and a saved health of 25 loads unchanged (1.413064ms)
✔ the health meter is green at 60, amber from 30, and red below (0.990432ms)
✔ health cause prefers a faint, then a bite, then the higher need (0.683253ms)
✔ a thirsty druid drinks at the well and leaves a realm that has none (3.465306ms)
✔ a faint note maps to one overlay line, and hunger with thirst uses thirst (0.144284ms)
✔ a thirst faint names thirst on the overlay and not the weak line (0.148886ms)
✔ a hunger faint names hunger, and both needs name thirst (0.185011ms)
✔ a harm faint names wounds, the overlay source is one line, and the save drops the note (3.360732ms)
✔ T1 a click resolves to an object, a gate, a tile, or unreachable (2.317569ms)
✔ T2 open ground routes, a walled cell steps to a free tile, and a sealed cell is no path (0.569473ms)
✔ T2b click failure ids keep their lines, and gateClosed is only reserved (0.76001ms)
✔ T3 a far click walks and acts once, and a second click replaces the first (6.687851ms)
✔ T4 drinkAt is shared, and a click drinks once inside reach (1.588499ms)
✔ T4b each well branch matches its inspect label (0.99814ms)
✔ a far yard click arrives, a solid says no path, and a gate click crosses (6.537826ms)
✔ a click pauses autonomy, a key cancels it, and the save keeps the old route (1.764129ms)
✔ T5 a click adds no save keys (1.02532ms)
✔ T6 the map row emits mapview and does not write the realm (0.78295ms)
✔ a wing change the click did not make drops the walk (1.270392ms)
✔ a step walk in Svarga and the grove uses that land's feet (0.912629ms)
✔ T1 gate stand, Svarga (0.858684ms)
✔ T2 gate stand, Naraka (1.235642ms)
✔ T3 a gate with no in-zone open cell is no path, and a non-gate keeps 3 cells (0.37114ms)
✔ T4 one path per gate click (0.626253ms)
✔ T5 a click walk regens at the walking rate (1.453895ms)
✔ recover 1 corrupt main lists backups and one key loads backup 1 (2.116256ms)
✔ recover 2 picking backup 2 uses the same load as the auto pick (2.041295ms)
✔ recover 3 the first save keeps the old bak2 and the quarantined main (2.299139ms)
✔ recover 4 a full pre-rotate leaves bak2 and still tries main (5.406506ms)
✔ recover 5 an open panel locks saves and does not enter play (1.56858ms)
✔ recover 6 a reload during the panel repeats the list and writes nothing (2.007396ms)
✔ recover 7 a future main stays locked and offers no panel (1.123027ms)
✔ recover 8 a damaged backup is kept, skipped, and not selectable (2.304166ms)
✔ recover 9 a missing main with a valid backup opens the panel on that backup (0.508683ms)
✔ recover 10 a missing main with nothing valid stays a new game (0.453026ms)
✔ recover 11 only the landmark is selectable (0.892456ms)
✔ recover 12 a valid main skips the panel and still rotates (1.760655ms)
✔ recover 13 damaged backups stay quarantined when the landmark is chosen (1.274004ms)
✔ recover 14 new-game writers stay locked while the panel is open (1.119416ms)
✔ recover 15 a failed quarantine is not overwritten on the next save (1.734589ms)
✔ recover 16 a version below 1 is a shape error and does not migrate (1.040727ms)
✔ recover 17 three saves after a failed copy add at most one key (1.962636ms)
✔ recover 18 an unreadable index does not retry or show storeFull (2.729715ms)
✔ recover 19 matching quarantine bytes count as kept (1.862106ms)
✔ recover 20 a damaged copy after the pick is kept (3.973651ms)
✔ recover 21a a full store does not claim a copy was kept (2.856157ms)
✔ recover 21b a copy key counts as kept when the index cannot be written (1.842924ms)
✔ recover 21c a healthy pick still says a copy was kept (1.277021ms)
✔ recover 21d an unreadable index does not claim the copy was confirmed (1.58534ms)
✔ recover 22a a missing main does not claim a copy was kept (0.650898ms)
✔ recover 22b a missing main with only the landmark names that landmark (0.683364ms)
✔ recover 22c a valid main with a corrupt backup keeps today's notice (1.009785ms)
✔ T6 a well click in reach is one drink plus standing regen (0.358769ms)
✔ T1 desktop prompt clamps to two lines (0.439559ms)
✔ T2 notice prompts are unclamped on desktop and touch (0.280193ms)
✔ T3 every prompt div has a title (0.70809ms)
✔ T4 notice kind maps to the prompt class (0.160515ms)
✔ T5 saveFail is still set after the loader timer (0.596752ms)
✔ T6 saveFail clears on the next successful save (0.206748ms)
✔ T7 a loader notice clears at 6s and on click (0.646838ms)
✔ T8 a save failure is not in the clean copy (0.593671ms)
✔ T9 the home cue waits while a save is failing (0.78966ms)
✔ T10 message text does not count as a save failure (0.16423ms)
✔ T11 a click clears a loader notice and not a save failure (0.586779ms)
✔ T12 a new game clears only a real save (0.699341ms)
✔ T13 a snag still suppresses the home cue (0.307258ms)
✔ T14 kind routing for practice and skill gain (1.937511ms)
✔ T14c discarded eat records nothing (1.14072ms)
✔ T14b HUD rewrite keeps the record (1.201633ms)
✔ T15 no text routing (0.116086ms)
✔ T16 a system notice is not saved (0.686477ms)
✔ T17 the quota toast matches the live line (3.751488ms)
✔ T18 the quota line is never clamped (0.678467ms)
✔ T19 saveFailStep keeps the live rules (0.238093ms)
✔ T20 one writer and a read-only probe (2.088786ms)
✔ T21 the sticky line survives the toast (0.979078ms)
✔ T7 prompt text is 16px and the touch prompt is 14px (0.191236ms)
✔ a completed fill at the well writes its message (0.695927ms)
✔ F-1 a timed action and a queued use finishing in one frame save once and keep the oldest backup (1.617512ms)
✔ F-1 a single timed action still saves exactly once, and an idle frame does not save (0.796775ms)
✔ F-1 a gamepad goat release on the frame an action finishes gives one save and keeps the oldest backup (1.64035ms)
✔ F-1 a gamepad goat release on an idle frame saves once through the frame consumer (0.494625ms)
✔ a finished harvest asks for a save and survives a reload (1.796737ms)
▶ ContentRegistry
  ✔ accepts a valid crop (5.372864ms)
  ✔ rejects bad id (0.339387ms)
  ✔ quarantines broken JSON (0.285809ms)
  ✔ rejects wrong apiVersion (0.20337ms)
  ✔ exposes stable version (0.283616ms)
✔ ContentRegistry (12.13143ms)
✔ ART-GRID-005: off-lattice char sheets are exactly the known-exception list (5.396869ms)
✔ ART-GRID-005: milkmaid sheets match manifest frame data (72x72 cells, 6/6/5 frames, pivot (36,70)) (0.860169ms)
✔ ART-GRID-005: goddess sheets have UNKNOWN frame data and stay uncut by draw code (2.09277ms)
✔ ART-GRID-017: tilled soil and crop sheets sit on the 16x16 lattice (1.891749ms)
✔ ART-GRID-017: plotRect returns exact integer BEDS rectangles even for odd-height beds (0.39177ms)
✔ ART-GRID-017: plotWateredDropPos stays on integer pixels across odd-height beds (7.437948ms)
✔ ART-GRID-017: plotSoilWetAlpha separates dry, rain-wet, and hand-watered soil cleanly (0.292906ms)
✔ ART-GRID-017: draw.ts wires plotRect, plotSoilWetAlpha, and integer plotWateredDropPos (0.923658ms)
[XDruid defect] {
  t: 1797870856946,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.migration.test.ts:91:13)\n' +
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
✔ historical v1 baseline (pre-memory) loads losslessly through the live loader and gains defaults (7.390407ms)
✔ ensureCreatureMemory is additive and idempotent (0.36032ms)
✔ current save round-trips through encode/decode and keeps creature memory (2.092898ms)
✔ backup rotation is restorable and checksummed (live: player picks, bad main kept aside) (4.850014ms)
[XDruid defect] {
  t: 1797870856942,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.test.ts:62:13)\n' +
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
  t: 1797870856947,
  message: 'unreadable',
  stack: 'Error: unreadable\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.test.ts:83:13)\n' +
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
  t: 1797870856947,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.test.ts:83:13)\n' +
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
  t: 1797870856947,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.test.ts:83:13)\n' +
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
  t: 1797870856950,
  message: 'checksum',
  stack: 'Error: checksum\n' +
    '    at readSaveFrom (file:///workspace/scratch/art-technical-artist/repo/src/game/save.ts:750:14)\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/save.test.ts:100:3)\n' +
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
✔ a clean load says so (8.218206ms)
✔ a bad main save falls back to a backup and tells the player (6.413638ms)
✔ when main and both backups are bad, every one is kept and the player is told (3.571985ms)
✔ a later bad load does not overwrite evidence quarantined earlier (2.960488ms)
✔ no save at all is a fresh start, not an error (0.190394ms)
✔ a bad copy at load is logged once with its key, a clean round trip logs nothing (3.577352ms)
✔ integer mode draws every grove station sprite at exactly 1x (no fractional scale) (1.072309ms)
✔ integer mode stands the sprite on the plot's bottom edge, centred (0.178502ms)
✔ legacy-fit keeps the old shrink rule for the off-scale tree art (0.820782ms)
✔ visual change leaves collision and interaction geometry untouched (0.119996ms)
✔ ART-GRID-002: Tilled Bed crop frames sit at 1x with manifest pivots on integer pixels (0.428086ms)
✔ ART-GRID-002: last strip frame is the ripe stage and never negative (0.121422ms)
✔ ART-GRID-003: every grove station cut is an integer rect inside its real sheet (18.883744ms)
✔ ART-GRID-003: no grove station cut is empty (opaque pixels > 0) (3.985485ms)
✔ ART-GRID-003: Tilled Bed ripe frames (ART-GRID-002) are inside their sheets and not empty (2.054353ms)
✔ ART-GRID-003: cutInSheet rejects out-of-sheet, empty and fractional cuts (0.175949ms)
[XDruid defect] {
  t: 1797870856903,
  message: 'forwarded',
  stack: 'Error: forwarded\n' +
    '    at TestContext.<anonymous> (file:///workspace/scratch/art-technical-artist/repo/src/game/telemetry.test.ts:40:12)\n' +
    '    at Test.runInAsyncScope (node:async_hooks:227:14)\n' +
    '    at Test.run (node:internal/test_runner/test:1402:25)\n' +
    '    at Test.start (node:internal/test_runner/test:1262:17)\n' +
    '    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)',
  stateSnapshot: undefined,
  context: 'telemetry-unit',
  path: undefined
}
✔ opted-in player: zero network calls from timer flush, 40+ buffer flush, session end and the errorLog forward (8.126437ms)
✔ opt-in state and local events persist as before (0.620062ms)
✔ the notice is plain, the /telemetry page and the title page use it, and 'No personal data' is gone (1.630399ms)
✔ a drag snaps to the 8px grid (0.730604ms)
✔ an order names the square and the note (0.490433ms)
▶ callTool failure memo
  ✔ replays an identical failure within the memo window without refetching (4.629467ms)
  ✔ keys by token identity so a reminted token shares the memo entry (1.17643ms)
  ✔ sweeps expired entries on write so unique keys do not accumulate (1.810195ms)
  ✔ never memoizes login-required 401s (1.122055ms)
✔ callTool failure memo (9.930637ms)
▶ callTool in the workspace preview vs deployed
  ✔ returns pending (no loginRequired) when the preview has no token yet (0.77613ms)
  ✔ returns a plain error (no sign-in CTA) when a deployed app has no token (0.388861ms)
  ✔ treats a gate 401 in the preview as pending and parks the rejected token (0.93083ms)
  ✔ keeps loginRequired for a gate 401 on a deployed app (0.650709ms)
✔ callTool in the workspace preview vs deployed (3.189077ms)
▶ callTool
  ✔ resolves ok:false for non-serializable args instead of rejecting (0.376843ms)
✔ callTool (0.506097ms)
▶ isLoginRequired
  ✔ is true only for login-required failures (0.191909ms)
✔ isLoginRequired (0.265101ms)
▶ redirectToLoginIfRequired
  ✔ no-ops when login is not required (0.261082ms)
  ✔ navigates to the server-built loginUrl in the browser (0.132475ms)
  ✔ opens a new tab instead of navigating when framed (0.113505ms)
  ✔ falls back to navigation when framed and the popup is blocked (0.094127ms)
  ✔ returns false when the result has no loginUrl (0.086982ms)
  ✔ returns false on the server (no window) (0.053207ms)
✔ redirectToLoginIfRequired (0.964629ms)
▶ GoogleCalendarTools
  ✔ does not expose a list_events name (0.108975ms)
✔ GoogleCalendarTools (0.193856ms)
▶ classifyCallToolError
  ✔ returns null for successful results (0.187651ms)
  ✔ classifies a pending preview token as pending before any other kind (0.100569ms)
  ✔ classifies a deployed missing token as error, not a login CTA (0.093157ms)
  ✔ classifies gate loginRequired without a missing-token message as login (0.052722ms)
  ✔ classifies not_connected and failed_precondition (0.135309ms)
  ✔ classifies scope_denied without claiming a missing grant (0.086366ms)
  ✔ classifies access_denied (0.085017ms)
  ✔ falls back to a generic error with the raw message (0.096732ms)
✔ classifyCallToolError (1.079843ms)
▶ readinessProbeDelayMs
  ✔ backs off through the schedule and then holds the last delay (1.054475ms)
  ✔ clamps a negative attempt to the first delay (0.153523ms)
✔ readinessProbeDelayMs (2.182378ms)
▶ readinessProbeExhausted
  ✔ gives up only once the total wait budget has elapsed (0.199978ms)
✔ readinessProbeExhausted (0.326196ms)
▶ verifyGateIdentityToken
  ✔ returns the identity for a valid token (10.303197ms)
  ✔ omits optional claims as nulls (1.871111ms)
  ✔ rejects a wrong audience (1.480476ms)
  ✔ rejects a wrong issuer (2.352416ms)
  ✔ rejects an expired token (1.51235ms)
  ✔ rejects a token without exp (0.992178ms)
  ✔ rejects a token signed by a different key with the same kid (1.162888ms)
  ✔ refetches the JWKS when the kid rotates (2.252769ms)
✔ verifyGateIdentityToken (23.630844ms)
▶ gateIdentityFromHeaders
  ✔ verifies the header token end to end and fails closed without it (18.124296ms)
  ✔ activates on a deployed-shaped request without GROK_GATE_ORIGIN (4.669347ms)
  ✔ verifies a preview-audience token with no gate env vars via the loopback default (1.339313ms)
  ✔ rejects a wrong-issuer token in the loopback default mode (1.380685ms)
  ✔ verifies a preview-audience token when only GROK_GATE_ORIGIN is set (1.141711ms)
  ✔ rejects a preview-audience token when GROK_PROJECT_ID is set (0.971191ms)
  ✔ rejects an app-audience token in preview mode (0.910121ms)
✔ gateIdentityFromHeaders (29.16098ms)
▶ gateIdentityEnabled
  ✔ is enabled by default with no gate env vars (0.107064ms)
  ✔ is disabled when VITE_AUTH_ENABLED is false (0.106863ms)
✔ gateIdentityEnabled (0.317431ms)
▶ gateTokenAudience
  ✔ pins app:<id> when GROK_PROJECT_ID is set, even alongside GROK_GATE_ORIGIN (0.126088ms)
  ✔ pins preview when GROK_PROJECT_ID is unset (0.063852ms)
✔ gateTokenAudience (0.298951ms)
▶ gateIdentityUserInfo
  ✔ falls back to a synthetic email and name for sub-only claims (0.2078ms)
  ✔ keeps real claims, lowercasing the email and marking it verified (0.09192ms)
✔ gateIdentityUserInfo (0.408315ms)
▶ sessionBoundToGateIdentity
  ✔ keeps the session when it is bound to the same gate sub (0.158976ms)
  ✔ rotates when the session belongs to a different gate sub (0.077649ms)
  ✔ rotates when the session user has no gate-bound account (0.050979ms)
✔ sessionBoundToGateIdentity (0.416864ms)
▶ resolveSignInGateState
  ✔ is pending while the session check is in flight, user or not (0.61473ms)
  ✔ is signed_in once a user is present (0.122728ms)
  ✔ is signed_out only after the check resolved with no user (0.096288ms)
✔ resolveSignInGateState (1.82142ms)
✔ no DSN means Sentry stays off (0.820123ms)
✔ a malformed DSN is ignored instead of crashing the SDK (0.186334ms)
✔ a valid DSN turns it on with no personal data and no tracing (0.201155ms)
✔ environment and release can be set explicitly (0.130377ms)
ℹ tests 294
ℹ suites 17
ℹ pass 294
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 964.177279 exit 0: tests 195 pass 195 fail 0 (scripts) and tests 294 pass 294 fail 0 (src; was 289). 
/workspace/scratch/art-technical-artist/repo/src/game/draw.ts
     1:123  warning  'DEFS' is defined but never used. Allowed unused vars must match /^_/u                 @typescript-eslint/no-unused-vars
   333:7    warning  'SPELL_KIND' is assigned a value but never used. Allowed unused vars must match /^_/u  @typescript-eslint/no-unused-vars
   345:10   warning  'riteRing' is defined but never used. Allowed unused vars must match /^_/u             @typescript-eslint/no-unused-vars
   656:10   warning  'paintSigil' is defined but never used. Allowed unused vars must match /^_/u           @typescript-eslint/no-unused-vars
  1009:10   warning  'paintCircleRite' is defined but never used. Allowed unused vars must match /^_/u      @typescript-eslint/no-unused-vars
  1434:10   warning  'drawHat' is defined but never used. Allowed unused vars must match /^_/u              @typescript-eslint/no-unused-vars
  1513:10   warning  'drawFace' is defined but never used. Allowed unused vars must match /^_/u             @typescript-eslint/no-unused-vars
  1667:10   warning  'paintReaper' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  1806:10   warning  'paintStable' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  2521:10   warning  'shade' is defined but never used. Allowed unused vars must match /^_/u                @typescript-eslint/no-unused-vars
  2593:10   warning  'vimanaSeat' is defined but never used. Allowed unused vars must match /^_/u           @typescript-eslint/no-unused-vars
  2813:10   warning  'paintCrescent' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  2826:10   warning  'paintRing' is defined but never used. Allowed unused vars must match /^_/u            @typescript-eslint/no-unused-vars
  2838:10   warning  'paintGalaxy' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  2850:10   warning  'paintRocklet' is defined but never used. Allowed unused vars must match /^_/u         @typescript-eslint/no-unused-vars
  2859:10   warning  'paintPulsar' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  2874:10   warning  'paintBinary' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  2884:10   warning  'paintVimana' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  3134:10   warning  'giltOver' is defined but never used. Allowed unused vars must match /^_/u             @typescript-eslint/no-unused-vars
  3146:10   warning  'drawApsara' is defined but never used. Allowed unused vars must match /^_/u           @typescript-eslint/no-unused-vars
  3158:10   warning  'drawAmaravatI' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  3205:10   warning  'drawAiravata' is defined but never used. Allowed unused vars must match /^_/u         @typescript-eslint/no-unused-vars
  3242:10   warning  'drawKamadhenu' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  3259:10   warning  'drawMoonstone' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  3288:10   warning  'drawKalpa' is defined but never used. Allowed unused vars must match /^_/u            @typescript-eslint/no-unused-vars
  3310:10   warning  'drawParijata' is defined but never used. Allowed unused vars must match /^_/u         @typescript-eslint/no-unused-vars
  3756:10   warning  'drawFurnace' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  3776:10   warning  'drawRaurava' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  3789:10   warning  'drawVaitarani' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  3826:10   warning  'drawKalasutra' is defined but never used. Allowed unused vars must match /^_/u        @typescript-eslint/no-unused-vars
  3836:10   warning  'drawAsipatra' is defined but never used. Allowed unused vars must match /^_/u         @typescript-eslint/no-unused-vars
  3851:10   warning  'drawSabha' is defined but never used. Allowed unused vars must match /^_/u            @typescript-eslint/no-unused-vars
  3882:10   warning  'drawSalmali' is defined but never used. Allowed unused vars must match /^_/u          @typescript-eslint/no-unused-vars
  3898:10   warning  'drawAvici' is defined but never used. Allowed unused vars must match /^_/u            @typescript-eslint/no-unused-vars
  4064:10   warning  'drawRealmFringe' is defined but never used. Allowed unused vars must match /^_/u      @typescript-eslint/no-unused-vars

✖ 35 problems (0 errors, 35 warnings) exit 0 (0 errors, 35 warnings, unchanged). src/routes/changelog.tsx(134,10): error TS1003: Identifier expected.
src/routes/changelog.tsx(134,235): error TS1382: Unexpected token. Did you mean `{'>'}` or `&gt;`? exit 2, 2 errors, both src/routes/changelog.tsx(134,10) TS1003 and (134,235) TS1382 (origin/main aac6672, RISK-AMG-MAIN-TSC-001; 0 errors in our files). 
> build:ci
> node scripts/with-app-env.mjs vite build

[nitro:vercel] ℹ Using nodejs24.x runtime.
[nitro:vercel] ℹ Using web entry format.
vite v8.3.1 building client environment for production...
transforming...
✓ 1728 modules transformed. exit 1, "Error transforming route file …changelog.tsx: SyntaxError: Unexpected token (134:9)" (origin/main). Pixel/grid check (Pillow): public/game/land/tilled.png 16x16 mod16=(0,0), public/game/crops/tomato.png 192x64 mod16=(0,0), public/game/crops/cabbage.png 192x32 mod16=(0,0), public/game/crops/greens.png 192x64 mod16=(0,0). Logs: /workspace/scratch/art-technical-artist/{tap,npmtest,lint,tsc,build}-20261221.log.
- Status: Implemented - unverified   Evidence: commit a591cb4 on bot/art-technical-artist/daily; plotSoil.test.ts exit 0, 5/5; mutation probe exit 1, 1 fail as expected; npm test exit 0, 195/195 and 294/294; eslint exit 0; tsc exit 2 and build:ci exit 1 from origin/main changelog.tsx:134
- Next increment: ART-GRID-018, integer pixel-grid audit of ground-item and branch fallback markers plus pond ripple overlays in drawWorld (draw.ts L5675-5720), fixing any fractional fillRect/strokeRect coordinates and pinning with unit tests; no new asset, no scale/rate change.
- Verifier: QA & Playtest (qa-playtest), pending
- Verified (for the partner you verify): (1) geometry-socket-checker run 18 "local commit ea8dbd9 … geometry.test.ts … exit 0 (28 tests, 27 pass, 0 fail, 1 todo)": Confirmed.  -> ea8dbd9d71416dd2ec6d195392963ad26cd19ddc in /workspace/scratch/geometry-socket-checker (1 file, +118); detached worktree TAP exit 0, tests 28 pass 27 fail 0 todo 1; worktree removed. (2) asset-manifest-generator run 17 " exit 0 (311 public files vs 314 rows, 1 unlisted, 4 no-file, 200 dims checked, 0 mismatches, 283/230 licence/source unknown, stockpile 4 ok 0 bad)", "amg/lane-20261221 … 99e1985 (11 lane commits on aac6672)", and "manifest-jpg-svg.test.ts exit 0, tests 2 pass 2 fail 0": Confirmed. Re-run in /workspace/scratch/asset-manifest-generator exit 0: ref aac66726d7bb24dcd65cfa993e163426bd26bb2e, public_files 311, rows 314, unlisted 1, nofile 4, dims_checked 200, mismatches 0, unk_lic 283, unk_src 230, stockpile_ok 4, stockpile_bad 0, fail []; amg/lane-20261221 = 99e198582a032aa99e55cfd870abc958306df979, count 11, aac6672 ancestor exit 0; detached worktree TAP exit 0, tests 2 pass 2 fail 0; worktree removed. (3) audio-lead run 17 "Pushed 56b66738… bot/audio-lead/daily", slice commit 64add9a ("birdsong-cadence.test.ts … exit 0: tests 6 pass 6 fail 0"), licence side ("no audio file added"): Confirmed. 56b66738547b8d13d6b98c17b4f1f7b1df40691d	refs/heads/bot/audio-lead/daily -> 56b66738547b8d13d6b98c17b4f1f7b1df40691d; 64add9a391178ddbc1ed4af55e950e52f58f78d7 is ancestor (exit 0), 2 files +265 -1, audio files in commit 0; detached worktree TAP exit 0, tests 6 pass 6 fail 0; worktree removed.
- Provenance: assets read only (Pillow and test IHDR check; not modified, not copied): public/game/land/tilled.png (16x16), public/game/crops/tomato.png (192x64), public/game/crops/cabbage.png (192x32), public/game/crops/greens.png (192x64) — all four classified as unknown (source and licence UNKNOWN in DRUIDI_ASSET_MANIFEST.md rows 313, 315, 316, 362; listed as unknowns, no asset added or altered). Verified: none touched this run. Credited-unverified: none. Owner custom: none. Manifest delta for asset-manifest-generator: no asset file or frame/pivot change; drawPlotSoil now renders an integer-clipped wet-soil darkening pass (rgba(24, 15, 9, alpha), 0 dry / 0..0.18 rain / 0.22..0.30 watered) and drawWorld renders the 2x2 watered-crop droplet on integer pixels via plotWateredDropPos. No PNG in the diff. Credit: sophi-x-x (Farm Life pack rule retained).
- Autonomy: ran without stopping
- Blockers and escalations: none for this lane. Carried for Chief of Staff / Release Gate Reporter: origin/main aac6672 still fails tsc and 
> build:ci
> node scripts/with-app-env.mjs vite build

[nitro:vercel] ℹ Using nodejs24.x runtime.
[nitro:vercel] ℹ Using web entry format.
vite v8.3.1 building client environment for production...
transforming...
✓ 1728 modules transformed. (changelog.tsx:134, RISK-AMG-MAIN-TSC-001). Visual ruling still wanted before an integer 1:1 campfire draw (proposal only, not a stop).
