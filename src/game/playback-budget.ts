/**
 * ANIM-MARKER-013 — animation playback budget and cadence validator (contract-to-engine adapter).
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md 16.2 (frame timing must match world motion;
 * a sprite that slides reads as a chess piece), 16.3 item 4 (deliberate frame stepping) and item 6
 * (loop integrity); the contract's "readable, testable, persistent" rule (watcher explainability)
 * and the Gameplay Programmer rule that actions commit at animation markers, never on timers.
 *
 * It checks, without touching runtime state:
 *   - walk fps stays inside the WALK_ANIM clamp at every swept speed and never drops as speed rises;
 *   - walk frame duration stays inside the band implied by that clamp;
 *   - the two foot_land markers of every facing are half a loop apart (even cadence);
 *   - inside the unclamped speed band, stride per footfall is constant (no sliding);
 *     outside it, the slide ratio is reported as data for the watcher, not hidden;
 *   - every measured tool clip is deterministic (same input, same clip) and its contact
 *     lands inside the clip.
 * No new budget numbers are invented: only values already in player-anim.ts, walk-clips.ts and
 * tool-clips.ts are used.
 *
 * Pure and unwired: draw.ts, logic.ts, save.ts and player-anim.ts are unchanged.
 */
import type { Dir } from "./content.ts";
import { TOOL_ANIM, WALK_ANIM, walkFps } from "./player-anim.ts";
import { toolClip, toolContactMs } from "./tool-clips.ts";
import { WALK_FOOT_LAND_BY_DIR, WALK_FRAMES, stridePxPerFootfall, walkFrameMs } from "./walk-clips.ts";

const DIRS: readonly Dir[] = ["s", "e", "w", "n"];

/** World speeds (px/s) swept by the validator: idle, below, inside and above the unclamped band. */
export const CADENCE_SPEED_SWEEP: readonly number[] = [0, 8, 16, 25.6, 32, 48, 64, 80, 96, 102.4, 128, 160, 256];

/** Relative tolerance for "constant stride" inside the unclamped band. */
export const STRIDE_TOLERANCE = 1e-9;

export type BudgetFinding = { readonly id: string; readonly ok: boolean; readonly detail: string };
export type SlideSample = { readonly speed: number; readonly fps: number; readonly stridePx: number; readonly ratio: number };
export type ToolCycle = { readonly kind: string; readonly frames: number; readonly cycleMs: number; readonly contactMs: number };
export type PlaybackBudgetReport = {
  readonly findings: readonly BudgetFinding[];
  readonly failures: number;
  readonly band: { readonly minSpeed: number; readonly maxSpeed: number };
  readonly frameMsBand: { readonly min: number; readonly max: number };
  readonly refStridePx: number;
  readonly slideOutsideBand: readonly SlideSample[];
  readonly toolCycles: readonly ToolCycle[];
};

/** Speed band (px/s) where walkFps is proportional to speed, i.e. not clamped. */
export function unclampedSpeedBand(): { minSpeed: number; maxSpeed: number } {
  const perPx = WALK_ANIM.fpsAtRef / WALK_ANIM.refSpeed;
  return { minSpeed: WALK_ANIM.min / perPx, maxSpeed: WALK_ANIM.max / perPx };
}

