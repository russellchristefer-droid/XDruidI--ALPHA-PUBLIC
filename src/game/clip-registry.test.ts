import test from "node:test";
import assert from "node:assert/strict";
import { validateClip } from "./anim-markers.ts";
import { TOOL_ANIM, WALK_ANIM, type AnimInput } from "./player-anim.ts";
import {
  clipRegistrySummary,
  describeActiveClip,
  describeClipRegistry,
  DIRS,
  listMeasuredClips,
  resolveAnimClip,
  UNMEASURED_CLIP_CLAUSES,
} from "./clip-registry.ts";

function baseInput(overrides: Partial<AnimInput> = {}): AnimInput {
  return {
    dir: "s",
    speed: 0,
    downed: false,
    hands: false,
    action: null,
    cast: false,
    tool: null,
    ...overrides,
  };
}

test("listMeasuredClips returns all 8 tool clips and 4 walk clips, every one valid", () => {
  const clips = listMeasuredClips(WALK_ANIM.refSpeed);
  assert.equal(clips.length, Object.keys(TOOL_ANIM).length + DIRS.length);
  assert.equal(clips.length, 12);
  const ids = new Set(clips.map((c) => c.id));
  assert.equal(ids.size, 12);
  for (const clip of clips) {
    assert.deepEqual(validateClip(clip), []);
  }
});

test("resolveAnimClip maps tool actions and surfaces runtime-vs-table drift", () => {
  const water = resolveAnimClip(baseInput({ action: { kind: "water", elapsed: 0, dur: 1 } }));
  assert.equal(water.status, "mapped");
  assert.equal(water.kind, "tool");
  assert.equal(water.clip.id, "act:water");
  assert.equal(water.driftFrames, 0);

  const chop = resolveAnimClip(baseInput({ action: { kind: "chop", elapsed: 0.2, dur: 0.75 } }));
  assert.equal(chop.status, "mapped");
  assert.equal(chop.kind, "tool");
  assert.equal(chop.clip.id, "act:chop");
  assert.equal(chop.driftFrames, 1);
  assert.match(chop.note, /1 frame late/);
});

test("resolveAnimClip maps walk and handswalk to validated directional walk clips", () => {
  const walkEast = resolveAnimClip(baseInput({ dir: "e", speed: 64 }));
  assert.equal(walkEast.status, "mapped");
  assert.equal(walkEast.kind, "walk");
  assert.equal(walkEast.variant, "walk");
  assert.equal(walkEast.clip.id, "walk:e");
  assert.deepEqual(
    walkEast.clip.markers.map((m) => m.frame),
    [2, 6],
  );

  const handsWalkNorth = resolveAnimClip(baseInput({ dir: "n", speed: 36, hands: true }));
  assert.equal(handsWalkNorth.status, "mapped");
  assert.equal(handsWalkNorth.kind, "walk");
  assert.equal(handsWalkNorth.variant, "handswalk");
  assert.equal(handsWalkNorth.clip.id, "walk:n");
  assert.deepEqual(
    handsWalkNorth.clip.markers.map((m) => m.frame),
    [1, 5],
  );
});

test("resolveAnimClip reports cast, idle, held-tool, and unknown actions as unmeasured without inventing markers", () => {
  const castIdle = resolveAnimClip(baseInput({ cast: true, speed: 0 }));
  assert.equal(castIdle.status, "unmeasured");
  assert.equal(castIdle.clipId, "handsUpIdle");
  assert.match(castIdle.reason, /UNMEASURED/);

  const castWalk = resolveAnimClip(baseInput({ cast: true, speed: 64 }));
  assert.equal(castWalk.status, "unmeasured");
  assert.equal(castWalk.clipId, "handsUpWalk");

  const idle = resolveAnimClip(baseInput());
  assert.equal(idle.status, "unmeasured");
  assert.equal(idle.clipId, "idle");

  const held = resolveAnimClip(baseInput({ tool: "axe" }));
  assert.equal(held.status, "unmeasured");
  assert.equal(held.clipId, "axe");

  const unknownAct = resolveAnimClip(baseInput({ action: { kind: "dance", elapsed: 0, dur: 0.5 } }));
  assert.equal(unknownAct.status, "unmeasured");
  assert.match(unknownAct.note, /dance/);
});

test("clipRegistrySummary and watcher text report exact counts, drift, and unmeasured clauses", () => {
  const summary = clipRegistrySummary();
  assert.equal(summary.measuredClips, 12);
  assert.equal(summary.toolClips, 8);
  assert.equal(summary.walkClips, 4);
  assert.equal(summary.driftingTools.length, 1);
  assert.equal(summary.driftingTools[0].kind, "chop");
  assert.equal(summary.unmeasuredClauses, UNMEASURED_CLIP_CLAUSES);

  const line = describeClipRegistry();
  assert.match(line, /12 measured clips \(8 tool, 4 walk\)/);
  assert.match(line, /1 tool drifts from the marker table \(chop: runtime frame 5 vs table frame 4\)/);
  assert.match(line, /unmeasured: cast, idle, pickup, drop/);

  const active = describeActiveClip(baseInput({ dir: "s", speed: 64 }));
  assert.match(active, /walk \(s\): 8 frames/);
});
