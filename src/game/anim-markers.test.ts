import assert from "node:assert/strict";
import test from "node:test";
import {
  MARKER_KINDS, describePlayback, nextMarkerFrame, pausePlayback, resumePlayback, seekPlayback,
  setPlaybackSpeed, startPlayback, stepPlayback, validateClip, type AnimClip,
} from "./anim-markers.ts";

// Synthetic test clips. Frame counts and marker frames here are fixtures, not measured pack values.
const swing: AnimClip = { id: "test-swing", frameCount: 6, frameMs: 100, loop: false, markers: [{ frame: 3, kind: "tool_contact" }] };
// Mirrors the numbers declared in src/groveCrownWalker13.js (13 frames, 83 ms, foot_land on 0 and 6).
const walker: AnimClip = {
  id: "grove-crown-walker-13", frameCount: 13, frameMs: 83, loop: true,
  markers: [{ frame: 0, kind: "foot_land" }, { frame: 6, kind: "foot_land" }],
};

test("marker kinds match addendum 16.3 item 2", () => {
  assert.deepEqual([...MARKER_KINDS], ["tool_contact", "hand_reach", "foot_land", "item_pickup", "item_drop", "spell_release"]);
});

test("validateClip rejects bad frames, kinds, timing and duplicates", () => {
  assert.deepEqual(validateClip(swing), []);
  const bad = validateClip({ id: "", frameCount: 0, frameMs: 0, loop: false, markers: [] });
  assert.equal(bad.length, 3);
  const out = validateClip({ ...swing, markers: [{ frame: 6, kind: "tool_contact" }] });
  assert.match(out[0], /outside 0..5/);
  const dup = validateClip({ ...swing, markers: [{ frame: 3, kind: "tool_contact" }, { frame: 3, kind: "tool_contact" }] });
  assert.match(dup[0], /duplicate/);
  // @ts-expect-error unknown kind is a type error and a runtime error
  assert.match(validateClip({ ...swing, markers: [{ frame: 1, kind: "sparkle" }] })[0], /unknown marker kind/);
  assert.throws(() => startPlayback({ ...swing, frameMs: Number.NaN }));
});

test("tool_contact fires on the exact frame it is entered, never a frame late", () => {
  let r = startPlayback(swing);
  assert.equal(r.events.length, 0);
  r = stepPlayback(swing, r.playback, 299);
  assert.equal(r.playback.frame, 2);
  assert.equal(r.events.length, 0);
  r = stepPlayback(swing, r.playback, 1);
  assert.equal(r.playback.frame, 3);
  assert.deepEqual(r.events, [{ clipId: "test-swing", kind: "tool_contact", frame: 3, loop: 0 }]);
  r = stepPlayback(swing, r.playback, 99);
  assert.equal(r.events.length, 0);
});

test("one long step that crosses the contact frame still fires it once", () => {
  const r = stepPlayback(swing, startPlayback(swing).playback, 450);
  assert.equal(r.playback.frame, 4);
  assert.equal(r.events.filter((e) => e.kind === "tool_contact").length, 1);
});

test("a one-shot clip holds its last frame and finishes", () => {
  let r = stepPlayback(swing, startPlayback(swing).playback, 10_000);
  assert.equal(r.playback.frame, 5);
  assert.equal(r.playback.done, true);
  assert.equal(r.playback.playing, false);
  assert.equal(r.events.length, 1);
  r = stepPlayback(swing, r.playback, 1000);
  assert.equal(r.events.length, 0);
});

test("a looping walk lands both feet every loop with no pop at the wrap", () => {
  let r = startPlayback(walker);
  assert.deepEqual(r.events.map((e) => e.frame), [0]);
  const frames: number[] = [];
  for (let i = 0; i < 26; i++) {
    r = stepPlayback(walker, r.playback, 83);
    for (const e of r.events) frames.push(e.frame);
  }
  assert.deepEqual(frames, [6, 0, 6, 0]);
  assert.equal(r.playback.loops, 2);
  assert.equal(r.playback.frame, 0);
});

test("a hidden-tab step skips whole loops instead of replaying a burst of footsteps", () => {
  const r = stepPlayback(walker, startPlayback(walker).playback, 83 * 13 * 50 + 83 * 6);
  assert.ok(r.skippedLoops >= 48);
  assert.ok(r.events.length <= 4);
  assert.equal(r.playback.frame, 6);
  assert.equal(r.playback.loops, 50);
});

test("pause, speed and seek control playback without fake markers", () => {
  let pb = pausePlayback(startPlayback(swing).playback);
  assert.equal(stepPlayback(swing, pb, 1000).playback.frame, 0);
  pb = setPlaybackSpeed(resumePlayback(pb), 2);
  const r = stepPlayback(swing, pb, 150);
  assert.equal(r.playback.frame, 3);
  assert.equal(r.events.length, 1);
  assert.equal(setPlaybackSpeed(pb, 99).speed, 4);
  assert.equal(setPlaybackSpeed(pb, Number.NaN).speed, 0);
  assert.equal(stepPlayback(swing, setPlaybackSpeed(pb, 0), 500).playback.frame, 0);
  const seeked = seekPlayback(swing, pb, 3);
  assert.equal(seeked.frame, 3);
  assert.equal(seekPlayback(swing, pb, 99).frame, 5);
  assert.equal(stepPlayback(swing, seeked, 50).events.length, 0);
});

test("watcher line and next-marker lookup are readable", () => {
  const pb = startPlayback(swing).playback;
  assert.equal(describePlayback(swing, pb), "test-swing: frame 1 of 6, playing; tool contact on frame 4.");
  assert.equal(nextMarkerFrame(swing, pb, "tool_contact"), 3);
  assert.equal(nextMarkerFrame(swing, pb, "item_drop"), null);
  assert.equal(nextMarkerFrame(walker, seekPlayback(walker, startPlayback(walker).playback, 8), "foot_land"), 0);
});

test("playback never mutates the state it was given", () => {
  const pb = startPlayback(swing).playback;
  const copy = structuredClone(pb);
  stepPlayback(swing, pb, 350);
  assert.deepEqual(pb, copy);
});

// DEF-AMV-ANIMMARKER-REPLAY-001 regression: the validator's probe clip (4 x 100 ms, loop, foot_land on frame 2).
test("one step never fires a loop clip's markers more than once (DEF-AMV-ANIMMARKER-REPLAY-001)", () => {
  const probe: AnimClip = { id: "probe-replay", frameCount: 4, frameMs: 100, loop: true, markers: [{ frame: 2, kind: "foot_land" }] };
  for (let dt = 1; dt <= 5000; dt += 7) {
    const r = stepPlayback(probe, startPlayback(probe).playback, dt);
    assert.ok(r.events.length <= 1, `dt ${dt} fired ${r.events.length}`);
    if (dt >= 400) assert.equal(r.events.length, 1, `dt ${dt} dropped the footfall`);
    const frames = Math.floor(dt / 100);
    assert.equal(r.playback.frame, frames % 4, `dt ${dt} frame`);
    assert.equal(r.playback.loops, Math.floor(frames / 4), `dt ${dt} loops`);
    assert.equal(r.playback.heldMs, dt % 100, `dt ${dt} heldMs`);
  }
  for (const [dt, skipped] of [[399, 0], [799, 0], [800, 1], [1199, 1], [5000, 11]] as const) {
    assert.equal(stepPlayback(probe, startPlayback(probe).playback, dt).skippedLoops, skipped, `dt ${dt}`);
  }
});
