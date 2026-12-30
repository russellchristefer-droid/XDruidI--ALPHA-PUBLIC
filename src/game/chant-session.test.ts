import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CHANT_COUNTS_PER_ROUND, CHANT_ROUND_MS } from "./chant-clips.ts";
import {
  describeChantSession,
  interruptChantSession,
  pauseChantSession,
  resumeChantSession,
  sampleChantSession,
  startChantSession,
  stepChantSession,
  type ChantSession,
} from "./chant-session.ts";

function run(deltas: number[]): { session: ChantSession; markers: string[] } {
  const start = startChantSession();
  let session = start.session;
  const markers = start.events.map((e) => e.marker + "@" + e.atMs);
  for (const dt of deltas) {
    const r = stepChantSession(session, dt);
    session = r.session;
    for (const e of r.events) markers.push(e.marker + "@" + e.atMs);
  }
  return { session, markers };
}

const FULL = [
  "chant_start@0",
  "inhale@0",
  "exhale@1500",
  "inhale@3000",
  "exhale@4500",
  "inhale@6000",
  "exhale@7500",
  "release@9000",
];

describe("ANIM-MARKER-016 chant playback session controller", () => {
  it("fires the full round once, in order, at 60 fps frame deltas", () => {
    const deltas = Array.from({ length: 700 }, () => 1000 / 60);
    const { session, markers } = run(deltas);
    assert.deepEqual(markers, FULL);
    assert.equal(session.state, "released");
    assert.equal(session.totalEvents, 8);
    assert.equal(session.elapsedMs, CHANT_ROUND_MS);
    assert.equal(sampleChantSession(session).counts, CHANT_COUNTS_PER_ROUND);
  });

  it("gives the same events for one long delta (hidden tab) as for many short ones", () => {
    assert.deepEqual(run([60_000]).markers, FULL);
    assert.deepEqual(run([1499, 1, 1500, 3000, 2999, 1, 1000]).markers, FULL);
  });

  it("holds time while paused and continues on resume", () => {
    let s = stepChantSession(startChantSession().session, 1000).session;
    s = pauseChantSession(s);
    const held = stepChantSession(s, 5000);
    assert.equal(held.events.length, 0);
    assert.equal(held.session.elapsedMs, 1000);
    assert.match(describeChantSession(held.session), /^Paused\. Chant phase 1 of 6, inhale/);
    const resumed = stepChantSession(resumeChantSession(held.session), 500);
    assert.deepEqual(resumed.events.map((e) => e.marker), ["exhale"]);
    assert.equal(resumed.session.elapsedMs, 1500);
  });

  it("never fires release after an interrupt", () => {
    let s = stepChantSession(startChantSession().session, 4000).session;
    s = interruptChantSession(s, "moved");
    const after = stepChantSession(s, 10_000);
    assert.equal(after.events.length, 0);
    assert.equal(after.session.state, "interrupted");
    assert.equal(sampleChantSession(after.session).released, false);
    assert.match(describeChantSession(after.session), /^Chant interrupted \(moved\) at 4000 of 9000 ms; no release\./);
    assert.equal(interruptChantSession(after.session, "downed").interruptReason, "moved");
  });

  it("keeps a released round released and ignores pause after release", () => {
    const done = run([9000]).session;
    assert.equal(interruptChantSession(done, "moved").state, "released");
    assert.equal(pauseChantSession(done).state, "released");
    assert.equal(stepChantSession(done, 100).events.length, 0);
    assert.match(describeChantSession(done), /^Chant released on frame 2 \(table frame 1, 0-based\), 108 of 108 counts\./);
  });

  it("rejects bad deltas", () => {
    const s = startChantSession().session;
    assert.throws(() => stepChantSession(s, -1), RangeError);
    assert.throws(() => stepChantSession(s, Number.NaN), RangeError);
    assert.throws(() => stepChantSession(s, Number.POSITIVE_INFINITY), RangeError);
  });
});
