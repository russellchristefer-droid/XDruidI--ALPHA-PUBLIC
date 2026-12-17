import { CHAR_H, CHAR_W } from "./content.ts";
import { TOOL_ANIM, describeClip, type AnimInput } from "./player-anim.ts";

/**
 * PIXEL-RES-001: the contract's "no mixed resolutions" rule as an engine check.
 * Every player sheet must be an exact grid of CHAR_W x CHAR_H cells (content.ts),
 * one row per facing (S, E/W, N), and as many columns as the clip that plays it.
 * Presentation only. Nothing here is saved or changes play.
 */
export const PLAYER_ROWS = 3;

export type SheetSize = { key: string; width: number; height: number; frames: number | null };

/** Reads width and height from a PNG's IHDR chunk. Returns null when the bytes are not a PNG. */
export function readPngSize(bytes: Uint8Array): { width: number; height: number } | null {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 24) return null;
  for (let i = 0; i < 8; i++) if (bytes[i] !== sig[i]) return null;
  if (String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) !== "IHDR") return null;
  const u32 = (o: number) => ((bytes[o] << 24) >>> 0) + (bytes[o + 1] << 16) + (bytes[o + 2] << 8) + bytes[o + 3];
  return { width: u32(16), height: u32(20) };
}

/**
 * Frame count per sheet, taken from the clips player-anim.ts actually plays
 * (actions, casting, walking, idling). A held tool shows frame 0 of its sheet, so it adds no count.
 */
export function playerClipFrames(): Map<string, number> {
  const out = new Map<string, number>();
  const base: AnimInput = { dir: "s", speed: 0, downed: false, hands: false, action: null, cast: false, tool: null };
  const inputs: AnimInput[] = [
    base,
    { ...base, speed: 64 },
    { ...base, hands: true },
    { ...base, hands: true, speed: 64 },
    { ...base, cast: true },
    { ...base, cast: true, speed: 64 },
    ...Object.keys(TOOL_ANIM).map((kind) => ({ ...base, action: { kind, elapsed: 0, dur: 1 } })),
  ];
  for (const input of inputs) {
    const clip = describeClip(input);
    const seen = out.get(clip.sheet);
    out.set(clip.sheet, seen === undefined ? clip.frames : Math.max(seen, clip.frames));
  }
  return out;
}

/** Every way a sheet breaks the single player grid, as plain sentences. Empty means the sheet is clean. */
export function playerSheetIssues(
  sheets: readonly SheetSize[],
  cell: { w: number; h: number } = { w: CHAR_W, h: CHAR_H },
  rows: number = PLAYER_ROWS,
): string[] {
  const issues: string[] = [];
  for (const s of sheets) {
    if (s.width % cell.w !== 0) issues.push(`${s.key}: width ${s.width} is not a whole number of ${cell.w}-px cells.`);
    if (s.height !== rows * cell.h) issues.push(`${s.key}: height ${s.height} should be ${rows} rows of ${cell.h} px (${rows * cell.h}).`);
    if (s.frames !== null && s.width !== s.frames * cell.w) {
      issues.push(`${s.key}: the clip plays ${s.frames} frames, so the sheet should be ${s.frames * cell.w} px wide, not ${s.width}.`);
    }
  }
  return issues;
}

/**
 * PIXEL-RES-002: the same rule for every non-player sheet draw.ts slices by a fixed cell.
 * Each cell size is named once here, beside the draw.ts line that slices with it, so a sheet
 * that does not divide evenly is caught by a test instead of showing a torn or shifted frame.
 * h null means draw.ts takes the full image height as the cell (crops). rows is how many
 * facings or poses the draw code reads from the sheet. Presentation only; nothing is saved.
 */
export type GridCell = { w: number; h: number | null; rows: number; drawnAt: string; frames?: number };

