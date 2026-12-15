import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { blockRect, loadTileLayer, tileBlocks, tileStamps } from "./tiles.ts";

// Tile-click world, persistence: blocked-rect edits and tile-layer loading.
// Uses an in-memory localStorage stub only; no real player save is read or written.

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

function reset(): void {
  stub("not json");
  loadTileLayer(); // corrupt data resets module state to empty
}

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("a corrupt saved tile layer loads as empty, not as a crash", () => {
  stub(JSON.stringify({ stamps: [{ x: 0, y: 0, id: "grass" }], blocks: [{ x: 0, y: 0, w: 8, h: 8 }] }));
  loadTileLayer();
  assert.equal(tileStamps().length, 1);
  stub("{not valid json");
  assert.doesNotThrow(() => loadTileLayer());
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), []);
});

test("loading drops malformed stamps and empty or negative-size blocks", () => {
  reset();
  stub(
    JSON.stringify({
      stamps: [{ x: 32, y: 64, id: "water" }, { x: "32", y: 0, id: "grass" }, null],
      blocks: [{ x: 8, y: 8, w: 16, h: 16 }, { x: 0, y: 0, w: 0, h: 8 }, { x: 0, y: 0, w: 8, h: -8 }, null],
    }),
  );
  loadTileLayer();
  assert.deepEqual(tileStamps(), [{ x: 32, y: 64, id: "water" }]);
  assert.deepEqual(tileBlocks(), [{ x: 8, y: 8, w: 16, h: 16 }]);
});

test("loading with no saved layer or no storage keeps the current layer", () => {
  reset();
  stub();
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  stub(); // empty storage: nothing saved under the key
  loadTileLayer();
  assert.equal(tileBlocks().length, 1);
  delete (globalThis as { localStorage?: unknown }).localStorage;
  assert.doesNotThrow(() => loadTileLayer());
  assert.equal(tileBlocks().length, 1);
});

test("blocking a rect stores a copy and persists it under the tile-layer key", () => {
  reset();
  const m = stub();
  const r = { x: 16, y: 24, w: 32, h: 8 };
  blockRect(r, true);
  assert.deepEqual(tileBlocks(), [r]);
  assert.notEqual(tileBlocks()[0], r, "stored block is a copy, not the caller's object");
  const saved = JSON.parse(m.get(KEY) as string) as { blocks: unknown[]; stamps: unknown[] };
  assert.deepEqual(saved.blocks, [r]);
  assert.deepEqual(saved.stamps, []);
});

test("re-blocking an overlapping rect replaces it instead of piling up duplicates", () => {
  reset();
  stub();
  blockRect({ x: 0, y: 0, w: 16, h: 16 }, true);
  blockRect({ x: 8, y: 8, w: 16, h: 16 }, true);
  assert.deepEqual(tileBlocks(), [{ x: 8, y: 8, w: 16, h: 16 }]);
  blockRect({ x: 64, y: 64, w: 8, h: 8 }, true);
  assert.equal(tileBlocks().length, 2, "a separate rect is kept");
});

test("unblocking removes every overlapping block, adds none, and leaves the rest", () => {
  reset();
  const m = stub();
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  blockRect({ x: 100, y: 100, w: 8, h: 8 }, true);
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, false);
  assert.deepEqual(tileBlocks(), [{ x: 100, y: 100, w: 8, h: 8 }]);
  const saved = JSON.parse(m.get(KEY) as string) as { blocks: unknown[] };
  assert.deepEqual(saved.blocks, [{ x: 100, y: 100, w: 8, h: 8 }]);
});

test("a saved block round-trips through loadTileLayer", () => {
  reset();
  const m = stub();
  blockRect({ x: 40, y: 48, w: 24, h: 8 }, true);
  const raw = m.get(KEY) as string;
  reset();
  assert.deepEqual(tileBlocks(), []);
  stub(raw);
  loadTileLayer();
  assert.deepEqual(tileBlocks(), [{ x: 40, y: 48, w: 24, h: 8 }]);
});
