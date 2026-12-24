import assert from "node:assert/strict";
import test from "node:test";
import { GRID, TILE_SIZE, drawEditorBox, pickRect } from "./tiles.ts";
import { WORLD_H, WORLD_W } from "./content.ts";

// Tile-click world, readability: in the tile, cell, row and column editor modes
// the selection comes from pickRect, and drawEditorBox shows it. Earlier files
// covered drag rectangles (editorbox.test.ts) and rectangles at the world edges
// (editorboxedge.test.ts); this file covers the editor box drawn for each pick
// mode, including picks at the world edges and the right edge, where a tile
// pick stays a whole 32-pixel tile inside the world (starting at 315). Drawing goes to
// a recording canvas stub; no storage is touched, so no real player save is
// read or written.

type Call = { op: string; args: number[] };

function recorder() {
  const calls: Call[] = [];
  const ctx = {
    fillStyle: "" as unknown,
    strokeStyle: "" as unknown,
    lineWidth: 0,
    fillRect(...args: number[]) {
      calls.push({ op: "fillRect", args });
    },
    strokeRect(...args: number[]) {
      calls.push({ op: "strokeRect", args });
    },
    beginPath() {
      calls.push({ op: "beginPath", args: [] });
    },
    moveTo(...args: number[]) {
      calls.push({ op: "moveTo", args });
    },
    lineTo(...args: number[]) {
      calls.push({ op: "lineTo", args });
    },
    stroke() {
      calls.push({ op: "stroke", args: [] });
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

type Rect = { x: number; y: number; w: number; h: number };

function drawPick(kind: "tile" | "cell" | "row" | "column", w: { x: number; y: number }): { rect: Rect; calls: Call[] } {
  const rect = pickRect(kind, w);
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, rect);
  return { rect, calls };
}

// Grid lines as [x1, y1, x2, y2] from each moveTo and the lineTo that follows it.
function gridLines(calls: Call[]): number[][] {
  const lines: number[][] = [];
  for (let i = 0; i < calls.length; i++) {
    if (calls[i].op === "moveTo") lines.push([...calls[i].args, ...calls[i + 1].args]);
  }
  return lines;
}
const vertical = (calls: Call[]) => gridLines(calls).filter(([x1, , x2]) => x1 === x2);
const horizontal = (calls: Call[]) => gridLines(calls).filter(([, y1, , y2]) => y1 === y2);
const one = (calls: Call[], op: string) => {
  const found = calls.filter((c) => c.op === op);
  assert.equal(found.length, 1, op);
  return found[0].args;
};
const ops = (calls: Call[]) => calls.map((c) => c.op);

const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) out.push(v);
  return out;
};

test("a tile pick in the middle of the world draws a 32 by 32 box with three inner grid lines each way", () => {
  const { rect, calls } = drawPick("tile", { x: 40, y: 70 });
  assert.deepEqual(rect, { x: 32, y: 64, w: TILE_SIZE, h: TILE_SIZE });
  assert.deepEqual(one(calls, "fillRect"), [32, 64, 32, 32]);
  assert.deepEqual(one(calls, "strokeRect"), [32.5, 64.5, 31, 31]);
  assert.deepEqual(vertical(calls), [
    [40.5, 64, 40.5, 96],
    [48.5, 64, 48.5, 96],
    [56.5, 64, 56.5, 96],
  ]);
  assert.deepEqual(horizontal(calls), [
    [32, 72.5, 64, 72.5],
    [32, 80.5, 64, 80.5],
    [32, 88.5, 64, 88.5],
  ]);
});

test("a tile pick in the top-left corner draws its box from the world origin", () => {
  const { rect, calls } = drawPick("tile", { x: 3, y: 5 });
  assert.deepEqual(rect, { x: 0, y: 0, w: 32, h: 32 });
  assert.deepEqual(one(calls, "fillRect"), [0, 0, 32, 32]);
  assert.deepEqual(vertical(calls).map(([x1]) => x1), [8.5, 16.5, 24.5]);
  assert.deepEqual(horizontal(calls).map(([, y1]) => y1), [8.5, 16.5, 24.5]);
});

