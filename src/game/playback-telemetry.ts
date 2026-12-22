/**
 * ANIM-MARKER-008 — watcher-facing playback & marker HUD telemetry snapshot adapter.
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md (16.2–16.3 items 2, 4, 6),
 * docs/DRUIDI_MARKER_TABLE.md, and the contract's mute-playable readability and
 * watcher explainability rules. Combines clip-session.ts (ANIM-MARKER-006) and
 * marker-dispatch.ts (ANIM-MARKER-007) into a pure, immutable HUD/watcher snapshot
 * with upcoming marker timing, bounded recent cues, drift/error flags, and repaint
 * diffing — without inventing frames or markers for unmeasured clips.
 *
 * Pure and unwired: draw.ts, logic.ts, and save code are untouched.
 */
import type { MarkerKind } from "./anim-markers.ts";
import { describeClipSession, type ClipSession } from "./clip-session.ts";
import {
  describeDispatcher,
  type DispatchChannel,
  type MarkerDispatcher,
} from "./marker-dispatch.ts";

export const MAX_HUD_CUES = 6;

export type UpcomingMarkerCue = {
  readonly kind: MarkerKind;
  readonly frame: number;
  readonly framesAway: number;
  /** Estimated ms until this marker fires at current speed, or null when paused / speed 0. */
  readonly msAway: number | null;
};

export type TelemetryMarkerCue = {
  readonly key: string;
  readonly clipId: string;
  readonly kind: MarkerKind;
  readonly frame: number;
  readonly loop: number;
  readonly channels: readonly DispatchChannel[];
};

export type TelemetryHealth = {
  readonly dispatchedCount: number;
  readonly dedupedCount: number;
  readonly errorCount: number;
  readonly hasErrors: boolean;
  readonly hasDrift: boolean;
};

export type PlaybackTelemetrySnapshot = {
  readonly status: "mapped" | "unmeasured";
  readonly clipId: string;
  readonly sheet: string;
  readonly frame: number | null;
  readonly frameCount: number | null;
  readonly loops: number;
  readonly paused: boolean;
  readonly done: boolean;
  readonly speed: number;
  /** Normalized progress within the current loop [0..1]; 0 when unmeasured. */
  readonly progress: number;
  readonly upcomingMarkers: readonly UpcomingMarkerCue[];
  /** Newest-first bounded recent dispatched cues for HUD readability. */
  readonly recentCues: readonly TelemetryMarkerCue[];
  readonly driftFrames: number;
  readonly driftNote: string | null;
  readonly unmeasuredReason: string | null;
  readonly health: TelemetryHealth;
  readonly headline: string;
  readonly watcherLines: readonly string[];
};

export type TelemetryDiff = {
  readonly clipChanged: boolean;
  readonly statusChanged: boolean;
  readonly frameChanged: boolean;
  readonly pausedChanged: boolean;
  readonly newDispatches: number;
  readonly newErrors: number;
  readonly shouldRepaint: boolean;
};

/** Compute ordered upcoming markers from a measured clip session without inventing markers. */
export function computeUpcomingMarkers(session: ClipSession): readonly UpcomingMarkerCue[] {
  if (session.resolution.status !== "mapped" || !session.playback) return [];
  const { clip } = session.resolution;
  const pb = session.playback;
  if (pb.done && !clip.loop) return [];

  const active = pb.playing && !session.paused && pb.speed > 0;
  const cues: UpcomingMarkerCue[] = [];

  for (const m of clip.markers) {
    let framesAway: number | null = null;
    if (m.frame > pb.frame) {
      framesAway = m.frame - pb.frame;
    } else if (m.frame === pb.frame) {
      framesAway = pb.heldMs === 0 ? 0 : clip.loop ? clip.frameCount : null;
    } else if (clip.loop) {
      framesAway = clip.frameCount - pb.frame + m.frame;
    }

    if (framesAway === null) continue;

    let msAway: number | null = null;
    if (active) {
      const rawMs = framesAway === 0 ? 0 : Math.max(0, framesAway * clip.frameMs - pb.heldMs);
      msAway = Math.round(rawMs / pb.speed);
    }

    cues.push({
      kind: m.kind,
      frame: m.frame,
      framesAway,
      msAway,
    });
  }

  cues.sort((a, b) => a.framesAway - b.framesAway || a.frame - b.frame);
  return cues;
}

/** Build a plain-language single-line HUD headline from a telemetry snapshot. */
export function formatTelemetryHeadline(snapshot: PlaybackTelemetrySnapshot): string {
  if (snapshot.status === "unmeasured") {
    return `unmeasured (${snapshot.clipId}): ${snapshot.unmeasuredReason ?? "no ratified markers"}`;
  }

  const stateTag = snapshot.done ? "done" : snapshot.paused ? "paused" : `${snapshot.speed}x`;
  const framePart = `${snapshot.clipId} f${(snapshot.frame ?? 0) + 1}/${snapshot.frameCount ?? 0} (${stateTag})`;

  const next = snapshot.upcomingMarkers[0];
  const nextPart = next
    ? next.msAway !== null
      ? `next ${next.kind} in ${next.framesAway}f (~${next.msAway}ms)`
      : `next ${next.kind} in ${next.framesAway}f (paused)`
    : "no upcoming markers";

  const alerts: string[] = [];
  if (snapshot.driftFrames !== 0) alerts.push(`drift ${snapshot.driftFrames > 0 ? "+" : ""}${snapshot.driftFrames}f`);
  if (snapshot.health.hasErrors) alerts.push(`${snapshot.health.errorCount} err`);

  return alerts.length > 0
    ? `${framePart} · ${nextPart} · ${alerts.join(", ")}`
    : `${framePart} · ${nextPart}`;
}

