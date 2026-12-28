# DRUIDI Audio Manifest

Owner: Audio Lead. Live build of record: https://Xdruidi.grok.me.
**Nothing in this manifest has shipped or been approved for reuse.** The files listed here are not in the current build. Reusing them needs Chief of Staff and owner approval plus a Work Order.

## Legacy stockpile: provenance check (verified 2026-10-25)
- Files checked: `project-archive/public/audio/*.ogg` (11). These sit in the archive; there is no top-level `public/audio/`.
- **Method:** On 2026-10-25 (ET) I downloaded the official zips from kenney.nl asset pages into `/tmp/kenney-verify/` (verification copy only, never for game use) and compared md5 hashes of every `.ogg` in them (368 files) with the 11 archive files. **All 11 are exact md5 matches.** The `License.txt` in each zip states Creative Commons Zero (CC0) with a link to http://creativecommons.org/publicdomain/zero/1.0/.
- Zips used:
  - rpg-audio: https://kenney.nl/assets/rpg-audio (zip `kenney_rpg-audio.zip`)
  - impact-sounds: https://kenney.nl/assets/impact-sounds (zip `kenney_impact-sounds.zip`)
  - music-jingles: https://kenney.nl/assets/music-jingles (zip `kenney_music-jingles.zip`)
  - interface-sounds: https://kenney.nl/assets/interface-sounds was also downloaded. None of the 11 files comes from it.
- License: CC0 1.0. https://creativecommons.org/publicdomain/zero/1.0/
- Loudness: integrated LUFS (ffmpeg ebur128) is not meaningful for clips under about 0.4 s, which show as -70 (gated). Peak level (volumedetect max_volume) is given for every file.

| Path | md5 | Format | Rate | Ch | Duration (s) | Int. LUFS | Peak dB | Kenney pack / file | Result |
|---|---|---|---|---|---|---|---|---|---|
| project-archive/public/audio/bookOpen.ogg | 47a49480f57f056effb8b6f71335cda6 | Ogg Vorbis | 48000 | 2 | 0.154 | n/a (short) | -11.5 | rpg-audio / Audio/bookOpen.ogg | VERIFIED (md5) |
| project-archive/public/audio/chop.ogg | 8f357819da0d5101a67a5e46be6de1ab | Ogg Vorbis | 48000 | 2 | 0.240 | n/a (short) | 0.0 | rpg-audio / Audio/chop.ogg | VERIFIED (md5) |
| project-archive/public/audio/cloth1.ogg | 3c4786f48407df7594b6b61c3ab8a108 | Ogg Vorbis | 48000 | 2 | 0.661 | -22.9 | -3.5 | rpg-audio / Audio/cloth1.ogg | VERIFIED (md5) |
| project-archive/public/audio/creak1.ogg | 983491662cb14781dd0b08ce0191e3d6 | Ogg Vorbis | 48000 | 2 | 0.661 | -20.0 | -6.7 | rpg-audio / Audio/creak1.ogg | VERIFIED (md5) |
| project-archive/public/audio/doorOpen_1.ogg | 3c72451feefdd22bc5a2dd98b92f06ac | Ogg Vorbis | 48000 | 2 | 0.919 | -14.4 | 0.0 | rpg-audio / Audio/doorOpen_1.ogg | VERIFIED (md5) |
| project-archive/public/audio/footstep00.ogg | e5ba26b141619b182b206145b4047edb | Ogg Vorbis | 48000 | 2 | 0.249 | n/a (short) | 0.0 | rpg-audio / Audio/footstep00.ogg | VERIFIED (md5) |
| project-archive/public/audio/footstep_grass_000.ogg | c093e23e647821ea7bfc451541476d5a | Ogg Vorbis | 44100 | 2 | 0.778 | -25.7 | -1.1 | impact-sounds / Audio/footstep_grass_000.ogg | VERIFIED (md5) |
| project-archive/public/audio/footstep_grass_001.ogg | c12f296eb7db4fe1dda3b3d2b6ba0ad3 | Ogg Vorbis | 44100 | 2 | 0.674 | -24.9 | -1.2 | impact-sounds / Audio/footstep_grass_001.ogg | VERIFIED (md5) |
| project-archive/public/audio/footstep_snow_000.ogg | 453aee8cc86c73701d363534fcab0897 | Ogg Vorbis | 44100 | 2 | 0.374 | n/a (short) | -0.9 | impact-sounds / Audio/footstep_snow_000.ogg | VERIFIED (md5) |
| project-archive/public/audio/footstep_wood_000.ogg | 1e91d5054c6cdb4c645663b3f5ec6714 | Ogg Vorbis | 44100 | 2 | 0.250 | n/a (short) | -0.9 | impact-sounds / Audio/footstep_wood_000.ogg | VERIFIED (md5) |
| project-archive/public/audio/jingle.ogg | adb6b8fa1b15778072467c597dff25e6 | Ogg Vorbis | 44100 | 2 | 0.494 | -14.1 | -6.1 | music-jingles / Audio/Pizzicato jingles/jingles_PIZZI00.ogg (renamed) | VERIFIED (md5) |

