/**
 * ANIM-MARKER-009 — animation playback persistence-boundary contract adapter.
 *
 * Contract source: docs/DRUIDI_BOT_CONTRACT.md (persistence round-trip: save authoritative
 * state with a checksum; never leak transient presentation/playback state into save
 * envelopes) and docs/COS_ADDENDUM_16_ANIMATION.md (16.2–16.3 playback control & watcher
 * explainability).
 *
 * Pure and unwired: save.ts, logic.ts, and draw.ts are untouched. Provides:
 * 1. auditSavePlaybackBoundary() — verifies a serialized save envelope decodes cleanly and
 *    contains zero transient playback, marker-dispatch, or HUD telemetry keys anywhere in
 *    the persisted GameState tree.
 * 2. rehydratePlaybackFromState() — deterministically rebuilds ClipSession, MarkerDispatcher,
 *    and PlaybackTelemetrySnapshot purely from authoritative GameState via playerAnimInput(),
 *    with optional proportional mid-action frame alignment via seekSession() that never
 *    re-fires past markers on load.
 * 3. verifyPlaybackRoundTrip() — end-to-end pure contract check across encodeState ->
 *    auditSavePlaybackBoundary -> decodeState -> rehydratePlaybackFromState -> re-encode,
 *    proving zero mutation of GameState, zero phantom marker dispatches, and deterministic
 *    telemetry identity across save/load.
 */
import type { GameState } from "./content.ts";
import {
  createClipSession,
  pauseSession,
  seekSession,
  type ClipSession,
} from "./clip-session.ts";
import { playerAnimInput } from "./logic.ts";
import { createMarkerDispatcher, type MarkerDispatcher } from "./marker-dispatch.ts";
import {
  buildPlaybackTelemetry,
  type PlaybackTelemetrySnapshot,
} from "./playback-telemetry.ts";
import type { AnimInput } from "./player-anim.ts";
import { decodeState, encodeState } from "./save.ts";

/**
 * Keys that belong strictly to transient animation playback, marker dispatch, or watcher
 * telemetry and must never be serialized inside a GameState save envelope.
 */
export const TRANSIENT_PLAYBACK_KEYS = [
  "playback",
  "clipSession",
  "markerDispatcher",
  "playbackTelemetry",
  "animMarkers",
  "markerQueue",
  "recentCues",
  "upcomingMarkers",
  "playbackSpeed",
  "playbackPaused",
  "lastMarkerEvent",
  "sessionTransition",
] as const;

const TRANSIENT_KEY_SET: ReadonlySet<string> = new Set(TRANSIENT_PLAYBACK_KEYS);

const MAX_AUDIT_DEPTH = 12;

export type PersistenceBoundaryAudit = {
  readonly ok: boolean;
  readonly decodeOk: boolean;
  readonly decodeReason: string | null;
  readonly leakedPaths: readonly string[];
  readonly summary: string;
};

export type RehydrateOptions = {
  readonly speed?: number;
  readonly pauseOnLoad?: boolean;
  readonly alignMidAction?: boolean;
};

export type RehydratedPlayback = {
  readonly input: AnimInput;
  readonly session: ClipSession;
  readonly dispatcher: MarkerDispatcher;
  readonly telemetry: PlaybackTelemetrySnapshot;
  readonly rehydratedFrame: number | null;
  readonly midActionAligned: boolean;
};

export type RoundTripVerification = {
  readonly ok: boolean;
  readonly audit: PersistenceBoundaryAudit;
  readonly byteIdentical: boolean;
  readonly clipMatched: boolean;
  readonly headlineMatched: boolean;
  readonly zeroPhantomDispatches: boolean;
  readonly before: RehydratedPlayback;
  readonly after: RehydratedPlayback | null;
  readonly summary: string;
};

function collectLeakedKeys(
  value: unknown,
  prefix: string,
  depth: number,
  seen: WeakSet<object>,
  leaks: string[],
): void {
  if (depth > MAX_AUDIT_DEPTH || value === null || typeof value !== "object") {
    return;
  }
  if (seen.has(value)) return;
  seen.add(value);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      collectLeakedKeys(value[i], `${prefix}[${i}]`, depth + 1, seen, leaks);
    }
    return;
  }

  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (TRANSIENT_KEY_SET.has(key)) {
      leaks.push(path);
    }
    collectLeakedKeys(child, path, depth + 1, seen, leaks);
  }
}

/**
 * Verify that a raw save envelope decodes with a valid checksum and contains zero
 * transient playback, marker-dispatch, or HUD telemetry keys in the persisted GameState.
 */
export function auditSavePlaybackBoundary(rawEnvelope: string): PersistenceBoundaryAudit {
  const decoded = decodeState(rawEnvelope);
  if (!decoded.ok) {
    return {
      ok: false,
      decodeOk: false,
      decodeReason: decoded.reason,
      leakedPaths: [],
      summary: `Persistence boundary audit failed: save decode rejected (${decoded.reason}).`,
    };
  }

  const leaks: string[] = [];
  collectLeakedKeys(decoded.state, "", 0, new WeakSet<object>(), leaks);

  if (leaks.length > 0) {
    return {
      ok: false,
      decodeOk: true,
      decodeReason: null,
      leakedPaths: leaks,
      summary: `Persistence boundary violation: ${leaks.length} transient playback key(s) leaked into save (${leaks.join(", ")}).`,
    };
  }

  return {
    ok: true,
    decodeOk: true,
    decodeReason: null,
    leakedPaths: [],
    summary: "Persistence boundary clean: valid checksum and 0 transient playback keys in save.",
  };
}