export const SHEET_CELLS: Readonly<Record<string, GridCell>> = {
  // drawAnimal: col * 72, row * 72, animalRow gives 4 facings (draw.ts:22-27, 1585-1587)
  cowIdle: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  cowWalk: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  sowIdle: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  sowWalk: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  goatIdle: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  goatWalk: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  roosterIdle: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  roosterWalk: { w: 72, h: 72, rows: 4, drawnAt: "draw.ts:1585" },
  // paintMaid: col * 72, row 0, 72 x 72 (draw.ts:1734-1737)
  maidS: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1734" },
  maidN: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1734" },
  maidW: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1734" },
  // paintXiang64: col * 64, row 0, 64 x 64 (draw.ts:1721-1723)
  xiang64Idle: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:1721" },
  // stable hand: 144-px columns, STABLE_ROW gives 4 facings (draw.ts:1740, 1812)
  stableIdle: { w: 144, h: 144, rows: 4, drawnAt: "draw.ts:1812" },
  stableWalk: { w: 144, h: 144, rows: 4, drawnAt: "draw.ts:1812" },
  // courtyard cat: col * 64, row 0, 64 x 64 (draw.ts:5756-5758)
  cat: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:5756" },
  catWalk: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:5756" },
  catSit: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:5756" },
  catStand: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:5756" },
  // drawCastRite: sheets[cast.spell] in 72-px columns (draw.ts:1263)
  fireball: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  nova: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  holy: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  ice: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  iceball: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  bolt: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  spark: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  poison: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  drip: { w: 72, h: 72, rows: 1, drawnAt: "draw.ts:1263" },
  // drawPlotCrop: fw 32, fh = img.height (draw.ts:1557-1559)
  tomato: { w: 32, h: null, rows: 1, drawnAt: "draw.ts:1559" },
  cabbage: { w: 32, h: null, rows: 1, drawnAt: "draw.ts:1559" },
  greens: { w: 32, h: null, rows: 1, drawnAt: "draw.ts:1559" },
  // PIXEL-RES-003. frames is the most columns the draw code steps through, so a sheet missing
  // a frame is caught too, not only a torn one.
  // courtyard cat, run mode: col * 64, row 0, 64 x 64, frames from width (draw.ts:5748, 5756)
  catRun: { w: 64, h: 64, rows: 1, drawnAt: "draw.ts:5756" },
  // paintBird: frame * 16, row 0, 16 x 16; fly and walk step % 4, takeoff and land reach frame 4 (draw.ts:4033-4045)
  birdFly: { w: 16, h: 16, rows: 1, drawnAt: "draw.ts:4045", frames: 4 },
  birdWalk: { w: 16, h: 16, rows: 1, drawnAt: "draw.ts:4045", frames: 4 },
  birdTakeoff: { w: 16, h: 16, rows: 1, drawnAt: "draw.ts:4045", frames: 5 },
  // courtyard bee and butterfly: col * 16, row 0, 16 x 16, col % 3 (draw.ts:5691, 5696-5701)
  bee: { w: 16, h: 16, rows: 1, drawnAt: "draw.ts:5691", frames: 3 },
  butterfly: { w: 16, h: 16, rows: 1, drawnAt: "draw.ts:5701", frames: 3 },
  // drawEffect emotes over the player: frame * 80, row 0, 80 x 64, frame % 5 (draw.ts:1347-1349)
  fxHearts: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  fxDebuff: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  fxTired: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  fxMagic: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  fxBuff: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  fxStars: { w: 80, h: 64, rows: 1, drawnAt: "draw.ts:1349", frames: 5 },
  // face emotes: frame * 80, row * 64, FACE_FX rows 0-10, frame % 5 (draw.ts:1285-1294, 1334-1339)
  fxFaces: { w: 80, h: 64, rows: 11, drawnAt: "draw.ts:1339", frames: 5 },
  // PIXEL-RES-004. Svarga angels: paintAngel blits frame * ANGEL, row 0, ANGEL x ANGEL with ANGEL = 108
  // (draw.ts:3895, 3997); frames is the top of each frame expression in svargaAngels (draw.ts:3942-3985).
  seraphimIdle: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 4 },
  seraphimWalk: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 4 },
  seraphimFly: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 9 },
  seraphimAttack: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 4 },
  archangelFly: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 4 },
  archangelAttack: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 3 },
  cherubFly: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 4 },
  cherubShoot: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 5 },
  cherubArrow: { w: 108, h: 108, rows: 1, drawnAt: "draw.ts:3997", frames: 1 },
  // Reaper: paintReaper blits col * 32, row * 32, 32 x 32; reaperRow reads rows 0-2 (S, E/W, N);
  // frames per pose is REAPER_FRAMES in content.ts:740-751 (draw.ts:1603-1608, 1665-1679).
  reaperIdle: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 2 },
  reaperWalk: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 8 },
  reaperHandsIdle: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 2 },
  reaperHandsWalk: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 8 },
  reaperWater: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 8 },
  reaperShovel: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 7 },
  reaperScythe: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 5 },
  reaperAxe: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 6 },
  reaperHammer: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 6 },
  reaperPickaxe: { w: 32, h: 32, rows: 3, drawnAt: "draw.ts:1679", frames: 6 },
};

