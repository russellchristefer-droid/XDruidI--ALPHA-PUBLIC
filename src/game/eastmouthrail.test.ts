import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: the fence mouth's east column (FENCE.x1) is already blocked
// for the feet, and so are the rails beside the mouth. An editor tile block on
// that east column, or on a rail, still widens the blocked ground into the open
// mouth through the foot box. Removing the tile block reopens only the mouth,
// not the east column or the rails. Tile-layer state uses an in-memory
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

function loadBlocks(blocks: { x: number; y: number; w: number; h: number }[]): void {
  stub(JSON.stringify({ stamps: [], blocks }));
  loadTileLayer();
}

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

function span(blocked: boolean, n: number): boolean[] {
  return Array(n).fill(blocked);
}

const T = true;
const F = false;

// One-pixel block on the east mouth column, inside the fence band.
const EAST_COL = { x: FENCE.x1, y: 160, w: 1, h: 20 };
// East rail, starting just east of the mouth's east column.
const EAST_RAIL = { x: FENCE.x1 + 1, y: 155, w: 10, h: 30 };
// West rail, ending on the column just west of the mouth.
const WEST_RAIL = { x: 168, y: 155, w: 11, h: 30 };

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("without tile blocks the mouth is open, and the east mouth column and both rails are blocked", () => {
  clearLayer();
  setRealm(0);
  assert.equal(tileBlocks().length, 0);
  assert.equal(FENCE.x1, 188);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 9), ...span(T, 17)]);
  assert.deepEqual(col(FENCE.x1, 148, 194), [...span(F, 6), ...span(T, 22), ...span(F, 19)]);
  assert.deepEqual(col(FENCE.mouthX, 148, 194), span(F, 47));
  assert.deepEqual(col(FENCE.x1 - 1, 148, 194), span(F, 47));
});

test("a tile block on the east mouth column closes the three open mouth columns west of it", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_COL, true);
  assert.deepEqual(tileBlocks(), [EAST_COL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 6), ...span(T, 20)]);
  assert.equal(footBlocked(FENCE.mouthX, 170), false, "the mouth column stays open");
  assert.equal(footBlocked(185, 170), true);
  assert.equal(footBlocked(186, 170), true);
  assert.equal(footBlocked(187, 170), true);
  assert.equal(footBlocked(FENCE.x1, 170), true);
});

test("the east-column block closes those mouth columns through the fence band and the foot box below the block", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_COL, true);
  assert.deepEqual(col(187, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
  assert.deepEqual(col(185, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
  assert.deepEqual(col(FENCE.mouthX, 148, 194), span(F, 47));
  assert.deepEqual(col(FENCE.x1, 148, 194), [...span(F, 6), ...span(T, 30), ...span(F, 11)]);
});

test("unblocking the east mouth column reopens the narrowed mouth, and the east column stays blocked", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_COL, true);
  assert.equal(footBlocked(187, 170), true);
  blockRect(EAST_COL, false);
  assert.equal(tileBlocks().length, 0);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 9), ...span(T, 17)]);
  assert.deepEqual(col(187, 148, 194), span(F, 47));
  assert.deepEqual(col(FENCE.x1, 148, 194), [...span(F, 6), ...span(T, 22), ...span(F, 19)]);
});

test("a tile block on the east rail closes the two mouth columns beside the east mouth column", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_RAIL, true);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 7), ...span(T, 19)]);
  assert.equal(footBlocked(187, 170), true);
  assert.equal(footBlocked(186, 170), true);
  assert.equal(footBlocked(185, 170), false, "the mouth column further west stays open");
  assert.equal(footBlocked(FENCE.mouthX, 170), false);
  assert.deepEqual(col(187, 148, 194), [...span(F, 7), ...span(T, 34), ...span(F, 6)]);
  assert.deepEqual(col(186, 148, 194), [...span(F, 7), ...span(T, 34), ...span(F, 6)]);
});

test("unblocking the east rail leaves the east rail and the east mouth column blocked", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_RAIL, true);
  blockRect(EAST_RAIL, false);
  assert.equal(tileBlocks().length, 0);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 9), ...span(T, 17)]);
  assert.equal(footBlocked(FENCE.x1, 170), true);
  assert.equal(footBlocked(FENCE.x1 + 1, 170), true);
  assert.deepEqual(col(FENCE.x1 + 1, 148, 194), [...span(F, 6), ...span(T, 31), ...span(F, 10)]);
});

test("a tile block on the west rail closes the west side of the mouth, and unblocking reopens it", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 5), ...span(T, 17)]);
  assert.equal(footBlocked(FENCE.x0, 170), true);
  assert.equal(footBlocked(FENCE.mouthX, 170), false, "the mouth column stays open");
  assert.deepEqual(col(FENCE.x0, 148, 194), [...span(F, 7), ...span(T, 34), ...span(F, 6)]);
  blockRect(WEST_RAIL, false);
  assert.equal(tileBlocks().length, 0);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 9), ...span(T, 17)]);
  assert.equal(footBlocked(FENCE.x0 - 1, 170), true, "the west rail stays blocked");
  assert.deepEqual(col(FENCE.x0 - 1, 148, 194), [...span(F, 7), ...span(T, 30), ...span(F, 10)]);
});

test("an east-column block restored from the saved tile layer narrows the mouth the same way", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([EAST_COL]);
  assert.deepEqual(tileBlocks(), [EAST_COL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 6), ...span(T, 20)]);
  assert.deepEqual(col(187, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
  assert.equal(footBlocked(FENCE.mouthX, 170), false);
});

test("an east-column block flushed and loaded again keeps the same footing", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_COL, true);
  flushTiles();
  const raw = (globalThis as { localStorage: { getItem: (k: string) => string | null } }).localStorage.getItem(KEY);
  assert.equal(typeof raw, "string");
  clearLayer();
  assert.deepEqual(tileBlocks(), []);
  stub(raw as string);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [EAST_COL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 6), ...span(T, 20)]);
  assert.equal(footBlocked(187, 170), true);
  assert.equal(footBlocked(FENCE.x1, 170), true);
});

test("an east-column tile block on the homestead does not change footing on other lands", () => {
  clearLayer();
  for (const wing of [-1, 1, 2] as const) {
    setRealm(wing);
    clearLayer();
    const before = [footBlocked(FENCE.x1, 170), footBlocked(187, 170), footBlocked(FENCE.mouthX, 170)];
    blockRect(EAST_COL, true);
    const after = [footBlocked(FENCE.x1, 170), footBlocked(187, 170), footBlocked(FENCE.mouthX, 170)];
    assert.deepEqual(after, before, `wing ${wing}`);
  }
  setRealm(0);
  assert.equal(footBlocked(187, 170), true, "back on the homestead the east-column block narrows the mouth");
});
