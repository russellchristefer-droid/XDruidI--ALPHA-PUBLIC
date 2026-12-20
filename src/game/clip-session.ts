/**
 * ANIM-MARKER-006 — animation playback session controller adapter.
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md (16.2–16.3 items 2, 4, 6) and
 * docs/DRUIDI_MARKER_TABLE.md. Bridges resolveAnimClip() (clip-registry.ts) with
 * anim-markers.ts playback state and marker stepping across live AnimInput transitions
 * without inventing frames or markers for unmeasured clips.
 *
 * Pure and unwired: draw.ts, logic.ts, and save code are untouched. Preserves playback
 * speed and pause state across clip transitions, updates walk frameMs smoothly when speed
 * changes without resetting stride phase, and produces a plain-language watcher line.
 */
import {
  MAX_SPEED,
  describePlayback,
  nextMarkerFrame,
  pausePlayback,
  resumePlayback,
  seekPlayback,
  setPlaybackSpeed,
  startPlayback,
  stepPlayback,
  type MarkerEvent,
  type MarkerKind,
  type Playback,
} from "./anim-markers.ts";
import { resolveAnimClip, type ClipResolution } from "./clip-registry.ts";
import type { AnimInput } from "./player-anim.ts";

export type SessionTransition = "started" | "continued" | "switched" | "unmeasured";

export type ClipSession = {
  readonly resolution: ClipResolution;
  readonly playback: Playback | null;
  readonly paused: boolean;
  readonly speed: number;
  readonly totalEvents: number;
  readonly lastEvent: MarkerEvent | null;
};

export type SessionStepResult = {
  readonly session: ClipSession;
  readonly events: readonly MarkerEvent[];
  readonly skippedLoops: number;
  readonly transition: SessionTransition;
};

function clampSessionSpeed(v: number): number {
  if (!Number.isFinite(v) || v < 0) return 0;
  return Math.min(MAX_SPEED, v);
}

/** Create an initial playback session from a live AnimInput. */
export function createClipSession(input: AnimInput, speed = 1): SessionStepResult {
  const clampedSpeed = clampSessionSpeed(speed);
  const resolution = resolveAnimClip(input);

  if (resolution.status === "unmeasured") {
    return {
      session: {
        resolution,
        playback: null,
        paused: false,
        speed: clampedSpeed,
        totalEvents: 0,
        lastEvent: null,
      },
      events: [],
      skippedLoops: 0,
      transition: "unmeasured",
    };
  }

  const started = startPlayback(resolution.clip, clampedSpeed);
  const lastEvent = started.events.length ? started.events[started.events.length - 1] : null;
  return {
    session: {
      resolution,
      playback: started.playback,
      paused: false,
      speed: started.playback.speed,
      totalEvents: started.events.length,
      lastEvent,
    },
    events: started.events,
    skippedLoops: started.skippedLoops,
    transition: "started",
  };
}

/**
 * Synchronize the session with the latest AnimInput and advance by dtMs.
 *
 * - Same mapped clip id: steps playback against the latest resolved clip (so walk-speed
 *   changes adjust frameMs cleanly without resetting stride phase).
 * - New mapped clip id (or resuming from unmeasured): starts the new clip on frame 0,
 *   preserving session speed and pause state, and fires any frame-0 markers.
 * - Unmeasured input: clears playback without inventing frames or markers.
 */
export function syncClipSession(session: ClipSession, input: AnimInput, dtMs: number): SessionStepResult {
  const resolution = resolveAnimClip(input);

  if (resolution.status === "unmeasured") {
    const transition: SessionTransition = session.resolution.status === "unmeasured" ? "continued" : "unmeasured";
    return {
      session: {
        ...session,
        resolution,
        playback: null,
      },
      events: [],
      skippedLoops: 0,
      transition,
    };
  }

  const sameClip =
    session.resolution.status === "mapped" &&
    session.playback !== null &&
    session.playback.clipId === resolution.clip.id;

  if (sameClip && session.playback !== null) {
    const stepped = stepPlayback(resolution.clip, session.playback, dtMs);
    const lastEvent = stepped.events.length ? stepped.events[stepped.events.length - 1] : session.lastEvent;
    return {
      session: {
        ...session,
        resolution,
        playback: stepped.playback,
        totalEvents: session.totalEvents + stepped.events.length,
        lastEvent,
      },
      events: stepped.events,
      skippedLoops: stepped.skippedLoops,
      transition: "continued",
    };
  }

  const started = startPlayback(resolution.clip, session.speed);
  const playback = session.paused ? pausePlayback(started.playback) : started.playback;
  const lastEvent = started.events.length ? started.events[started.events.length - 1] : session.lastEvent;
  return {
    session: {
      ...session,
      resolution,
      playback,
      totalEvents: session.totalEvents + started.events.length,
      lastEvent,
    },
    events: started.events,
    skippedLoops: started.skippedLoops,
    transition: "switched",
  };
}

/** Pause session playback; remembered across clip transitions. */
export function pauseSession(session: ClipSession): ClipSession {
  return {
    ...session,
    paused: true,
    playback: session.playback ? pausePlayback(session.playback) : null,
  };
}

/** Resume session playback; remembered across clip transitions. */
export function resumeSession(session: ClipSession): ClipSession {
  return {
    ...session,
    paused: false,
    playback: session.playback ? resumePlayback(session.playback) : null,
  };
}

/** Update playback speed multiplier; remembered across clip transitions. */
export function setSessionSpeed(session: ClipSession, speed: number): ClipSession {
  const clampedSpeed = clampSessionSpeed(speed);
  return {
    ...session,
    speed: clampedSpeed,
    playback: session.playback ? setPlaybackSpeed(session.playback, clampedSpeed) : null,
  };
}

/** Jump to an integer frame on the active mapped clip without firing markers. */
export function seekSession(session: ClipSession, frame: number): ClipSession {
  if (session.resolution.status !== "mapped" || session.playback === null) {
    return session;
  }
  const sought = seekPlayback(session.resolution.clip, session.playback, frame);
  return {
    ...session,
    playback: session.paused ? pausePlayback(sought) : sought,
  };
}

/** Next upcoming frame carrying kind on the active mapped clip, or null if unmeasured/none. */
export function nextSessionMarker(session: ClipSession, kind: MarkerKind): number | null {
  if (session.resolution.status !== "mapped" || session.playback === null) {
    return null;
  }
  return nextMarkerFrame(session.resolution.clip, session.playback, kind);
}

/** Plain-language watcher line for the active playback session. */
export function describeClipSession(session: ClipSession): string {
  if (session.resolution.status === "unmeasured" || session.playback === null) {
    const state = session.paused ? "paused" : "idle";
    return "Session (" + state + "): " + session.resolution.note;
  }
  const base = describePlayback(session.resolution.clip, session.playback);
  const lastPart = session.lastEvent
    ? " Last marker: " + session.lastEvent.kind.replace("_", " ") + " on frame " + (session.lastEvent.frame + 1) + " (" + session.totalEvents + " total)."
    : " No markers fired yet.";
  return base + lastPart;
}
