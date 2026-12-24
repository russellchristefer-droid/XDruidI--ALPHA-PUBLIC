import test from "node:test";
import assert from "node:assert/strict";
import type { AnimInput } from "./player-anim.ts";
import {
  replayPlaybackFixture,
  verifyPlaybackReplay,
  formatReplayTranscript,
  type PlaybackFixture,
} from "./playback-replay.ts";

const WALK_EAST: AnimInput = {
  dir: "e",
  speed: 64,
  downed: false,
  hands: false,
  action: null,
  cast: false,
  tool: null,
};

const CHOP_EAST: AnimInput = {
  dir: "e",
  speed: 0,
  downed: false,
  hands: false,
  action: { kind: "chop", elapsed: 0, dur: 0.6 },
  cast: false,
  tool: "axe",
};

const WATER_SOUTH: AnimInput = {
  dir: "s",
  speed: 0,
  downed: false,
  hands: false,
  action: { kind: "water", elapsed: 0, dur: 0.8 },
  cast: false,
  tool: "water",
};

test("ANIM-MARKER-010: deterministic walk -> chop -> water timeline emits ordered markers and stable digest", () => {
  const fixture: PlaybackFixture = {
    id: "walk-chop-water-01",
    description: "Walk east, switch to chop, then water",
    initialInput: WALK_EAST,
    steps: [
      { kind: "tick", dtMs: 300, label: "walk-step-1" },
      { kind: "tick", dtMs: 400, label: "walk-step-2" },
      { kind: "tick", dtMs: 100, input: CHOP_EAST, label: "start-chop" },
      { kind: "tick", dtMs: 300, label: "chop-contact" },
      { kind: "tick", dtMs: 300, label: "chop-end" },
      { kind: "tick", dtMs: 100, input: WATER_SOUTH, label: "start-water" },
      { kind: "tick", dtMs: 500, label: "water-contact" },
    ],
  };

  const reportA = replayPlaybackFixture(fixture);
  const reportB = replayPlaybackFixture(fixture);

  assert.equal(reportA.digest, reportB.digest, "identical fixtures must produce identical digest");
  assert.equal(reportA.totalSteps, 7);
  assert.equal(reportA.totalElapsedMs, 2000);
  assert.equal(reportA.totalErrors, 0);
  assert.equal(reportA.clipTransitions.length, 3);
  assert.equal(reportA.clipTransitions[1], "act:chop");
  assert.equal(reportA.clipTransitions[2], "act:water");
  assert.ok(reportA.totalDispatched >= 4, "expected walk foot_land + chop/water tool_contact markers");

  const chopContact = reportA.markerSequence.find(
    (m) => m.clipId === "act:chop" && m.marker === "tool_contact",
  );
  assert.ok(chopContact, "act:chop must emit tool_contact");
  assert.equal(chopContact.frame, 3, "act:chop tool_contact must fire on ratified frame 3");

  const check = verifyPlaybackReplay(reportA, {
    expectedFinalClipId: "act:water",
    expectedDigest: reportB.digest,
    maxErrors: 0,
  });
  assert.equal(check.ok, true, check.failures.join("; "));
});

test("ANIM-MARKER-010: pause, resume, speed, and seek controls emit zero phantom markers", () => {
  const fixture: PlaybackFixture = {
    id: "controls-no-phantom-02",
    initialInput: CHOP_EAST,
    steps: [
      { kind: "pause", label: "pause-before-contact" },
      { kind: "tick", dtMs: 500, label: "tick-while-paused" },
      { kind: "seek", frame: 4, label: "seek-past-contact" },
      { kind: "resume", label: "resume-after-seek" },
      { kind: "speed", speed: 2, label: "double-speed" },
      { kind: "tick", dtMs: 250, label: "finish-after-seek" },
    ],
  };

  const report = replayPlaybackFixture(fixture);
  assert.equal(report.totalDispatched, 0, "pause/seek past frame 3 must not fire phantom tool_contact");
  assert.equal(report.traces[2].wasPausedBefore, true);
  assert.equal(report.traces[2].paused, true);
  assert.equal(report.traces[3].kind, "seek");
  assert.equal(report.traces[3].frame, 4);
  assert.equal(report.finalTelemetry.speed, 2);

  const check = verifyPlaybackReplay(report, {
    expectedMarkerSequence: [],
    expectedFinalClipId: "act:chop",
    maxErrors: 0,
  });
  assert.equal(check.ok, true, check.failures.join("; "));
});

test("ANIM-MARKER-010: verifyPlaybackReplay reports exact mismatch reasons on regression", () => {
  const fixture: PlaybackFixture = {
    id: "regression-check-03",
    initialInput: CHOP_EAST,
    steps: [{ kind: "tick", dtMs: 400 }],
  };

  const report = replayPlaybackFixture(fixture);
  const bad = verifyPlaybackReplay(report, {
    expectedFinalClipId: "act:water",
    expectedDigest: "deadbeef",
    expectedMarkerSequence: [{ clipId: "act:chop", frame: 4, marker: "tool_contact" }],
  });

  assert.equal(bad.ok, false);
  assert.ok(bad.failures.some((f) => f.includes("final clipId")));
  assert.ok(bad.failures.some((f) => f.includes("digest=")));
  assert.ok(bad.failures.some((f) => f.includes("frame=3 expected=4")));
});

test("ANIM-MARKER-010: handler errors are isolated and counted without halting replay", () => {
  const fixture: PlaybackFixture = {
    id: "handler-isolation-04",
    initialInput: CHOP_EAST,
    steps: [{ kind: "tick", dtMs: 400 }],
  };

  const seenWatcher: string[] = [];
  const report = replayPlaybackFixture(fixture, {
    gameplay: {
      tool_contact: () => {
        throw new Error("simulated handler failure");
      },
    },
    watcher: {
      tool_contact: (ev) => {
        seenWatcher.push(ev.clipId + ":" + String(ev.frame));
      },
    },
  });

  assert.equal(report.totalErrors, 1);
  assert.deepEqual(seenWatcher, ["act:chop:3"]);

  const strict = verifyPlaybackReplay(report, { maxErrors: 0 });
  assert.equal(strict.ok, false);
  assert.ok(strict.failures[0].includes("totalErrors=1"));

  const tolerant = verifyPlaybackReplay(report, { maxErrors: 1 });
  assert.equal(tolerant.ok, true);
});

test("ANIM-MARKER-010: formatReplayTranscript renders explainable header and step lines", () => {
  const fixture: PlaybackFixture = {
    id: "transcript-05",
    description: "Short chop transcript",
    initialInput: CHOP_EAST,
    steps: [
      { kind: "tick", dtMs: 400, label: "hit" },
      { kind: "pause", label: "hold" },
    ],
  };

  const report = replayPlaybackFixture(fixture);
  const text = formatReplayTranscript(report);
  const lines = text.split("\n");

  assert.equal(lines.length, 4, "1 header + init + 2 steps");
  assert.ok(lines[0].includes("replay:transcript-05"));
  assert.ok(lines[0].includes("digest=" + report.digest));
  assert.ok(lines[2].includes("[hit]") && lines[2].includes("fired="));
  assert.ok(lines[3].includes("[hold]") && lines[3].includes("PAUSED"));
});
