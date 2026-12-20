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

// ART-SCALE-011 (2026-12-15): the run-10 no-clip cut is now WIRED. Yard cut (frame*48, 55, 48, 41) ->
// (28, 57, 32, 28): frame 0's top flame row (sheet y 55) is no longer clipped; the foot row stays at canvas
// y 84 (57 + 28 - 1). Before: (frame*48, 56, 48, 40) -> (28, 58, 32, 27). Still the known fractional
// exception (x 0.667 / y 0.683); an integer 1:1 draw awaits a visual ruling. Rate unchanged (6 fps).
export const CAMPFIRE_YARD_FPS = 6;
export const CAMPFIRE_YARD_CUT = { sy: 55, sw: 48, sh: 41 } as const;
export const CAMPFIRE_YARD_DEST = { dx: 28, dy: 57, dw: 32, dh: 28 } as const;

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

// ART-SCALE-010 (2026-12-14): PROPOSALS ONLY, not used by the renderer (drawCampfire still uses the cut above).
// (a) Frame-0 clip: frame 0's top flame row is sheet y 55 (lit bbox y0 7 + litRow*48). A cut that starts at
//     y 55 (sh 41) keeps every lit pixel; re-anchored dest dy 57 / dh 28 keeps the foot row at canvas y 84
//     (current 58 + 27 - 1 = 84). x is unchanged. Still a fractional resample (y 28/41 vs current 27/40).
// (b) Timing: the yard cycles 4 frames at 6 fps (~167 ms/frame, ~667 ms cycle). The sibling fx/firepit.png
//     rate ratified by CoS 2026-10-28 is 200 ms/frame (manifest firepit row). The campfire's own pack rate is
//     NOT in the local pack files (no preview GIF under analysis/farm-life-src), so no rate change is made.
export const CAMPFIRE_LIT_TOP_SHEET_Y = 55;
export const CAMPFIRE_YARD_FOOT_ROW = CAMPFIRE_YARD_DEST.dy + CAMPFIRE_YARD_DEST.dh - 1;
export const FIREPIT_RATIFIED_FRAME_MS = 200;

export function campfireYardCutNoClipProposal(frame: number) {
  const sy = CAMPFIRE_LIT_TOP_SHEET_Y;
  const sh = CAMPFIRE_SHEET.height - sy;
  const dh = 28;
  return { sx: frame * CAMPFIRE_SHEET.cell, sy, sw: CAMPFIRE_SHEET.cell, sh,
    dx: CAMPFIRE_YARD_DEST.dx, dy: CAMPFIRE_YARD_FOOT_ROW + 1 - dh, dw: CAMPFIRE_YARD_DEST.dw, dh };
}

export function campfireCycleMs(fps: number): number {
  return (CAMPFIRE_SHEET.litFrames * 1000) / fps;
}


// ART-SCALE-012 (2026-12-16): the yard glow is no longer a bare literal in drawCampfire. Its centre x is
// DERIVED from the file pivot (23,47): pixel centre 23.5 mapped through the wired cut/dest is canvas
// x 28 + 23.5*32/48 = 43.667, rounded 44 = the old literal (delta 0, visual unchanged). The pivot's mapped
// y is 57 + (48+47.5-55)*28/41 = 84.659 (foot row 84). The glow y 78 and radius 7 are kept from code; their
// origin is NOT in any pack file (UNKNOWN), so they are pinned, not derived. Rate unchanged (6 fps).
export function campfirePivotOnYard(): { x: number; y: number } {
  const d = CAMPFIRE_YARD_DEST;
  const px = CAMPFIRE_SHEET.pivot.x + 0.5;
  const py = CAMPFIRE_SHEET.litRow * CAMPFIRE_SHEET.cell + CAMPFIRE_SHEET.pivot.y + 0.5 - CAMPFIRE_YARD_CUT.sy;
  return { x: d.dx + (px * d.dw) / CAMPFIRE_YARD_CUT.sw, y: d.dy + (py * d.dh) / CAMPFIRE_YARD_CUT.sh };
}
export const CAMPFIRE_YARD_GLOW_Y = 78;
export const CAMPFIRE_YARD_GLOW_R = 7;
export const CAMPFIRE_YARD_GLOW = {
  x: Math.round(campfirePivotOnYard().x),
  y: CAMPFIRE_YARD_GLOW_Y,
  r: CAMPFIRE_YARD_GLOW_R,
} as const;

