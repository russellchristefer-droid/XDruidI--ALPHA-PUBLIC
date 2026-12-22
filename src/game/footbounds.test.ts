import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, MEADOW, footBlocked, realmNow, setRealm } from "./content.ts";
import { blockRect, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: editor-blocked tile rects placed at the homestead bounds and
// in the fence mouth must stop the farmer's feet there, together with the
// world's own edge and rail rules. Tile-layer state is reset through an
// in-memory localStorage stub only; no real player save is read or written.

const KEY = "assay-tiles-v1";

function stub(initial?: string): void {
  const m = new Map<string, string>();
  if (initial !== undefined) m.set(KEY, initial);
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
}

function clearLayer(): void {
  stub("not json");
  loadTileLayer(); // corrupt data resets module state to empty
}

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

function row(y: number, x0: number, x1: number): boolean[] {
  const out: boolean[] = [];
  for (let x = x0; x <= x1; x++) out.push(footBlocked(x, y));
  return out;
}

function col(x: number, y0: number, y1: number): boolean[] {
  const out: boolean[] = [];
  for (let y = y0; y <= y1; y++) out.push(footBlocked(x, y));
  return out;
}

const T = true;
const F = false;

test("without tile blocks the homestead edges stop the feet at the left, right, top and meadow lines", () => {
  clearLayer();
  setRealm(0);
  assert.equal(realmNow(), 0);
  assert.equal(tileBlocks().length, 0);
  assert.deepEqual(row(300, 22, 28), [T, T, T, T, F, F, F], "left edge: x 22..25 blocked, 26..28 open");
  assert.deepEqual(row(300, 324, 329), [F, F, F, T, T, T], "right edge: x 324..326 open, 327..329 blocked");
  assert.deepEqual(col(48, 37, 41), [T, T, T, F, F], "top edge: y 37..39 blocked, 40..41 open");
  assert.equal(MEADOW.y, 528);
  assert.deepEqual(col(120, 525, 529), [F, F, F, T, T], "meadow line: y 525..527 open, 528..529 blocked");
});

test("without tile blocks the fence mouth is open and the rails beside it are not", () => {
  clearLayer();
  setRealm(0);
  assert.deepEqual(row(170, 176, 191), [T, T, T, F, F, F, F, F, F, F, F, F, T, T, T, T]);
  assert.equal(footBlocked(FENCE.x0, 170), false);
  assert.equal(footBlocked(FENCE.x0 - 1, 170), true);
  assert.equal(footBlocked(FENCE.x1, 170), true, "the mouth's east column x1 is blocked at y 170");
  assert.equal(footBlocked(FENCE.x1 + 1, 170), true);
  assert.deepEqual(col(FENCE.mouthX, 150, 192).filter(Boolean), [], "the mouth column is open from y 150 to 192");
});

test("a tile block reaching the left homestead edge closes the walkable strip beside it", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 26, y: 290, w: 16, h: 20 }, true);
  assert.deepEqual(row(300, 22, 47), [T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, F, F]);
});

test("a tile block set in from the left edge keeps the strip between the edge and the block open", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 30, y: 290, w: 16, h: 20 }, true);
  assert.equal(footBlocked(26, 300), false, "open strip between the left edge and the widened block");
  assert.deepEqual(row(300, 27, 29), [T, T, T]);
  assert.equal(footBlocked(49, 300), true);
  assert.equal(footBlocked(50, 300), false);
});

test("a tile block reaching the right homestead edge closes the walkable strip beside it", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 300, y: 290, w: 27, h: 20 }, true);
  assert.equal(footBlocked(296, 300), false);
  assert.deepEqual(row(300, 297, 329), Array(33).fill(T));
});

test("a tile block short of the right edge leaves one open column before the edge line", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 300, y: 290, w: 22, h: 20 }, true);
  assert.equal(footBlocked(296, 300), false);
  assert.equal(footBlocked(325, 300), true);
  assert.equal(footBlocked(326, 300), false, "gap between the widened block and the right edge line");
  assert.equal(footBlocked(327, 300), true);
});

test("a tile block reaching the meadow line closes the walkable strip above the meadow", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 100, y: 516, w: 40, h: 12 }, true);
  assert.equal(footBlocked(120, 515), false);
  assert.deepEqual(col(120, 516, 529), Array(14).fill(T));
});

test("a tile block short of the meadow line still meets the meadow line through the foot box", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 100, y: 512, w: 40, h: 12 }, true);
  assert.equal(footBlocked(120, 511), false);
  assert.deepEqual(col(120, 512, 529), Array(18).fill(T));
});

test("a tile block at the top homestead edge closes the open ground below it", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 40, y: 36, w: 16, h: 8 }, true);
  assert.deepEqual(col(48, 36, 48), [T, T, T, T, T, T, T, T, T, T, T, T, F]);
  blockRect({ x: 40, y: 36, w: 16, h: 8 }, false);
  blockRect({ x: 40, y: 30, w: 16, h: 12 }, true);
  assert.deepEqual(col(48, 36, 47), [T, T, T, T, T, T, T, T, T, T, F, F]);
});

test("a tile block across the fence mouth closes the passage through the fence", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: FENCE.x0, y: 160, w: FENCE.x1 - FENCE.x0, h: 20 }, true);
  assert.deepEqual(row(170, 176, 191), Array(16).fill(T));
  const column = col(FENCE.mouthX, 150, 192);
  assert.deepEqual(column.slice(0, 10), Array(10).fill(F), "open north of the widened block");
  assert.deepEqual(column.slice(10, 34), Array(24).fill(T), "blocked from y 160 to y 183");
  assert.deepEqual(column.slice(34), Array(9).fill(F), "open again south of the widened block");
});

test("a tile block over part of the fence mouth leaves the rest of the mouth open", () => {
  clearLayer();
  setRealm(0);
  blockRect({ x: 170, y: 160, w: 9, h: 20 }, true);
  assert.deepEqual(row(170, 176, 191), [T, T, T, T, T, T, T, F, F, F, F, F, T, T, T, T]);
});

test("unblocking a tile block in the fence mouth opens the passage again", () => {
  clearLayer();
  setRealm(0);
  const mouth = { x: FENCE.x0, y: 160, w: FENCE.x1 - FENCE.x0, h: 20 };
  blockRect(mouth, true);
  assert.equal(footBlocked(FENCE.mouthX, 170), true);
  blockRect(mouth, false);
  assert.equal(tileBlocks().length, 0);
  assert.equal(footBlocked(FENCE.mouthX, 170), false);
});

test("a tile block in the fence mouth does not change footing on other lands", () => {
  clearLayer();
  const mouth = { x: FENCE.x0, y: 160, w: FENCE.x1 - FENCE.x0, h: 20 };
  for (const wing of [-1, 1, 2] as const) {
    setRealm(wing);
    clearLayer();
    const withoutBlock = footBlocked(FENCE.mouthX, 170);
    blockRect(mouth, true);
    assert.equal(footBlocked(FENCE.mouthX, 170), withoutBlock, `wing ${wing}`);
  }
  setRealm(0);
  assert.equal(footBlocked(FENCE.mouthX, 170), true, "back on the homestead the mouth block applies");
});

test("a fence-mouth block restored from the saved tile layer closes the passage", () => {
  clearLayer();
  setRealm(0);
  const mouth = { x: FENCE.x0, y: 160, w: FENCE.x1 - FENCE.x0, h: 20 };
  stub(JSON.stringify({ stamps: [], blocks: [mouth] }));
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [mouth]);
  assert.equal(footBlocked(FENCE.mouthX, 170), true);
});
