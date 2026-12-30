import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: tile blocks placed together on the west rail and the east
// rail narrow the 9-column fence mouth to a 3-column center gap (183, 184, 185).
// Tile-layer state uses an in-memory localStorage stub only; no real player
// save is read or written.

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

function row(y: number): boolean[] {
  const out: boolean[] = [];
  for (let x = 168; x <= 204; x++) out.push(footBlocked(x, y));
  return out;
}

function col(x: number): boolean[] {
  const out: boolean[] = [];
  for (let y = 148; y <= 194; y++) out.push(footBlocked(x, y));
  return out;
}

function pattern(west: number, open: number, east: number): boolean[] {
  return [...Array(west).fill(true), ...Array(open).fill(false), ...Array(east).fill(true)];
}

const WEST_RAIL = { x: 168, y: 155, w: 11, h: 30 };
const EAST_RAIL = { x: FENCE.x1 + 1, y: 155, w: 10, h: 30 };
const FULL = pattern(11, 9, 17);
const BOTH = pattern(15, 3, 19);
const WEST_ONLY = pattern(15, 5, 17);
const EAST_ONLY = pattern(11, 7, 19);

function reset(): Map<string, string> {
  clearLayer();
  setRealm(0);
  return stub();
}

function addBoth(): Map<string, string> {
  const m = reset();
  blockRect(WEST_RAIL, true);
  blockRect(EAST_RAIL, true);
  return m;
}

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("tile blocks on both rails leave a three-column center gap", () => {
  reset();
  assert.deepEqual(row(170), FULL);
  blockRect(WEST_RAIL, true);
  blockRect(EAST_RAIL, true);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
  const open: number[] = [];
  for (let x = FENCE.x0; x <= FENCE.x1; x++) if (!footBlocked(x, 170)) open.push(x);
  assert.deepEqual(open, [183, FENCE.mouthX, 185]);
});

test("the center gap stays open through every row around the fence while both sides stay narrowed", () => {
  addBoth();
  for (const x of [183, FENCE.mouthX, 185])
    assert.deepEqual(col(x), Array(47).fill(false), "x=" + x);
  for (const x of [179, 182, 186, 187]) {
    assert.deepEqual(
      col(x),
      [...Array(7).fill(false), ...Array(34).fill(true), ...Array(6).fill(false)],
      "x=" + x,
    );
  }
});

test("the center gap edges are exact at half-pixel positions", () => {
  addBoth();
  assert.equal(footBlocked(182.5, 170), true);
  assert.equal(footBlocked(183, 170), false);
  assert.equal(footBlocked(183.5, 170), false);
  assert.equal(footBlocked(185, 170), false);
  assert.equal(footBlocked(185.5, 170), true);
  for (const x of [182, 186]) {
    assert.equal(footBlocked(x, 154), false);
    assert.equal(footBlocked(x, 154.5), true);
    assert.equal(footBlocked(x, 155), true);
    assert.equal(footBlocked(x, 188.5), true);
    assert.equal(footBlocked(x, 189), false);
  }
});

test("adding the rail blocks in reverse order leaves the same center gap", () => {
  reset();
  blockRect(EAST_RAIL, true);
  blockRect(WEST_RAIL, true);
  assert.deepEqual(tileBlocks(), [EAST_RAIL, WEST_RAIL]);
  assert.deepEqual(row(170), BOTH);
  blockRect(EAST_RAIL, true);
  assert.equal(tileBlocks().length, 2, "repeating a rail block does not duplicate it");
  assert.deepEqual(row(170), BOTH);
});

test("unblocking either rail reopens only that side, and unblocking the other restores nine open columns", () => {
  addBoth();
  blockRect(WEST_RAIL, false);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
  blockRect(EAST_RAIL, false);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);

  addBoth();
  blockRect(EAST_RAIL, false);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
  blockRect(WEST_RAIL, false);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
  assert.equal(footBlocked(FENCE.x0 - 1, 170), true, "the underlying west rail stays blocked");
  assert.equal(footBlocked(FENCE.x1 + 1, 170), true, "the underlying east rail stays blocked");
});

test("clearing the center gap leaves both rail blocks in place", () => {
  addBoth();
  blockRect({ x: FENCE.x0, y: 155, w: FENCE.x1 - FENCE.x0 + 1, h: 30 }, false);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("staggered rail blocks narrow each side over its own rows", () => {
  reset();
  const lowerEast = { x: FENCE.x1 + 1, y: 165, w: 10, h: 10 };
  blockRect(WEST_RAIL, true);
  blockRect(lowerEast, true);
  const mouth = (y: number): boolean[] => row(y).slice(FENCE.x0 - 168, FENCE.x1 - 168);
  const westMouth = [true, true, true, true, false, false, false, false, false];
  const bothMouth = [true, true, true, true, false, false, false, true, true];
  assert.deepEqual(row(164), WEST_ONLY);
  assert.deepEqual(row(165), BOTH);
  // The fence itself blocks FENCE.x1 only up to y=175; the tile blocks still
  // narrow the same mouth columns after that.
  assert.equal(footBlocked(FENCE.x1, 175), true);
  assert.equal(footBlocked(FENCE.x1, 178), true);
  assert.equal(footBlocked(FENCE.x1, 179), false);
  assert.deepEqual(mouth(178), bothMouth);
  assert.deepEqual(mouth(179), westMouth);
});

test("a center block closes the remaining gap and removing it restores the two rail blocks' gap", () => {
  addBoth();
  const center = { x: FENCE.mouthX, y: 160, w: 1, h: 20 };
  blockRect(center, true);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL, center]);
  assert.deepEqual(row(170), Array(37).fill(true));
  blockRect(center, false);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);

  const spanning = { x: WEST_RAIL.x, y: 155, w: EAST_RAIL.x + EAST_RAIL.w - WEST_RAIL.x, h: 30 };
  blockRect(spanning, true);
  assert.deepEqual(tileBlocks(), [spanning]);
  assert.deepEqual(row(170), Array(37).fill(true));
  blockRect(spanning, false);
  assert.deepEqual(row(170), FULL);
});

test("both rail blocks and the center gap survive flushing and reloading the tile layer", () => {
  addBoth();
  flushTiles();
  const raw = (
    globalThis as { localStorage: { getItem: (k: string) => string | null } }
  ).localStorage.getItem(KEY);
  assert.equal(typeof raw, "string");
  clearLayer();
  assert.deepEqual(row(170), FULL);
  stub(raw as string);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);

  blockRect(WEST_RAIL, false);
  const remaining = (
    globalThis as { localStorage: { getItem: (k: string) => string | null } }
  ).localStorage.getItem(KEY);
  assert.equal(typeof remaining, "string");
  clearLayer();
  stub(remaining as string);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("rail blocks on both sides affect only the homestead and remain after visiting other lands", () => {
  for (const wing of [-1, 1, 2] as const) {
    reset();
    setRealm(wing);
    const before = row(170);
    blockRect(WEST_RAIL, true);
    blockRect(EAST_RAIL, true);
    assert.deepEqual(row(170), before, "wing " + wing);
    setRealm(0);
    assert.deepEqual(row(170), BOTH, "back from wing " + wing);
  }
});
