import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: tile blocks placed on both the west rail and the east mouth
// column (FENCE.x1) pinch the 9-column fence mouth from both sides down to two
// open columns (183 and FENCE.mouthX = 184). Unblocking one side reopens only
// that side. A single spanning block covering both replaces the two separate
// blocks and closes the whole mouth, including FENCE.mouthX. Tile-layer state
// uses an in-memory localStorage stub only; no real player save is read or
// written.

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
// West rail, ending on the column just west of the mouth.
const WEST_RAIL = { x: 168, y: 155, w: 11, h: 30 };
// Single block spanning from the west rail across the mouth onto the east mouth column.
const SPAN_BOTH = { x: 168, y: 160, w: FENCE.x1 - 168 + 1, h: 20 };

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("separate tile blocks on the west rail and the east mouth column pinch the mouth down to two open columns", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_COL]);
  // 168..182 blocked (15), 183..184 open (2), 185..204 blocked (20)
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 2), ...span(T, 20)]);
  assert.equal(footBlocked(182, 170), true, "west-rail block closes up to x=182");
  assert.equal(footBlocked(183, 170), false, "x=183 stays open between the two blocks");
  assert.equal(footBlocked(FENCE.mouthX, 170), false, "mouthX=184 stays open between the two blocks");
  assert.equal(footBlocked(185, 170), true, "east-column block closes from x=185");
});

test("when both blocks are active, each pinched side keeps its own vertical blocked band while the two middle columns stay clear", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  // West side (y: 155..185 -> footBlocked y: 155..188, 34 rows)
  assert.deepEqual(col(FENCE.x0, 148, 194), [...span(F, 7), ...span(T, 34), ...span(F, 6)]);
  // East side (y: 160..180 -> footBlocked y: 160..183, 24 rows)
  assert.deepEqual(col(187, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
  // Middle two columns remain open across the whole band
  assert.deepEqual(col(183, 148, 194), span(F, 47));
  assert.deepEqual(col(FENCE.mouthX, 148, 194), span(F, 47));
});

test("unblocking the west rail alone reopens only the west side and keeps the east-column block active", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  blockRect(WEST_RAIL, false);
  assert.deepEqual(tileBlocks(), [EAST_COL]);
  // 168..178 blocked (11), 179..184 open (6), 185..204 blocked (20)
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 6), ...span(T, 20)]);
  assert.equal(footBlocked(FENCE.x0, 170), false);
  assert.equal(footBlocked(185, 170), true);
  assert.equal(footBlocked(FENCE.x0 - 1, 170), true, "the underlying west rail stays blocked");
});

test("unblocking the east mouth column alone reopens only the east side and keeps the west-rail block active", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  blockRect(EAST_COL, false);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  // 168..182 blocked (15), 183..187 open (5), 188..204 blocked (17)
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 5), ...span(T, 17)]);
  assert.equal(footBlocked(182, 170), true);
  assert.equal(footBlocked(187, 170), false);
  assert.equal(footBlocked(FENCE.x1, 170), true, "the underlying east mouth column stays blocked");
});

test("a single block spanning both the west rail and the east mouth column replaces both separate blocks and closes the entire mouth", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  blockRect(SPAN_BOTH, true);
  assert.deepEqual(tileBlocks(), [SPAN_BOTH]);
  assert.deepEqual(row(170, 168, 204), span(T, 37));
  assert.equal(footBlocked(183, 170), true);
  assert.equal(footBlocked(FENCE.mouthX, 170), true);
  assert.deepEqual(col(FENCE.mouthX, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
});

test("unblocking the spanning block reopens all nine mouth columns while leaving both rails and FENCE.x1 blocked", () => {
  clearLayer();
  setRealm(0);
  blockRect(SPAN_BOTH, true);
  assert.equal(footBlocked(FENCE.mouthX, 170), true);
  blockRect(SPAN_BOTH, false);
  assert.equal(tileBlocks().length, 0);
  assert.deepEqual(row(170, 168, 204), [...span(T, 11), ...span(F, 9), ...span(T, 17)]);
  assert.equal(footBlocked(FENCE.x0 - 1, 170), true);
  assert.equal(footBlocked(FENCE.x1, 170), true);
  assert.deepEqual(col(FENCE.mouthX, 148, 194), span(F, 47));
});

test("adding the west rail and east mouth column in reverse order yields the same pinched mouth", () => {
  clearLayer();
  setRealm(0);
  blockRect(EAST_COL, true);
  blockRect(WEST_RAIL, true);
  assert.deepEqual(tileBlocks(), [EAST_COL, WEST_RAIL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 2), ...span(T, 20)]);
});

test("loading both west-rail and east-column blocks from saved JSON restores the two-column pinch", () => {
  clearLayer();
  setRealm(0);
  loadBlocks([WEST_RAIL, EAST_COL]);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_COL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 2), ...span(T, 20)]);
  assert.deepEqual(col(FENCE.x0, 148, 194), [...span(F, 7), ...span(T, 34), ...span(F, 6)]);
  assert.deepEqual(col(187, 148, 194), [...span(F, 12), ...span(T, 24), ...span(F, 11)]);
});

test("flushing and reloading both blocks preserves the two-column pinch across a reload", () => {
  clearLayer();
  setRealm(0);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_COL, true);
  flushTiles();
  const raw = (globalThis as { localStorage: { getItem: (k: string) => string | null } }).localStorage.getItem(KEY);
  assert.equal(typeof raw, "string");
  clearLayer();
  assert.deepEqual(tileBlocks(), []);
  stub(raw as string);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_COL]);
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 2), ...span(T, 20)]);
  assert.equal(footBlocked(183, 170), false);
  assert.equal(footBlocked(FENCE.mouthX, 170), false);
});

test("west-rail and east-column blocks together on the homestead do not change footing on other lands", () => {
  clearLayer();
  for (const wing of [-1, 1, 2] as const) {
    setRealm(wing);
    clearLayer();
    const before = [footBlocked(FENCE.x0, 170), footBlocked(183, 170), footBlocked(FENCE.mouthX, 170), footBlocked(187, 170)];
    blockRect(WEST_RAIL, true);
    blockRect(EAST_COL, true);
    const after = [footBlocked(FENCE.x0, 170), footBlocked(183, 170), footBlocked(FENCE.mouthX, 170), footBlocked(187, 170)];
    assert.deepEqual(after, before, `wing ${wing}`);
  }
  setRealm(0);
  assert.deepEqual(row(170, 168, 204), [...span(T, 15), ...span(F, 2), ...span(T, 20)]);
});
