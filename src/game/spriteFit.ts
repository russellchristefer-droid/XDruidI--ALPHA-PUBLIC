/**
 * Where a prop sprite lands inside a grove station plot.
 *
 * "integer" keeps the art at 1x: no fractional down- or up-scale, so every
 * source pixel stays one screen pixel on the lattice. The sprite is centred
 * on the plot and stands on the plot's bottom edge (feet 1 px above it),
 * and it may overhang the plot. Collision and interaction stay on the plot
 * rect and GROVE_SOLIDS; nothing here is used for geometry.
 *
 * "legacy-fit" is the old shrink-to-fit rule. It is kept only for in-tree
 * art that is not drawn at pack pixel scale (props/trees/pine.png 195x308,
 * props/trees/stump.png 146x122), which cannot sit at 1x inside a station.
 */
export type SpriteFitMode = "integer" | "legacy-fit";

export type SpriteRect = { dx: number; dy: number; dw: number; dh: number };

export function fitSprite(
  x: number,
  y: number,
  w: number,
  h: number,
  srcW: number,
  srcH: number,
  mode: SpriteFitMode = "integer",
): SpriteRect {
  const scale = mode === "integer" ? 1 : Math.min(1, (w - 4) / srcW, (h - 2) / srcH);
  const dw = Math.max(1, Math.round(srcW * scale));
  const dh = Math.max(1, Math.round(srcH * scale));
  return { dx: x + Math.round((w - dw) / 2), dy: y + h - dh - 1, dw, dh };
}

/**
 * ART-GRID-002. Where whole crop frames land in a grove station plot (the
 * Tilled Bed). Frames are drawn at 1x, never scaled. Each of `count` frames
 * gets an equal slot across the plot; the frame's pivot sits at the slot's
 * centre column and on the row 1 px above the plot's bottom edge.
 * Pivot is (frameW / 2, frameH - 1), the manifest pivot for crops/greens.png
 * and crops/tomato.png (32x64, pivot (16,63)) and crops/cabbage.png (32x32,
 * pivot (16,31)), and the same pivot drawPlotCrop uses. Draw only: nothing
 * here feeds collision, interaction or navigation.
 */
export function stationCropRects(
  x: number,
  y: number,
  w: number,
  h: number,
  frameW: number,
  frameHs: readonly number[],
): SpriteRect[] {
  const count = frameHs.length;
  const pivotX = Math.floor(frameW / 2);
  const footY = y + h - 2;
  return frameHs.map((frameH, i) => {
    const cx = x + Math.floor(((i + 0.5) * w) / count);
    return { dx: cx - pivotX, dy: footY - (frameH - 1), dw: frameW, dh: frameH };
  });
}

/** Last frame of a left-to-right stage strip (ripe stage), as drawPlotCrop clamps the stage. */
export function lastStripFrame(imgW: number, frameW: number): number {
  return Math.max(0, Math.floor(imgW / frameW) - 1);
}

/**
 * ART-GRID-003. Source cuts for the grove station props that paintGrovePlots
 * (draw.ts) draws with sitSprite, kept here as data so a test can check each
 * cut against the real sheet. Sheet paths are the src/game/assets.ts keys.
 * Frame data from DRUIDI_ASSET_MANIFEST.md where it exists:
 *  - crops/flowers.png 48x48, 16x16 cells, pivot (8,15) (licence UNKNOWN, NOT Farm Life; not enlarged).
 *  - props/seam-rocks.png 192x48, 4 frames 48x48, pivot (24,40).
 *  - fx/campfire.png 192x96, frame data UNKNOWN in the manifest; the cut is the existing code's.
 * Draw only: nothing here feeds collision, interaction or navigation.
 */
export type SheetCut = { sheet: string; sx: number; sy: number; sw: number; sh: number };

export const GROVE_STATION_CUTS: {
  readonly herbFlowers: readonly SheetCut[];
  readonly buildRocks: SheetCut;
  readonly trackRocks: SheetCut;
  readonly cookFire: SheetCut;
} = {
  herbFlowers: [0, 1, 2, 3, 4, 5].map((i) => ({ sheet: "/game/crops/flowers.png", sx: (i % 3) * 16, sy: Math.floor(i / 3) * 16, sw: 16, sh: 16 })),
  buildRocks: { sheet: "/game/props/seam-rocks.png", sx: 0, sy: 0, sw: 48, sh: 48 },
  trackRocks: { sheet: "/game/props/seam-rocks.png", sx: 48, sy: 0, sw: 48, sh: 48 },
  cookFire: { sheet: "/game/fx/campfire.png", sx: 0, sy: 56, sw: 48, sh: 40 },
};

/** True when the cut is a non-empty integer rectangle wholly inside a sheet of imgW x imgH. */
export function cutInSheet(c: SheetCut, imgW: number, imgH: number): boolean {
  const ints = [c.sx, c.sy, c.sw, c.sh].every((v) => Number.isInteger(v));
  return ints && c.sw > 0 && c.sh > 0 && c.sx >= 0 && c.sy >= 0 && c.sx + c.sw <= imgW && c.sy + c.sh <= imgH;
}
