/**
 * ANIM-MARKER-004 — walk clips with foot_land markers from the measured marker table
 * (contract-to-engine adapter).
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md 16.2 (a sprite that slides rather than
 * walks reads as a chess piece; animation frame timing must match world motion), 16.3 item 2
 * (marker accuracy), item 4 (deliberate frame stepping, no interpolation), item 6 (loop
 * integrity), and the contract's "readable, testable, persistent" rule (watcher explainability).
 *
 * Footfall frames come from docs/DRUIDI_MARKER_TABLE.md ("### foot_land", validator-reproduced):
 *   S: [1, 5]   E/W: [2, 6]   N: [1, 5]
 * Frame duration follows walkFps(speed) in src/game/player-anim.ts (clamp 4..16 fps, 10 fps at
 * the 64 px/s base walk -> 100 ms/frame).
 *
 * Pure and unwired: draw.ts and logic.ts are unchanged. This module gives anim-markers.ts one
 * looping walk clip per facing and gives the watcher a plain-language stride line, ready for a
 * reviewed wiring slice alongside ANIM-MARKER-003.
 */
import { validateClip, type AnimClip } from "./anim-markers.ts";
import type { Dir } from "./content.ts";
import { WALK_ANIM, walkFps } from "./player-anim.ts";

/** Frame count of the player walk sheet, matching describeClip() in player-anim.ts. */
export const WALK_FRAMES = 8;

/** Validator-reproduced foot_land frames (0-based) per facing, from docs/DRUIDI_MARKER_TABLE.md. */
export const WALK_FOOT_LAND_BY_DIR: Readonly<Record<Dir, readonly [number, number]>> = {
  s: [1, 5],
  e: [2, 6],
  w: [2, 6],
  n: [1, 5],
};

/** Milliseconds per walk frame at the given world speed (px/s), matching walkFps(speed). */
export function walkFrameMs(speed: number = WALK_ANIM.refSpeed): number {
  return 1000 / walkFps(speed);
}

/** Looping walk AnimClip for a facing and world speed, with both measured foot_land markers. */
export function walkClip(dir: Dir, speed: number = WALK_ANIM.refSpeed): AnimClip {
  const frames = WALK_FOOT_LAND_BY_DIR[dir];
  const clip: AnimClip = {
    id: `walk:${dir}`,
    frameCount: WALK_FRAMES,
    frameMs: walkFrameMs(speed),
    loop: true,
    markers: frames.map((frame) => ({ frame, kind: "foot_land" as const })),
  };
  const errs = validateClip(clip);
  if (errs.length) throw new Error(`invalid walk clip ${clip.id}: ${errs.join("; ")}`);
  return clip;
}

/** Milliseconds between consecutive footfalls (4-frame half-cycle of the 8-frame walk loop). */
export function footLandIntervalMs(speed: number = WALK_ANIM.refSpeed): number {
  return (WALK_FRAMES / 2) * walkFrameMs(speed);
}

/** World pixels traveled between consecutive footfalls at the given speed (px/s). */
export function stridePxPerFootfall(speed: number): number {
  return Math.max(0, speed) * (footLandIntervalMs(speed) / 1000);
}

function fmt(n: number): string {
  return String(Number(n.toFixed(1)));
}

/** Plain-language line for the watcher explaining walk footfall timing and stride. */
export function describeWalkFootfalls(dir: Dir, speed: number = WALK_ANIM.refSpeed): string {
  const [f0, f1] = WALK_FOOT_LAND_BY_DIR[dir];
  const fps = walkFps(speed);
  const frameMs = 1000 / fps;
  const intervalMs = footLandIntervalMs(speed);
  const stridePx = stridePxPerFootfall(speed);
  return `walk (${dir}): ${WALK_FRAMES} frames at ${fmt(fps)} fps (${fmt(frameMs)} ms/frame); foot land on frames ${f0 + 1} and ${f1 + 1}, every ${fmt(intervalMs)} ms (${fmt(stridePx)} px/step).`;
}