// ART-LIGHT-013 (2026-12-17): the yard glow follows its cause. The old glow alpha was a free
// sin(clock*9) flicker unrelated to the drawn flame. It now steps with the drawn frame: alpha is the
// frame's lit-pixel count (alpha > 0 in the 48x48 lit cell, read from /game/fx/campfire.png, pinned by
// campfireFrames.test.ts against the file) mapped linearly onto the old range 0.05..0.09. Counts read
// 2026-12-17: 641, 638, 638, 640. Rate unchanged (6 fps); no new asset; glow centre/radius unchanged.
export const CAMPFIRE_LIT_PIXELS = [641, 638, 638, 640] as const;
export const CAMPFIRE_GLOW_ALPHA_MIN = 0.05;
export const CAMPFIRE_GLOW_ALPHA_MAX = 0.09;
export function campfireGlowAlpha(frame: number): number {
  const lo = Math.min(...CAMPFIRE_LIT_PIXELS), hi = Math.max(...CAMPFIRE_LIT_PIXELS);
  const n = CAMPFIRE_LIT_PIXELS[frame % CAMPFIRE_SHEET.litFrames];
  const t = hi === lo ? 1 : (n - lo) / (hi - lo);
  return CAMPFIRE_GLOW_ALPHA_MIN + t * (CAMPFIRE_GLOW_ALPHA_MAX - CAMPFIRE_GLOW_ALPHA_MIN);
}

// ART-LIGHT-014 (2026-12-18): night/day glow cause. Scales the frame-driven yard glow alpha by the
// existing time-of-day darkness (washAlpha from draw.ts's skyWash(s.time), NOT restated here).
// At noon (washAlpha = 0) the fire's additive halo is near-invisible (0.25x -> 0.0125..0.0225);
// at full night (washAlpha = 0.62, skyWash's night cap) it reads clearly brighter (2.5x -> 0.125..0.225).
// Rate unchanged (6 fps); no new asset; glow centre/radius unchanged.
export const CAMPFIRE_SKY_WASH_MAX = 0.62;
export const CAMPFIRE_GLOW_DAY_SCALE = 0.25;
export const CAMPFIRE_GLOW_NIGHT_SCALE = 2.5;
export function campfireDayNightScale(washAlpha: number): number {
  const t = Math.max(0, Math.min(1, washAlpha / CAMPFIRE_SKY_WASH_MAX));
  return CAMPFIRE_GLOW_DAY_SCALE + t * (CAMPFIRE_GLOW_NIGHT_SCALE - CAMPFIRE_GLOW_DAY_SCALE);
}

// ART-LIGHT-015 (2026-12-19): weather/wetness glow cause. Rain, storm, and damp ground attenuate the
// campfire's additive yard halo (reading s.weather and s.wet already in GameState via draw.ts, never
// restating simulation state). Dry clear weather = 1.0x (unchanged from ART-LIGHT-014); ground wetness
// (s.wet in 0..1) damps up to -15% (1 - 0.15 * clamp01(wet)); active rain damps by 0.85x and storm by
// 0.70x, combined multiplicatively and floored at 0.55x so a lit fire still reads as burning in a storm.
// Rate unchanged (6 fps); no new asset; glow centre/radius unchanged.
export const CAMPFIRE_WET_DAMP_MAX = 0.15;
export const CAMPFIRE_WEATHER_SCALE = { clear: 1, rain: 0.85, storm: 0.7 } as const;
export const CAMPFIRE_WEATHER_DAMP_FLOOR = 0.55;
export type CampfireWeather = keyof typeof CAMPFIRE_WEATHER_SCALE;
export function campfireWeatherScale(weather: CampfireWeather, wet: number): number {
  const w = Math.max(0, Math.min(1, Number.isFinite(wet) ? wet : 0));
  const wetFactor = 1 - w * CAMPFIRE_WET_DAMP_MAX;
  const skyFactor = CAMPFIRE_WEATHER_SCALE[weather] ?? 1;
  return Math.max(CAMPFIRE_WEATHER_DAMP_FLOOR, skyFactor * wetFactor);
}

// ART-LIGHT-016 (2026-12-20): campfire warm ground rim / wet-ground specular contrast.
// Anchored horizontally to CAMPFIRE_YARD_GLOW.x (44, derived from file pivot (23,47)) and vertically
// to CAMPFIRE_YARD_FOOT_ROW (84, integer foot row of the wired cut). Drawn via draw.ts fillOval
// (integer pixel-stepped fillRect spans, no sub-pixel smoothing). Dry soil receives a matte warm pool
// (0.45x of the weather/time/frame-driven flame halo); wet ground (s.wet in 0..1) boosts ground
// reflection up to 1.5x (net 1.275x vs dry under the same sky), giving clear wet-vs-dry material
// response around the cook-fire without adding any asset or changing rate/collision/saves.
export const CAMPFIRE_GROUND_RIM = {
  x: CAMPFIRE_YARD_GLOW.x,
  y: CAMPFIRE_YARD_FOOT_ROW,
  rx: 12,
  ry: 4,
} as const;
export const CAMPFIRE_RIM_DRY_RATIO = 0.45;
export const CAMPFIRE_RIM_WET_BOOST = 0.5;
export function campfireGroundRimAlpha(
  frame: number,
  washAlpha: number,
  weather: CampfireWeather,
  wet: number,
): number {
  const w = Math.max(0, Math.min(1, Number.isFinite(wet) ? wet : 0));
  const base =
    campfireGlowAlpha(frame) *
    campfireDayNightScale(washAlpha) *
    campfireWeatherScale(weather, w);
  return base * CAMPFIRE_RIM_DRY_RATIO * (1 + w * CAMPFIRE_RIM_WET_BOOST);
}
