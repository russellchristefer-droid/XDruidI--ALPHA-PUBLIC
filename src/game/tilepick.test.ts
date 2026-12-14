import assert from "node:assert/strict";
import test from "node:test";
import { WORLD_H, WORLD_W } from "./content.ts";
import { GRID, TILE_SIZE, paintRect, pickRect, snapRect, tileStamps } from "./tiles.ts";

// Tile-click world: what one click or drag in the tile editor selects.
// Pure grid maths plus in-memory paint with write=false; no localStorage, no player saves.

test("a reversed drag snaps to the same box as a forward drag", () => {
  assert.deepEqual(snapRect({ x: 27, y: 20 }, { x: 10, y: 12 }), snapRect({ x: 10, y: 12 }, { x: 27, y: 20 }));
  assert.deepEqual(snapRect({ x: 27, y: 12 }, { x: 10, y: 20 }), { x: 8, y: 8, w: 24, h: 16 });
});

test("a single click still selects one grid cell, never an empty box", () => {
  assert.deepEqual(snapRect({ x: 12, y: 12 }, { x: 12, y: 12 }), { x: 8, y: 8, w: GRID, h: GRID });
  assert.deepEqual(snapRect({ x: 16, y: 16 }, { x: 16, y: 16 }), { x: 16, y: 16, w: GRID, h: GRID });
});

test("a drag past the world edge is clipped to the world", () => {
  const a = snapRect({ x: -10, y: -10 }, { x: 5, y: 5 });
  assert.deepEqual(a, { x: 0, y: 0, w: 8, h: 8 });
  const b = snapRect({ x: 340, y: 950 }, { x: 400, y: 1000 });
  assert.deepEqual(b, { x: 336, y: 944, w: WORLD_W - 336, h: WORLD_H - 944 });
  assert.equal(b.x + b.w, WORLD_W);
  assert.equal(b.y + b.h, WORLD_H);
});

test("tile pick snaps to the 32px tile under the click", () => {
  assert.deepEqual(pickRect("tile", { x: 40, y: 70 }), { x: 32, y: 64, w: TILE_SIZE, h: TILE_SIZE });
  assert.deepEqual(pickRect("tile", { x: -5, y: -5 }), { x: 0, y: 0, w: TILE_SIZE, h: TILE_SIZE });
});

test("tile pick at the far corner stays a whole tile inside the world", () => {
  const r = pickRect("tile", { x: WORLD_W - 1, y: WORLD_H - 1 });
  assert.equal(r.w, TILE_SIZE);
  assert.equal(r.h, TILE_SIZE);
  assert.equal(r.x, WORLD_W - TILE_SIZE);
  assert.equal(r.y + r.h <= WORLD_H, true);
  assert.equal(r.x >= 0 && r.y >= 0, true);
});

test("cell pick is one 8px cell, clamped inside the world", () => {
  assert.deepEqual(pickRect("cell", { x: 13, y: 21 }), { x: 8, y: 16, w: GRID, h: GRID });
  assert.deepEqual(pickRect("cell", { x: WORLD_W + 50, y: WORLD_H + 50 }), { x: WORLD_W - GRID, y: WORLD_H - GRID, w: GRID, h: GRID });
});

test("row pick spans the full world width; column pick the full height", () => {
  assert.deepEqual(pickRect("row", { x: 100, y: 21 }), { x: 0, y: 16, w: WORLD_W, h: GRID });
  assert.deepEqual(pickRect("row", { x: 0, y: 5000 }), { x: 0, y: WORLD_H - GRID, w: WORLD_W, h: GRID });
  assert.deepEqual(pickRect("column", { x: 13, y: 500 }), { x: 8, y: 0, w: GRID, h: WORLD_H });
  assert.deepEqual(pickRect("column", { x: -3, y: 0 }), { x: 0, y: 0, w: GRID, h: WORLD_H });
});

test("paint fills whole tiles, erase clears them, repaint replaces without duplicates", () => {
  assert.equal(typeof localStorage, "undefined");
  paintRect({ x: 0, y: 0, w: WORLD_W, h: WORLD_H }, "erase", false);
  assert.equal(tileStamps().length, 0);
  paintRect({ x: 0, y: 0, w: 64, h: 32 }, "grass", false);
  assert.deepEqual(tileStamps().map((s) => [s.x, s.y, s.id]), [[0, 0, "grass"], [32, 0, "grass"]]);
  paintRect({ x: 32, y: 0, w: 32, h: 32 }, "water", false);
  assert.deepEqual(tileStamps().map((s) => [s.x, s.y, s.id]), [[0, 0, "grass"], [32, 0, "water"]]);
  paintRect({ x: 0, y: 0, w: 8, h: 8 }, "erase", false);
  assert.deepEqual(tileStamps().map((s) => [s.x, s.y, s.id]), [[32, 0, "water"]]);
  paintRect({ x: 0, y: 0, w: WORLD_W, h: WORLD_H }, "erase", false);
  assert.equal(tileStamps().length, 0);
});

test("paint never places a stamp outside the world", () => {
  paintRect({ x: 320, y: 928, w: 100, h: 100 }, "soil", false);
  const s = tileStamps();
  assert.equal(s.length > 0, true);
  for (const t of s) {
    assert.equal(t.x >= 0 && t.x < WORLD_W && t.y >= 0 && t.y < WORLD_H, true);
  }
  paintRect({ x: 0, y: 0, w: WORLD_W, h: WORLD_H }, "erase", false);
});
