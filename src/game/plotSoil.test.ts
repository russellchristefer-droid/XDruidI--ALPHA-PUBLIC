import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BEDS, freshPlots } from "./content.ts";
import {
  PLOT_SOIL_RAIN_ALPHA_MAX,
  PLOT_SOIL_WATERED_ALPHA_MIN,
  PLOT_SOIL_WATERED_RAIN_BOOST,
  PLOT_SOIL_WET_RGB,
  plotRect,
  plotSoilWetAlpha,
  plotWateredDropPos,
} from "./plotSoil.ts";

function pngSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  assert.equal(b.toString("ascii", 12, 16), "IHDR", `${path} missing IHDR`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

test("ART-GRID-017: tilled soil and crop sheets sit on the 16x16 lattice", () => {
  const expected: Record<string, { w: number; h: number }> = {
    "public/game/land/tilled.png": { w: 16, h: 16 },
    "public/game/crops/tomato.png": { w: 192, h: 64 },
    "public/game/crops/cabbage.png": { w: 192, h: 32 },
    "public/game/crops/greens.png": { w: 192, h: 64 },
  };
  for (const [file, dims] of Object.entries(expected)) {
    const actual = pngSize(file);
    assert.deepEqual(actual, dims, file);
    assert.equal(actual.w % 16, 0, `${file} width off 16px lattice`);
    assert.equal(actual.h % 16, 0, `${file} height off 16px lattice`);
  }
});

test("ART-GRID-017: plotRect returns exact integer BEDS rectangles even for odd-height beds", () => {
  const plots = freshPlots();
  assert.equal(plots.length, BEDS.length);
  for (let i = 0; i < BEDS.length; i++) {
    const bed = BEDS[i]!;
    const rect = plotRect(plots[i]!);
    assert.deepEqual(rect, { x: bed.x0, y: bed.y0, w: bed.w, h: bed.h }, bed.id);
    assert.ok(Number.isInteger(rect.x) && Number.isInteger(rect.y), `${bed.id} rect must be integer`);
  }
});

test("ART-GRID-017: plotWateredDropPos stays on integer pixels across odd-height beds", () => {
  const plots = freshPlots();
  assert.equal(Number.isInteger(plots[0]!.y), false, "bed-w centre y is 135.5");
  assert.equal(Number.isInteger(plots[1]!.y), false, "bed-c centre y is 135.5");
  for (const p of plots) {
    const ys = new Set<number>();
    for (const clock of [0, 0.25, 0.5, 0.75, 1.0, 1.5]) {
      const pos = plotWateredDropPos(p, clock);
      assert.ok(Number.isInteger(pos.x), `${p.id} drop x must be integer`);
      assert.ok(Number.isInteger(pos.y), `${p.id} drop y must be integer`);
      assert.equal(pos.size, 2);
      ys.add(pos.y);
    }
    assert.equal(ys.size, 2, `${p.id} drop should step between 2 integer rows`);
    const [a, b] = [...ys].sort((u, v) => u - v);
    assert.equal(b! - a!, 1, `${p.id} drop bob must be 1 integer pixel`);
  }
});

test("ART-GRID-017: plotSoilWetAlpha separates dry, rain-wet, and hand-watered soil cleanly", () => {
  assert.equal(plotSoilWetAlpha(false, 0), 0);
  assert.equal(plotSoilWetAlpha(false, -1), 0);
  assert.equal(plotSoilWetAlpha(false, Number.NaN), 0);
  assert.ok(Math.abs(plotSoilWetAlpha(false, 0.5) - PLOT_SOIL_RAIN_ALPHA_MAX * 0.5) < 1e-12);
  assert.ok(Math.abs(plotSoilWetAlpha(false, 1) - PLOT_SOIL_RAIN_ALPHA_MAX) < 1e-12);
  assert.ok(Math.abs(plotSoilWetAlpha(false, 2) - PLOT_SOIL_RAIN_ALPHA_MAX) < 1e-12);

  const wateredDry = plotSoilWetAlpha(true, 0);
  const wateredSoaked = plotSoilWetAlpha(true, 1);
  assert.ok(Math.abs(wateredDry - PLOT_SOIL_WATERED_ALPHA_MIN) < 1e-12);
  assert.ok(
    Math.abs(wateredSoaked - (PLOT_SOIL_WATERED_ALPHA_MIN + PLOT_SOIL_WATERED_RAIN_BOOST)) < 1e-12,
  );
  assert.ok(wateredDry > plotSoilWetAlpha(false, 1));
  assert.ok(wateredSoaked > wateredDry);
});

test("ART-GRID-017: draw.ts wires plotRect, plotSoilWetAlpha, and integer plotWateredDropPos", () => {
  const draw = readFileSync("src/game/draw.ts", "utf8");
  assert.match(draw, /import \{[^}]*plotSoilWetAlpha[^}]*\} from "\.\/plotSoil\.ts"/);
  const soilStart = draw.indexOf("function drawPlotSoil(");
  assert.ok(soilStart >= 0, "drawPlotSoil missing");
  const soilBody = draw.slice(soilStart, draw.indexOf("\n}\n", soilStart));
  assert.ok(soilBody.includes("plotRect(p)"), "drawPlotSoil must use plotRect(p)");
  assert.ok(soilBody.includes("plotSoilWetAlpha(p.watered, wet)"), "drawPlotSoil must call plotSoilWetAlpha");
  assert.ok(soilBody.includes("PLOT_SOIL_WET_RGB"), "drawPlotSoil must use PLOT_SOIL_WET_RGB");
  assert.ok(draw.includes("drawPlotSoil(ctx, sheets, p, s.wet)"), "drawWorld must pass s.wet to drawPlotSoil");
  assert.ok(draw.includes("plotWateredDropPos(p, s.clock)"), "drawWorld must use integer plotWateredDropPos");
  assert.equal(
    draw.includes("ctx.fillRect(p.x + 5, p.y - 7 + bob, 2, 2)"),
    false,
    "sub-pixel watered droplet fillRect must be removed",
  );
  assert.equal(PLOT_SOIL_WET_RGB, "24, 15, 9");
});
