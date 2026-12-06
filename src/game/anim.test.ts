import assert from "node:assert/strict";
import test from "node:test";
import { createGame } from "./content.ts";
import { step } from "./logic.ts";
import { encodeState } from "./save.ts";
import {
  advancePlayerAnim,
  animPhase,
  animSample,
  describeClip,
  footWorldX,
  resetPlayerAnim,
  walkFps,
  wantsQa,
  WALK_ANIM,
  type AnimInput,
} from "./player-anim.ts";

const idle = { mx: 0, my: 0, run: false, frozen: false };

function pose(over: Partial<AnimInput> = {}): AnimInput {
  return { dir: "s", speed: 64, downed: false, hands: false, action: null, cast: false, tool: null, ...over };
}

test("walk fps follows speed and stays inside the clamps", () => {
  assert.equal(walkFps(WALK_ANIM.refSpeed), 10);
  assert.equal(walkFps(112), 16);
  assert.equal(walkFps(22), WALK_ANIM.min);
  assert.equal(walkFps(36), walkFps(36));
  assert.ok(walkFps(36) > WALK_ANIM.min && walkFps(36) < 10);
  assert.equal(walkFps(0), WALK_ANIM.min);
  assert.equal(walkFps(10000), WALK_ANIM.max);
});

test("a reset returns to frame 0, and a steady walk does not", () => {
  resetPlayerAnim();
  const walk = pose();
  advancePlayerAnim(walk, 0.05);
  assert.equal(animSample(walk).frame, 0);
  advancePlayerAnim(walk, 0.2);
  advancePlayerAnim(walk, 0.2);
  const moving = animPhase();
  assert.ok(moving > 0);
  advancePlayerAnim(walk, 0.05);
  assert.ok(animPhase() > moving);

  advancePlayerAnim(pose({ dir: "e" }), 0.2);
  assert.equal(animPhase(), 0);
  assert.equal(animSample(pose({ dir: "e" })).frame, 0);

  advancePlayerAnim(walk, 0.3);
  advancePlayerAnim(pose({ speed: 0 }), 0.2);
  assert.equal(animSample(pose({ speed: 0 })).frame, 0);
  assert.equal(animSample(pose({ speed: 0 })).clip, "idle");

  advancePlayerAnim(walk, 0.3);
  advancePlayerAnim(pose({ action: { kind: "till", elapsed: 0, dur: 1 } }), 0.2);
  assert.equal(animSample(pose({ action: { kind: "till", elapsed: 0, dur: 1 } })).frame, 0);
  advancePlayerAnim(walk, 0.05);
  assert.equal(animSample(walk).frame, 0);

  advancePlayerAnim(walk, 0.3);
  advancePlayerAnim(pose({ downed: true, speed: 22 }), 0.2);
  assert.equal(animPhase(), 0);
  assert.equal(describeClip(pose({ downed: true, speed: 22 })).sheet, "walk");

  advancePlayerAnim(walk, 0.3);
  advancePlayerAnim(pose({ hands: true }), 0.2);
  assert.equal(animPhase(), 0);
  assert.equal(animSample(pose({ hands: true })).clip, "handswalk");
});

test("a mid-walk speed change does not rewind or skip a frame", () => {
  resetPlayerAnim();
  const walk = pose();
  advancePlayerAnim(walk, 0.05);
  for (let i = 0; i < 8; i++) advancePlayerAnim(walk, 0.05);
  const before = animPhase();
  const frameBefore = animSample(walk).frame;
  const run = pose({ speed: 112 });
  advancePlayerAnim(run, 0.05);
  const after = animPhase();
  const frameAfter = animSample(run).frame;
  assert.ok(after > before);
  assert.ok(after - before <= 1);
  assert.ok(frameAfter >= frameBefore);
  assert.ok(frameAfter <= frameBefore + 1);
  assert.equal(animSample(run).fps, 16);
});

test("east and west put the pivot on the same world x", () => {
  const east = footWorldX(180, 37, 0.42, false);
  const west = footWorldX(180, 37, 0.42, true);
  assert.ok(Math.abs(east - west) < 1);
});

test("getAnim is only offered when the url asks for qa", () => {
  assert.equal(wantsQa(""), false);
  assert.equal(wantsQa("?play=1"), false);
  assert.equal(wantsQa("?qa"), true);
  assert.equal(wantsQa("?qa=1"), true);
});

test("the anim clock is not written into the save", () => {
  const s = createGame();
  const before = Object.keys(JSON.parse(encodeState(s)).state).sort();
  step(s, 0.05, idle);
  advancePlayerAnim(pose(), 0.05);
  const after = Object.keys(JSON.parse(encodeState(s)).state).sort();
  assert.deepEqual(after, before);
});