/**
 * Compute the deterministic 0-based frame index for an in-progress non-looping action.
 * Returns null if no mid-action alignment applies.
 */
export function computeMidActionFrame(
  action: AnimInput["action"],
  totalFrames: number,
  loop: boolean,
): number | null {
  if (!action || loop || totalFrames <= 1) return null;
  if (!Number.isFinite(action.elapsed) || !Number.isFinite(action.dur) || action.dur <= 0) {
    return null;
  }
  if (action.elapsed <= 0) return null;
  const ratio = Math.min(1, Math.max(0, action.elapsed / action.dur));
  return Math.min(totalFrames - 1, Math.floor(ratio * totalFrames));
}

/**
 * Deterministically rehydrate transient playback, marker dispatcher, and watcher telemetry
 * strictly from authoritative GameState (never from saved playback fields).
 *
 * When alignMidAction is true (default) and an active measured non-looping action has
 * elapsed > 0, seeks to the proportional frame via seekSession() without firing past markers.
 */
export function rehydratePlaybackFromState(
  state: GameState,
  options: RehydrateOptions = {},
): RehydratedPlayback {
  const speed = options.speed ?? 1;
  const pauseOnLoad = options.pauseOnLoad ?? false;
  const alignMidAction = options.alignMidAction ?? true;

  const input = playerAnimInput(state);
  const created = createClipSession(input, speed);
  let session = created.session;
  let midActionAligned = false;

  if (
    alignMidAction &&
    session.resolution.status === "mapped" &&
    session.playback !== null
  ) {
    const targetFrame = computeMidActionFrame(
      input.action,
      session.resolution.clip.frameCount,
      session.resolution.clip.loop,
    );
    if (targetFrame !== null && targetFrame > 0) {
      session = seekSession(session, targetFrame);
      midActionAligned = true;
    }
  }

  if (pauseOnLoad) {
    session = pauseSession(session);
  }

  const dispatcher = createMarkerDispatcher();
  const telemetry = buildPlaybackTelemetry(session, dispatcher);
  const rehydratedFrame = session.playback ? session.playback.frame : null;

  return {
    input,
    session,
    dispatcher,
    telemetry,
    rehydratedFrame,
    midActionAligned,
  };
}

function resolutionKey(session: ClipSession): string {
  if (session.resolution.status === "mapped") {
    return `mapped:${session.resolution.kind}:${session.resolution.clip.id}`;
  }
  return `unmeasured:${session.resolution.clipId}`;
}

/**
 * End-to-end pure round-trip contract check: encodes GameState, audits the save envelope
 * for transient playback leaks, decodes, rehydrates before and after, and asserts
 * byte-identical re-encoding, identical clip + watcher headline, and zero phantom dispatches.
 */
export function verifyPlaybackRoundTrip(
  state: GameState,
  options: RehydrateOptions = {},
): RoundTripVerification {
  const before = rehydratePlaybackFromState(state, options);
  const encoded = encodeState(state);
  const audit = auditSavePlaybackBoundary(encoded);

  if (!audit.ok) {
    return {
      ok: false,
      audit,
      byteIdentical: false,
      clipMatched: false,
      headlineMatched: false,
      zeroPhantomDispatches: false,
      before,
      after: null,
      summary: `Round-trip failed: ${audit.summary}`,
    };
  }

  const decoded = decodeState(encoded);
  if (!decoded.ok) {
    return {
      ok: false,
      audit,
      byteIdentical: false,
      clipMatched: false,
      headlineMatched: false,
      zeroPhantomDispatches: false,
      before,
      after: null,
      summary: `Round-trip failed: second decode rejected (${decoded.reason}).`,
    };
  }

  const after = rehydratePlaybackFromState(decoded.state, options);
  const reEncoded = encodeState(decoded.state);

  const byteIdentical = reEncoded === encoded;
  const clipMatched = resolutionKey(before.session) === resolutionKey(after.session);
  const headlineMatched = before.telemetry.headline === after.telemetry.headline;
  const zeroPhantomDispatches = after.dispatcher.dispatchedCount === 0;
  const ok = byteIdentical && clipMatched && headlineMatched && zeroPhantomDispatches;

  const summary = ok
    ? `Round-trip verified: ${resolutionKey(after.session)}, frame ${after.rehydratedFrame ?? "n/a"}, 0 transient leaks, 0 phantom dispatches, byte-identical envelope.`
    : `Round-trip mismatch: byteIdentical=${byteIdentical} clipMatched=${clipMatched} headlineMatched=${headlineMatched} zeroPhantomDispatches=${zeroPhantomDispatches}.`;

  return {
    ok,
    audit,
    byteIdentical,
    clipMatched,
    headlineMatched,
    zeroPhantomDispatches,
    before,
    after,
    summary,
  };
}
