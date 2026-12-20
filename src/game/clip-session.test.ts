import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createClipSession,
  describeClipSession,
  nextSessionMarker,
  pauseSession,
  resumeSession,
  seekSession,
  setSessionSpeed,
  syncClipSession,
} from "./clip-session.ts";
import type { AnimInput } from "./player-anim.ts";

function makeInput(overrides: Partial<AnimInput> = {}): AnimInput {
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

describe("ANIM-MARKER-006 clip-session adapter", () => {
  it("starts on an unmeasured idle clip without inventing frames or markers", () => {
    const res = createClipSession(makeInput());
    assert.equal(res.transition, "unmeasured");
    assert.equal(res.session.resolution.status, "unmeasured");
    assert.equal(res.session.playback, null);
    assert.deepEqual(res.events, []);
    assert.equal(nextSessionMarker(res.session, "foot_land"), null);
    assert.match(describeClipSession(res.session), /Session \(idle\):/);
  });

  it("switches from idle to walk, preserves stride phase across walk speed changes, and fires foot_land markers", () => {
    const init = createClipSession(makeInput());
    const walkStart = syncClipSession(init.session, makeInput({ dir: "s", speed: 64 }), 16);
    assert.equal(walkStart.transition, "switched");
    assert.equal(walkStart.session.resolution.status, "mapped");
    assert.equal(walkStart.session.playback?.clipId, "walk:s");
    assert.equal(walkStart.session.playback?.frame, 0);

    // At speed 64, fps = 10 -> frameMs = 100ms. Step 100ms to frame 1 (foot_land on S).
    const step1 = syncClipSession(walkStart.session, makeInput({ dir: "s", speed: 64 }), 100);
    assert.equal(step1.transition, "continued");
    assert.equal(step1.session.playback?.frame, 1);
    assert.equal(step1.events.length, 1);
    assert.equal(step1.events[0].kind, "foot_land");
    assert.equal(step1.session.totalEvents, 1);

    // Change walk speed to 96 (still walk:s): keeps frame 1 without resetting stride.
    const step2 = syncClipSession(step1.session, makeInput({ dir: "s", speed: 96 }), 10);
    assert.equal(step2.transition, "continued");
    assert.equal(step2.session.playback?.clipId, "walk:s");
    assert.equal(step2.session.playback?.frame, 1);
  });

  it("switches to a tool clip, fires tool_contact on the table frame, and completes one-shot playback", () => {
    const walk = createClipSession(makeInput({ dir: "e", speed: 64 }));
    const chopStart = syncClipSession(
      walk.session,
      makeInput({ dir: "e", speed: 0, action: { kind: "chop", elapsed: 0, dur: 0.75 } }),
      16,
    );
    assert.equal(chopStart.transition, "switched");
    assert.equal(chopStart.session.playback?.clipId, "act:chop");
    assert.equal(nextSessionMarker(chopStart.session, "tool_contact"), 3);

    // 3 frames * 125ms = 375ms -> lands on frame 3 (tool_contact per DRUIDI_MARKER_TABLE.md)
    const contact = syncClipSession(
      chopStart.session,
      makeInput({ dir: "e", speed: 0, action: { kind: "chop", elapsed: 0.375, dur: 0.75 } }),
      375,
    );
    assert.equal(contact.session.playback?.frame, 3);
    assert.equal(contact.events.length, 1);
    assert.equal(contact.events[0].kind, "tool_contact");
    assert.equal(contact.events[0].frame, 3);

    // Finish the 6-frame one-shot clip
    const done = syncClipSession(
      contact.session,
      makeInput({ dir: "e", speed: 0, action: { kind: "chop", elapsed: 0.75, dur: 0.75 } }),
      500,
    );
    assert.equal(done.session.playback?.done, true);
    assert.match(describeClipSession(done.session), /act:chop: frame 6 of 6, finished;.*Last marker: tool contact on frame 4/);
  });

  it("preserves pause and speed controls across unmeasured and mapped clip transitions", () => {
    const init = createClipSession(makeInput());
    const paused = pauseSession(setSessionSpeed(init.session, 2));
    assert.equal(paused.paused, true);
    assert.equal(paused.speed, 2);

    const switched = syncClipSession(paused, makeInput({ dir: "n", speed: 64 }), 100);
    assert.equal(switched.transition, "switched");
    assert.equal(switched.session.playback?.playing, false);
    assert.equal(switched.session.playback?.speed, 2);

    // Stepping while paused does not advance
    const stillPaused = syncClipSession(switched.session, makeInput({ dir: "n", speed: 64 }), 500);
    assert.equal(stillPaused.session.playback?.frame, 0);

    // Resume and step at 2x speed: 50ms wall time = 100ms clip time = 1 frame at speed 64
    const resumed = resumeSession(stillPaused.session);
    const advanced = syncClipSession(resumed, makeInput({ dir: "n", speed: 64 }), 50);
    assert.equal(advanced.session.playback?.frame, 1);
  });

  it("supports scrubbing with seekSession without firing markers and clears cleanly on unmeasured cast", () => {
    const started = createClipSession(makeInput({ dir: "s", speed: 0, action: { kind: "till", elapsed: 0, dur: 0.875 } }));
    const sought = seekSession(started.session, 2);
    assert.equal(sought.playback?.frame, 2);
    assert.equal(sought.totalEvents, 0);
    assert.equal(sought.lastEvent, null);

    const cast = syncClipSession(sought, makeInput({ dir: "s", speed: 0, cast: true }), 16);
    assert.equal(cast.transition, "unmeasured");
    assert.equal(cast.session.playback, null);
    assert.match(describeClipSession(cast.session), /spell_release is UNMEASURED/);
  });
});