/** Every way a fixed-cell sheet breaks its grid, as plain sentences naming the draw.ts line. Empty means clean. */
export function gridSheetIssues(sheets: readonly { key: string; width: number; height: number }[], cells: Readonly<Record<string, GridCell>> = SHEET_CELLS): string[] {
  const issues: string[] = [];
  for (const s of sheets) {
    const c = cells[s.key];
    if (!c) {
      issues.push(`${s.key}: no cell size is named for this sheet.`);
      continue;
    }
    if (s.width < c.w || s.width % c.w !== 0) issues.push(`${s.key}: width ${s.width} is not a whole number of ${c.w}-px cells (${c.drawnAt}).`);
    if (c.h !== null && s.height !== c.rows * c.h) issues.push(`${s.key}: height ${s.height} should be ${c.rows} row(s) of ${c.h} px (${c.rows * c.h}) (${c.drawnAt}).`);
    if (c.frames !== undefined && s.width < c.frames * c.w) {
      issues.push(`${s.key}: the draw code steps through ${c.frames} frames, so the sheet needs ${c.frames * c.w} px of width, not ${s.width} (${c.drawnAt}).`);
    }
  }
  return issues;
}

/**
 * PIXEL-RES-003: an atlas that keeps one clip per row (the black cat, paint/blackCat.ts) must hold
 * every clip's row and frame count in whole cells. Returns plain sentences naming the clip.
 * Presentation only; nothing is saved.
 */
export function atlasClipIssues(
  key: string,
  size: { width: number; height: number },
  cell: number,
  clips: readonly { id: string; row: number; frames: number }[],
): string[] {
  const issues: string[] = [];
  if (size.width % cell !== 0) issues.push(`${key}: width ${size.width} is not a whole number of ${cell}-px cells.`);
  if (size.height % cell !== 0) issues.push(`${key}: height ${size.height} is not a whole number of ${cell}-px cells.`);
  const cols = Math.floor(size.width / cell);
  const rows = Math.floor(size.height / cell);
  for (const c of clips) {
    if (c.row >= rows) issues.push(`${key}: clip ${c.id} reads row ${c.row}, but the sheet has ${rows} rows of ${cell} px.`);
    if (c.frames > cols) issues.push(`${key}: clip ${c.id} plays ${c.frames} frames, but the sheet has ${cols} columns of ${cell} px.`);
  }
  return issues;
}


/**
 * PIXEL-RES-005: the contract's "disciplined 16x16 density" rule as an engine check.
 * The Farm Life pack draws on a 16-px texel grid. The placement grid (content.ts TILE, tiles.ts GRID)
 * must divide that grid, and every ground stamp (tiles.ts drawTileLayer, TILE_SIZE dst) must land at a
 * whole-number scale. Density = screen px per source texel; two ground stamps at different densities
 * read as mixed resolution even when each one is clean on its own.
 * Presentation only. Nothing here is saved or changes play.
 */
export const PACK_TEXEL_GRID = 16;

/** Ground stamp keys as drawTileLayer picks them (tiles.ts:190) and assets.ts loads them. */
export const LAND_STAMPS = ["landGrass", "landSoil", "landTilled", "landWater"] as const;

/**
 * Known density outliers, named so the check fails both when a new one appears and when one is fixed
 * (the fixed entry must then be removed). landWater: 32x32 source sampled 32 px at 1x, while the
 * other stamps are 16x16 at 2x. Proposed to the art lane; not changed here.
 */
