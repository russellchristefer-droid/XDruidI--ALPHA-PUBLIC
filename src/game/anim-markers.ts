/**
 * ANIM-MARKER-001 — animation marker hooks and playback control (contract-to-engine adapter).
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md 16.3 item 2 (marker accuracy: an
 * animation that produces a gameplay consequence fires its effect on the exact frame where
 * contact happens; a marker one frame late is a bug), item 4 (no interpolation, deliberate
 * frame stepping), item 6 (loop integrity), and the contract's "readable, testable,
 * persistent" rule (describePlayback gives the watcher a plain-language line).
 *
 * Pure and renderer-agnostic: no canvas, no DOM, no timers, no save data. Nothing in the
 * live draw path calls this yet; wiring a clip into draw.ts is a separate, reviewed slice.
 */

export const MARKER_KINDS = ["tool_contact", "hand_reach", "foot_land", "item_pickup", "item_drop", "spell_release"] as const;
export type MarkerKind = (typeof MARKER_KINDS)[number];

export type AnimMarker = { readonly frame: number; readonly kind: MarkerKind };

export type AnimClip = {
  readonly id: string;
  readonly frameCount: number;
  /** Milliseconds each frame is held. Whole frames only; never interpolated. */
  readonly frameMs: number;
  readonly loop: boolean;
  readonly markers: readonly AnimMarker[];
};

export type Playback = {
  readonly clipId: string;
  /** Integer frame currently shown. */
  readonly frame: number;
  /** Time already spent on the current frame, in ms, always below frameMs. */
  readonly heldMs: number;
  readonly playing: boolean;
  readonly speed: number;
  /** Completed loops (loop clips) or 1 once a one-shot clip has finished. */
  readonly loops: number;
  readonly done: boolean;
};

export type MarkerEvent = { readonly clipId: string; readonly kind: MarkerKind; readonly frame: number; readonly loop: number };

export type StepResult = {
  readonly playback: Playback;
  readonly events: readonly MarkerEvent[];
  /** Whole loops of frames passed silently after a very long step (e.g. a hidden tab). Their markers are not replayed. */
  readonly skippedLoops: number;
};

export const MAX_SPEED = 4;
/** A single step never fires more than this many loops' worth of markers. */
export const MAX_REPLAYED_LOOPS = 1;

export function isMarkerKind(k: unknown): k is MarkerKind {
  return typeof k === "string" && (MARKER_KINDS as readonly string[]).includes(k);
}

/** Every reason a clip is unsafe to play. Empty array means valid. */
export function validateClip(c: AnimClip): string[] {
  const errors: string[] = [];
  if (typeof c.id !== "string" || c.id.length === 0) errors.push("id must be a non-empty string");
  if (!Number.isInteger(c.frameCount) || c.frameCount < 1) errors.push("frameCount must be an integer >= 1");
  if (!Number.isFinite(c.frameMs) || c.frameMs <= 0) errors.push("frameMs must be a finite number > 0");
  const seen = new Set<string>();
  for (const m of c.markers ?? []) {
    if (!isMarkerKind(m.kind)) errors.push(`unknown marker kind ${String(m.kind)}`);
    if (!Number.isInteger(m.frame) || m.frame < 0 || (Number.isInteger(c.frameCount) && m.frame >= c.frameCount)) {
      errors.push(`marker ${String(m.kind)} frame ${String(m.frame)} is outside 0..${c.frameCount - 1}`);
    }
    const key = `${m.kind}@${m.frame}`;
    if (seen.has(key)) errors.push(`duplicate marker ${key}`);
    seen.add(key);
  }
  return errors;
}

function assertValid(c: AnimClip): void {
  const e = validateClip(c);
  if (e.length) throw new Error(`invalid clip ${c.id}: ${e.join("; ")}`);
}

function markersAt(c: AnimClip, frame: number, loop: number): MarkerEvent[] {
  return c.markers.filter((m) => m.frame === frame).map((m) => ({ clipId: c.id, kind: m.kind, frame, loop }));
}

function clampSpeed(v: number): number {
  if (!Number.isFinite(v) || v < 0) return 0;
  return Math.min(MAX_SPEED, v);
}

