import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CHANT_CLIP,
  CHANT_ROUND_MS,
  chantEventsBetween,
  describeChant,
  sampleChant,
  startChant,
} from "./chant-clips.ts";
import { startPlayback, stepPlayback, validateClip } from "./anim-markers.ts";

describe("ANIM-MARKER-015 chant breath clip adapter", () => {
  it("holds f0 for inhale and f1 for exhale, 1500 ms each, over a 9000 ms round", () => {
    assert.equal(CHANT_ROUND_MS, 9000);
    const frames = [0, 1499, 1500, 2999, 3000, 4500, 6000, 7500, 8999].map((ms) => sampleChant(ms).frame);
    assert.deepEqual(frames, [0, 0, 1, 1, 0, 1, 0, 1, 1]);
    assert.equal(sampleChant(0).phase, 1);
    assert.equal(sampleChant(8999).phase, 6);
    assert.equal(sampleChant(8999).released, false);
  });

  it("steps the counter +18 per completed phase to 108 and holds f1 once released", () => {
    assert.equal(sampleChant(0).counts, 0);
    assert.equal(sampleChant(1500).counts, 18);
    assert.equal(sampleChant(8999).counts, 90);
    const end = sampleChant(9000);
    assert.deepEqual([end.counts, end.frame, end.phase, end.released], [108, 1, 6, true]);
    assert.deepEqual(sampleChant(60000), end);
  });

  it("fires each marker once on its switch, even across one long step", () => {
    assert.deepEqual(startChant().map((e) => e.marker), ["chant_start", "inhale"]);
    const all = chantEventsBetween(0, 20000);
    assert.deepEqual(all.map((e) => e.marker + "@" + e.atMs + "/f" + e.frame), [
      "exhale@1500/f1", "inhale@3000/f0", "exhale@4500/f1", "inhale@6000/f0", "exhale@7500/f1", "release@9000/f1",
    ]);
    const stepped: string[] = [];
    for (let t = 0; t < 10000; t += 16) stepped.push(...chantEventsBetween(t, t + 16).map((e) => e.marker + "@" + e.atMs));
    assert.deepEqual(stepped, all.map((e) => e.marker + "@" + e.atMs));
    assert.equal(chantEventsBetween(1499, 1500)[0].marker, "exhale");
    assert.equal(chantEventsBetween(1500, 1501).length, 0);
  });

  it("never switches frames faster than 1500 ms", () => {
    let last = 0;
    let lastFrame = sampleChant(0).frame;
    for (let t = 1; t < CHANT_ROUND_MS; t++) {
      const f = sampleChant(t).frame;
      if (f !== lastFrame) {
        assert.ok(t - last >= 1500, "switch at " + t + " only " + (t - last) + " ms after the last");
        last = t;
        lastFrame = f;
      }
    }
  });

  it("agrees with the anim-markers playback layer frame for frame", () => {
    assert.deepEqual(validateClip(CHANT_CLIP), []);
    let pb = startPlayback(CHANT_CLIP).playback;
    for (let t = 0; t < CHANT_ROUND_MS; t += 100) {
      assert.equal(pb.frame, sampleChant(t).frame, "frame at " + t + " ms");
      pb = stepPlayback(CHANT_CLIP, pb, 100).playback;
    }
  });

  it("states the index base in the watcher line and rejects bad input", () => {
    assert.equal(describeChant(3000), "Chant phase 3 of 6, inhale, frame 1 (table frame 0, 0-based), 36 of 108 counts.");
    assert.match(describeChant(9000), /^Chant released on frame 2 \(table frame 1, 0-based\), 108 of 108 counts\./);
    assert.throws(() => sampleChant(-1), RangeError);
    assert.throws(() => sampleChant(Number.NaN), RangeError);
    assert.throws(() => chantEventsBetween(10, 5), RangeError);
  });
});
