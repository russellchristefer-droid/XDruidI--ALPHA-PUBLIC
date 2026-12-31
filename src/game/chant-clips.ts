/**
 * ANIM-MARKER-015: chant breath clip adapter (MANTRA-001, deep occult pillar).
 *
 * Source: docs/DRUIDI_MARKER_TABLE.md, MANTRA-001 section. Sheet /game/char/handsup-idle.png,
 * 2 frames per facing (f0 raised, f1 settled), the same frame numbers for S, E/W and N.
 * Breath timing is SET by Systems Designer (MANTRA-001_NUMBERS.md rev2 section 1.6, quoted in the
 * table): 6 phases per round (inhale, exhale x3), each phase holds one frame for 1500 ms, so a
 * round is 9000 ms, the counter steps +18 per phase (108 per round), and no frame switch is ever
 * faster than 1500 ms. Markers fire on the switch: chant_start and inhale on f0, exhale on f1.
 * Release shares f1 (CoS ruling G1) and is a state cue at round end, not a pose.
 *
 * The table notes "Runtime fires no marker events (blocker 4). MANTRA-001 is unbuilt." This
 * module is the engine-side answer: pure and unwired. The live cast (625 ms/frame, idleFps 1.6)
 * and draw.ts, logic.ts and save code are untouched. Frames here are table frames (0-based).
 */
import type { AnimClip } from "./anim-markers.ts";
import { toWatcherFrame } from "./frame-index.ts";

/** Each breath phase holds its frame this long (NUMBERS rev2 section 1.6). */
export const CHANT_PHASE_MS = 1500;
export const CHANT_PHASES = 6;
export const CHANT_ROUND_MS = CHANT_PHASE_MS * CHANT_PHASES;
export const CHANT_COUNTS_PER_PHASE = 18;
export const CHANT_COUNTS_PER_ROUND = CHANT_COUNTS_PER_PHASE * CHANT_PHASES;
/** Table frames (0-based) for each breath, identical in every facing. */
export const CHANT_INHALE_FRAME = 0;
export const CHANT_EXHALE_FRAME = 1;

/**
 * The playback-layer clip for the breath loop. It carries no MarkerKind markers, because the
 * chant markers (chant_start, inhale, exhale, release) are not in MARKER_KINDS; they come from
 * chantEventsBetween() instead. Frame timing matches sampleChant() for the whole round.
 */
export const CHANT_CLIP: AnimClip = {
  id: "chant:handsup-idle",
  frameCount: 2,
  frameMs: CHANT_PHASE_MS,
  loop: true,
  markers: [],
};

export type ChantMarker = "chant_start" | "inhale" | "exhale" | "release";
export type ChantEvent = { readonly marker: ChantMarker; readonly frame: number; readonly phase: number; readonly atMs: number };
export type ChantSample = {
  /** 1..6 */
  readonly phase: number;
  readonly breath: "inhale" | "exhale";
  /** Table frame, 0-based. */
  readonly frame: number;
  /** Counts from completed phases, 0..108. */
  readonly counts: number;
  readonly released: boolean;
};

function assertMs(ms: number, label: string): void {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError(label + " must be a finite number >= 0, got " + String(ms));
}

/** Pose and counter at a point in the round. Past the round end it holds f1, released. */
export function sampleChant(elapsedMs: number): ChantSample {
  assertMs(elapsedMs, "elapsedMs");
  const released = elapsedMs >= CHANT_ROUND_MS;
  const completed = Math.min(CHANT_PHASES, Math.floor(elapsedMs / CHANT_PHASE_MS));
  const phase = released ? CHANT_PHASES : completed + 1;
  const inhale = phase % 2 === 1;
  return {
    phase,
    breath: inhale ? "inhale" : "exhale",
    frame: inhale ? CHANT_INHALE_FRAME : CHANT_EXHALE_FRAME,
    counts: completed * CHANT_COUNTS_PER_PHASE,
    released,
  };
}

/** Events at round start (time 0): chant_start and the first inhale, both on f0. */
export function startChant(): ChantEvent[] {
  return [
    { marker: "chant_start", frame: CHANT_INHALE_FRAME, phase: 1, atMs: 0 },
    { marker: "inhale", frame: CHANT_INHALE_FRAME, phase: 1, atMs: 0 },
  ];
}

/**
 * Every chant event with fromMs < atMs <= toMs, in order, each exactly once. A long step (a
 * hidden tab) still returns every switch it crossed, and release fires once at 9000 ms.
 */
export function chantEventsBetween(fromMs: number, toMs: number): ChantEvent[] {
  assertMs(fromMs, "fromMs");
  assertMs(toMs, "toMs");
  if (toMs < fromMs) throw new RangeError("toMs must be >= fromMs");
  const out: ChantEvent[] = [];
  for (let phase = 2; phase <= CHANT_PHASES; phase++) {
    const atMs = (phase - 1) * CHANT_PHASE_MS;
    if (atMs > fromMs && atMs <= toMs) {
      const inhale = phase % 2 === 1;
      out.push({ marker: inhale ? "inhale" : "exhale", frame: inhale ? CHANT_INHALE_FRAME : CHANT_EXHALE_FRAME, phase, atMs });
    }
  }
  if (CHANT_ROUND_MS > fromMs && CHANT_ROUND_MS <= toMs) {
    out.push({ marker: "release", frame: CHANT_EXHALE_FRAME, phase: CHANT_PHASES, atMs: CHANT_ROUND_MS });
  }
  return out;
}

/**
 * DEVELOPER-ONLY diagnostics (QA / watcher tooling), e.g. "Chant phase 3 of 6, inhale, frame 1
 * (table frame 0, 0-based), 36 of 108 counts." Never shown to players: frame indices, counts and
 * milliseconds must not appear in player-facing text. Player-facing chant text, if ever added,
 * follows the existing MANTRA-001 presentation; the chant itself stays silent.
 */
export function describeChant(elapsedMs: number): string {
  const s = sampleChant(elapsedMs);
  const frame = "frame " + toWatcherFrame(s.frame) + " (table frame " + s.frame + ", 0-based)";
  const counts = s.counts + " of " + CHANT_COUNTS_PER_ROUND + " counts";
  if (s.released) return "Chant released on " + frame + ", " + counts + ". Release shares the exhale frame; the cue is the round end.";
  return "Chant phase " + s.phase + " of " + CHANT_PHASES + ", " + s.breath + ", " + frame + ", " + counts + ".";
}
