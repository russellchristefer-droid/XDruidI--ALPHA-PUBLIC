import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { CHAR_H, CHAR_W, REAPER_FRAMES, TILE } from "./content.ts";
import { GRID, TILE_SIZE } from "./tiles.ts";
import { CAT_CELL, CAT_CLIPS } from "./paint/blackCat.ts";
import { LAND_STAMPS, PLAYER_ROWS, SHEET_CELLS, atlasClipIssues, blitDensityIssues, densityIssues, literalBlits, gridSheetIssues, numericConsts, scaledBlitIssues, scaledBlits, animalScales, callArgs, propScales, seamRockScales, stableScale, HELPER_SCALE_EXCEPTIONS, playerClipFrames, playerSheetIssues, readPngSize, type SheetSize } from "./pixel-integrity.ts";

const root = new URL("../../", import.meta.url);
const assetsSrc = readFileSync(new URL("src/game/assets.ts", root), "utf8");

/** Player sheet paths exactly as assets.ts loads them: key -> /game/char/... */
function charUrls(): Map<string, string> {
  const out = new Map<string, string>();
  const re = /^\s*"?([A-Za-z0-9-]+)"?:\s*(?:art\()?"(\/game\/char\/[^"?]+)/gm;
  for (const m of assetsSrc.matchAll(re)) out.set(m[1], m[2]);
  return out;
}

function sizeOf(path: string): { width: number; height: number } {
  const file = new URL("public" + path, root);
  assert.ok(existsSync(file), path + " exists");
  const size = readPngSize(new Uint8Array(readFileSync(file)));
  assert.ok(size, path + " is a PNG");
  return size;
}

test("readPngSize reads IHDR and refuses non-PNG bytes", () => {
  const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 1, 224, 0, 0, 1, 80]);
  assert.deepEqual(readPngSize(png), { width: 480, height: 336 });
  assert.equal(readPngSize(new Uint8Array(24)), null);
  assert.equal(readPngSize(png.slice(0, 20)), null);
});

test("clip frame counts come from describeClip", () => {
  const frames = playerClipFrames();
  assert.equal(frames.get("idle"), 2);
  assert.equal(frames.get("walk"), 8);
  assert.equal(frames.get("axe"), 6);
  assert.equal(frames.get("shovel"), 7);
  assert.equal(frames.size, 11);
});

test("every played player sheet, in every outfit assets.ts loads, is one 80x112 grid with no mixed resolution", () => {
  assert.equal(CHAR_W, 80);
  assert.equal(CHAR_H, 112);
  const urls = charUrls();
  const frames = playerClipFrames();
  const sheets: SheetSize[] = [];
  for (const prefix of ["", "plain", "court"]) {
    for (const [sheet, n] of frames) {
      const key = prefix ? prefix + sheet[0].toUpperCase() + sheet.slice(1) : sheet;
      const path = urls.get(key);
      if (!path) continue; // outfit has no such sheet; describeClip falls back at draw time
      sheets.push({ key, ...sizeOf(path), frames: n });
    }
  }
  assert.ok(sheets.length >= 29, "checked " + sheets.length + " sheets");
  assert.deepEqual(playerSheetIssues(sheets), []);
});

test("a sheet drawn at another resolution is named, with the size it should be", () => {
  const issues = playerSheetIssues([
    { key: "axe", width: 480, height: 336, frames: 6 },
    { key: "bigAxe", width: 576, height: 384, frames: 6 },
    { key: "short", width: 400, height: 336, frames: 6 },
  ]);
  assert.deepEqual(issues, [
    "bigAxe: width 576 is not a whole number of 80-px cells.",
    "bigAxe: height 384 should be " + PLAYER_ROWS + " rows of 112 px (336).",
    "bigAxe: the clip plays 6 frames, so the sheet should be 480 px wide, not 576.",
    "short: the clip plays 6 frames, so the sheet should be 480 px wide, not 400.",
  ]);
});

/** Any sheet path exactly as assets.ts loads it: key -> /game/... */
function anyUrl(key: string): string | undefined {
  const re = new RegExp('^\\s*"?' + key + '"?:\\s*(?:art\\()?"(/game/[^"?]+)', "m");
  return assetsSrc.match(re)?.[1];
}

test("PIXEL-RES-002: every fixed-cell creature, NPC, spell and crop sheet divides evenly into the cell draw.ts slices", () => {
  const keys = Object.keys(SHEET_CELLS);
  assert.equal(keys.length, 62);
  const sheets = keys.map((key) => {
    const path = anyUrl(key);
    assert.ok(path, key + " is loaded by assets.ts");
    return { key, ...sizeOf(path) };
  });
  assert.deepEqual(gridSheetIssues(sheets), []);
});

