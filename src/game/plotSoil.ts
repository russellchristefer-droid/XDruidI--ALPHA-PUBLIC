// ART-GRID-017: integer pixel alignment for crop-bed soil/overlay rects and wet-vs-dry tilled soil contrast.
// No new asset, no animation rate change, no collision/interaction/navigation change.

export const PLOT_DEFAULT_W = 20;
export const PLOT_DEFAULT_H = 16;

// Warm dark-loam tint drawn inside the clipped integer tilled-soil rect so wet soil reads distinctly from dry.
export const PLOT_SOIL_WET_RGB = "24, 15, 9";
export const PLOT_SOIL_RAIN_ALPHA_MAX = 0.18;
export const PLOT_SOIL_WATERED_ALPHA_MIN = 0.22;
export const PLOT_SOIL_WATERED_RAIN_BOOST = 0.08;

export interface PlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WateredDropPos {
  x: number;
  y: number;
  size: 2;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Integer soil rectangle derived from a plot's centre and dimensions. */
export function plotRect(p: { x: number; y: number; w?: number; h?: number }): PlotRect {
  const w = p.w || PLOT_DEFAULT_W;
  const h = p.h || PLOT_DEFAULT_H;
  return {
    x: Math.round(p.x - w / 2),
    y: Math.round(p.y - h / 2),
    w,
    h,
  };
}

/** Darkening alpha for tilled soil: 0 when dry, up to 0.18 in rain, 0.22..0.30 when hand-watered. */
export function plotSoilWetAlpha(watered: boolean, wet: number): number {
  const w = clamp01(wet);
  if (watered) return PLOT_SOIL_WATERED_ALPHA_MIN + w * PLOT_SOIL_WATERED_RAIN_BOOST;
  return w > 0 ? w * PLOT_SOIL_RAIN_ALPHA_MAX : 0;
}

/** Integer-aligned 2x2 watered-crop droplet position (avoids 0.5px blur on odd-height beds). */
export function plotWateredDropPos(p: { x: number; y: number }, clock: number): WateredDropPos {
  const bob = Math.sin(clock * 6 + p.x) > 0 ? 0 : 1;
  return {
    x: Math.round(p.x) + 5,
    y: Math.round(p.y) - 7 + bob,
    size: 2,
  };
}
