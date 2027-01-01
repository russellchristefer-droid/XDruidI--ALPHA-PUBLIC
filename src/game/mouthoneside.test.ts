import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, paintRect, tileBlocks, tileStamps } from "./tiles.ts";

// Tile-click world: paintRect write flag and erase when a stamp straddles the
// fence mouth and only one rail block remains. A 32px stamp at x 160 covers
// x 160..192, so it straddles the mouth (FENCE.x0 179 through FENCE.x1 188).
// Paint stamps are visual only; footBlocked reads tile blocks.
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
const WEST_ONLY = pattern(15, 5, 17);
const EAST_ONLY = pattern(11, 7, 19);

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

function addWest(): Map<string, string> {
  const m = reset();
  blockRect(WEST_RAIL, true);
  return m;
}

function addEast(): Map<string, string> {
  const m = reset();
  blockRect(EAST_RAIL, true);
  return m;
}

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("with only the west rail blocked, painting the span stamps tiles that straddle the mouth and leaves the west-only gap", () => {
  addWest();
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
  paintRect(SPAN, "grass", false);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
  assert.equal(footBlocked(182.5, 170), true);
  assert.equal(footBlocked(183, 170), false);
});

test("with only the east rail blocked, painting the span stamps tiles that straddle the mouth and leaves the east-only gap", () => {
  addEast();
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
  paintRect(SPAN, "grass", false);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("erasing the mouth when only the west rail remains removes stamps that overlap it and leaves the east stamps and the west rail block", () => {
  addWest();
  paintRect(SPAN, "grass", false);
  paintRect(MOUTH, "erase", false);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
});

test("erasing the mouth when only the east rail remains removes stamps that overlap it and leaves the east stamps and the east rail block", () => {
  addEast();
  paintRect(SPAN, "grass", false);
  paintRect(MOUTH, "erase", false);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("paint with write false stays in memory until flush when only the west rail remains, and flush plus reload keeps the straddling stamps and the west rail block", () => {
  const m = addWest();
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
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
});

test("paint with write true persists the straddling stamps immediately when only the east rail remains, and reload keeps them", () => {
  const m = addEast();
  const before = stored(m);
  paintRect(SPAN, "path", true);
  const painted = stored(m);
  assert.equal(typeof painted, "string");
  assert.notEqual(painted, before);
  assert.match(painted as string, /"path"/);
  const pathStamps = SPAN_GRASS.map((s) => ({ ...s, id: "path" }));
  assert.deepEqual(tileStamps(), pathStamps);
  clearLayer();
  stub(painted as string);
  loadTileLayer();
  assert.deepEqual(tileStamps(), pathStamps);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("erase with write true when a stamp straddles the mouth and only the west rail remains persists the east stamps and keeps the west rail block", () => {
  const m = addWest();
  paintRect(SPAN, "grass", true);
  paintRect(MOUTH, "erase", true);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  const erased = stored(m);
  assert.equal(typeof erased, "string");
  clearLayer();
  stub(erased as string);
  loadTileLayer();
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);
});

test("erase with write false when a stamp straddles the mouth and only the east rail remains stays in memory until flush, and reload keeps the east stamps and the east rail block", () => {
  const m = addEast();
  paintRect(SPAN, "grass", true);
  const painted = stored(m);
  paintRect(MOUTH, "erase", false);
  assert.equal(stored(m), painted);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  flushTiles();
  const erased = stored(m);
  assert.equal(typeof erased, "string");
  assert.notEqual(erased, painted);
  clearLayer();
  stub(erased as string);
  loadTileLayer();
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("erasing the whole span when only one rail remains clears the stamps and leaves that rail block", () => {
  addWest();
  paintRect(SPAN, "grass", false);
  paintRect(SPAN, "erase", false);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(row(170), WEST_ONLY);

  addEast();
  paintRect(SPAN, "grass", false);
  paintRect(SPAN, "erase", true);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("painting and erasing a straddling stamp on another land does not change that land, and the one-rail gap is still there on return", () => {
  for (const wing of [-1, 1, 2] as const) {
    addWest();
    setRealm(wing);
    const before = row(170);
    paintRect(SPAN, "soil", false);
    paintRect(MOUTH, "erase", false);
    assert.deepEqual(row(170), before, "wing " + wing);
    assert.deepEqual(tileBlocks(), [WEST_RAIL], "wing " + wing);
    setRealm(0);
    assert.deepEqual(row(170), WEST_ONLY, "back from wing " + wing);
    assert.deepEqual(
      tileStamps(),
      [
        { x: 192, y: 128, id: "soil" },
        { x: 192, y: 160, id: "soil" },
      ],
      "back from wing " + wing,
    );
  }
});
