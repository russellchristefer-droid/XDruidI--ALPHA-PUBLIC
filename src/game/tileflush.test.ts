import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { blockRect, flushTiles, loadTileLayer, paintRect, tileBlocks, tileStamps } from "./tiles.ts";
import { WORLD_H, WORLD_W } from "./content.ts";

// Tile-click world, persistence: flushTiles (the editor Save path) and the paintRect write flag.
// Uses an in-memory localStorage stub only; no real player save is read or written.

const KEY = "assay-tiles-v1";

let sets = 0;
function stub(initial?: string): Map<string, string> {
  const m = new Map<string, string>();
  sets = 0;
  if (initial !== undefined) m.set(KEY, initial);
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => {
      sets++;
      void m.set(k, String(v));
    },
    removeItem: (k: string) => void m.delete(k),
  };
  return m;
}

function reset(): void {
  stub("not json");
  loadTileLayer(); // corrupt data resets module state to empty
}

function saved(m: Map<string, string>): { stamps: unknown[]; blocks: unknown[] } {
  return JSON.parse(m.get(KEY) as string) as { stamps: unknown[]; blocks: unknown[] };
}

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("painting with write off changes the layer in memory but writes nothing to storage", () => {
  reset();
  const m = stub();
  paintRect({ x: 0, y: 0, w: 64, h: 32 }, "grass", false);
  assert.deepEqual(tileStamps(), [{ x: 0, y: 0, id: "grass" }, { x: 32, y: 0, id: "grass" }]);
  assert.equal(m.has(KEY), false);
  assert.equal(sets, 0);
});

test("flushTiles writes the deferred painted stamps under the tile-layer key", () => {
  reset();
  const m = stub();
  paintRect({ x: 0, y: 0, w: 64, h: 32 }, "grass", false);
  flushTiles();
  assert.equal(sets, 1);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "grass" }, { x: 32, y: 0, id: "grass" }], blocks: [] });
});

test("painting with the default write flag persists at once", () => {
  reset();
  let m = stub();
  paintRect({ x: 0, y: 0, w: 64, h: 32 }, "grass", false);
  m = stub();
  paintRect({ x: 32, y: 0, w: 32, h: 32 }, "water");
  assert.equal(sets, 1);
  assert.deepEqual(saved(m).stamps, [{ x: 0, y: 0, id: "grass" }, { x: 32, y: 0, id: "water" }]);
});

test("erasing with the default write flag persists the removal", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 64, h: 32 }, "grass", false);
  paintRect({ x: 32, y: 0, w: 32, h: 32 }, "water", false);
  let m = stub();
  paintRect({ x: 0, y: 0, w: 8, h: 8 }, "erase");
  assert.equal(sets, 1);
  assert.deepEqual(tileStamps(), [{ x: 32, y: 0, id: "water" }]);
  assert.deepEqual(saved(m).stamps, [{ x: 32, y: 0, id: "water" }]);
  m = stub();
  paintRect({ x: 0, y: 0, w: WORLD_W, h: WORLD_H }, "erase", false);
  flushTiles();
  assert.deepEqual(saved(m), { stamps: [], blocks: [] });
});

test("flushTiles writes stamps and blocked rects together", () => {
  reset();
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "grass", false);
  const m = stub();
  flushTiles();
  assert.deepEqual(tileBlocks(), [{ x: 0, y: 0, w: 8, h: 8 }]);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "grass" }], blocks: [{ x: 0, y: 0, w: 8, h: 8 }] });
});

test("flushed stamps round-trip through loadTileLayer", () => {
  reset();
  paintRect({ x: 64, y: 96, w: 32, h: 32 }, "tilled", false);
  const m = stub();
  flushTiles();
  const raw = m.get(KEY) as string;
  reset();
  assert.deepEqual(tileStamps(), []);
  stub(raw);
  loadTileLayer();
  assert.deepEqual(tileStamps(), [{ x: 64, y: 96, id: "tilled" }]);
});

test("flushTiles with no storage available does not throw and keeps the layer", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "soil", false);
  delete (globalThis as { localStorage?: unknown }).localStorage;
  assert.doesNotThrow(() => flushTiles());
  assert.deepEqual(tileStamps(), [{ x: 0, y: 0, id: "soil" }]);
});

test("a paint that reaches past the bottom-right world corner keeps only the last in-world tile", () => {
  reset();
  paintRect({ x: 320, y: 928, w: 100, h: 100 }, "soil", false);
  assert.deepEqual(tileStamps(), [{ x: 320, y: 928, id: "soil" }]);
});

test("painting the whole world fills every tile column and row, including the partial last column", () => {
  reset();
  paintRect({ x: 0, y: 0, w: WORLD_W, h: WORLD_H }, "path", false);
  const s = tileStamps();
  assert.equal(s.length, Math.ceil(WORLD_W / 32) * Math.ceil(WORLD_H / 32));
  assert.equal(new Set(s.map((t) => t.x)).size, Math.ceil(WORLD_W / 32));
  assert.equal(Math.max(...s.map((t) => t.x)), 320);
  assert.equal(Math.max(...s.map((t) => t.y)), 928);
  assert.equal(new Set(s.map((t) => t.x + "," + t.y)).size, s.length, "no duplicate stamps");
});

test("a small paint inside one tile stamps that whole tile, and a second paint on it replaces the first", () => {
  reset();
  paintRect({ x: 10, y: 10, w: 4, h: 4 }, "grass", false);
  assert.deepEqual(tileStamps(), [{ x: 0, y: 0, id: "grass" }]);
  reset();
  paintRect({ x: 32, y: 0, w: 8, h: 8 }, "grass", false);
  paintRect({ x: 33, y: 1, w: 2, h: 2 }, "water", false);
  assert.deepEqual(tileStamps(), [{ x: 32, y: 0, id: "water" }]);
});
