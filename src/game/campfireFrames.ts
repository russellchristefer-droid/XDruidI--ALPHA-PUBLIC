// ART-SCALE-009: frame data for /game/fx/campfire.png (Farm Life by sophi-x-x, byte-identical to the pack's
// Campfire/Campfire animation.png), read from the file on 2026-12-13 (Pillow alpha bboxes), not guessed.
//   sheet 192x96 = 4 x 2 cells of 48x48. Row 0: col 0 unlit, cols 1-3 empty. Row 1: 4 lit frames.
//   lit-cell alpha bboxes (x0,y0,x1,y1 exclusive): (4,7,44,48) (4,11,43,48) (4,11,43,48) (4,10,43,48)
//   pivot (23,47) per cell: base row 47 in every lit cell, body centre floor((4+42)/2) = 23.
// The yard draw keeps its existing cut (frame*48, 56, 48, 40) -> (28, 58, 32, 27): x 0.667 / y 0.675,
// a fractional resample (known exception, run 7/8 pins). The cut starts at y 56, so frame 0's top flame
// row (sheet y 55) is clipped by 1 px. campfireIntegerPlacement() is the PROPOSED 1:1 draw (not wired):
// the full 48x48 cell with its file pivot on the same foot point. Collision/interaction are not touched.
export const CAMPFIRE_SHEET = {
  sheet: "/game/fx/campfire.png",
  width: 192,
  height: 96,
  cell: 48,
  litRow: 1,
  litFrames: 4,
  pivot: { x: 23, y: 47 },
} as const;

export const CAMPFIRE_YARD_FPS = 6;
export const CAMPFIRE_YARD_CUT = { sy: 56, sw: 48, sh: 40 } as const;
export const CAMPFIRE_YARD_DEST = { dx: 28, dy: 58, dw: 32, dh: 27 } as const;

export function campfireFrameIndex(clock: number): number {
  return Math.floor(clock * CAMPFIRE_YARD_FPS) % CAMPFIRE_SHEET.litFrames;
}

export function campfireYardSrc(frame: number): readonly [number, number, number, number] {
  return [frame * CAMPFIRE_SHEET.cell, CAMPFIRE_YARD_CUT.sy, CAMPFIRE_YARD_CUT.sw, CAMPFIRE_YARD_CUT.sh];
}

// Proposed, not used by the renderer: 1:1 nearest-neighbour draw of a full lit cell, pivot from the file.
export function campfireIntegerPlacement(frame: number, footX: number, footY: number) {
  const c = CAMPFIRE_SHEET.cell;
  return {
    sx: frame * c, sy: CAMPFIRE_SHEET.litRow * c, sw: c, sh: c,
    dx: footX - CAMPFIRE_SHEET.pivot.x, dy: footY - CAMPFIRE_SHEET.pivot.y, dw: c, dh: c,
  };
}
