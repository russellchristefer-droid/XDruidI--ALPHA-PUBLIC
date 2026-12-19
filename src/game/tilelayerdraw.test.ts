import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { TILE_SIZE, blockRect, drawTileLayer, loadTileLayer, paintRect } from "./tiles.ts";
import type { PaintId } from "./tiles.ts";

// Tile-click world, readability: drawTileLayer paints the builder's painted
// tiles and outlines the blocked rectangles. No test covered it before today.
// Tiles are set up through the in-memory localStorage stub used by
// tilelayer.test.ts; drawing goes to a recording canvas stub. No real player
// save is read or written, and no image file is loaded.

const KEY = "assay-tiles-v1";

type Call = { op: string; args: unknown[]; fillStyle?: unknown; strokeStyle?: unknown; lineWidth?: unknown };

function stubStorage(initial?: string): void {
  const m = new Map<string, string>();
  if (initial !== undefined) m.set(KEY, initial);
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
}

function reset(): void {
  stubStorage("not json");
  loadTileLayer(); // corrupt data resets module state to empty
}

function paint(x: number, y: number, id: PaintId): void {
  paintRect({ x, y, w: TILE_SIZE, h: TILE_SIZE }, id, false);
}

function recorder() {
  const calls: Call[] = [];
  const ctx = {
    fillStyle: "" as unknown,
    strokeStyle: "" as unknown,
    lineWidth: 0,
    fillRect(...args: number[]) {
      calls.push({ op: "fillRect", args, fillStyle: ctx.fillStyle });
    },
    drawImage(...args: unknown[]) {
      calls.push({ op: "drawImage", args });
    },
    strokeRect(...args: number[]) {
      calls.push({ op: "strokeRect", args, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
    },
    save() {
      calls.push({ op: "save", args: [] });
    },
    restore() {
      calls.push({ op: "restore", args: [] });
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

const img = (width: number, height: number) => ({ width, height }) as unknown as HTMLImageElement;
const ops = (calls: Call[]) => calls.map((c) => c.op);

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("an empty layer paints no tiles and still opens and closes the block outline pass", () => {
  reset();
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  assert.deepEqual(ops(calls), ["save", "restore"]);
});

test("a path stamp is drawn as a flat colour with two darker specks, without any sheet", () => {
  reset();
  paint(64, 96, "path");
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  const fills = calls.filter((c) => c.op === "fillRect");
  assert.equal(fills.length, 3);
  assert.deepEqual(fills[0], { op: "fillRect", args: [64, 96, 32, 32], fillStyle: "#8a704c" });
  assert.deepEqual(fills[1], { op: "fillRect", args: [66, 107, 3, 2], fillStyle: "#6e5838" });
  assert.deepEqual(fills[2], { op: "fillRect", args: [73, 100, 4, 2], fillStyle: "#6e5838" });
  assert.equal(calls.some((c) => c.op === "drawImage"), false);
});

test("grass, soil, tilled and water stamps each draw their own land sheet", () => {
  reset();
  paint(0, 0, "grass");
  paint(32, 0, "soil");
  paint(64, 0, "tilled");
  paint(96, 0, "water");
  const grass = img(32, 32), soil = img(32, 32), tilled = img(32, 32), water = img(32, 32);
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, { landGrass: grass, landSoil: soil, landTilled: tilled, landWater: water });
  const draws = calls.filter((c) => c.op === "drawImage");
  assert.deepEqual(
    draws.map((c) => [c.args[0], c.args[5], c.args[6]]),
    [[grass, 0, 0], [soil, 32, 0], [tilled, 64, 0], [water, 96, 0]],
  );
});

test("each sheet tile is drawn at the stamp position as a 32x32 tile, taking at most the top-left 32x32 of the sheet", () => {
  reset();
  paint(160, 224, "grass");
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, { landGrass: img(48, 20) });
  const d = calls.find((c) => c.op === "drawImage");
  assert.ok(d);
  assert.deepEqual(d.args.slice(1), [0, 0, 32, 20, 160, 224, 32, 32]);
  const big = recorder();
  drawTileLayer(big.ctx, { landGrass: img(256, 256) });
  assert.deepEqual(big.calls.find((c) => c.op === "drawImage")?.args.slice(1), [0, 0, 32, 32, 160, 224, 32, 32]);
});

test("a stamp whose sheet is missing is skipped rather than drawn or crashed", () => {
  reset();
  paint(0, 0, "water");
  paint(32, 0, "grass");
  const grass = img(32, 32);
  const { ctx, calls } = recorder();
  assert.doesNotThrow(() => drawTileLayer(ctx, { landGrass: grass }));
  const draws = calls.filter((c) => c.op === "drawImage");
  assert.equal(draws.length, 1);
  assert.equal(draws[0].args[0], grass);
});

test("each blocked rectangle is outlined half a pixel inside its edges in the red block colour", () => {
  reset();
  blockRect({ x: 40, y: 80, w: 24, h: 16 }, true);
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  const strokes = calls.filter((c) => c.op === "strokeRect");
  assert.equal(strokes.length, 1);
  assert.deepEqual(strokes[0].args, [40.5, 80.5, 23, 15]);
  assert.equal(strokes[0].strokeStyle, "rgba(224, 90, 70, 0.85)");
  assert.equal(strokes[0].lineWidth, 1);
});

test("every blocked rectangle gets its own outline, drawn after the painted tiles", () => {
  reset();
  paint(0, 0, "path");
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  blockRect({ x: 100, y: 200, w: 16, h: 32 }, true);
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  const strokes = calls.filter((c) => c.op === "strokeRect").map((c) => c.args);
  assert.deepEqual(strokes, [[0.5, 0.5, 7, 7], [100.5, 200.5, 15, 31]]);
  const lastFill = ops(calls).lastIndexOf("fillRect");
  assert.ok(lastFill < ops(calls).indexOf("strokeRect"));
});

test("the block outline pass restores the canvas state it saved", () => {
  reset();
  blockRect({ x: 8, y: 8, w: 8, h: 8 }, true);
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  const o = ops(calls);
  assert.equal(o.filter((x) => x === "save").length, 1);
  assert.equal(o.filter((x) => x === "restore").length, 1);
  assert.ok(o.indexOf("save") < o.indexOf("strokeRect"));
  assert.equal(o[o.length - 1], "restore");
});

test("erasing a painted tile removes it from the drawing", () => {
  reset();
  paint(64, 64, "path");
  paint(64, 64, "erase");
  const { ctx, calls } = recorder();
  drawTileLayer(ctx, {});
  assert.deepEqual(ops(calls), ["save", "restore"]);
});
