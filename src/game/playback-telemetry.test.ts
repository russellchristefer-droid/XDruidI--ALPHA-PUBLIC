import assert from "node:assert/strict";
import test from "node:test";
import {
  createClipSession,
  pauseSession,
  syncClipSession,
} from "./clip-session.ts";
import {
  createMarkerDispatcher,
  dispatchSessionStep,
} from "./marker-dispatch.ts";
import {
  MAX_HUD_CUES,
  buildPlaybackTelemetry,
  computeUpcomingMarkers,
  diffPlaybackTelemetry,
  formatTelemetryPanel,
} from "./playback-telemetry.ts";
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

const idleInput: AnimInput = makeInput();
const walkSouth: AnimInput = makeInput({ dir: "s", speed: 48 });
const chopSide: AnimInput = makeInput({ dir: "e", action: { kind: "chop", elapsed: 0, dur: 600 } });
const castInput: AnimInput = makeInput({ cast: true });

test("measured tool clip (chop) surfaces upcoming tool_contact, drift alert, and watcher lines", () => {
  const start = createClipSession(chopSide);
  const disp = createMarkerDispatcher();
  const snap = buildPlaybackTelemetry(start.session, disp);

  assert.equal(snap.status, "mapped");
  assert.equal(snap.clipId, "act:chop");
  assert.equal(snap.frame, 0);
  assert.equal(snap.frameCount, 6);
  assert.equal(snap.driftFrames, 1);
  assert.equal(snap.health.hasDrift, true);
  assert.ok(snap.driftNote?.includes("late"));
  assert.equal(snap.upcomingMarkers.length, 1);
  assert.equal(snap.upcomingMarkers[0].kind, "tool_contact");
  assert.equal(snap.upcomingMarkers[0].frame, 3);
  assert.equal(snap.upcomingMarkers[0].framesAway, 3);
  assert.ok(snap.upcomingMarkers[0].msAway !== null && snap.upcomingMarkers[0].msAway > 0);
  assert.ok(snap.headline.includes("act:chop"));
  assert.ok(snap.headline.includes("drift +1f"));
  assert.ok(formatTelemetryPanel(snap).includes("upcoming: tool_contact@f3"));
});

test("measured looping walk clip wraps upcoming foot_land markers and handles pause", () => {
  const start = createClipSession(walkSouth);
  assert.equal(start.session.resolution.status, "mapped");
  const frameMs = start.session.resolution.clip.frameMs;

  // Step past frame 1 foot_land to frame 2 so frame 5 is next and frame 1 wraps around
  const stepped = syncClipSession(start.session, walkSouth, frameMs * 2 + 10);
  const upcoming = computeUpcomingMarkers(stepped.session);
  assert.equal(upcoming.length, 2);
  assert.equal(upcoming[0].kind, "foot_land");
  assert.equal(upcoming[0].frame, 5);
  assert.equal(upcoming[0].framesAway, 3);
  assert.equal(upcoming[1].frame, 1);
  assert.equal(upcoming[1].framesAway, 7);

  // Pausing sets msAway to null while preserving framesAway
  const paused = pauseSession(stepped.session);
  const pausedSnap = buildPlaybackTelemetry(paused, createMarkerDispatcher());
  assert.equal(pausedSnap.paused, true);
  assert.equal(pausedSnap.upcomingMarkers[0].msAway, null);
  assert.ok(pausedSnap.headline.includes("(paused)"));
});

test("unmeasured clips (cast, idle) report explicit reason without inventing markers or frames", () => {
  const disp = createMarkerDispatcher();
  for (const input of [castInput, idleInput]) {
    const start = createClipSession(input);
    const snap = buildPlaybackTelemetry(start.session, disp);
    assert.equal(snap.status, "unmeasured");
    assert.equal(snap.frame, null);
    assert.equal(snap.frameCount, null);
    assert.equal(snap.progress, 0);
    assert.deepEqual(snap.upcomingMarkers, []);
    assert.ok(snap.unmeasuredReason && snap.unmeasuredReason.length > 0);
    assert.ok(snap.headline.startsWith("unmeasured ("));
  }
});

test("dispatcher recentCues are newest-first, bounded by maxCues, and surface handler errors", () => {
  let step = createClipSession(walkSouth);
  assert.equal(step.session.resolution.status, "mapped");
  const frameMs = step.session.resolution.clip.frameMs;
  let disp = createMarkerDispatcher();

  // Step through 4 full walk loops (8 foot_land events > MAX_HUD_CUES=6)
  for (let i = 0; i < 4; i++) {
    step = syncClipSession(step.session, walkSouth, frameMs * 8);
    const res = dispatchSessionStep(disp, step, {
      sfx: {
        foot_land: () => {
          if (i === 2) throw new Error("audio ctx suspended");
        },
      },
      watcher: { any: () => {} },
    });
    disp = res.dispatcher;
  }

  const snap = buildPlaybackTelemetry(step.session, disp);
  assert.equal(snap.recentCues.length, MAX_HUD_CUES);
  assert.equal(snap.health.dispatchedCount, 8);
  assert.equal(snap.health.errorCount, 2);
  assert.equal(snap.health.hasErrors, true);
  assert.ok(snap.recentCues[0].loop >= snap.recentCues[snap.recentCues.length - 1].loop);
  assert.ok(snap.headline.includes("2 err"));
  assert.ok(snap.watcherLines.some((l) => l.includes("marker handler failure")));

  const capped = buildPlaybackTelemetry(step.session, disp, 2);
  assert.equal(capped.recentCues.length, 2);
});

test("diffPlaybackTelemetry flags repaint only on visible clip, frame, pause, or dispatch changes", () => {
  const start = createClipSession(chopSide);
  const disp = createMarkerDispatcher();
  const s0 = buildPlaybackTelemetry(start.session, disp);
  const sameDiff = diffPlaybackTelemetry(s0, buildPlaybackTelemetry(start.session, disp));
  assert.equal(sameDiff.shouldRepaint, false);
  assert.equal(sameDiff.clipChanged, false);
  assert.equal(sameDiff.frameChanged, false);

  // Advance by 3 frames to fire tool_contact and dispatch it
  assert.equal(start.session.resolution.status, "mapped");
  const frameMs = start.session.resolution.clip.frameMs;
  const step = syncClipSession(start.session, chopSide, frameMs * 3);
  const dispatched = dispatchSessionStep(disp, step, { gameplay: { tool_contact: () => {} } });
  const s1 = buildPlaybackTelemetry(step.session, dispatched.dispatcher);

  const delta = diffPlaybackTelemetry(s0, s1);
  assert.equal(delta.shouldRepaint, true);
  assert.equal(delta.clipChanged, false);
  assert.equal(delta.frameChanged, true);
  assert.equal(delta.newDispatches, 1);
  assert.equal(delta.newErrors, 0);

  // Switch clip to walkSouth
  const switched = syncClipSession(step.session, walkSouth, 16);
  const s2 = buildPlaybackTelemetry(switched.session, dispatched.dispatcher);
  const switchDelta = diffPlaybackTelemetry(s1, s2);
  assert.equal(switchDelta.shouldRepaint, true);
  assert.equal(switchDelta.clipChanged, true);
});