/** Start a clip on frame 0. Markers on frame 0 fire now, because frame 0 is being entered. */
export function startPlayback(c: AnimClip, speed = 1): StepResult {
  assertValid(c);
  const playback: Playback = { clipId: c.id, frame: 0, heldMs: 0, playing: true, speed: clampSpeed(speed), loops: 0, done: false };
  return { playback, events: markersAt(c, 0, 0), skippedLoops: 0 };
}

/**
 * Advance by dtMs of wall time. Every frame entered fires its markers exactly once, in order,
 * even when one step crosses several frames, so a slow tick never drops a tool_contact.
 */
export function stepPlayback(c: AnimClip, pb: Playback, dtMs: number): StepResult {
  assertValid(c);
  if (pb.clipId !== c.id) throw new Error(`playback is for ${pb.clipId}, not ${c.id}`);
  if (!pb.playing || pb.done || !Number.isFinite(dtMs) || dtMs <= 0 || pb.speed === 0) {
    return { playback: pb, events: [], skippedLoops: 0 };
  }
  let held = pb.heldMs + dtMs * pb.speed;
  let frame = pb.frame;
  let loops = pb.loops;
  let skippedLoops = 0;
  const events: MarkerEvent[] = [];
  if (c.loop) {
    // DEF-AMV-ANIMMARKER-REPLAY-001: walk at most MAX_REPLAYED_LOOPS loops of frames with
    // markers. Earlier frames pass silently, so each frame's markers fire at most once per
    // step and the shown frame still lands where wall time says it should.
    const steps = Math.floor(held / c.frameMs);
    const walked = c.frameCount * MAX_REPLAYED_LOOPS;
    if (steps > walked) {
      const silent = steps - walked;
      const abs = frame + silent;
      loops += Math.floor(abs / c.frameCount);
      frame = abs % c.frameCount;
      held -= silent * c.frameMs;
      skippedLoops = Math.floor(silent / c.frameCount);
    }
  }
  while (held >= c.frameMs) {
    if (frame === c.frameCount - 1) {
      if (!c.loop) {
        return { playback: { ...pb, frame, heldMs: 0, loops: 1, done: true, playing: false }, events, skippedLoops };
      }
      held -= c.frameMs;
      frame = 0;
      loops += 1;
    } else {
      held -= c.frameMs;
      frame += 1;
    }
    events.push(...markersAt(c, frame, loops));
  }
  return { playback: { ...pb, frame, heldMs: held, loops }, events, skippedLoops };
}

export function pausePlayback(pb: Playback): Playback {
  return pb.done ? pb : { ...pb, playing: false };
}

export function resumePlayback(pb: Playback): Playback {
  return pb.done ? pb : { ...pb, playing: true };
}

export function setPlaybackSpeed(pb: Playback, speed: number): Playback {
  return { ...pb, speed: clampSpeed(speed) };
}

/** Jump to a frame without firing its markers (scrubbing is not contact). */
export function seekPlayback(c: AnimClip, pb: Playback, frame: number): Playback {
  assertValid(c);
  const f = Math.max(0, Math.min(c.frameCount - 1, Math.trunc(Number.isFinite(frame) ? frame : 0)));
  return { ...pb, frame: f, heldMs: 0, done: false };
}

/** Next frame (at or after the current one, wrapping for loops) that carries this marker, or null. */
export function nextMarkerFrame(c: AnimClip, pb: Playback, kind: MarkerKind): number | null {
  const frames = c.markers.filter((m) => m.kind === kind).map((m) => m.frame).sort((a, b) => a - b);
  if (!frames.length) return null;
  const ahead = frames.find((f) => f > pb.frame);
  if (ahead !== undefined) return ahead;
  return c.loop && !pb.done ? frames[0] : null;
}

/** Plain-language line for the watcher. */
export function describePlayback(c: AnimClip, pb: Playback): string {
  const state = pb.done ? "finished" : pb.playing ? "playing" : "paused";
  const marks = c.markers.length
    ? c.markers.map((m) => `${m.kind.replace("_", " ")} on frame ${m.frame + 1}`).join(", ")
    : "no markers";
  return `${c.id}: frame ${pb.frame + 1} of ${c.frameCount}, ${state}; ${marks}.`;
}