/** Build a pure watcher-facing HUD telemetry snapshot from session + dispatcher state. */
export function buildPlaybackTelemetry(
  session: ClipSession,
  dispatcher: MarkerDispatcher,
  maxCues = MAX_HUD_CUES,
): PlaybackTelemetrySnapshot {
  const cueCap = Number.isFinite(maxCues) ? Math.max(0, Math.floor(maxCues)) : MAX_HUD_CUES;
  const recentSlice = cueCap === 0 ? [] : dispatcher.recentLog.slice(-cueCap).reverse();
  const recentCues: TelemetryMarkerCue[] = recentSlice.map((entry) => ({
    key: entry.key,
    clipId: entry.event.clipId,
    kind: entry.event.kind,
    frame: entry.event.frame,
    loop: entry.event.loop,
    channels: entry.channelsFired,
  }));

  const isMapped = session.resolution.status === "mapped" && session.playback !== null;
  const driftFrames =
    session.resolution.status === "mapped" && session.resolution.kind === "tool"
      ? session.resolution.driftFrames
      : 0;
  const driftNote =
    driftFrames !== 0 && session.resolution.status === "mapped" && session.resolution.kind === "tool"
      ? `runtime hit is ${Math.abs(driftFrames)}f ${driftFrames > 0 ? "late" : "early"} vs DRUIDI_MARKER_TABLE.md (${session.resolution.action})`
      : null;

  const health: TelemetryHealth = {
    dispatchedCount: dispatcher.dispatchedCount,
    dedupedCount: dispatcher.dedupedCount,
    errorCount: dispatcher.errorCount,
    hasErrors: dispatcher.errorCount > 0,
    hasDrift: driftFrames !== 0,
  };

  let clipId: string;
  let sheet: string;
  let frame: number | null = null;
  let frameCount: number | null = null;
  let loops = 0;
  let done = false;
  let progress = 0;
  let unmeasuredReason: string | null = null;

  if (isMapped && session.resolution.status === "mapped" && session.playback) {
    const { clip } = session.resolution;
    const pb = session.playback;
    clipId = clip.id;
    sheet = session.resolution.kind === "tool" ? session.resolution.sheet : session.resolution.variant;
    frame = pb.frame;
    frameCount = clip.frameCount;
    loops = pb.loops;
    done = pb.done;
    const denom = clip.frameCount * clip.frameMs;
    const rawProgress = denom > 0 ? (pb.frame * clip.frameMs + pb.heldMs) / denom : 0;
    progress = Math.max(0, Math.min(1, Number(rawProgress.toFixed(4))));
  } else {
    clipId = session.resolution.status === "unmeasured" ? session.resolution.clipId : "unknown";
    sheet = session.resolution.status === "unmeasured" ? session.resolution.sheet : "none";
    unmeasuredReason =
      session.resolution.status === "unmeasured" ? session.resolution.reason : "unmapped clip";
  }

  const upcomingMarkers = computeUpcomingMarkers(session);

  const watcherLines: string[] = [
    describeClipSession(session),
    describeDispatcher(dispatcher),
  ];

  if (upcomingMarkers.length > 0) {
    const list = upcomingMarkers
      .map((u) => `${u.kind}@f${u.frame} (+${u.framesAway}f${u.msAway !== null ? `, ~${u.msAway}ms` : ""})`)
      .join(", ");
    watcherLines.push(`upcoming: ${list}`);
  } else if (isMapped) {
    watcherLines.push("upcoming: none");
  }

  if (driftNote) watcherLines.push(`drift: ${driftNote}`);
  if (health.hasErrors) watcherLines.push(`errors: ${health.errorCount} marker handler failure(s)`);

  const base: Omit<PlaybackTelemetrySnapshot, "headline"> = {
    status: isMapped ? "mapped" : "unmeasured",
    clipId,
    sheet,
    frame,
    frameCount,
    loops,
    paused: session.paused,
    done,
    speed: session.speed,
    progress,
    upcomingMarkers,
    recentCues,
    driftFrames,
    driftNote,
    unmeasuredReason,
    health,
    watcherLines,
  };

  return {
    ...base,
    headline: formatTelemetryHeadline({ ...base, headline: "" }),
  };
}

/** Format a multi-line plain-language watcher panel string for overlays or logs. */
export function formatTelemetryPanel(snapshot: PlaybackTelemetrySnapshot): string {
  return [snapshot.headline, ...snapshot.watcherLines].join("\n");
}

/** Compare two telemetry snapshots to tell a HUD renderer whether a repaint is warranted. */
export function diffPlaybackTelemetry(
  prev: PlaybackTelemetrySnapshot,
  next: PlaybackTelemetrySnapshot,
): TelemetryDiff {
  const clipChanged = prev.clipId !== next.clipId;
  const statusChanged = prev.status !== next.status;
  const frameChanged = prev.frame !== next.frame;
  const pausedChanged = prev.paused !== next.paused || prev.done !== next.done;
  const newDispatches = Math.max(0, next.health.dispatchedCount - prev.health.dispatchedCount);
  const newErrors = Math.max(0, next.health.errorCount - prev.health.errorCount);
  const shouldRepaint =
    clipChanged || statusChanged || frameChanged || pausedChanged || newDispatches > 0 || newErrors > 0;

  return {
    clipChanged,
    statusChanged,
    frameChanged,
    pausedChanged,
    newDispatches,
    newErrors,
    shouldRepaint,
  };
}