export const DENSITY_EXCEPTIONS: Readonly<Record<string, number>> = { landWater: 1 };

/** Screen px per source texel for one stamp, mirroring drawTileLayer's source rect. */
export function stampDensity(size: { width: number; height: number }, tileSize: number): { x: number; y: number } {
  return { x: tileSize / Math.min(tileSize, size.width), y: tileSize / Math.min(tileSize, size.height) };
}

/** Plain sentences for every way the grids and stamps break 16x16 density. Empty means clean. */
export function densityIssues(
  grids: { tile: number; grid: number; tileSize: number },
  stamps: readonly { key: string; width: number; height: number }[],
  exceptions: Readonly<Record<string, number>> = DENSITY_EXCEPTIONS,
): string[] {
  const issues: string[] = [];
  const P = PACK_TEXEL_GRID;
  if (grids.tile !== grids.grid) issues.push("content.ts TILE " + grids.tile + " and tiles.ts GRID " + grids.grid + " disagree.");
  if (P % grids.tile !== 0) issues.push("placement grid " + grids.tile + " does not divide the " + P + "-px pack grid.");
  if (grids.tileSize % P !== 0) issues.push("tiles.ts TILE_SIZE " + grids.tileSize + " is not a whole number of " + P + "-px pack tiles.");
  const target = grids.tileSize / P;
  for (const s of stamps) {
    if (s.width % P !== 0 || s.height % P !== 0) issues.push(s.key + ": " + s.width + "x" + s.height + " is not a whole number of " + P + "-px texels.");
    const d = stampDensity(s, grids.tileSize);
    if (!Number.isInteger(d.x) || !Number.isInteger(d.y)) issues.push(s.key + ": drawn at " + d.x + "x" + d.y + ", not a whole-number scale (tiles.ts:191).");
    const want = exceptions[s.key] ?? target;
    if (d.x !== want || d.y !== want) {
      issues.push(exceptions[s.key] !== undefined
        ? s.key + ": listed as a density exception at " + want + "x but now draws at " + d.x + "x; remove it from DENSITY_EXCEPTIONS."
        : s.key + ": draws at " + d.x + "x, the pack grid needs " + target + "x (" + grids.tileSize + "/" + P + ").");
    }
  }
  return issues;
}


/**
 * PIXEL-RES-006: the "disciplined 16x16 density" rule extended from ground stamps to sprite blits.
 * A 9-argument drawImage whose source and destination sizes are written as number literals has a
 * fixed scale. That scale must be a whole number and the same on both axes, or the sprite's texels
 * land at a different density from the ground around it (mixed resolution). Calls with computed sizes
 * are left to the sheet checks above. Presentation only. Nothing here is saved or changes play.
 */
export type LiteralBlit = { line: number; sw: number; sh: number; dw: number; dh: number };

