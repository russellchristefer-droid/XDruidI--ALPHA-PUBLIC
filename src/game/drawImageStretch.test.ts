// ART-SCALE-008: runtime ratios behind the 4 five-arg stretches pinned by ART-SCALE-007,
// and the smoothing state the 4 resampling calls without a local imageSmoothingEnabled = false inherit.
// Observed 2026-12-12 from PNG IHDR headers and src constants; this test changes no scale or art.
//   space    public/game/land/space.png        IHDR 347x432 -> dest WORLD_W x (WORLD_H - FARM_H) = 347x432 (1:1)
//   heaven   public/game/land/heaven-isle.png  IHDR 347x416 -> dest WORLD_W x (hSky() - 16)      = 347x416 (1:1)
//   hell     public/game/land/hell-isle.png    IHDR 347x416 -> dest WORLD_W x (hSky() - 16)      = 347x416 (1:1)
//   veil     80x112 canvas (CHAR_W x CHAR_H)   -> round(80*0.42) x round(112*0.42) = 34x47 (fractional, known
//            exception: the CHAR 0.42 body overlay, x 0.425 / y 0.4196; not changed here)
// Smoothing: no line in src sets imageSmoothingEnabled = true; drawWorld calls drawSpace (which sets it false)
// before both drawCampfire calls; paintGrovePlots (both sitSprite resamples) is only called from ensureGrove,
// which sets g.imageSmoothingEnabled = false first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = readFileSync("src/game/draw.ts", "utf8");
const CONTENT = readFileSync("src/game/content.ts", "utf8");
const LINES = SRC.split("\n");

function ihdr(path: string): [number, number] {
  const b = readFileSync(path);
  assert.equal(b.toString("latin1", 12, 16), "IHDR", path + " IHDR");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
function num(src: string, re: RegExp): number {
  const m = src.match(re);
  assert.ok(m, "constant not found: " + re);
  return Number(m![1]);
}
const WORLD_W = num(CONTENT, /export const WORLD_W = (\d+);/);
const WORLD_H = num(CONTENT, /export const WORLD_H = (\d+);/);
const FARM_H = num(CONTENT, /export const MEADOW = \{ x: 0, y: (\d+),/);
const ABYSS = num(SRC, /const ABYSS = (\d+);/);
const CHAR = num(SRC, /const CHAR = ([\d.]+);/);
const CHAR_W = num(CONTENT, /export const CHAR_W = (\d+);/);
const CHAR_H = num(CONTENT, /export const CHAR_H = (\d+);/);

test("constants match observed 2026-12-12", () => {
  assert.deepEqual([WORLD_W, WORLD_H, FARM_H, ABYSS, CHAR, CHAR_W, CHAR_H], [347, 960, 528, 528, 0.42, 80, 112]);
  assert.match(SRC, /function hSky\(\): number \{\s*return WORLD_H - ABYSS;/);
});

test("space and both sky sheets are drawn 1:1 (IHDR equals destination)", () => {
  assert.deepEqual(ihdr("public/game/land/space.png"), [WORLD_W, WORLD_H - FARM_H]);
  const sky: [number, number] = [WORLD_W, WORLD_H - ABYSS - 16];
  assert.deepEqual(ihdr("public/game/land/heaven-isle.png"), sky);
  assert.deepEqual(ihdr("public/game/land/hell-isle.png"), sky);
});

test("veil overlay is the one fractional stretch, pinned 80x112 -> 34x47", () => {
  assert.deepEqual([Math.max(1, Math.round(CHAR_W * CHAR)), Math.max(1, Math.round(CHAR_H * CHAR))], [34, 47]);
});

function srcFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? srcFiles(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

test("nothing in src turns image smoothing on", () => {
  const on = srcFiles("src").filter((f) => !f.endsWith("drawImageStretch.test.ts") && /imageSmoothingEnabled\s*=\s*true/.test(readFileSync(f, "utf8")));
  assert.deepEqual(on, []);
});

function body(name: string): { start: number; text: string } {
  const start = LINES.findIndex((l) => new RegExp("^(export )?function " + name + "\\(").test(l));
  assert.ok(start >= 0, name);
  const end = LINES.findIndex((l, i) => i > start && l === "}");
  return { start, text: LINES.slice(start, end + 1).join("\n") };
}

test("drawCampfire inherits smoothing off from drawSpace inside drawWorld", () => {
  assert.match(body("drawSpace").text, /^\s*ctx\.imageSmoothingEnabled = false;/m);
  const w = body("drawWorld").text;
  const space = w.indexOf("drawSpace(ctx");
  const fires = [...w.matchAll(/drawCampfire\(ctx/g)].map((m) => m.index!);
  assert.equal(fires.length, 2);
  assert.ok(space >= 0 && fires.every((i) => i > space));
  // drawSpace call sits at drawWorld's top indentation, not inside a save/restore block
  assert.match(w, /\n {2}drawSpace\(ctx, s\.clock, sheets\.space\);/);
});

test("paintGrovePlots (sitSprite resamples) runs only on ensureGrove's smoothing-off context", () => {
  const calls = LINES.map((l, i) => [l, i] as const).filter(([l]) => /paintGrovePlots\(g, sheets\)/.test(l));
  assert.equal(calls.length, 1);
  const g = body("ensureGrove").text;
  assert.ok(g.indexOf("g.imageSmoothingEnabled = false;") >= 0);
  assert.ok(g.indexOf("g.imageSmoothingEnabled = false;") < g.indexOf("paintGrovePlots(g, sheets)"));
  for (const f of ["ensureGrove", "ensureCombat", "ensureSmith"]) assert.match(body(f).text, /g\.imageSmoothingEnabled = false;[\s\S]*fitStamp\(g/);
});