test("PIXEL-RES-002: a torn sheet is named with its cell and the draw.ts line", () => {
  const issues = gridSheetIssues([
    { key: "cowWalk", width: 430, height: 288 },
    { key: "maidS", width: 432, height: 80 },
    { key: "tomato", width: 192, height: 64 },
    { key: "unknownSheet", width: 10, height: 10 },
  ]);
  assert.equal(issues.length, 3);
  assert.match(issues[0], /cowWalk: width 430 is not a whole number of 72-px cells \(draw.ts:1585\)/);
  assert.match(issues[1], /maidS: height 80 should be 1 row\(s\) of 72 px/);
  assert.match(issues[2], /unknownSheet: no cell size is named/);
});

test("PIXEL-RES-003: a sheet with a missing frame is named with the frame count the draw code needs", () => {
  const issues = gridSheetIssues([
    { key: "bee", width: 32, height: 16 },
    { key: "fxFaces", width: 400, height: 640 },
  ]);
  assert.equal(issues.length, 2);
  assert.match(issues[0], /bee: the draw code steps through 3 frames, so the sheet needs 48 px of width, not 32 \(draw.ts:5691\)/);
  assert.match(issues[1], /fxFaces: height 640 should be 11 row\(s\) of 64 px/);
});

test("PIXEL-RES-003: the black cat atlas holds every clip in paint/blackCat.ts in whole 64-px cells", () => {
  const path = anyUrl("blackCat");
  assert.ok(path, "blackCat is loaded by assets.ts");
  assert.ok(CAT_CLIPS.length > 0);
  assert.deepEqual(atlasClipIssues("blackCat", sizeOf(path), CAT_CELL, CAT_CLIPS), []);
  const bad = atlasClipIssues("blackCat", { width: 128, height: 64 }, CAT_CELL, [
    { id: "walkS", row: 0, frames: 6 },
    { id: "walkN", row: 1, frames: 1 },
  ]);
  assert.deepEqual(bad, [
    "blackCat: clip walkS plays 6 frames, but the sheet has 2 columns of 64 px.",
    "blackCat: clip walkN reads row 1, but the sheet has 1 rows of 64 px.",
  ]);
});

test("PIXEL-RES-004: every reaper pose sheet names the frame count REAPER_FRAMES plays, in a 3-row 32-px grid", () => {
  const poseKey: Record<string, string> = {
    idle: "reaperIdle", walk: "reaperWalk", handsidle: "reaperHandsIdle", handswalk: "reaperHandsWalk", water: "reaperWater",
    shovel: "reaperShovel", scythe: "reaperScythe", axe: "reaperAxe", hammer: "reaperHammer", pickaxe: "reaperPickaxe",
  };
  for (const [pose, frames] of Object.entries(REAPER_FRAMES)) {
    const cell = SHEET_CELLS[poseKey[pose]!];
    assert.ok(cell, pose + " has a SHEET_CELLS entry");
    assert.equal(cell.frames, frames, pose + " frame count matches REAPER_FRAMES");
    assert.equal(cell.rows, 3);
  }
  const issues = gridSheetIssues([
    { key: "reaperShovel", width: 192, height: 96 },
    { key: "seraphimFly", width: 972, height: 96 },
  ]);
  assert.equal(issues.length, 2);
  assert.match(issues[0], /reaperShovel: the draw code steps through 7 frames, so the sheet needs 224 px of width, not 192 \(draw.ts:1679\)/);
  assert.match(issues[1], /seraphimFly: height 96 should be 1 row\(s\) of 108 px/);
});


test("PIXEL-RES-005: placement grid, ground stamps and the 16-px pack grid agree", () => {
  const grids = { tile: TILE, grid: GRID, tileSize: TILE_SIZE };
  const landUrl = (key: string) => {
    const m = assetsSrc.match(new RegExp("^\\s*" + key + ":\\s*art\\(\"([^\"?]+)", "m"));
    assert.ok(m, key + " is loaded in assets.ts");
    return m[1];
  };
  const stamps = LAND_STAMPS.map((key) => ({ key, ...sizeOf(landUrl(key)) }));
  assert.deepEqual(densityIssues(grids, stamps), []);
  // Without the named exception, water is reported as the one outlier.
  const bare = densityIssues(grids, stamps, {});
  assert.equal(bare.length, 1);
  assert.match(bare[0], /landWater: draws at 1x, the pack grid needs 2x \(32\/16\)/);
  // A fixed exception must be removed, a torn stamp and a drifting grid are named.
  const neg = densityIssues({ tile: 8, grid: 4, tileSize: 40 }, [{ key: "landWater", width: 16, height: 16 }, { key: "landSoil", width: 24, height: 16 }]);
  assert.ok(neg.some((s) => /TILE 8 and tiles.ts GRID 4 disagree/.test(s)));
  assert.ok(neg.some((s) => /TILE_SIZE 40 is not a whole number/.test(s)));
  assert.ok(neg.some((s) => /listed as a density exception/.test(s)));
  assert.ok(neg.some((s) => /landSoil: 24x16 is not a whole number/.test(s)));
});