/** Every 9-argument drawImage in a source file whose sw, sh, dw and dh are number literals. */
export function literalBlits(src: string): LiteralBlit[] {
  const out: LiteralBlit[] = [];
  const num = /^\d+(?:\.\d+)?$/;
  let at = src.indexOf("drawImage(");
  while (at !== -1) {
    let i = at + "drawImage(".length;
    let depth = 1;
    let cur = "";
    const args: string[] = [];
    for (; i < src.length && depth > 0; i++) {
      const ch = src[i];
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      if (ch === ")" || ch === "]" || ch === "}") depth--;
      if (depth === 0) break;
      if (ch === "," && depth === 1) {
        args.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    args.push(cur.trim());
    if (args.length === 9 && [3, 4, 7, 8].every((k) => num.test(args[k]!))) {
      const line = src.slice(0, at).split("\n").length;
      out.push({ line, sw: Number(args[3]), sh: Number(args[4]), dw: Number(args[7]), dh: Number(args[8]) });
    }
    at = src.indexOf("drawImage(", i);
  }
  return out;
}

/** "SWxSH->DWxDH", the key a known outlier is listed under, so line moves do not break the check. */
export function blitKey(b: LiteralBlit): string {
  return b.sw + "x" + b.sh + "->" + b.dw + "x" + b.dh;
}

/**
 * Known sprite-density outliers per file, as blitKey -> how many such calls. The check fails both when
 * a new outlier appears and when a listed one is fixed (remove it then). Measured 2026-12-12; proposed
 * to the art lane, not changed here.
 */
export const BLIT_EXCEPTIONS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  // draw.ts drawCastRite: the spell sheet squashed flat as a ground glyph under the caster.
  // draw.ts drawCampfire: a 48x40 fire frame scaled to 32x27 (uneven 0.667x by 0.675x).
  "src/game/draw.ts": { "72x72->36x20": 1, "48x40->32x27": 1 },
};

/** Plain sentences for every literal blit drawn at a non-whole or uneven scale. Empty means clean. */
export function blitDensityIssues(
  file: string,
  blits: readonly LiteralBlit[],
  exceptions: Readonly<Record<string, number>> = BLIT_EXCEPTIONS[file] ?? {},
): string[] {
  const issues: string[] = [];
  const seen = new Map<string, number>();
  for (const b of blits) {
    const x = b.dw / b.sw;
    const y = b.dh / b.sh;
    if (Number.isInteger(x) && x >= 1 && x === y) continue;
    const key = blitKey(b);
    seen.set(key, (seen.get(key) ?? 0) + 1);
    if ((seen.get(key) ?? 0) <= (exceptions[key] ?? 0)) continue;
    issues.push(file + ":" + b.line + ": " + key + " draws at " + +x.toFixed(3) + "x by " + +y.toFixed(3) + "x, not one whole-number scale.");
  }
  for (const [key, n] of Object.entries(exceptions)) {
    if ((seen.get(key) ?? 0) < n) issues.push(file + ": " + key + " is listed " + n + " time(s) in BLIT_EXCEPTIONS but found " + (seen.get(key) ?? 0) + "; remove the fixed entry.");
  }
  return issues;
}

/**
 * PIXEL-RES-007: the blit-density check extended from literal drawImage sizes to the draw.ts blit()
 * helper, whose destination size is sw * scale. A call counts when sw, sh and scale are each a number
 * literal or a named numeric constant (const NAME = 0.42). The scale must be a whole number of at least 1,
 * or the sprite's texels land at a different density from the 16-px ground. Calls with computed values
 * are skipped. Measured census only: presentation, nothing saved, no change to play.
 */
export type ScaledBlit = { line: number; sw: number; sh: number; scale: number; text: string };

/** Every "const NAME = <number>;" in a source file, exported or not. */
export function numericConsts(src: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of src.matchAll(/^(?:export )?const ([A-Z][A-Z0-9_]*) = (\d+(?:\.\d+)?);/gm)) out.set(m[1]!, Number(m[2]));
  return out;
}

