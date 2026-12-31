import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, paintRect, tileBlocks, tileStamps } from "./tiles.ts";

// Tile-click world: painting and erasing tiles across the fence mouth while
// tile blocks sit on both the west rail and the east rail. Paint stamps are
// visual only; footBlocked reads tile blocks, so the 3-column center gap
// (183, 184, 185) must stay open through paint and erase.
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

function pattern(west: number, open: number, east: number): boolean[] {
  return [...Array(west).fill(true), ...Array(open).fill(false), ...Array(east).fill(true)];
}

const WEST_RAIL = { x: 168, y: 155, w: 11, h: 30 };
const EAST_RAIL = { x: FENCE.x1 + 1, y: 155, w: 10, h: 30 };
const MOUTH = { x: FENCE.x0, y: 155, w: FENCE.x1 - FENCE.x0 + 1, h: 30 };
const SPAN = { x: WEST_RAIL.x, y: 155, w: EAST_RAIL.x + EAST_RAIL.w - WEST_RAIL.x, h: 30 };
const FULL = pattern(11, 9, 17);
const BOTH = pattern(15, 3, 19);

const MOUTH_PATH = [
  { x: 160, y: 128, id: "path" },
  { x: 160, y: 160, id: "path" },
];
const SPAN_GRASS = [
  { x: 160, y: 128, id: "grass" },
  { x: 192, y: 128, id: "grass" },
  { x: 160, y: 160, id: "grass" },
  { x: 192, y: 160, id: "grass" },
];
const EAST_GRASS = [
  { x: 192, y: 128, id: "grass" },
  { x: 192, y: 160, id: "grass" },
];

function stored(m: Map<string, string>): string | undefined {
  return m.get(KEY);
}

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

test("painting the fence mouth leaves both rail blocks and the three-column center gap", () => {
  addBoth();
  assert.deepEqual(row(170), BOTH);
  paintRect(MOUTH, "path", false);
  assert.deepEqual(tileStamps(), MOUTH_PATH);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
  const open: number[] = [];
  for (let x = FENCE.x0; x <= FENCE.x1; x++) if (!footBlocked(x, 170)) open.push(x);
  assert.deepEqual(open, [183, FENCE.mouthX, 185]);
});

test("painting across both rails and the mouth stamps the covering tiles and does not change the gap", () => {
  addBoth();
  paintRect(SPAN, "grass", false);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
  assert.equal(footBlocked(182.5, 170), true);
  assert.equal(footBlocked(183, 170), false);
  assert.equal(footBlocked(185, 170), false);
  assert.equal(footBlocked(185.5, 170), true);
});

test("erasing the mouth removes stamps that overlap it and leaves the east stamps and both rail blocks", () => {
  addBoth();
  paintRect(SPAN, "grass", false);
  paintRect(MOUTH, "erase", false);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("erasing the whole span clears the stamps and leaves both rail blocks and the center gap", () => {
  addBoth();
  paintRect(SPAN, "grass", false);
  paintRect(SPAN, "erase", false);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("repainting the span replaces the stamps without duplicates and keeps both rail blocks", () => {
  addBoth();
  paintRect(SPAN, "grass", false);
  paintRect(SPAN, "path", false);
  assert.deepEqual(tileStamps(), [
    { x: 160, y: 128, id: "path" },
    { x: 192, y: 128, id: "path" },
    { x: 160, y: 160, id: "path" },
    { x: 192, y: 160, id: "path" },
  ]);
  assert.equal(tileStamps().length, 4);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("a small erase over the west rail clears the stamps that overlap it and does not unblock the rail", () => {
  addBoth();
  paintRect(SPAN, "water", false);
  paintRect({ x: 168, y: 155, w: 8, h: 8 }, "erase", false);
  assert.deepEqual(tileStamps(), [
    { x: 192, y: 128, id: "water" },
    { x: 192, y: 160, id: "water" },
  ]);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("paint with write false stays in memory until flush, and flush plus reload keeps the stamps and both rail blocks", () => {
  const m = addBoth();
  const before = stored(m);
  paintRect(SPAN, "grass", false);
  assert.equal(stored(m), before);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  flushTiles();
  const raw = stored(m);
  assert.equal(typeof raw, "string");
  assert.notEqual(raw, before);
  clearLayer();
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
  stub(raw as string);
  loadTileLayer();
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("erase with write true persists empty stamps and keeps both rail blocks", () => {
  const m = addBoth();
  paintRect(MOUTH, "tilled", true);
  assert.deepEqual(tileStamps(), [
    { x: 160, y: 128, id: "tilled" },
    { x: 160, y: 160, id: "tilled" },
  ]);
  const painted = stored(m);
  assert.equal(typeof painted, "string");
  assert.match(painted as string, /"tilled"/);
  paintRect(MOUTH, "erase", true);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  const erased = stored(m);
  assert.equal(typeof erased, "string");
  clearLayer();
  stub(erased as string);
  loadTileLayer();
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL]);
  assert.deepEqual(row(170), BOTH);
});

test("painting and erasing on another land does not change that land, and the homestead gap is still there on return", () => {
  for (const wing of [-1, 1, 2] as const) {
    addBoth();
    setRealm(wing);
    const before = row(170);
    paintRect(SPAN, "soil", false);
    paintRect(MOUTH, "erase", false);
    assert.deepEqual(row(170), before, "wing " + wing);
    assert.deepEqual(tileBlocks(), [WEST_RAIL, EAST_RAIL], "wing " + wing);
    assert.deepEqual(
      tileStamps(),
      [
        { x: 192, y: 128, id: "soil" },
        { x: 192, y: 160, id: "soil" },
      ],
      "wing " + wing,
    );
    setRealm(0);
    assert.deepEqual(row(170), BOTH, "back from wing " + wing);
  }
});

test("unblocking a rail after painting still reopens only that side", () => {
  addBoth();
  paintRect(SPAN, "grass", false);
  blockRect(WEST_RAIL, false);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), pattern(11, 7, 19));
  blockRect(EAST_RAIL, false);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});