test("PIXEL-RES-006: literal sprite blits draw at one whole-number scale", () => {
  const files = ["src/game/draw.ts", "src/game/tiles.ts", "src/game/dev-sprites.ts", "src/game/paint/farmPortals.ts", "src/game/paint/marginSky.ts", "src/game/paint/mosaicFloor.ts"];
  let total = 0;
  for (const f of files) {
    const blits = literalBlits(readFileSync(new URL(f, root), "utf8"));
    total += blits.length;
    assert.deepEqual(blitDensityIssues(f, blits), [], f);
  }
  assert.ok(total >= 11, "the scan still finds the literal blits it measured (" + total + ")");
  // Without the named exceptions, exactly the two measured outliers in draw.ts are reported.
  const draw = literalBlits(readFileSync(new URL("src/game/draw.ts", root), "utf8"));
  const bare = blitDensityIssues("src/game/draw.ts", draw, {});
  assert.equal(bare.length, 2);
  assert.ok(bare.some((s) => /72x72->36x20 draws at 0\.5x by 0\.278x/.test(s)));
  assert.ok(bare.some((s) => /48x40->32x27/.test(s)));
  // Parser: nested calls and multi-line args; computed sizes are skipped; 1x and 2x pass.
  const src = "a.drawImage(img, f(1, 2), 0, 16, 16,\n  x, y, 32, 32);\nb.drawImage(img, 0, 0, w, h, 0, 0, w, h);\nc.drawImage(img, 0, 0, 16, 16, 0, 0, 24, 16);";
  const got = literalBlits(src);
  assert.equal(got.length, 2);
  assert.deepEqual(got[0], { line: 1, sw: 16, sh: 16, dw: 32, dh: 32 });
  assert.deepEqual(blitDensityIssues("t.ts", got, {}), ["t.ts:4: 16x16->24x16 draws at 1.5x by 1x, not one whole-number scale."]);
  // A fixed exception must be removed.
  assert.match(blitDensityIssues("t.ts", got.slice(0, 1), { "9x9->1x1": 1 })[0]!, /remove the fixed entry/);
});


test("PIXEL-RES-007: blit() calls with literal or named-constant scales draw at one whole-number scale", () => {
  const rd = (f: string) => readFileSync(new URL(f, root), "utf8");
  const consts = new Map([...numericConsts(rd("src/game/content.ts")), ...numericConsts(rd("src/game/paint/blackCat.ts")), ...numericConsts(rd("src/game/draw.ts"))]);
  const draw = scaledBlits(rd("src/game/draw.ts"), consts);
  assert.ok(draw.length >= 14, "the scan still finds the resolved blit() calls it measured (" + draw.length + ")");
  assert.deepEqual(scaledBlitIssues("src/game/draw.ts", draw), []);
  // Without the named exceptions, exactly the nine measured sub-1x outliers are reported, the walker among them.
  const bare = scaledBlitIssues("src/game/draw.ts", draw, {});
  assert.equal(bare.length, 9);
  assert.ok(bare.some((s) => /CHAR_WxCHAR_H@CHAR \(80x112@0\.42\)/.test(s)));
  // Parser: named constants resolve, computed args are skipped, the declaration is not a call, 1x and 2x pass.
  const src = "const S = 0.5;\nfunction blit(ctx, img, sx, sy, sw, sh, x, y, scale) {}\nblit(ctx, img, 0, 0, 16, 16, x, y, 2, false, 8, 15);\nblit(ctx, img, 0, 0, w, 16, x, y, 1, false, 8, 15);\nblit(ctx, img, f(0, 1), 0, 16, 16,\n  x, y, S, false, 8, 15);";
  const got = scaledBlits(src);
  assert.equal(got.length, 2);
  assert.deepEqual(got[1], { line: 5, sw: 16, sh: 16, scale: 0.5, text: "16x16@S" });
  assert.deepEqual(scaledBlitIssues("t.ts", got, {}), ["t.ts:5: blit 16x16@S (16x16@0.5) draws at 0.5x, not one whole-number scale."]);
  assert.match(scaledBlitIssues("t.ts", got, { "16x16@0.5": 1, "9x9@0.1": 1 })[0]!, /remove the fixed entry/);
});

