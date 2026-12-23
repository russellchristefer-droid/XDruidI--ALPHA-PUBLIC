import assert from "node:assert/strict";
import test from "node:test";
import { GRID, drawEditorBox, snapRect } from "./tiles.ts";
import { WORLD_H, WORLD_W } from "./content.ts";

// Tile-click world, readability: drawEditorBox outlines the rectangle the builder
// selects in the tile editor. editorbox.test.ts covered rectangles in the middle
// of the world; this file covers rectangles that touch the world edges and the
// partial last column, where the world width (347) is not a multiple of the
// 8-pixel grid. Drawing goes to a recording canvas stub; no storage is touched,
// so no real player save is read or written.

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

function draw(rect: { x: number; y: number; w: number; h: number } | null): Call[] {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, rect);
  return calls;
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

const WHOLE = { x: 0, y: 0, w: WORLD_W, h: WORLD_H };

test("the world is 347 by 960, so the last column of the 8-pixel grid is 3 pixels wide", () => {
  assert.equal(WORLD_W, 347);
  assert.equal(WORLD_H, 960);
  assert.equal(WORLD_W % GRID, 3);
  assert.equal(WORLD_H % GRID, 0);
});

test("a drag across the whole world snaps to a rectangle covering every edge", () => {
  assert.deepEqual(snapRect({ x: -20, y: -20 }, { x: 400, y: 1000 }), WHOLE);
});

test("the whole-world rectangle is filled and outlined just inside all four world edges", () => {
  const calls = draw(WHOLE);
  assert.deepEqual(one(calls, "fillRect"), [0, 0, WORLD_W, WORLD_H]);
  assert.deepEqual(one(calls, "strokeRect"), [0.5, 0.5, WORLD_W - 1, WORLD_H - 1]);
});

test("the whole-world rectangle draws vertical grid lines every 8 pixels up to 344, none on the right edge", () => {
  const v = vertical(draw(WHOLE));
  assert.equal(v.length, 43);
  assert.deepEqual(v[0], [8.5, 0, 8.5, WORLD_H]);
  assert.deepEqual(v[v.length - 1], [344.5, 0, 344.5, WORLD_H]);
  for (let i = 1; i < v.length; i++) assert.equal(v[i][0] - v[i - 1][0], GRID);
  assert.equal(v.some(([x1]) => x1 >= WORLD_W), false);
});

test("the whole-world rectangle draws horizontal grid lines every 8 pixels up to 952, none on the bottom edge", () => {
  const h = horizontal(draw(WHOLE));
  assert.equal(h.length, 119);
  assert.deepEqual(h[0], [0, 8.5, WORLD_W, 8.5]);
  assert.deepEqual(h[h.length - 1], [0, 952.5, WORLD_W, 952.5]);
  for (let i = 1; i < h.length; i++) assert.equal(h[i][1] - h[i - 1][1], GRID);
  assert.equal(h.some(([, y1]) => y1 >= WORLD_H), false);
});

test("a rectangle in the top-left corner starts its grid at the world origin", () => {
  const calls = draw({ x: 0, y: 0, w: 16, h: 16 });
  assert.deepEqual(one(calls, "fillRect"), [0, 0, 16, 16]);
  assert.deepEqual(one(calls, "strokeRect"), [0.5, 0.5, 15, 15]);
  assert.deepEqual(vertical(calls), [[8.5, 0, 8.5, 16]]);
  assert.deepEqual(horizontal(calls), [[0, 8.5, 16, 8.5]]);
});

test("a drag to the bottom-right corner snaps to the partial last column and row end", () => {
  assert.deepEqual(snapRect({ x: 340, y: 950 }, { x: 400, y: 1000 }), { x: 336, y: 944, w: 11, h: 16 });
});

test("the bottom-right corner selection draws one vertical line before the partial column and one horizontal line", () => {
  const r = snapRect({ x: 340, y: 950 }, { x: 400, y: 1000 });
  const calls = draw(r);
  assert.deepEqual(one(calls, "fillRect"), [336, 944, 11, 16]);
  assert.deepEqual(one(calls, "strokeRect"), [336.5, 944.5, 10, 15]);
  assert.deepEqual(vertical(calls), [[344.5, 944, 344.5, WORLD_H]]);
  assert.deepEqual(horizontal(calls), [[336, 952.5, WORLD_W, 952.5]]);
});

test("a rectangle only in the 3-pixel partial last column has no vertical grid line", () => {
  const calls = draw({ x: 344, y: 0, w: 3, h: 16 });
  assert.deepEqual(one(calls, "strokeRect"), [344.5, 0.5, 2, 15]);
  assert.deepEqual(vertical(calls), []);
  assert.deepEqual(horizontal(calls), [[344, 8.5, WORLD_W, 8.5]]);
});

test("a rectangle 3 pixels tall on the bottom edge has no horizontal grid line", () => {
  const calls = draw({ x: 0, y: 957, w: 16, h: 3 });
  assert.deepEqual(one(calls, "strokeRect"), [0.5, 957.5, 15, 2]);
  assert.deepEqual(vertical(calls), [[8.5, 957, 8.5, WORLD_H]]);
  assert.deepEqual(horizontal(calls), []);
});

test("a rectangle flush with the right edge keeps its grid lines inside that edge", () => {
  const calls = draw({ x: 320, y: 100, w: WORLD_W - 320, h: 24 });
  assert.deepEqual(one(calls, "strokeRect"), [320.5, 100.5, 26, 23]);
  assert.deepEqual(vertical(calls), [
    [328.5, 100, 328.5, 124],
    [336.5, 100, 336.5, 124],
    [344.5, 100, 344.5, 124],
  ]);
  assert.deepEqual(horizontal(calls), [
    [320, 108.5, WORLD_W, 108.5],
    [320, 116.5, WORLD_W, 116.5],
  ]);
});

test("a rectangle flush with the bottom edge keeps its grid lines inside that edge", () => {
  const calls = draw({ x: 40, y: WORLD_H - 24, w: 24, h: 24 });
  assert.deepEqual(one(calls, "strokeRect"), [40.5, WORLD_H - 23.5, 23, 23]);
  assert.deepEqual(vertical(calls), [
    [48.5, 936, 48.5, WORLD_H],
    [56.5, 936, 56.5, WORLD_H],
  ]);
  assert.deepEqual(horizontal(calls), [
    [40, 944.5, 64, 944.5],
    [40, 952.5, 64, 952.5],
  ]);
});

test("edge rectangles still save and restore the canvas state once", () => {
  for (const r of [WHOLE, { x: 344, y: 0, w: 3, h: 16 }, { x: 0, y: 957, w: 16, h: 3 }]) {
    const ops = draw(r).map((c) => c.op);
    assert.equal(ops[0], "save");
    assert.equal(ops[ops.length - 1], "restore");
    assert.equal(ops.filter((o) => o === "save").length, 1);
    assert.equal(ops.filter((o) => o === "restore").length, 1);
  }
});

test("no selection still draws nothing at the world edges", () => {
  assert.deepEqual(draw(null), []);
});
