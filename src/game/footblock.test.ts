import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { footBlocked, realmNow, setRealm } from "./content.ts";
import { blockRect, loadTileLayer, tileBlocks } from "./tiles.ts";

// Tile-click world: an editor-blocked tile rect on the homestead must stop the
// farmer's feet, and must not leak into other lands. Tile-layer state is reset
// through an in-memory localStorage stub only; no real player save is read or written.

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

// Open homestead ground in the meadow-side yard; the block sits around it.
const BLOCK = { x: 170, y: 290, w: 20, h: 20 };
const CENTRE: [number, number] = [180, 300];

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("open homestead ground is walkable before any tile is blocked", () => {
  clearLayer();
  setRealm(0);
  assert.equal(realmNow(), 0);
  assert.equal(tileBlocks().length, 0);
  assert.equal(footBlocked(...CENTRE), false);
});

test("a blocked tile rect stops the farmer's feet inside it", () => {
  clearLayer();
  setRealm(0);
  blockRect(BLOCK, true);
  assert.equal(footBlocked(...CENTRE), true);
  assert.equal(footBlocked(175, 295), true);
  assert.equal(footBlocked(185, 305), true);
});

test("the blocked area is widened by the foot box and no further", () => {
  clearLayer();
  setRealm(0);
  blockRect(BLOCK, true);
  // foot box is x-4..x+4, y-4..y+1 around the feet
  assert.equal(footBlocked(167, 300), true);
  assert.equal(footBlocked(166, 300), false);
  assert.equal(footBlocked(193, 300), true);
  assert.equal(footBlocked(194, 300), false);
  assert.equal(footBlocked(180, 290), true);
  assert.equal(footBlocked(180, 289), false);
  assert.equal(footBlocked(180, 313), true);
  assert.equal(footBlocked(180, 314), false);
});

test("unblocking the rect lets the farmer walk there again", () => {
  clearLayer();
  setRealm(0);
  blockRect(BLOCK, true);
  assert.equal(footBlocked(...CENTRE), true);
  blockRect(BLOCK, false);
  assert.equal(tileBlocks().length, 0);
  assert.equal(footBlocked(...CENTRE), false);
});

test("homestead tile blocks do not change footing on other lands", () => {
  clearLayer();
  blockRect(BLOCK, true);
  for (const wing of [-1, 1, 2, 3, 5, 11, 19] as const) {
    setRealm(wing);
    assert.equal(realmNow(), wing);
    const withBlock = footBlocked(...CENTRE);
    blockRect(BLOCK, false);
    const withoutBlock = footBlocked(...CENTRE);
    blockRect(BLOCK, true);
    assert.equal(withBlock, withoutBlock, `wing ${wing}`);
  }
});

test("returning to the homestead applies the tile block again", () => {
  clearLayer();
  blockRect(BLOCK, true);
  setRealm(1);
  setRealm(0);
  assert.equal(realmNow(), 0);
  assert.equal(footBlocked(...CENTRE), true);
});

test("a blocked rect restored from the saved tile layer stops the feet", () => {
  clearLayer();
  setRealm(0);
  stub(JSON.stringify({ stamps: [], blocks: [BLOCK] }));
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [BLOCK]);
  assert.equal(footBlocked(...CENTRE), true);
});

test("a corrupt saved tile layer leaves no phantom blocked ground", () => {
  setRealm(0);
  stub(JSON.stringify({ stamps: [], blocks: [BLOCK] }));
  loadTileLayer();
  assert.equal(footBlocked(...CENTRE), true);
  stub("{broken");
  loadTileLayer();
  assert.deepEqual(tileBlocks(), []);
  assert.equal(footBlocked(...CENTRE), false);
});
