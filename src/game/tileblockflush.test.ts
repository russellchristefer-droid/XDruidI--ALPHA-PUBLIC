import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { blockRect, flushTiles, loadTileLayer, paintRect, tileBlocks, tileStamps } from "./tiles.ts";

// Tile-click world, persistence: blockRect and unblock after flushTiles, including overlapping blocks.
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

test("blocking a rect after flushTiles keeps the flushed stamps and saves the block with them", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "grass", false);
  let m = stub();
  flushTiles();
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "grass" }], blocks: [] });
  m = stub();
  blockRect({ x: 64, y: 64, w: 16, h: 16 }, true);
  assert.equal(sets, 1);
  assert.deepEqual(tileStamps(), [{ x: 0, y: 0, id: "grass" }]);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "grass" }], blocks: [{ x: 64, y: 64, w: 16, h: 16 }] });
});

test("blocking a rect before flushTiles already writes the deferred painted stamps", () => {
  reset();
  paintRect({ x: 32, y: 0, w: 32, h: 32 }, "soil", false);
  const m = stub();
  assert.equal(m.has(KEY), false);
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  assert.equal(sets, 1);
  assert.deepEqual(saved(m), { stamps: [{ x: 32, y: 0, id: "soil" }], blocks: [{ x: 0, y: 0, w: 8, h: 8 }] });
});

test("after flushTiles, blocking an overlapping rect replaces the earlier block in storage", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "path", false);
  flushTiles();
  blockRect({ x: 0, y: 0, w: 16, h: 16 }, true);
  const m = stub();
  blockRect({ x: 8, y: 8, w: 16, h: 16 }, true);
  assert.equal(sets, 1);
  assert.deepEqual(tileBlocks(), [{ x: 8, y: 8, w: 16, h: 16 }]);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "path" }], blocks: [{ x: 8, y: 8, w: 16, h: 16 }] });
});

test("after flushTiles, a block that only touches the edge of another block is kept beside it", () => {
  reset();
  flushTiles();
  blockRect({ x: 0, y: 0, w: 16, h: 16 }, true);
  const m = stub();
  blockRect({ x: 16, y: 0, w: 16, h: 16 }, true);
  assert.deepEqual(tileBlocks(), [
    { x: 0, y: 0, w: 16, h: 16 },
    { x: 16, y: 0, w: 16, h: 16 },
  ]);
  assert.deepEqual(saved(m).blocks, [
    { x: 0, y: 0, w: 16, h: 16 },
    { x: 16, y: 0, w: 16, h: 16 },
  ]);
});

test("after flushTiles, unblocking removes the overlapping block from storage and keeps the rest", () => {
  reset();
  paintRect({ x: 64, y: 96, w: 32, h: 32 }, "tilled", false);
  flushTiles();
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, true);
  blockRect({ x: 100, y: 100, w: 8, h: 8 }, true);
  const m = stub();
  blockRect({ x: 0, y: 0, w: 8, h: 8 }, false);
  assert.equal(sets, 1);
  assert.deepEqual(tileBlocks(), [{ x: 100, y: 100, w: 8, h: 8 }]);
  assert.deepEqual(saved(m), { stamps: [{ x: 64, y: 96, id: "tilled" }], blocks: [{ x: 100, y: 100, w: 8, h: 8 }] });
});

test("unblocking removes every overlapping block that was loaded from storage, and adds none", () => {
  reset();
  stub(
    JSON.stringify({
      stamps: [{ x: 0, y: 0, id: "water" }],
      blocks: [
        { x: 0, y: 0, w: 16, h: 16 },
        { x: 8, y: 8, w: 16, h: 16 },
        { x: 80, y: 80, w: 8, h: 8 },
      ],
    }),
  );
  loadTileLayer();
  assert.equal(tileBlocks().length, 3, "loading keeps overlapping blocks as saved");
  const m = stub();
  blockRect({ x: 4, y: 4, w: 16, h: 16 }, false);
  assert.deepEqual(tileBlocks(), [{ x: 80, y: 80, w: 8, h: 8 }]);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "water" }], blocks: [{ x: 80, y: 80, w: 8, h: 8 }] });
});

test("unblocking a rect that overlaps nothing writes the unchanged blocks and stamps", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "grass", false);
  flushTiles();
  blockRect({ x: 40, y: 40, w: 8, h: 8 }, true);
  const m = stub();
  blockRect({ x: 200, y: 200, w: 8, h: 8 }, false);
  assert.equal(sets, 1);
  assert.deepEqual(saved(m), { stamps: [{ x: 0, y: 0, id: "grass" }], blocks: [{ x: 40, y: 40, w: 8, h: 8 }] });
});

test("blocks saved after flushTiles, an overlapping replace and an unblock round-trip through loadTileLayer", () => {
  reset();
  paintRect({ x: 0, y: 32, w: 32, h: 32 }, "soil", false);
  flushTiles();
  blockRect({ x: 0, y: 0, w: 16, h: 16 }, true);
  blockRect({ x: 8, y: 8, w: 16, h: 16 }, true);
  blockRect({ x: 120, y: 120, w: 8, h: 8 }, true);
  blockRect({ x: 120, y: 120, w: 8, h: 8 }, false);
  const m = stub();
  flushTiles();
  const raw = m.get(KEY) as string;
  reset();
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(tileStamps(), []);
  stub(raw);
  loadTileLayer();
  assert.deepEqual(tileStamps(), [{ x: 0, y: 32, id: "soil" }]);
  assert.deepEqual(tileBlocks(), [{ x: 8, y: 8, w: 16, h: 16 }]);
});

test("blocking and unblocking with no storage available do not throw and keep the layer in memory", () => {
  reset();
  paintRect({ x: 0, y: 0, w: 32, h: 32 }, "grass", false);
  flushTiles();
  delete (globalThis as { localStorage?: unknown }).localStorage;
  assert.doesNotThrow(() => blockRect({ x: 0, y: 0, w: 8, h: 8 }, true));
  assert.deepEqual(tileBlocks(), [{ x: 0, y: 0, w: 8, h: 8 }]);
  assert.doesNotThrow(() => blockRect({ x: 0, y: 0, w: 8, h: 8 }, false));
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(tileStamps(), [{ x: 0, y: 0, id: "grass" }]);
});