test("the world is 347 pixels wide, so the last whole tile starts at 315", () => {
  assert.equal(WORLD_W, 347);
  assert.equal(WORLD_W - TILE_SIZE, 315);
});

test("a tile pick at the far right draws a whole 32-pixel tile starting at 315, ending on the right edge", () => {
  const { rect, calls } = drawPick("tile", { x: WORLD_W - 1, y: 70 });
  assert.deepEqual(rect, { x: 315, y: 64, w: 32, h: 32 });
  assert.equal(rect.x + rect.w, WORLD_W);
  assert.deepEqual(one(calls, "fillRect"), [315, 64, 32, 32]);
  assert.deepEqual(one(calls, "strokeRect"), [315.5, 64.5, 31, 31]);
  assert.deepEqual(vertical(calls), [
    [323.5, 64, 323.5, 96],
    [331.5, 64, 331.5, 96],
    [339.5, 64, 339.5, 96],
  ]);
  assert.equal(vertical(calls).some(([x1]) => x1 >= WORLD_W), false);
});

test("a tile pick past the right edge draws the same whole tile starting at 315", () => {
  const { rect, calls } = drawPick("tile", { x: WORLD_W + 40, y: 70 });
  assert.deepEqual(rect, { x: 315, y: 64, w: 32, h: 32 });
  assert.deepEqual(one(calls, "fillRect"), [315, 64, 32, 32]);
  assert.deepEqual(vertical(calls).map(([x1]) => x1), [323.5, 331.5, 339.5]);
});

test("a tile pick at the bottom edge draws a whole 32-pixel tile ending on the bottom edge", () => {
  const { rect, calls } = drawPick("tile", { x: 40, y: WORLD_H - 1 });
  assert.deepEqual(rect, { x: 32, y: 928, w: 32, h: 32 });
  assert.equal(rect.y + rect.h, WORLD_H);
  assert.deepEqual(horizontal(calls).map(([, y1]) => y1), [936.5, 944.5, 952.5]);
});

test("a tile pick in the bottom-right corner draws a whole tile on the right and bottom edges", () => {
  const { rect, calls } = drawPick("tile", { x: WORLD_W - 1, y: WORLD_H - 1 });
  assert.deepEqual(rect, { x: 315, y: 928, w: 32, h: 32 });
  assert.equal(rect.x + rect.w, WORLD_W);
  assert.equal(rect.y + rect.h, WORLD_H);
  assert.deepEqual(vertical(calls).map(([x1]) => x1), [323.5, 331.5, 339.5]);
  assert.deepEqual(horizontal(calls).map(([, y1]) => y1), [936.5, 944.5, 952.5]);
});

test("a cell pick draws one 8 by 8 box with no inner grid lines", () => {
  const { rect, calls } = drawPick("cell", { x: 13, y: 21 });
  assert.deepEqual(rect, { x: 8, y: 16, w: GRID, h: GRID });
  assert.deepEqual(one(calls, "fillRect"), [8, 16, 8, 8]);
  assert.deepEqual(one(calls, "strokeRect"), [8.5, 16.5, 7, 7]);
  assert.deepEqual(gridLines(calls), []);
  assert.deepEqual(ops(calls), ["save", "fillRect", "strokeRect", "restore"]);
});

test("a cell pick past the bottom-right corner draws the last 8 by 8 cell, starting at 339 across", () => {
  const { rect, calls } = drawPick("cell", { x: WORLD_W + 50, y: WORLD_H + 50 });
  assert.deepEqual(rect, { x: WORLD_W - GRID, y: WORLD_H - GRID, w: GRID, h: GRID });
  assert.deepEqual(rect, { x: 339, y: 952, w: 8, h: 8 });
  assert.deepEqual(one(calls, "fillRect"), [339, 952, 8, 8]);
  assert.deepEqual(gridLines(calls), []);
});

