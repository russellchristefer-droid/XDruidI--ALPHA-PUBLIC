import assert from "node:assert/strict";
import test from "node:test";
import { GRID, drawEditorBox } from "./tiles.ts";

// Tile-click world, readability: while the tile editor is open, drawEditorBox
// shows the rectangle the builder is dragging or has selected, filled and
// outlined in yellow with 8-pixel grid lines inside it. No test covered it
// before today. Drawing goes to a recording canvas stub; no storage is
// touched, so no real player save is read or written.

type Call = { op: string; args: number[]; fillStyle?: unknown; strokeStyle?: unknown; lineWidth?: unknown };

function recorder() {
  const calls: Call[] = [];
  const ctx = {
    fillStyle: "" as unknown,
    strokeStyle: "" as unknown,
    lineWidth: 0,
    fillRect(...args: number[]) {
      calls.push({ op: "fillRect", args, fillStyle: ctx.fillStyle });
    },
    strokeRect(...args: number[]) {
      calls.push({ op: "strokeRect", args, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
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
      calls.push({ op: "stroke", args: [], strokeStyle: ctx.strokeStyle });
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

const ops = (calls: Call[]) => calls.map((c) => c.op);

// Grid lines are recorded as [x1, y1, x2, y2] from each moveTo/lineTo pair.
function gridLines(calls: Call[]): number[][] {
  const lines: number[][] = [];
  for (let i = 0; i < calls.length; i++) {
    if (calls[i].op === "moveTo") lines.push([...calls[i].args, ...calls[i + 1].args]);
  }
  return lines;
}

test("the editor grid step is 8 pixels", () => {
  assert.equal(GRID, 8);
});

test("no rectangle means nothing is drawn, not even a saved canvas state", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, null);
  assert.deepEqual(calls, []);
});

test("the selected rectangle is filled in translucent yellow over its exact area", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 40, y: 80, w: 32, h: 24 });
  const fills = calls.filter((c) => c.op === "fillRect");
  assert.equal(fills.length, 1);
  assert.deepEqual(fills[0].args, [40, 80, 32, 24]);
  assert.equal(fills[0].fillStyle, "rgba(255, 225, 74, 0.22)");
});

test("the outline is drawn half a pixel inside the rectangle edges in solid yellow with line width 1", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 40, y: 80, w: 32, h: 24 });
  const strokes = calls.filter((c) => c.op === "strokeRect");
  assert.equal(strokes.length, 1);
  assert.deepEqual(strokes[0].args, [40.5, 80.5, 31, 23]);
  assert.equal(strokes[0].strokeStyle, "#ffe14a");
  assert.equal(strokes[0].lineWidth, 1);
  assert.ok(ops(calls).indexOf("fillRect") < ops(calls).indexOf("strokeRect"));
});

test("a rectangle thinner than 2 pixels still gets an outline at least 1 pixel wide and tall", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 16, y: 16, w: 1, h: 1 });
  const s = calls.find((c) => c.op === "strokeRect");
  assert.ok(s);
  assert.deepEqual(s.args, [16.5, 16.5, 1, 1]);
});

test("vertical grid lines fall every 8 pixels inside the rectangle, half a pixel right, spanning its full height", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 40, y: 80, w: 32, h: 24 });
  const vertical = gridLines(calls).filter(([x1, , x2]) => x1 === x2);
  assert.deepEqual(vertical, [
    [48.5, 80, 48.5, 104],
    [56.5, 80, 56.5, 104],
    [64.5, 80, 64.5, 104],
  ]);
});

test("horizontal grid lines fall every 8 pixels inside the rectangle, half a pixel down, spanning its full width", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 40, y: 80, w: 32, h: 24 });
  const horizontal = gridLines(calls).filter(([, y1, , y2]) => y1 === y2);
  assert.deepEqual(horizontal, [
    [40, 88.5, 72, 88.5],
    [40, 96.5, 72, 96.5],
  ]);
});

test("a grid line is not drawn on the rectangle's own far edge", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 0, y: 0, w: 16, h: 16 });
  const lines = gridLines(calls);
  assert.equal(lines.some(([x1]) => x1 === 16.5), false);
  assert.equal(lines.some(([, y1]) => y1 === 16.5), false);
  assert.equal(lines.length, 2);
});

test("a rectangle one grid step wide and tall has no inner grid lines", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 8, y: 8, w: GRID, h: GRID });
  assert.deepEqual(gridLines(calls), []);
  assert.deepEqual(ops(calls), ["save", "fillRect", "strokeRect", "restore"]);
});

test("grid lines are drawn in the lighter yellow, each as its own path, after the outline", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 0, y: 0, w: 24, h: 16 });
  const strokes = calls.filter((c) => c.op === "stroke");
  assert.equal(strokes.length, 3);
  for (const s of strokes) assert.equal(s.strokeStyle, "rgba(255, 225, 74, 0.45)");
  assert.equal(calls.filter((c) => c.op === "beginPath").length, 3);
  const o = ops(calls);
  assert.ok(o.indexOf("strokeRect") < o.indexOf("beginPath"));
  // each path is beginPath, moveTo, lineTo, stroke
  for (let i = o.indexOf("beginPath"); i < o.length - 1; i += 4) {
    assert.deepEqual(o.slice(i, i + 4), ["beginPath", "moveTo", "lineTo", "stroke"]);
  }
});

test("the editor box restores the canvas state it saved", () => {
  const { ctx, calls } = recorder();
  drawEditorBox(ctx, { x: 0, y: 0, w: 24, h: 24 });
  const o = ops(calls);
  assert.equal(o[0], "save");
  assert.equal(o[o.length - 1], "restore");
  assert.equal(o.filter((x) => x === "save").length, 1);
  assert.equal(o.filter((x) => x === "restore").length, 1);
});
