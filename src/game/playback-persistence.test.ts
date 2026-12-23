import test from "node:test";
import assert from "node:assert/strict";
import { createGame, type GameState } from "./content.ts";
import {
  TRANSIENT_PLAYBACK_KEYS,
  auditSavePlaybackBoundary,
  computeMidActionFrame,
  rehydratePlaybackFromState,
  verifyPlaybackRoundTrip,
} from "./playback-persistence.ts";
import { checksum, encodeState } from "./save.ts";

function makeCleanState(mutator?: (s: GameState) => void): GameState {
  const s = createGame();
  if (mutator) mutator(s);
  return s;
}

test("ANIM-MARKER-009: clean save round-trip passes boundary audit and rehydrates idle/walk deterministically", () => {
  const idleState = makeCleanState((s) => {
    s.dir = "s";
    s.speed = 0;
    s.action = null;
  });
  const idleCheck = verifyPlaybackRoundTrip(idleState);
  assert.equal(idleCheck.ok, true);
  assert.equal(idleCheck.audit.ok, true);
  assert.equal(idleCheck.audit.leakedPaths.length, 0);
  assert.equal(idleCheck.byteIdentical, true);
  assert.equal(idleCheck.clipMatched, true);
  assert.equal(idleCheck.headlineMatched, true);
  assert.equal(idleCheck.zeroPhantomDispatches, true);
  assert.equal(idleCheck.after?.session.resolution.status, "unmeasured");

  const walkState = makeCleanState((s) => {
    s.dir = "e";
    s.speed = 64;
    s.action = null;
  });
  const walkCheck = verifyPlaybackRoundTrip(walkState, { speed: 1.5 });
  assert.equal(walkCheck.ok, true);
  assert.equal(walkCheck.after?.session.resolution.status, "mapped");
  if (walkCheck.after?.session.resolution.status === "mapped") {
    assert.equal(walkCheck.after.session.resolution.kind, "walk");
  }
  assert.equal(walkCheck.after?.rehydratedFrame, 0);
  assert.equal(walkCheck.after?.midActionAligned, false);
  assert.equal(walkCheck.after?.session.speed, 1.5);
});

test("ANIM-MARKER-009: mid-action save rehydrates proportional frame without firing phantom markers", () => {
  const chopState = makeCleanState((s) => {
    s.dir = "e";
    s.speed = 0;
    s.action = {
      kind: "chop",
      target: "branch-1",
      elapsed: 0.35,
      dur: 0.6,
      hit: false,
    };
  });

  const check = verifyPlaybackRoundTrip(chopState);
  assert.equal(check.ok, true);
  assert.equal(check.zeroPhantomDispatches, true);
  assert.equal(check.after?.midActionAligned, true);
  // 0.35 / 0.6 * 6 frames = 3.5 -> floor = 3
  assert.equal(check.after?.rehydratedFrame, 3);
  assert.equal(check.after?.session.totalEvents, 0);
  assert.equal(check.after?.session.lastEvent, null);

  // Explicit opt-out keeps frame at 0
  const unaligned = rehydratePlaybackFromState(chopState, { alignMidAction: false, pauseOnLoad: true });
  assert.equal(unaligned.midActionAligned, false);
  assert.equal(unaligned.rehydratedFrame, 0);
  assert.equal(unaligned.session.paused, true);
});

test("ANIM-MARKER-009: auditSavePlaybackBoundary detects leaked transient playback keys at top-level and nested paths", () => {
  const poisoned = makeCleanState() as GameState & Record<string, unknown>;
  poisoned.clipSession = { paused: true };
  (poisoned.cat as Record<string, unknown>).playbackTelemetry = { headline: "leaked" };

  const body = JSON.stringify(poisoned);
  const raw = JSON.stringify({ version: 1, sum: checksum(body), state: poisoned });
  const audit = auditSavePlaybackBoundary(raw);

  assert.equal(audit.ok, false);
  assert.equal(audit.decodeOk, true);
  assert.equal(audit.decodeReason, null);
  assert.deepEqual(audit.leakedPaths, ["cat.playbackTelemetry", "clipSession"].sort((a, b) =>
    audit.leakedPaths.indexOf(a) - audit.leakedPaths.indexOf(b),
  ));
  assert.ok(audit.leakedPaths.includes("clipSession"));
  assert.ok(audit.leakedPaths.includes("cat.playbackTelemetry"));
  assert.match(audit.summary, /Persistence boundary violation: 2 transient playback key/);
});

test("ANIM-MARKER-009: auditSavePlaybackBoundary rejects corrupted checksums and unreadable payloads", () => {
  const clean = encodeState(makeCleanState());
  const tampered = clean.replace('"version":1', '"version":1 ').replace('"day":1', '"day":9');
  const badSum = auditSavePlaybackBoundary(tampered);
  assert.equal(badSum.ok, false);
  assert.equal(badSum.decodeOk, false);
  assert.equal(badSum.decodeReason, "checksum");

  const badJson = auditSavePlaybackBoundary("{not-json");
  assert.equal(badJson.ok, false);
  assert.equal(badJson.decodeOk, false);
  assert.equal(badJson.decodeReason, "unreadable");
});

test("ANIM-MARKER-009: computeMidActionFrame handles edge cases and TRANSIENT_PLAYBACK_KEYS stays non-empty", () => {
  assert.ok(TRANSIENT_PLAYBACK_KEYS.length >= 10);
  assert.equal(computeMidActionFrame(null, 6, false), null);
  assert.equal(computeMidActionFrame({ kind: "walk", elapsed: 0.2, dur: 0.5 }, 8, true), null);
  assert.equal(computeMidActionFrame({ kind: "chop", elapsed: 0, dur: 0.6 }, 6, false), null);
  assert.equal(computeMidActionFrame({ kind: "chop", elapsed: 0.2, dur: 0 }, 6, false), null);
  assert.equal(computeMidActionFrame({ kind: "chop", elapsed: 99, dur: 0.6 }, 6, false), 5);
});