test("PIXEL-RES-008: drawAnimal() and AngelPaint scales resolve and draw at one whole-number scale", () => {
  const rd = (f: string) => readFileSync(new URL(f, root), "utf8");
  const src = rd("src/game/draw.ts");
  const consts = new Map([...numericConsts(rd("src/game/content.ts")), ...numericConsts(src)]);
  assert.equal(consts.get("ANGEL"), 108, "AngelPaint cells are ANGEL px square");
  assert.ok(/blit\(ctx, img, col \* 72, row \* 72, 72, 72, x, y, scale,/.test(src), "drawAnimal still blits 72x72 cells at its scale argument");
  const animals = animalScales(src, consts);
  const angels = propScales(src, consts.get("ANGEL")!);
  assert.ok(animals.length >= 3, "drawAnimal literal-scale calls found (" + animals.length + ")");
  assert.ok(angels.length >= 4, "AngelPaint scale props found (" + angels.length + ")");
  assert.deepEqual(scaledBlitIssues("src/game/draw.ts#drawAnimal", animals, HELPER_SCALE_EXCEPTIONS["src/game/draw.ts#drawAnimal"]), []);
  assert.deepEqual(scaledBlitIssues("src/game/draw.ts#AngelPaint", angels, HELPER_SCALE_EXCEPTIONS["src/game/draw.ts#AngelPaint"]), []);
  assert.equal(scaledBlitIssues("src/game/draw.ts#drawAnimal", animals, {}).length, 3);
  assert.equal(scaledBlitIssues("src/game/draw.ts#AngelPaint", angels, {}).length, 4);
  // Parser: computed scale skipped, declaration skipped, nested parens kept in one argument, 2x passes.
  const toy = "function drawAnimal(ctx, a, b, s, x, y, d, m, scale) {}\ndrawAnimal(ctx, a, b, s, f(1, 2), y, d, m, 2);\ndrawAnimal(ctx, a, b, s, x, y, d, m, k);\nconst p = {\n  scale: 0.5,\n};";
  assert.deepEqual(callArgs(toy, "drawAnimal").map((c) => c.line), [2, 3]);
  assert.deepEqual(animalScales(toy).map((b) => b.scale), [2]);
  assert.deepEqual(propScales(toy, 108), [{ line: 5, sw: 108, sh: 108, scale: 0.5, text: "scale: 0.5" }]);
});

test("PIXEL-RES-009: SEAM_ROCKS and the stable block resolve and draw at one whole-number scale", () => {
  const rd = (f: string) => readFileSync(new URL(f, root), "utf8");
  const draw = rd("src/game/draw.ts");
  const content = rd("src/game/content.ts");
  // Rocks: draw.ts still blits 48x48 rock cells at r.s, and every SEAM_ROCKS entry's s is a whole number.
  assert.ok(/blit\(ctx, rocks, r\.i \* 48, 0, 48, 48, r\.x, r\.y, r\.s,/.test(draw), "seam rocks still blit 48x48 cells at r.s");
  const rocks = seamRockScales(content);
  assert.ok(rocks, "SEAM_ROCKS declaration found in content.ts");
  assert.deepEqual(scaledBlitIssues("src/game/content.ts#SEAM_ROCKS", rocks, {}), []);
  // Stable: shown at round(144 * STABLE_SCALE) / STABLE_CELLS; today 26 / 14, one listed outlier.
  assert.ok(draw.includes("blit(ctx, block, 0, 0, STABLE_CELLS, STABLE_CELLS, n.x, n.y, show / STABLE_CELLS,"), "stable still blits the block at show / STABLE_CELLS");
  const st = stableScale(draw);
  assert.ok(st && st.line > 0, "stable scale resolved");
  assert.deepEqual(scaledBlitIssues("src/game/draw.ts#stable", [st], HELPER_SCALE_EXCEPTIONS["src/game/draw.ts#stable"]), []);
  assert.equal(scaledBlitIssues("src/game/draw.ts#stable", [st], {}).length, 1);
  // Parser: a populated toy list reports its fractional rock; a missing declaration is null, not empty.
  const toy = "export const SEAM_ROCKS: SeamRock[] = [\n  { x: 1, y: 2, i: 0, s: 1 },\n  { x: 3, y: 4, i: 1, s: 0.75 },\n];";
  const got = seamRockScales(toy)!;
  assert.deepEqual(got.map((r) => [r.line, r.scale]), [[2, 1], [3, 0.75]]);
  assert.equal(scaledBlitIssues("t#SEAM_ROCKS", got, {}).length, 1);
  assert.equal(seamRockScales("const X = 1;"), null);
  assert.deepEqual(stableScale("const STABLE_SCALE = 0.25;\nconst STABLE_CELLS = 18;"), { line: 0, sw: 18, sh: 18, scale: 2, text: "stable 18x18@36/18" });
});