/** Every blit(ctx, img, sx, sy, sw, sh, x, y, scale, ...) call whose sw, sh and scale resolve to numbers. */
export function scaledBlits(src: string, consts: ReadonlyMap<string, number> = numericConsts(src)): ScaledBlit[] {
  const out: ScaledBlit[] = [];
  const val = (a: string): number | null => (/^\d+(?:\.\d+)?$/.test(a) ? Number(a) : consts.get(a) ?? null);
  const re = /(^|[^A-Za-z0-9_.])blit\(/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const at = m.index + m[1]!.length;
    if (/function\s+$/.test(src.slice(Math.max(0, at - 12), at))) continue;
    let i = at + "blit(".length;
    let depth = 1;
    let cur = "";
    const args: string[] = [];
    for (; i < src.length && depth > 0; i++) {
      const ch = src[i];
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      if (ch === ")" || ch === "]" || ch === "}") depth--;
      if (depth === 0) break;
      if (ch === "," && depth === 1) {
        args.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    args.push(cur.trim());
    if (args.length < 9) continue;
    const sw = val(args[4]!), sh = val(args[5]!), scale = val(args[8]!);
    if (sw === null || sh === null || scale === null) continue;
    out.push({ line: src.slice(0, at).split("\n").length, sw, sh, scale, text: args[4] + "x" + args[5] + "@" + args[8] });
  }
  return out;
}

/** "SWxSH@SCALE" with the values resolved, the key a known outlier is listed under. */
export function scaledKey(b: ScaledBlit): string {
  return b.sw + "x" + b.sh + "@" + b.scale;
}

/**
 * Known scaled-blit outliers per file (scaledKey -> count), measured 2026-12-15 on the clone. Each is
 * hand-painted or pack art drawn below 1x, so its texels are finer than the ground's. Listed for the
 * Art/Technical Artist lane as proposals, not changed here. The check fails when a new one appears or
 * a listed one is fixed.
 */
export const SCALED_BLIT_EXCEPTIONS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  // draw.ts:70 flowers 0.9x; :114 walker CHAR 0.42x; :1349 0.4x; :1710 0.36x; :1723 XIANG64_SCALE 0.67x;
  // :1737 0.46x; :4049 demon 0.7x; :5741 black cat 0.32x; :5758 cat 0.36x (line numbers as measured).
  "src/game/draw.ts": {
    "16x16@0.9": 1, "80x112@0.42": 1, "80x64@0.4": 1, "80x112@0.36": 1, "64x64@0.67": 1,
    "72x72@0.46": 1, "160x128@0.7": 1, "64x64@0.32": 1, "64x64@0.36": 1,
  },
};

/** Plain sentences for every resolved blit() drawn at a scale that is not a whole number of at least 1. */
export function scaledBlitIssues(
  file: string,
  blits: readonly ScaledBlit[],
  exceptions: Readonly<Record<string, number>> = SCALED_BLIT_EXCEPTIONS[file] ?? {},
): string[] {
  const issues: string[] = [];
  const seen = new Map<string, number>();
  for (const b of blits) {
    if (Number.isInteger(b.scale) && b.scale >= 1) continue;
    const key = scaledKey(b);
    seen.set(key, (seen.get(key) ?? 0) + 1);
    if ((seen.get(key) ?? 0) <= (exceptions[key] ?? 0)) continue;
    issues.push(file + ":" + b.line + ": blit " + b.text + " (" + key + ") draws at " + b.scale + "x, not one whole-number scale.");
  }
  for (const [key, n] of Object.entries(exceptions)) {
    if ((seen.get(key) ?? 0) < n) issues.push(file + ": " + key + " is listed " + n + " time(s) in SCALED_BLIT_EXCEPTIONS but found " + (seen.get(key) ?? 0) + "; remove the fixed entry.");
  }
  return issues;
}

/**
 * PIXEL-RES-008: the census reaches two computed-scale paths in draw.ts that PIXEL-RES-007 skipped.
 * (1) drawAnimal(ctx, idle, walk, s, x, y, dir, moving, scale, ...) always blits 72x72 cells at its
 * scale argument (draw.ts drawAnimal body, blit(..., 72, 72, x, y, scale, ...)), so a literal scale at a
 * call site resolves the drawn density. (2) AngelPaint objects carry "scale: <number>" and are drawn as
 * ANGELxANGEL cells at a.scale. Computed arguments are still skipped. Measured census only: presentation,
 * nothing saved, no change to play.
 */
export type HelperScale = { line: number; sw: number; sh: number; scale: number; text: string };

/** Top-level arguments of every call to name(...) in src, with the 1-based line of the call. Declarations are skipped. */
export function callArgs(src: string, name: string): { line: number; args: string[] }[] {
  const out: { line: number; args: string[] }[] = [];
  const re = new RegExp("(^|[^A-Za-z0-9_.])" + name + "\\(", "g");
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const at = m.index + m[1]!.length;
    if (/function\s+$/.test(src.slice(Math.max(0, at - 12), at))) continue;
    let depth = 1;
    let cur = "";
    const args: string[] = [];
    for (let i = at + name.length + 1; i < src.length && depth > 0; i++) {
      const ch = src[i];
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      if (ch === ")" || ch === "]" || ch === "}") depth--;
      if (depth === 0) break;
      if (ch === "," && depth === 1) {
        args.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    args.push(cur.trim());
    out.push({ line: src.slice(0, at).split("\n").length, args });
  }
  return out;
}

/** drawAnimal() calls whose scale (argument 9) is a number literal or named constant; each draws 72x72 cells. */
export function animalScales(src: string, consts: ReadonlyMap<string, number> = numericConsts(src)): HelperScale[] {
  const out: HelperScale[] = [];
  for (const c of callArgs(src, "drawAnimal")) {
    if (c.args.length < 9) continue;
    const a = c.args[8]!;
    const scale = /^\d+(?:\.\d+)?$/.test(a) ? Number(a) : consts.get(a) ?? null;
    if (scale === null) continue;
    out.push({ line: c.line, sw: 72, sh: 72, scale, text: "drawAnimal@" + a });
  }
  return out;
}

/** "scale: <number>" object properties (AngelPaint), each drawn as cell x cell at that scale. */
export function propScales(src: string, cell: number): HelperScale[] {
  const out: HelperScale[] = [];
  for (const m of src.matchAll(/^\s*scale: (\d+(?:\.\d+)?),?\s*$/gm)) {
    out.push({ line: src.slice(0, m.index).split("\n").length, sw: cell, sh: cell, scale: Number(m[1]), text: "scale: " + m[1] });
  }
  return out;
}

/**
 * Known computed-path outliers in draw.ts, measured 2026-12-16 on the clone (scaledKey -> count). Listed
 * for the Art/Technical Artist lane as proposals, not changed here. Same rule as SCALED_BLIT_EXCEPTIONS:
 * the check fails when a new one appears or a listed one is fixed.
 */
export const HELPER_SCALE_EXCEPTIONS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  // drawAnimal: :5352 cow 0.5x, :5725 sow 0.4x, :5858 penned goat 0.46x. AngelPaint: :3944 0.56x, :3956 0.64x, :3972 and :3985 0.78x.
  "src/game/draw.ts#drawAnimal": { "72x72@0.5": 1, "72x72@0.4": 1, "72x72@0.46": 1 },
  "src/game/draw.ts#AngelPaint": { "108x108@0.56": 1, "108x108@0.64": 1, "108x108@0.78": 2 },
  // PIXEL-RES-009: the stable block, 14x14 cells shown at round(144 * 0.18) / 14 = 26 / 14, about 1.857x.
  "src/game/draw.ts#stable": { "14x14@1.8571": 1 },
};

/**
 * PIXEL-RES-009: the last two computed-scale paths PIXEL-RES-008 left open.
 * (1) SEAM_ROCKS (content.ts) are drawn in draw.ts as 48x48 cells of the rocks sheet at r.s, so each
 * entry's s is its drawn density. The list is empty today ("Nothing sits in the void"), so nothing draws;
 * the check keeps any rock added later to one whole-number scale. (2) The stable animal is resampled to a
 * STABLE_CELLS square block and shown at Math.round(144 * STABLE_SCALE) / STABLE_CELLS. Measured census
 * only: presentation, nothing saved, no change to play.
 */
export function seamRockScales(contentSrc: string): HelperScale[] | null {
  const m = /export const SEAM_ROCKS: SeamRock\[\] = \[([\s\S]*?)\];/.exec(contentSrc);
  if (!m) return null;
  const base = contentSrc.slice(0, m.index).split("\n").length;
  const out: HelperScale[] = [];
  for (const e of m[1]!.matchAll(/\bs:\s*(\d+(?:\.\d+)?)/g)) {
    out.push({ line: base + m[1]!.slice(0, e.index).split("\n").length - 1, sw: 48, sh: 48, scale: Number(e[1]), text: "SEAM_ROCKS s: " + e[1] });
  }
  return out;
}

/** The stable block's drawn scale from STABLE_SCALE and STABLE_CELLS, rounded to 4 places; null when either is missing. */
export function stableScale(src: string, consts: ReadonlyMap<string, number> = numericConsts(src)): HelperScale | null {
  const k = consts.get("STABLE_SCALE");
  const cells = consts.get("STABLE_CELLS");
  if (k === undefined || cells === undefined || cells <= 0) return null;
  const show = Math.round(144 * k);
  const scale = Math.round((show / cells) * 1e4) / 1e4;
  const at = src.indexOf("const show = Math.round(144 * STABLE_SCALE);");
  const line = at < 0 ? 0 : src.slice(0, at).split("\n").length;
  return { line, sw: cells, sh: cells, scale, text: "stable " + cells + "x" + cells + "@" + show + "/" + cells };
}
