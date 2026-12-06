import { test } from "node:test";
import assert from "node:assert/strict";
import { GROVE_PLOTS, GROVE_SOLIDS } from "./content.ts";
import { fitSprite, lastStripFrame, stationCropRects } from "./spriteFit.ts";

const plot = (id: string) => {
  const p = GROVE_PLOTS.find((q) => q.id === id);
  assert.ok(p, id);
  return p;
};

// The integer-mode station draws in paintGrovePlots (draw.ts), with the source cell sizes it passes.
const integerCalls = (): { name: string; x: number; y: number; w: number; h: number; sw: number; sh: number }[] => {
  const farm = plot("g-farm");
  const herb = plot("g-herb");
  const build = plot("g-build");
  const track = plot("g-track");
  const cook = plot("g-cook");
  const out = [
    { name: "greens", x: farm.x + 4, y: farm.y, w: 24, h: farm.h, sw: 16, sh: 16 },
    { name: "tomato", x: farm.x + 32, y: farm.y, w: 24, h: farm.h, sw: 16, sh: 16 },
    { name: "cabbage", x: farm.x + 58, y: farm.y, w: 24, h: farm.h, sw: 16, sh: 16 },
    { name: "rocks g-build", x: build.x, y: build.y, w: build.w, h: build.h, sw: 48, sh: 48 },
    { name: "rocks g-track", x: track.x, y: track.y, w: track.w, h: track.h, sw: 48, sh: 48 },
    { name: "campfire g-cook", x: cook.x, y: cook.y, w: cook.w, h: cook.h, sw: 48, sh: 40 },
  ];
  for (let i = 0; i < 6; i++) out.push({ name: "flowers " + i, x: herb.x + (i % 3) * 26, y: herb.y + Math.floor(i / 3) * 14, w: 26, h: 16, sw: 16, sh: 16 });
  return out;
};

test("integer mode draws every grove station sprite at exactly 1x (no fractional scale)", () => {
  const calls = integerCalls();
  assert.equal(calls.length, 12);
  for (const c of calls) {
    const r = fitSprite(c.x, c.y, c.w, c.h, c.sw, c.sh);
    assert.equal(r.dw, c.sw, c.name + " width");
    assert.equal(r.dh, c.sh, c.name + " height");
    assert.ok(Number.isInteger(r.dx) && Number.isInteger(r.dy), c.name + " integer position");
  }
});

test("integer mode stands the sprite on the plot's bottom edge, centred", () => {
  for (const c of integerCalls()) {
    const r = fitSprite(c.x, c.y, c.w, c.h, c.sw, c.sh);
    assert.equal(r.dy + r.dh, c.y + c.h - 1, c.name + " feet row");
    assert.ok(Math.abs(r.dx + r.dw / 2 - (c.x + c.w / 2)) <= 0.5, c.name + " centred");
  }
});

test("legacy-fit keeps the old shrink rule for the off-scale tree art", () => {
  const f = plot("g-forage");
  const old = (w: number, h: number, sw: number, sh: number, x: number, y: number) => {
    const s = Math.min(1, (w - 4) / sw, (h - 2) / sh);
    const dw = Math.max(1, Math.round(sw * s));
    const dh = Math.max(1, Math.round(sh * s));
    return { dx: x + Math.round((w - dw) / 2), dy: y + h - dh - 1, dw, dh };
  };
  assert.deepEqual(fitSprite(f.x, f.y, f.w, f.h, 195, 308, "legacy-fit"), old(f.w, f.h, 195, 308, f.x, f.y));
  const wd = plot("g-wood");
  assert.deepEqual(fitSprite(wd.x, wd.y, wd.w, wd.h, 146, 122, "legacy-fit"), old(wd.w, wd.h, 146, 122, wd.x, wd.y));
});

test("visual change leaves collision and interaction geometry untouched", () => {
  assert.equal(GROVE_SOLIDS.length, 10);
  assert.equal(GROVE_PLOTS.length, 14);
  assert.deepEqual(GROVE_SOLIDS[6], { x: 250, y: 216, w: 24, h: 16 });
  assert.deepEqual(GROVE_SOLIDS[2], { x: 44, y: 268, w: 52, h: 28 });
});

test("ART-GRID-002: Tilled Bed crop frames sit at 1x with manifest pivots on integer pixels", () => {
  // g-farm plot (content.ts GROVE_PLOTS): x 40, y 64, w 88, h 36; greens 32x64, tomato 32x64, cabbage 32x32
  const rects = stationCropRects(40, 64, 88, 36, 32, [64, 64, 32]);
  assert.equal(rects.length, 3);
  for (const r of rects) {
    for (const v of [r.dx, r.dy, r.dw, r.dh]) assert.ok(Number.isInteger(v));
    assert.equal(r.dw, 32);
    assert.equal(r.dy + r.dh - 1, 64 + 36 - 2); // pivot row = foot row, 1 px above plot bottom edge
  }
  assert.deepEqual(rects.map((r) => r.dh), [64, 64, 32]);
  assert.deepEqual(rects.map((r) => r.dx + 16), [54, 84, 113]); // pivot columns: equal slots across the bed
});

test("ART-GRID-002: last strip frame is the ripe stage and never negative", () => {
  assert.equal(lastStripFrame(192, 32), 5);
  assert.equal(lastStripFrame(32, 32), 0);
  assert.equal(lastStripFrame(10, 32), 0);
});