test("a row pick draws a band 8 pixels tall across the full world width, with 43 vertical grid lines", () => {
  const { rect, calls } = drawPick("row", { x: 100, y: 21 });
  assert.deepEqual(rect, { x: 0, y: 16, w: WORLD_W, h: GRID });
  assert.deepEqual(one(calls, "fillRect"), [0, 16, 347, 8]);
  assert.deepEqual(one(calls, "strokeRect"), [0.5, 16.5, 346, 7]);
  const v = vertical(calls);
  assert.equal(v.length, 43);
  assert.deepEqual(v.map(([x1]) => x1), range(8, 344, 8).map((x) => x + 0.5));
  for (const line of v) assert.deepEqual(line.slice(1), [16, line[0], 24]);
  assert.deepEqual(horizontal(calls), []);
});

test("a row pick on the bottom edge draws the last band, ending on the bottom edge", () => {
  const { rect, calls } = drawPick("row", { x: 0, y: 5000 });
  assert.deepEqual(rect, { x: 0, y: 952, w: WORLD_W, h: GRID });
  assert.equal(rect.y + rect.h, WORLD_H);
  assert.deepEqual(one(calls, "fillRect"), [0, 952, 347, 8]);
  assert.equal(vertical(calls).length, 43);
  assert.deepEqual(horizontal(calls), []);
});

test("a column pick draws a band 8 pixels wide down the full world height, with 119 horizontal grid lines", () => {
  const { rect, calls } = drawPick("column", { x: 13, y: 500 });
  assert.deepEqual(rect, { x: 8, y: 0, w: GRID, h: WORLD_H });
  assert.deepEqual(one(calls, "fillRect"), [8, 0, 8, 960]);
  assert.deepEqual(one(calls, "strokeRect"), [8.5, 0.5, 7, 959]);
  const h = horizontal(calls);
  assert.equal(h.length, 119);
  assert.deepEqual(h.map(([, y1]) => y1), range(8, 952, 8).map((y) => y + 0.5));
  for (const line of h) assert.deepEqual([line[0], line[2]], [8, 16]);
  assert.deepEqual(vertical(calls), []);
});

test("a column pick on the left edge draws the first band from the world origin", () => {
  const { rect, calls } = drawPick("column", { x: -3, y: 0 });
  assert.deepEqual(rect, { x: 0, y: 0, w: GRID, h: WORLD_H });
  assert.deepEqual(one(calls, "fillRect"), [0, 0, 8, 960]);
  for (const line of horizontal(calls)) assert.deepEqual([line[0], line[2]], [0, 8]);
  assert.equal(horizontal(calls).length, 119);
});

test("a column pick past the right edge draws the last band, which runs from 339 to the right edge", () => {
  const { rect, calls } = drawPick("column", { x: WORLD_W + 10, y: 300 });
  assert.deepEqual(rect, { x: 339, y: 0, w: GRID, h: WORLD_H });
  assert.equal(rect.x + rect.w, WORLD_W);
  assert.deepEqual(one(calls, "fillRect"), [339, 0, 8, 960]);
  for (const line of horizontal(calls)) assert.deepEqual([line[0], line[2]], [339, 347]);
  assert.deepEqual(vertical(calls), []);
});

test("every pick mode saves and restores the canvas state once", () => {
  for (const kind of ["tile", "cell", "row", "column"] as const) {
    const { calls } = drawPick(kind, { x: 50, y: 90 });
    const o = ops(calls);
    assert.equal(o[0], "save", kind);
    assert.equal(o[o.length - 1], "restore", kind);
    assert.equal(o.filter((x) => x === "save").length, 1, kind);
    assert.equal(o.filter((x) => x === "restore").length, 1, kind);
  }
});
