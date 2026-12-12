import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TOOL_ANIM,
  WALK_ANIM,
  describeClip,
  visibleFrame,
  advancePlayerAnim,
  resetPlayerAnim,
  animSample,
  playerPivotX,
  SIDE_PIVOT_X,
  FACE_PIVOT_X,
  type AnimInput,
} from "./player-anim.ts";

const base = (over: Partial<AnimInput> = {}): AnimInput => ({
  dir: "s",
  speed: 0,
  downed: false,
  hands: false,
  action: null,
  cast: false,
  tool: null,
  ...over,
});

test("an action outranks casting, walking, hands and a held tool", () => {
  const c = describeClip(base({ action: { kind: "chop", elapsed: 0, dur: 1 }, cast: true, speed: 64, hands: true, tool: "axe" }));
  assert.deepEqual(c, { clip: "act:chop", sheet: "axe", frames: 6 });
});

test("every tool action plays its own sheet and frame count", () => {
  for (const [kind, spec] of Object.entries(TOOL_ANIM)) {
    const c = describeClip(base({ action: { kind, elapsed: 0, dur: 1 } }));
    assert.equal(c.clip, "act:" + kind);
    assert.equal(c.sheet, spec.sheet);
    assert.equal(c.frames, spec.frames);
    assert.ok(spec.hit >= 0 && spec.hit < spec.frames, kind + " hit frame inside the sheet");
  }
});

test("an action with no tool sheet falls back to the two-frame hands idle", () => {
  assert.deepEqual(describeClip(base({ action: { kind: "no-such-action", elapsed: 0, dur: 1 } })), { clip: "handsidle", sheet: "handsidle", frames: 2 });
});

test("casting shows hands up, walking or still, ahead of a normal walk", () => {
  assert.equal(describeClip(base({ cast: true, speed: 64 })).clip, "handsUpWalk");
  assert.equal(describeClip(base({ cast: true, speed: 1 })).clip, "handsUpIdle");
  assert.equal(describeClip(base({ cast: true, speed: 0, tool: "axe" })).clip, "handsUpIdle");
});

test("walking switches on above speed 1, with or without carried hands", () => {
  assert.equal(describeClip(base({ speed: 1 })).clip, "idle");
  assert.equal(describeClip(base({ speed: 1.01 })).clip, "walk");
  assert.equal(describeClip(base({ speed: 64, hands: true })).clip, "handswalk");
  assert.equal(describeClip(base({ speed: 64, tool: "axe" })).clip, "walk");
});

test("standing still shows the held tool only when hands are free", () => {
  assert.deepEqual(describeClip(base({ tool: "axe" })), { clip: "axe", sheet: "axe", frames: 1 });
  assert.equal(describeClip(base({ tool: "axe", hands: true })).clip, "handsidle");
  assert.equal(describeClip(base()).clip, "idle");
});

test("a tool action frame follows elapsed/dur, reaches the hit frame and never passes the last frame", () => {
  const spec = TOOL_ANIM.chop;
  const at = (elapsed: number, dur = 1) => visibleFrame(base({ action: { kind: "chop", elapsed, dur } }));
  assert.equal(at(0), 0);
  assert.equal(at(spec.hit / spec.frames), spec.hit);
  assert.equal(at(spec.hit / spec.frames - 0.001), spec.hit - 1);
  assert.equal(at(0.999), spec.frames - 1);
  assert.equal(at(1), spec.frames - 1);
  assert.equal(at(5), spec.frames - 1);
});

test("a zero-length action is timed as at least 0.05 s, so it never divides by zero", () => {
  const f = visibleFrame(base({ action: { kind: "water", elapsed: 0.025, dur: 0 } }));
  assert.equal(f, Math.floor((0.025 / 0.05) * TOOL_ANIM.water.frames));
  assert.ok(Number.isFinite(f));
});

test("an action holds the anim phase at 0 while it plays, and the sample reports idle fps", () => {
  resetPlayerAnim();
  const act = base({ action: { kind: "till", elapsed: 0.2, dur: 1 } });
  advancePlayerAnim(act, 0.5);
  advancePlayerAnim(act, 0.5);
  const s = animSample(act);
  assert.equal(s.clip, "act:till");
  assert.equal(s.fps, WALK_ANIM.idleFps);
  assert.equal(s.frame, Math.floor(0.2 * TOOL_ANIM.till.frames));
  resetPlayerAnim();
});

test("the sample facing and pivot follow the direction of travel", () => {
  resetPlayerAnim();
  const east = base({ dir: "e", speed: 64 });
  advancePlayerAnim(east, 0.1);
  const s = animSample(east);
  assert.equal(s.facing, "e");
  assert.equal(s.pivotX, SIDE_PIVOT_X);
  assert.equal(playerPivotX("w"), SIDE_PIVOT_X);
  assert.equal(playerPivotX("n"), FACE_PIVOT_X);
  assert.equal(playerPivotX("s"), FACE_PIVOT_X);
  resetPlayerAnim();
});
