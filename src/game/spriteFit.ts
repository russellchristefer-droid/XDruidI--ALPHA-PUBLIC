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
