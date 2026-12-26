import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { footBlocked, setRealm } from "./content.ts";
import { blockRect, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: overlapping editor-blocked rects that were saved together
// stay as saved when the tile layer is loaded, and the farmer's feet stop on
// the union of those rects. A later block or unblock then replaces or removes
// every loaded block it overlaps. Tile-layer state uses an in-memory
// localStorage stub only; no real player save is read or written.

const KEY = "assay-tiles-v1";

function stub(initial?: string): Map<string, string> {
  const m = new Map<string, string>();
  if (initial !== undefined) m.set(KEY, initial);
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
  return m;
}

function clearLayer(): void {
  stub("not json");
  loadTileLayer();
}

function saved(m: Map<string, string>): unknown {
  return JSON.parse(m.get(KEY) ?? "null");
}

function loadBlocks(blocks: { x: number; y: number; w: number; h: number }[]): void {
  stub(JSON.stringify({ stamps: [], blocks }));
  loadTileLayer();
}

function row(y: number, x0: number, x1: number): boolean[] {
  const out: boolean[] = [];
  for (let x = x0; x <= x1; x++) out.push(footBlocked(x, y));
  return out;
}

function span(blocked: boolean, n: number): boolean[] {
  return Array(n).fill(blocked);
}

const T = true;
const F = false;

// Two overlapping blocks, as they can be stored: loading does not merge them.
const A = { x: 160, y: 290, w: 24, h: 20 };
const B = { x: 176, y: 290, w: 24, h: 20 };
const FAR = { x: 230, y: 290, w: 16, h: 20 };

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("overlapping blocks loaded from storage stay as saved, and the feet stop across both", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  assert.deepEqual(tileBlocks(), [A, B]);
  assert.deepEqual(row(300, 150, 210), [...span(F, 7), ...span(T, 47), ...span(F, 7)]);
  assert.equal(footBlocked(156, 300), false);
  assert.equal(footBlocked(157, 300), true, "widened left edge of the first loaded block");
  assert.equal(footBlocked(203, 300), true, "widened right edge of the second loaded block");
  assert.equal(footBlocked(204, 300), false);
});

test("the loaded overlap blocks the feet from the top of the rects through the foot box below them", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  const column: boolean[] = [];
  for (let y = 286; y <= 316; y++) column.push(footBlocked(170, y));
  assert.deepEqual(column, [F, F, F, F, ...span(T, 24), F, F, F]);
  assert.equal(footBlocked(170, 289), false);
  assert.equal(footBlocked(170, 290), true);
  assert.equal(footBlocked(170, 313), true);
  assert.equal(footBlocked(170, 314), false);
});

test("a later block that overlaps both loaded blocks replaces both, and the feet follow the new rect", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  const m = stub();
  const next = { x: 170, y: 292, w: 16, h: 16 };
  blockRect(next, true);
  assert.deepEqual(tileBlocks(), [next]);
  assert.deepEqual(saved(m), { stamps: [], blocks: [next] });
  assert.deepEqual(row(300, 150, 210), [...span(F, 17), ...span(T, 23), ...span(F, 21)]);
  assert.equal(footBlocked(166, 300), false, "ground covered only by the replaced loaded blocks is open again");
  assert.equal(footBlocked(190, 300), false);
});

test("a later block that overlaps only the left loaded block keeps the right one, with an open gap between them", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  const left = { x: 156, y: 290, w: 12, h: 20 };
  blockRect(left, true);
  assert.deepEqual(tileBlocks(), [B, left]);
  assert.deepEqual(row(300, 145, 210), [...span(F, 8), ...span(T, 19), F, ...span(T, 31), ...span(F, 7)]);
  assert.equal(footBlocked(172, 300), false, "gap between the new left block and the kept right block");
  assert.equal(footBlocked(171, 300), true);
  assert.equal(footBlocked(173, 300), true);
});

test("a later block that overlaps only the right loaded block keeps the left one", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  const right = { x: 192, y: 290, w: 16, h: 20 };
  blockRect(right, true);
  assert.deepEqual(tileBlocks(), [A, right]);
  assert.equal(footBlocked(170, 300), true, "left loaded block still stops the feet");
  assert.equal(footBlocked(188, 300), false, "gap between the kept left block and the new right block");
  assert.equal(footBlocked(200, 300), true);
});

test("loaded blocks that only touch at an edge are both kept, and re-blocking one leaves the other", () => {
  clearLayer();
  setRealm(0);
  const C = { x: 160, y: 290, w: 16, h: 20 };
  const D = { x: 176, y: 290, w: 16, h: 20 };
  loadBlocks([C, D]);
  assert.deepEqual(tileBlocks(), [C, D]);
  assert.deepEqual(row(300, 150, 205), [...span(F, 7), ...span(T, 39), ...span(F, 10)]);
  blockRect(C, true);
  assert.deepEqual(tileBlocks(), [D, C]);
  assert.equal(footBlocked(186, 300), true, "the edge-touching neighbour still stops the feet");
});

test("unblocking a rect that overlaps both loaded blocks opens that ground and leaves a separate block", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B, FAR]);
  assert.equal(tileBlocks().length, 3);
  blockRect({ x: 168, y: 294, w: 16, h: 12 }, false);
  assert.deepEqual(tileBlocks(), [FAR]);
  assert.deepEqual(row(300, 150, 255), [...span(F, 77), ...span(T, 23), ...span(F, 6)]);
  assert.equal(footBlocked(180, 300), false);
  assert.equal(footBlocked(236, 300), true, "the block that did not overlap stays");
});

test("a replacement of loaded overlapping blocks round-trips through loadTileLayer and keeps the same footing", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([A, B]);
  const next = { x: 170, y: 292, w: 16, h: 16 };
  blockRect(next, true);
  const raw = (globalThis as { localStorage: { getItem: (k: string) => string | null } }).localStorage.getItem(KEY);
  assert.equal(typeof raw, "string");
  clearLayer();
  assert.deepEqual(tileBlocks(), []);
  stub(raw as string);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [next]);
  assert.deepEqual(row(300, 150, 210), [...span(F, 17), ...span(T, 23), ...span(F, 21)]);
});

test("loaded overlapping blocks on the homestead do not change footing on other lands", () => {
  clearLayer();
  loadBlocks([A, B]);
  for (const wing of [-1, 1, 2] as const) {
    setRealm(wing);
    const withBlocks = footBlocked(170, 300);
    clearLayer();
    const without = footBlocked(170, 300);
    assert.equal(withBlocks, without, `wing ${wing}`);
    loadBlocks([A, B]);
  }
  setRealm(0);
  assert.equal(footBlocked(170, 300), true, "back on the homestead the loaded overlap applies");
});