Still open: the original download date and downloader of the archive copies are unknown. This does not affect the license, since the bytes are identical to Kenney's CC0 release. No sacred or liturgical content (all are foley, UI or jingle sounds).

## MANTRA-001 (Proposed)
Added 2026-10-28 (ET) per Chief of Staff ruling, from §6 of `ship/drafts/AUDIO_MANTRA-001_map.md` (rev1). **Proposed only: not shipped, not in the build, not served at https://Xdruidi.grok.me.** Sound IDs are to be reserved by the Data Registry Builder. Target paths are where Grok Build would place byte-identical copies of the archive files above.

| Sound ID | Target path | Source file | md5 | Duration (s) | Kenney pack | License | Status |
|---|---|---|---|---|---|---|---|
| sfx.ritual.sit | public/game/audio/foley/cloth1.ogg | project-archive/public/audio/cloth1.ogg | 3c4786f48407df7594b6b61c3ab8a108 | 0.661 | rpg-audio | CC0 1.0, VERIFIED (md5) | Proposed |
| sfx.ritual.rise | public/game/audio/foley/cloth1.ogg | project-archive/public/audio/cloth1.ogg | 3c4786f48407df7594b6b61c3ab8a108 | 0.661 | rpg-audio | CC0 1.0, VERIFIED (md5) | Proposed |
| sfx.codex.open | public/game/audio/foley/bookOpen.ogg | project-archive/public/audio/bookOpen.ogg | 47a49480f57f056effb8b6f71335cda6 | 0.154 | rpg-audio | CC0 1.0, VERIFIED (md5) | Proposed |
| sfx.hearth.bank | none | none | n/a | n/a | n/a | n/a | Proposed: silent in 001a (visual twin only) |
| (unassigned) | none | project-archive/public/audio/creak1.ogg | 983491662cb14781dd0b08ce0191e3d6 | 0.661 | rpg-audio | CC0 1.0, VERIFIED (md5) | Proposed: unassigned (no event) |

