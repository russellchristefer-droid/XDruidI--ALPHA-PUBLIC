import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FRAME_INDEX_NOTE,
  describeClipSessionIndexed,
  describeMarkerFrame,
  toTableFrame,
  toWatcherFrame,
} from "./frame-index.ts";
import { createClipSession, describeClipSession, syncClipSession } from "./clip-session.ts";
import type { AnimInput } from "./player-anim.ts";

function makeInput(overrides: Partial<AnimInput> = {}): AnimInput {
  return { dir: "s", speed: 0, downed: false, hands: false, action: null, cast: false, tool: null, ...overrides };
}

describe("ANIM-MARKER-014 frame index-base adapter", () => {
  it("converts table (0-based) and watcher (1-based) frames both ways", () => {
    assert.equal(toWatcherFrame(0), 1);
    assert.equal(toWatcherFrame(3), 4);
    assert.equal(toTableFrame(4), 3);
    for (let f = 0; f < 8; f++) assert.equal(toTableFrame(toWatcherFrame(f)), f);
  });

  it("rejects indices outside each base instead of guessing", () => {
    assert.throws(() => toWatcherFrame(-1), RangeError);
    assert.throws(() => toWatcherFrame(1.5), RangeError);
    assert.throws(() => toTableFrame(0), RangeError);
    assert.throws(() => toTableFrame(Number.NaN), RangeError);
  });

  it("names a marker in both counts", () => {
    assert.equal(describeMarkerFrame("tool_contact", 3), "tool contact on frame 4 (table frame 3, 0-based)");
    assert.equal(describeMarkerFrame("foot_land", 1), "foot land on frame 2 (table frame 1, 0-based)");
  });

  it("states the chop contact as table frame 3 after it fires, keeping the original line", () => {
    const walk = createClipSession(makeInput({ dir: "e", speed: 64 }));
    const start = syncClipSession(walk.session, makeInput({ dir: "e", action: { kind: "chop", elapsed: 0, dur: 0.75 } }), 16);
    const hit = syncClipSession(start.session, makeInput({ dir: "e", action: { kind: "chop", elapsed: 0.375, dur: 0.75 } }), 375);
    assert.equal(hit.events[0]?.frame, 3);
    const line = describeClipSessionIndexed(hit.session);
    assert.ok(line.startsWith(describeClipSession(hit.session)));
    assert.match(line, /Last marker in table terms: tool contact on frame 4 \(table frame 3, 0-based\)\./);
    assert.ok(line.endsWith(FRAME_INDEX_NOTE));
  });

  it("adds only the base note when no marker has fired", () => {
    const idle = createClipSession(makeInput());
    assert.equal(describeClipSessionIndexed(idle.session), describeClipSession(idle.session) + " " + FRAME_INDEX_NOTE);
  });
});
