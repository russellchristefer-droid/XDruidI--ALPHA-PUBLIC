import { test } from "node:test";
import assert from "node:assert/strict";
import { startPlayback, stepPlayback, validateClip } from "./anim-markers.ts";
import type { Dir } from "./content.ts";
import { WALK_ANIM, describeClip, walkFps } from "./player-anim.ts";
import {
  WALK_FOOT_LAND_BY_DIR,
  WALK_FRAMES,
  describeWalkFootfalls,
  footLandIntervalMs,
  stridePxPerFootfall,
  walkClip,
  walkFrameMs,
} from "./walk-clips.ts";

const DIRS: readonly Dir[] = ["s", "e", "w", "n"];

test("every facing builds a valid looping 8-frame walk clip matching describeClip", () => {
  for (const dir of DIRS) {
    const desc = describeClip({ dir, speed: WALK_ANIM.refSpeed, downed: false, hands: false, action: null, cast: false, tool: null });
    assert.equal(desc.clip, "walk");
    assert.equal(desc.frames, WALK_FRAMES);
    const clip = walkClip(dir);
    assert.deepEqual(validateClip(clip), []);
    assert.equal(clip.id, `walk:${dir}`);
    assert.equal(clip.frameCount, WALK_FRAMES);
    assert.equal(clip.loop, true);
    assert.equal(clip.markers.length, 2);
    for (const m of clip.markers) {
      assert.equal(m.kind, "foot_land");
      assert.ok(m.frame >= 0 && m.frame < WALK_FRAMES, dir);
    }
  }
});

test("foot_land frames equal the validator-reproduced DRUIDI_MARKER_TABLE values with 4-frame spacing", () => {
  assert.deepEqual({ ...WALK_FOOT_LAND_BY_DIR }, { s: [1, 5], e: [2, 6], w: [2, 6], n: [1, 5] });
  for (const dir of DIRS) {
    const pair = WALK_FOOT_LAND_BY_DIR[dir];
    assert.equal(pair[1] - pair[0], WALK_FRAMES / 2, dir);
  }
});

test("walkFrameMs, footLandIntervalMs, and stridePxPerFootfall follow walkFps speed clamps", () => {
  // Base walk: 64 px/s -> 10 fps -> 100 ms/frame, 400 ms/step, 25.6 px/step
  assert.equal(walkFps(64), 10);
  assert.equal(walkFrameMs(64), 100);
  assert.equal(footLandIntervalMs(64), 400);
  assert.ok(Math.abs(stridePxPerFootfall(64) - 25.6) < 1e-9);

  // Downed (22 px/s) and stopped (0 px/s) clamp to min 4 fps -> 250 ms/frame, 1000 ms/step
  assert.equal(walkFrameMs(22), 250);
  assert.equal(footLandIntervalMs(22), 1000);
  assert.equal(stridePxPerFootfall(22), 22);
  assert.equal(walkFrameMs(0), 250);
  assert.equal(stridePxPerFootfall(0), 0);

  // Run (112 px/s) clamps to max 16 fps -> 62.5 ms/frame, 250 ms/step, 28 px/step
  assert.equal(walkFrameMs(112), 62.5);
  assert.equal(footLandIntervalMs(112), 250);
  assert.equal(stridePxPerFootfall(112), 28);
});

test("south walk fires foot_land on frame 1 at 100 ms, frame 5 at 500 ms, and wraps on loop 1 at 900 ms", () => {
  const clip = walkClip("s", 64);
  let r = startPlayback(clip);
  assert.equal(r.events.length, 0);

  r = stepPlayback(clip, r.playback, 99);
  assert.equal(r.events.length, 0);

  r = stepPlayback(clip, r.playback, 1);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame, e.loop]), [["foot_land", 1, 0]]);

  r = stepPlayback(clip, r.playback, 399);
  assert.equal(r.events.length, 0);

  r = stepPlayback(clip, r.playback, 1);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame, e.loop]), [["foot_land", 5, 0]]);

  r = stepPlayback(clip, r.playback, 400);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame, e.loop]), [["foot_land", 1, 1]]);
});

test("east/west walk fires foot_land on frames 2 and 6, and a long hidden-tab step caps replayed loops", () => {
  const clip = walkClip("e", 64);
  let r = startPlayback(clip);
  r = stepPlayback(clip, r.playback, 200);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame]), [["foot_land", 2]]);
  r = stepPlayback(clip, r.playback, 400);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame]), [["foot_land", 6]]);

  // 10 s step at 800 ms/loop skips whole loops silently (DEF-AMV-ANIMMARKER-REPLAY-001)
  const jumped = stepPlayback(clip, startPlayback(clip).playback, 10_000);
  assert.ok(jumped.events.length <= 2);
  assert.ok(jumped.skippedLoops > 0);
});

test("describeWalkFootfalls gives a plain-language watcher line", () => {
  assert.equal(
    describeWalkFootfalls("s", 64),
    "walk (s): 8 frames at 10 fps (100 ms/frame); foot land on frames 2 and 6, every 400 ms (25.6 px/step).",
  );
  assert.equal(
    describeWalkFootfalls("e", 112),
    "walk (e): 8 frames at 16 fps (62.5 ms/frame); foot land on frames 3 and 7, every 250 ms (28 px/step).",
  );
});