function close(a: number, b: number, rel: number): boolean {
  return Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Run every budget and cadence check over the sweep and return a structured report. */
export function validatePlaybackBudget(speeds: readonly number[] = CADENCE_SPEED_SWEEP): PlaybackBudgetReport {
  const findings: BudgetFinding[] = [];
  const band = unclampedSpeedBand();
  const frameMsBand = { min: 1000 / WALK_ANIM.max, max: 1000 / WALK_ANIM.min };
  const refStridePx = stridePxPerFootfall(WALK_ANIM.refSpeed);
  const sorted = [...speeds].sort((a, b) => a - b);

  let prevFps = -Infinity;
  const slideOutsideBand: SlideSample[] = [];
  for (const speed of sorted) {
    const fps = walkFps(speed);
    const ms = walkFrameMs(speed);
    findings.push({
      id: `walk.fps-clamp@${speed}`,
      ok: fps >= WALK_ANIM.min && fps <= WALK_ANIM.max,
      detail: `${fps} fps at ${speed} px/s (clamp ${WALK_ANIM.min}..${WALK_ANIM.max})`,
    });
    findings.push({
      id: `walk.fps-monotonic@${speed}`,
      ok: fps >= prevFps,
      detail: `${fps} fps after ${prevFps === -Infinity ? "start" : prevFps + " fps"}`,
    });
    prevFps = fps;
    findings.push({
      id: `walk.frame-ms@${speed}`,
      ok: ms >= frameMsBand.min - 1e-9 && ms <= frameMsBand.max + 1e-9,
      detail: `${ms} ms/frame (band ${frameMsBand.min}..${frameMsBand.max})`,
    });
    if (speed <= 0) continue;
    const stridePx = stridePxPerFootfall(speed);
    const ratio = stridePx / refStridePx;
    const inBand = speed >= band.minSpeed - 1e-9 && speed <= band.maxSpeed + 1e-9;
    if (inBand) {
      findings.push({
        id: `walk.no-slide@${speed}`,
        ok: close(stridePx, refStridePx, STRIDE_TOLERANCE),
        detail: `${stridePx} px/step vs reference ${refStridePx} px/step`,
      });
    } else {
      slideOutsideBand.push({ speed, fps, stridePx, ratio });
    }
  }

  for (const dir of DIRS) {
    const [f0, f1] = WALK_FOOT_LAND_BY_DIR[dir];
    findings.push({
      id: `walk.footfall-even:${dir}`,
      ok: f1 - f0 === WALK_FRAMES / 2 && f0 >= 0 && f1 < WALK_FRAMES,
      detail: `foot_land frames ${f0 + 1} and ${f1 + 1} of ${WALK_FRAMES}`,
    });
  }

  const toolCycles: ToolCycle[] = [];
  for (const kind of Object.keys(TOOL_ANIM).sort()) {
    const a = toolClip(kind);
    const b = toolClip(kind);
    if (!a) continue;
    findings.push({
      id: `tool.deterministic:${kind}`,
      ok: JSON.stringify(a) === JSON.stringify(b),
      detail: `clip ${a.id} built twice`,
    });
    const cycleMs = a.frameCount * a.frameMs;
    const contactMs = toolContactMs(kind) ?? NaN;
    const contactFrame = a.markers[0]?.frame ?? -1;
    findings.push({
      id: `tool.contact-in-cycle:${kind}`,
      ok: contactFrame >= 0 && contactFrame < a.frameCount && contactMs >= 0 && contactMs < cycleMs,
      detail: `contact at ${contactMs} ms of a ${cycleMs} ms cycle`,
    });
    toolCycles.push({ kind, frames: a.frameCount, cycleMs, contactMs });
  }

  return {
    findings,
    failures: findings.filter((f) => !f.ok).length,
    band,
    frameMsBand,
    refStridePx,
    slideOutsideBand,
    toolCycles,
  };
}

function fmt(n: number): string {
  return String(Number(n.toFixed(2)));
}

/** Plain-language watcher line summarizing the playback budget and cadence check. */
export function describePlaybackBudget(report: PlaybackBudgetReport = validatePlaybackBudget()): string {
  const failed = report.findings.filter((f) => !f.ok).map((f) => f.id);
  const head =
    report.failures === 0
      ? `Playback budget: all ${report.findings.length} checks pass`
      : `Playback budget: ${report.failures} of ${report.findings.length} checks fail (${failed.join(", ")})`;
  const slide = report.slideOutsideBand.length
    ? `; outside ${fmt(report.band.minSpeed)}..${fmt(report.band.maxSpeed)} px/s the walk clamps and stride drifts (${report.slideOutsideBand
        .map((s) => `${fmt(s.speed)} px/s: ${fmt(s.stridePx)} px/step, x${fmt(s.ratio)}`)
        .join("; ")})`
    : "";
  return `${head}; stride ${fmt(report.refStridePx)} px/step inside the band${slide}; ${report.toolCycles.length} tool cycles checked.`;
}