## 2026-12-05 08:18 ET: reconciliation against origin/main a52ccc3 (audio-lead daily run 1)
Source: `git ls-tree -r origin/main` in private clone /workspace/scratch/audio-lead/repo (clone of https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC.git; /workspace/druidi itself is not a git repository). Nothing here is a shipping claim. Live https://Xdruidi.grok.me serves assets/index-PZ4BeOms.js, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d (unchanged from the Oct 31 baseline).
- Audio files tracked on origin/main: 103, all under public/game/audio/ (by folder: birds 22, cat 20, cow 4, goat 4, rain 16, thunder 10, wind 22, root 5 = bell.mp3, cluck.wav, rooster.mp3, rooster.wav, theme.mp3). 78 distinct sounds once ogg/mp3 twins are merged.
- mods/sounds/*.json on origin/main: 1 (mods/sounds/mantra_chant.json). Owner hold GAP-AUDIO-CHANT-01 stands; not wired, not registered.
- Manifest rows above cover only the 11 project-archive/public/audio Kenney files; none of those 11 paths is tracked on origin/main.
- Unknown-source count, fresh this run: 103 of 103 tracked audio files have no row in this manifest. Licence for each: UNKNOWN. Provenance for each: UNKNOWN. (The Oct 25 roster figure of 4 is not reused.)
- These 103 files are served by the current build path (public/), so this is a licence gap on the repo, logged to the risk register as boundary 4 territory; no file was removed, replaced or relicensed.
- Local, unpushed-to-main registry of all 103 files by path-derived ID (licence/provenance UNKNOWN): src/game/audio-registry.ts on bot/audio-lead/daily 80232518. Status: Implemented - unverified.

## 2026-12-06 08:33 ET: reconciliation against origin/main 10d2d32 (audio-lead daily run 2)
Source: `git ls-tree -r origin/main` in private clone /workspace/scratch/audio-lead/repo after `git fetch origin`. Nothing here is a shipping claim. Live https://Xdruidi.grok.me serves assets/index-PZ4BeOms.js, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d (unchanged from the Oct 31 baseline).
- Audio files tracked on origin/main 10d2d32, re-counted fresh: 103, all under public/game/audio/. `git diff --stat a52ccc3 origin/main -- src/game/audio.ts public/game/audio` is empty, so the set and src/game/audio.ts are unchanged since run 1.
- mods/sounds/*.json on origin/main: 1 (mods/sounds/mantra_chant.json). Owner hold GAP-AUDIO-CHANT-01 stands; not wired.
- Unknown-source count, fresh: 103 of 103 tracked audio files have no licence row in this manifest. Licence: UNKNOWN for each. Provenance: UNKNOWN for each. RISK-AUD-LIC-REPO-001 remains open.
- New local check (bot/audio-lead/daily, not on main, not live): src/game/audio-load-paths.test.ts asserts every `this.load(...)` path in src/game/audio.ts resolves to a registered file in src/game/audio-registry.ts. Status: Implemented - unverified.

## 2026-12-07 08:17 ET, audio-lead daily run 3 (append)
- Fresh count on origin/main 10d2d3287bffa040493caac908f8f9a45c7c839d (git ls-tree -r, extensions ogg/wav/mp3/flac/m4a/webm): 103 audio files tracked. mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source: 103 of 103. Licence UNKNOWN and provenance UNKNOWN for each, as in src/game/audio-registry.ts; no licence filled without a cited source (RISK-AUD-LIC-REPO-001 still open).
- AUDIO-REG-003 reachability (clone bot/audio-lead/daily 34d41d0e, static check): 15 this.load(...) paths in src/game/audio.ts reach 102 of the 103 registered files (template segments match broadly, so an upper bound). Registered but unreached: 1, /game/audio/rooster.mp3 (the loaded rooster cue is /game/audio/rooster.wav). Served, never played; licence UNKNOWN.

## 2026-12-08 08:24 ET, audio-lead daily run 4 (append)
- Fresh count on origin/main 79856bd15b5cc5b0d2bf0264b1377040e1a498b1 (git ls-tree -r, extensions ogg/wav/mp3/flac/m4a/webm): 103 audio files tracked. The only change from 10d2d32 merged this run is src/routes/changelog.tsx (13 insertions); no audio file or src/game/audio.ts change. mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source: 103 of 103. Licence UNKNOWN and provenance UNKNOWN for each; none filled without a cited source (RISK-AUD-LIC-REPO-001 still open).
- AUDIO-MUTE-004 (clone bot/audio-lead/daily bff4ba04, static check, not on main, not live): src/game/audio-mute-gate.test.ts asserts only the master gain connects to the audio destination, every named bus (light, heavy, rain, storm, bell, bird, cat, music) feeds master, every other connect targets master, a named bus, or a local gain/panner node, and master gain is 0 while muted with toggleMute persisting. So the mute toggle covers every cue in audio.ts, including thunder (which has no own muted check but routes via master). Status: Implemented - unverified. Not heard in the running build.
- Live https://Xdruidi.grok.me still serves assets/index-PZ4BeOms.js, sha256 15a6e515f76efaf4f22d37d6cd29b469b1c02a0ed0d3e0c3ee771a21469aa50d.

## 2026-12-09 08:25 ET, audio-lead daily run 5 (append)
- Fresh count on origin/main 63305bfb0ec4ef71b7c066994c05f071c1a1d802 (git ls-tree -r, extensions ogg/wav/mp3/flac/m4a/webm): 103 audio files tracked, all under public/game/audio/ (0 outside). Changes since 79856bd merged this run: docs/BUILD_PIPELINE.md and docs/DRUIDI_BOT_CONTRACT.md only; no audio file or src/game/audio.ts change. mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source: 103 of 103. Licence UNKNOWN and provenance UNKNOWN for each; none filled without a cited source (RISK-AUD-LIC-REPO-001 still open).
- AUDIO-QUEUE-001 (clone bot/audio-lead/daily 53cfa415, not on main, not live): src/game/audio-queue-drain.test.ts asserts queued animal cues (cat cries exercised directly; songs, crows, moos, bleats by source check of the muted branch) are drained by playBirdsongs() every call, muted or unmuted, so muted play builds no backlog and unmuting releases no burst. No playback, asset, or save change. Status: Implemented - unverified. Not heard in the running build.
- Live https://Xdruidi.grok.me now serves assets/index-Cx-yklI6.js (changed from index-PZ4BeOms.js recorded on 2026-12-08), 431982 bytes, sha256 98fcc65feea4344fa957ba176e1b26d757b2d7966093daf17b3f8ef60a042591. grep -a in that entry bundle: "AudioContext" 0, "createGain" 0, "game/audio" 0. Other chunks not checked. So no audio code was found in the live entry bundle; whether the live build plays any sound is UNKNOWN (not listened to).

## 2026-12-10 08:25 ET, audio-lead daily run 6 (append)
- Fresh count on origin/main a719e9201a0918faf85a50e40722bf58f0bb99bd (git ls-tree -r, extensions ogg/wav/mp3/flac/m4a/webm): 103 audio files tracked, 0 outside public/game/audio/. Changes merged since 63305bf: src/routes/changelog.tsx only (CHANGELOG-012); no audio file or src/game/audio.ts change. mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source: 103 of 103. Licence UNKNOWN and provenance UNKNOWN for each; none filled without a cited source (RISK-AUD-LIC-REPO-001 still open).
- AUDIO-LIVE-001 (read-only, record at clone docs/reviews/AUDIO_LIVE-001_2026-12-10.md, commit 6f08fb9e): live https://Xdruidi.grok.me serves assets/index-Cx-yklI6.js (431982 bytes, sha256 98fcc65f…, unchanged since run 5) and assets/routes-DloImFXU.js (348528 bytes, sha256 545bbdfb05dbefc6e34d3a75c672d83d0abd1f4a10afa8b2a3fa8a7f29cd2e36). grep -a in routes: "AudioContext" 2, "webkitAudioContext" 1, "createGain" 19, "/game/audio/" 15, "new Audio(" 1. So the live build ships Web Audio playback code (correcting run 5's entry-only result). HEAD on live: /game/audio/bell.mp3, theme.mp3, rooster.wav, cluck.wav, birds/call.wav, cat/groan-01.wav, thunder/thunder-1.ogg all HTTP 200. Files with licence UNKNOWN are therefore served from the live host. Not heard; playback not exercised.

## 2026-12-11 08:19 ET, audio-lead daily run 7 (append)
- Fresh count on origin/main 6f6f04dd1cea2ab978646ac29c953dadc650fe7d (git ls-tree -r, extensions ogg/wav/mp3/flac/m4a/webm): 103 audio files tracked, 0 outside public/game/audio/. Audio-file or src/game/audio* paths changed a719e92..6f6f04d: 0. mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source: 103 of 103. Licence UNKNOWN and provenance UNKNOWN for each; none filled without a cited source (RISK-AUD-LIC-REPO-001 still open).
- AUDIO-LIVE-002 (read-only, record at clone docs/reviews/AUDIO_LIVE-002_2026-12-11.md, commit ea220bb7): live https://Xdruidi.grok.me now serves assets/index-BbO0e1p3.js (sha256 b9528d6eae3e7409e4b261a1e9ac421a7bb02491d3b9c774ed9f164ae3df1c18) and assets/routes-BuT8CCZ0.js (sha256 99560917c1e1846561cc86ad7f789f2241efd6189386e2e61ba11f59bfa0f86b), both new since run 6. In routes: AudioContext is created only in arm()/armContext(), called from the play/start handler, play-field pointerdown and the sound-setting setters (gesture-gated; no load-time call found). Visible sound panel: sliders Master, Music, Weather, Animals, Bell and a Mute button (aria-pressed). Settings {volume, weather, music, animals, bell, muted} persist in localStorage key xdruid-audio-v2. Live buses: master, light, heavy, rain, storm, bell (+ bird, cat). No on-screen text found telling the player sound starts on first click. Not heard; not exercised in a browser.

## 2026-12-12 08:34 ET — audio-lead run 8 reconciliation (dated append)
- Source: git ls-tree -r origin/main at 6f6f04dd1cea2ab978646ac29c953dadc650fe7d (clone /workspace/scratch/audio-lead/repo, git fetch exit 0).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm), fresh count: 103, all under public/game/audio/ (root 5, birds 22, cat 20, cow 4, goat 4, rain 16, thunder 10, wind 22). Unchanged from run 7.
- mods/sounds/*.json: 1 (mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source: 103 of 103. Licence: UNKNOWN for each (no licence row citable in this manifest; RISK-AUD-LIC-REPO-001 open).
- Live https://Xdruidi.grok.me: index-BbO0e1p3.js sha256 b9528d6eae3e7409…, routes-BuT8CCZ0.js sha256 99560917c1e18465…, styles-pt9SUkOJ.css sha256 26b63278390a964c… (unchanged since run 7).
- New review this run: docs/reviews/AUDIO_MUTE-005_2026-12-12.md (clone, branch bot/audio-lead/daily). Finding F1: bird heal tone is scheduled only when not muted (birdsong.ts:277, logic.ts:2405); muted play loses that heal. Proposed, gameplay lane decision.

- Correction (appended 08:20 ET): the heading of the run 8 section above says 08:34 ET; it was written at about 08:20 ET.

## Dated append 2026-12-13 08:20 ET (audio-lead daily run 9)
- Reconciled against origin/main 0743609522e81ef96a7254eb5cf730e1af1a1aaf (git ls-tree -r, fresh count this run): 103 audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm), all under public/game/audio/ (0 elsewhere). mods/sounds/*.json: 1 (mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source files: 103 of 103. Licence: UNKNOWN for each (no per-file licence citation present in this manifest; RISK-AUD-LIC-REPO-001 open).
- No asset added, removed, generated, or downloaded this run. AUDIO-MUTE-006 (private branch only) changes no asset and no sound ID.


## 2026-12-14 08:18 ET — audio-lead daily reconciliation, run 10
- Source: git ls-tree -r --name-only origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (fresh count this run).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/ (unchanged from run 9 count).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source: 103 of 103. Licence: UNKNOWN for each (no licence cited in this manifest for any file; RISK-AUD-LIC-REPO-001 open).
- No audio asset added, removed, generated, or downloaded this run. Slice AUDIO-SILENCE-001 is test-only (clone commit bc053c4).

## Dated append 2026-12-15 08:19 ET (audio-lead run 11)
- Reconciliation (fresh count): origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (unchanged since run 10), git ls-tree -r: 103 audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm), all under public/game/audio/ (0 elsewhere). mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence row citable in this manifest; RISK-AUD-LIC-REPO-001 open).
- No audio file added, generated, downloaded, or wired this run. Slice AUDIO-SILENCE-002 is test-only (goatsound.ts, roostersound.ts behaviour).

## Dated append 2026-12-16 08:27 ET (audio-lead run 12)
- Reconciliation (fresh count): origin/main 3e7cdfc46db68f253d4e5a43f4b5f708c7abce03 (unchanged since run 10), git ls-tree -r: 103 audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm), all under public/game/audio/ (0 elsewhere). mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json, owner hold GAP-AUDIO-CHANT-01, not wired).
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence row citable in this manifest; RISK-AUD-LIC-REPO-001 open).
- No audio file added, generated, downloaded, or wired this run. Slice AUDIO-ROOSTER-CLUCK-001 is test-only (roostersound.ts cluck behaviour, clone commit 6ef7717).

## 2026-12-17 08:24 ET — audio-lead daily reconciliation, run 13
- Source: git ls-tree -r origin/main at 2fe299e2be43a787e7edb9fb2d3b0c0f0b5dd432 (fetched 2026-12-17).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 12).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-COW-MOO-002 tests only (procedural/queued cue behaviour of src/game/cowsound.ts); no audio file added, removed, or referenced by path.


## 2026-12-18 08:26 ET — audio-lead daily reconciliation, run 14
- Source: git ls-tree -r origin/main at 8670ec3b41d43c5dee4c903afa7fd3b619f8fbf5 (fetched 2026-12-18).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 13).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-CAT-CRY-001 tests only (queued cry distance, cadence, and mewNow behaviour of src/game/catsound.ts); no audio file added, removed, or referenced by path.


## 2026-12-19 08:23 ET — audio-lead daily reconciliation, run 15
- Source: git ls-tree -r origin/main at 171b8a1784b9702240e530d2d6a5d03d12491649 (fetched 2026-12-19).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 14).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-GOAT-BLEAT-001 tests only (queued bleat distance, cadence, loose-pen, and storm/night wait-preservation behaviour of src/game/goatsound.ts); no audio file added, removed, or referenced by path.

## 2026-12-20 08:21 ET — audio-lead daily reconciliation, run 16
- Source: git ls-tree -r origin/main at aac66726d7bb24dcd65cfa993e163426bd26bb2e (fetched 2026-12-20).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 15).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-BIRDSONG-001 tests only (concurrency cap, threat alarm/takeoff/land transitions, rain/walk attenuation, and birdGlow decay in src/game/birdsong.ts); no audio file added, removed, or referenced by path.

## 2026-12-21 08:25 ET — audio-lead daily reconciliation, run 17
- Source: git ls-tree -r origin/main at aac66726d7bb24dcd65cfa993e163426bd26bb2e (fetched 2026-12-21; unchanged from run 16).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 16).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-BIRDSONG-002 tests only (dawn/dusk/midday cadence multipliers, per-species base waits, hour-20 night boundary, and blackbird heal distance/clock/hurt/3.2 s resolve/58 s cooldown gates in src/game/birdsong.ts); no audio file added, removed, or referenced by path.

## 2026-12-22 08:22 ET — audio-lead daily reconciliation, run 18
- Source: git ls-tree -r origin/main at 08c025370bff9c303c6425e3f8b1cd2dc9624fdf (fetched 2026-12-22).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 17).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-BUS-001 tests only (default SoundState defensive copy, [0, 1] clamping on all five bus setters, toggleMute independence, onSound subscribe/unsubscribe notifications, and localStorage persistence + malformed/corrupt JSON reload recovery in src/game/audio.ts); no audio file added, removed, or referenced by path.

## 2026-12-23 08:25 ET — audio-lead daily reconciliation, run 19
- Source: git ls-tree -r origin/main at d3e70c1ba3d8e2985ab494bddc73e52353b25b2c (fetched 2026-12-23).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 18).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-TOLL-001 tests only (tollHour first-reading silence, morning/noon/evening mark transitions, overlap/mute/bellLevel <= 0.01 gates, 6 s envelope cap, and syncSky bus targets + thunder bolt deduplication in src/game/audio.ts); no audio file added, removed, or referenced by path.

## 2026-12-24 08:22 ET — audio-lead daily reconciliation, run 20
- Source: git ls-tree -r origin/main at c74c254a32ca8f490308bc5fdfd3f014fdd7f6e5 (fetched 2026-12-24).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 19).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-WIND-001 tests only (heavyWind 0.62 gust threshold/linear ramp/day phase, setWind pre-arm safety, 0.03-delta deadband, [0, 1] clamping, lightBus/heavyBus inverse crossfade, setWeatherVolume scaling, and mute safety in src/game/audio.ts); no audio file added, removed, or referenced by path.
## 2026-12-25 08:26 ET — audio-lead daily reconciliation, run 21
- Source: git ls-tree -r origin/main at c74c254a32ca8f490308bc5fdfd3f014fdd7f6e5 (fetched 2026-12-25).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 20).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-MUSIC-001 tests only (music track load/failure-retry, silence-trimming measureMusic span, two-pass crossfade loop + onended voice cleanup, musicBus gain targets + setMusicVolume [0, 1] clamp/mute preservation, and visibilitychange AudioContext resume in src/game/audio.ts); no audio file added, removed, or referenced by path.
## 2026-12-26 08:21 ET — audio-lead daily reconciliation, run 22
- Source: git ls-tree -r origin/main at 6025ffb09a2f3a09c111f559451a7a61cf96c1d9 (fetched 2026-12-26).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/, 0 elsewhere (fresh count; unchanged from run 21).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Unknown-source files: 103 of 103. Licence per file: UNKNOWN (no per-file licence citation found in this manifest; RISK-AUD-LIC-REPO-001 open).
- Slice this run: AUDIO-ROTATE-001 tests only (preload ogg/mp3 negotiation & failure retry, initial 4-layer ambient loop startup with 0->1 0.35 s ramp and 50000 ms interval, rotate()/swap() crossfade with 0.4 s fade-out, <2-buffer skip guard, and 1600 ms delayed stop/disconnect voice-release including stop() throw resilience in src/game/audio.ts); no audio file added, removed, or referenced by path.

## 2026-12-27 08:22 ET — audio-lead daily reconciliation (run 23)
- Source: origin/main 6025ffb09a2f3a09c111f559451a7a61cf96c1d9 (git ls-tree -r, read in private clone /workspace/scratch/audio-lead/repo after git fetch exit 0).
- Audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm): 103, all under public/game/audio/; 0 elsewhere. Unknown-source count, re-counted fresh: 103/103 (no per-file provenance row cites a source). Licence per file: UNKNOWN (no citable licence row; RISK-AUD-LIC-REPO-001 open).
- mods/sounds/*.json: 1 (mods/sounds/mantra_chant.json), owner hold GAP-AUDIO-CHANT-01, not wired.
- Change vs 2026-12-26: none (same origin/main head). No audio files added, removed, generated, downloaded or wired. Slice AUDIO-CROW-001 is test-only (src/game/audio-crow.test.ts), exercising rooster.wav / cluck.wav already in the repo, licence UNKNOWN.



## 2026-12-28 audio-lead dated append (run 24)
- Inventory re-count (git ls-tree -r origin/main 111d660e…): 103 audio files (.ogg/.wav/.mp3/.flac/.m4a/.webm); unknown-source 103/103; licence UNKNOWN per file (no citable licence row in this manifest). mods/sounds/mantra_chant.json present, owner hold (GAP-AUDIO-CHANT-01), not wired.
- No audio files added, removed, generated, downloaded or wired. Slice AUDIO-MOO-001 is test only (src/game/audio-moo.test.ts, 8 tests) in private clone commit 5e8012832f6d0a28e69ee7da0139e86474cd8148; covers cow/<kind>.wav and goat/<kind>.wav playback paths (files' licence remains UNKNOWN).
- Live https://Xdruidi.grok.me bundle index-BbO0e1p3.js sha256 b9528d6e… unchanged; nothing from this lane shipped.

