import { test } from "node:test";
import assert from "node:assert/strict";
import { startPlayback, stepPlayback, validateClip } from "./anim-markers.ts";
import { TOOL_ANIM } from "./player-anim.ts";
import { TOOL_CONTACT_BY_SHEET, TOOL_FRAME_MS, describeToolContact, toolClip, toolContactDrift, toolContactMs } from "./tool-clips.ts";

test("every TOOL_ANIM action builds a valid one-shot clip with one tool_contact inside its frames", () => {
  for (const [kind, spec] of Object.entries(TOOL_ANIM)) {
    const clip = toolClip(kind);
    assert.ok(clip, kind);
    assert.deepEqual(validateClip(clip), []);
    assert.equal(clip.frameCount, spec.frames);
    assert.equal(clip.loop, false);
    assert.equal(clip.markers.length, 1);
    assert.equal(clip.markers[0].kind, "tool_contact");
    assert.ok(clip.markers[0].frame >= 0 && clip.markers[0].frame < spec.frames, kind);
  }
});

test("contact frames equal the marker table values", () => {
  assert.deepEqual({ ...TOOL_CONTACT_BY_SHEET }, { water: 4, shovel: 2, scythe: 3, axe: 3, hammer: 4 });
  assert.equal(TOOL_FRAME_MS, 125);
});

test("unknown action gives no clip and an honest watcher line", () => {
  assert.equal(toolClip("juggle"), null);
  assert.equal(toolContactMs("juggle"), null);
  assert.equal(describeToolContact("juggle"), "juggle: no measured contact frame.");
});

test("chop fires tool_contact when frame 4 is entered at 375 ms, not before, exactly once", () => {
  const clip = toolClip("chop");
  assert.ok(clip);
  assert.equal(toolContactMs("chop"), 375);
  let r = startPlayback(clip);
  assert.equal(r.events.length, 0);
  r = stepPlayback(clip, r.playback, 374);
  assert.equal(r.events.length, 0);
  r = stepPlayback(clip, r.playback, 1);
  assert.deepEqual(r.events.map((e) => [e.kind, e.frame]), [["tool_contact", 3]]);
  r = stepPlayback(clip, r.playback, 10_000);
  assert.equal(r.events.length, 0);
  assert.equal(r.playback.done, true);
});

test("one long tick still fires the contact once", () => {
  const clip = toolClip("till");
  assert.ok(clip);
  const r = stepPlayback(clip, startPlayback(clip).playback, 5_000);
  assert.deepEqual(r.events.map((e) => e.frame), [2]);
  assert.equal(r.playback.done, true);
});

test("drift report names chop: runtime hit 4 vs table 3 (DEBT-ANIM-CHOPHIT-001)", () => {
  assert.deepEqual(toolContactDrift(), [{ kind: "chop", sheet: "axe", runtimeHit: 4, tableContact: 3 }]);
  assert.equal(describeToolContact("chop"), "chop: the axe lands on frame 4 of 6; the game currently resolves it on frame 5, 1 frame late.");
  assert.equal(describeToolContact("water"), "water: the water lands on frame 5 of 8.");
});
