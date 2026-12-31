/**
 * ANIM-MARKER-016: chant playback session controller (MANTRA-001, deep occult pillar).
 *
 * chant-clips.ts (ANIM-MARKER-015) answers "what pose and which events at time t". This module
 * owns playback control for one chant round: start, step by frame delta, pause, resume, and
 * interrupt. Each chant event is returned exactly once across any split of the frame deltas, a
 * paused session does not advance, and an interrupted session never fires release, so a broken
 * chant cannot pay out as a finished one. Breath timing stays at 1500 ms per phase (NUMBERS rev2
 * section 1.6, quoted in DRUIDI_MARKER_TABLE.md); there is no speed control, because the table
 * forbids any frame switch faster than 1500 ms.
 *
 * Pure and unwired: draw.ts, logic.ts and save code are untouched, and no session state is
 * persisted. Frames are table frames (0-based); the developer-only diagnostic line states both bases.
 */
import {
  CHANT_ROUND_MS,
  chantEventsBetween,
  describeChant,
  sampleChant,
  startChant,
  type ChantEvent,
  type ChantSample,
} from "./chant-clips.ts";

export type ChantSessionState = "chanting" | "paused" | "released" | "interrupted";

export type ChantSession = {
  readonly state: ChantSessionState;
  /** Round time played so far, capped at CHANT_ROUND_MS. */
  readonly elapsedMs: number;
  readonly totalEvents: number;
  readonly lastEvent: ChantEvent | null;
  /** Why the round was interrupted, or null. */
  readonly interruptReason: string | null;
};

export type ChantStepResult = { readonly session: ChantSession; readonly events: readonly ChantEvent[] };

function assertDelta(dtMs: number): void {
  if (!Number.isFinite(dtMs) || dtMs < 0) throw new RangeError("dtMs must be a finite number >= 0, got " + String(dtMs));
}

function withEvents(session: ChantSession, events: readonly ChantEvent[]): ChantSession {
  if (events.length === 0) return session;
  return { ...session, totalEvents: session.totalEvents + events.length, lastEvent: events[events.length - 1] };
}

/** Begin a round at 0 ms: returns chant_start and the first inhale, both on f0. */
export function startChantSession(): ChantStepResult {
  const events = startChant();
  const session: ChantSession = { state: "chanting", elapsedMs: 0, totalEvents: 0, lastEvent: null, interruptReason: null };
  return { session: withEvents(session, events), events };
}

/**
 * Advance by one frame delta. Only a chanting session moves. Every switch crossed is returned
 * once, in order, even for a long delta (a hidden tab); release fires once at the round end and
 * the session becomes "released". Paused, released and interrupted sessions return no events.
 */
export function stepChantSession(session: ChantSession, dtMs: number): ChantStepResult {
  assertDelta(dtMs);
  if (session.state !== "chanting" || dtMs === 0) return { session, events: [] };
  const toMs = Math.min(CHANT_ROUND_MS, session.elapsedMs + dtMs);
  const events = chantEventsBetween(session.elapsedMs, toMs);
  const released = toMs >= CHANT_ROUND_MS;
  const next: ChantSession = { ...session, elapsedMs: toMs, state: released ? "released" : "chanting" };
  return { session: withEvents(next, events), events };
}

/** Hold the pose and the counter. No effect unless chanting. */
export function pauseChantSession(session: ChantSession): ChantSession {
  return session.state === "chanting" ? { ...session, state: "paused" } : session;
}

/** Continue from the held time. No effect unless paused. */
export function resumeChantSession(session: ChantSession): ChantSession {
  return session.state === "paused" ? { ...session, state: "chanting" } : session;
}

/**
 * Break the round (the druid moved, was downed, or cancelled). Release can no longer fire.
 * A released round stays released; an interrupted one keeps its first reason.
 */
export function interruptChantSession(session: ChantSession, reason: string): ChantSession {
  if (session.state === "released" || session.state === "interrupted") return session;
  return { ...session, state: "interrupted", interruptReason: reason.trim() || "unspecified" };
}

/** Pose and counter for the session's current time (see sampleChant). */
export function sampleChantSession(session: ChantSession): ChantSample {
  return sampleChant(session.elapsedMs);
}

/**
 * DEVELOPER-ONLY diagnostics: the chant diagnostic line plus session state, raw interruption
 * reason and event count. Never shown to players: raw interruption reasons, milliseconds and
 * event counts must not appear in player-facing text. A later player line, if needed, is a
 * separate function built from session state only ("Chant paused." or "Chant interrupted
 * before the end."); the chant stays silent. Not wired into the mantra cast.
 */
export function describeChantSession(session: ChantSession): string {
  const line = describeChant(session.elapsedMs);
  const events = " " + session.totalEvents + " chant events fired.";
  switch (session.state) {
    case "chanting":
      return line + events;
    case "paused":
      return "Paused. " + line + events;
    case "released":
      return line + events;
    case "interrupted":
      return "Chant interrupted (" + session.interruptReason + ") at " + session.elapsedMs + " of " + CHANT_ROUND_MS + " ms; no release. " + line + events;
  }
}
