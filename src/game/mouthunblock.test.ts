import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { FENCE, footBlocked, setRealm } from "./content.ts";
import { blockRect, flushTiles, loadTileLayer, paintRect, tileBlocks, tileStamps } from "./tiles.ts";

// Tile-click world: unblock the remaining rail after a straddling stamp is
// painted, and check that the stamps stay while footing returns to the
// unblocked mouth, including reload after flush. A 32px stamp at x 160 covers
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

function reload(raw: string): void {
  clearLayer();
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), []);
  stub(raw);
  loadTileLayer();
}

afterEach(() => {
  clearLayer();
  setRealm(0);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test("with only the west rail blocked, unblocking that rail after a straddling stamp is painted keeps the stamps and returns footing to the unblocked mouth", () => {
  addWest();
  paintRect(SPAN, "grass", false);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), WEST_ONLY);
  blockRect(WEST_RAIL, false);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), FULL);
  assert.equal(footBlocked(182.5, 170), false);
  assert.equal(footBlocked(183, 170), false);
});

test("with only the east rail blocked, unblocking that rail after a straddling stamp is painted keeps the stamps and returns footing to the unblocked mouth", () => {
  addEast();
  paintRect(SPAN, "grass", false);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), EAST_ONLY);
  blockRect(EAST_RAIL, false);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), FULL);
});

test("re-blocking the west rail after it was unblocked restores the west-only gap and leaves the straddling stamps", () => {
  addWest();
  paintRect(SPAN, "grass", false);
  blockRect(WEST_RAIL, false);
  assert.deepEqual(row(170), FULL);
  blockRect(WEST_RAIL, true);
  assert.deepEqual(tileBlocks(), [WEST_RAIL]);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), WEST_ONLY);
});

test("re-blocking the east rail after it was unblocked restores the east-only gap and leaves the straddling stamps", () => {
  addEast();
  paintRect(SPAN, "grass", false);
  blockRect(EAST_RAIL, false);
  assert.deepEqual(row(170), FULL);
  blockRect(EAST_RAIL, true);
  assert.deepEqual(tileBlocks(), [EAST_RAIL]);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(row(170), EAST_ONLY);
});

test("paint with write false, then unblocking the west rail, persists the stamps with the rail removed, and reload keeps the stamps and the unblocked mouth", () => {
  const m = addWest();
  paintRect(SPAN, "grass", false);
  const before = stored(m);
  blockRect(WEST_RAIL, false);
  const after = stored(m);
  assert.equal(typeof after, "string");
  assert.notEqual(after, before);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), []);
  reload(after as string);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});

test("paint with write true, then unblocking the east rail, and reload keeps the stamps and the unblocked mouth", () => {
  const m = addEast();
  paintRect(SPAN, "path", true);
  blockRect(EAST_RAIL, false);
  const pathStamps = SPAN_GRASS.map((s) => ({ ...s, id: "path" }));
  assert.deepEqual(tileStamps(), pathStamps);
  assert.deepEqual(tileBlocks(), []);
  const raw = stored(m);
  assert.equal(typeof raw, "string");
  reload(raw as string);
  assert.deepEqual(tileStamps(), pathStamps);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});

test("after unblocking the west rail, flush plus reload keeps the straddling stamps and the unblocked mouth", () => {
  const m = addWest();
  paintRect(SPAN, "grass", false);
  blockRect(WEST_RAIL, false);
  flushTiles();
  const raw = stored(m);
  assert.equal(typeof raw, "string");
  reload(raw as string);
  assert.deepEqual(tileStamps(), SPAN_GRASS);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});

test("erasing the mouth after the remaining west rail is unblocked removes stamps that overlap it and leaves the east stamps and the open mouth", () => {
  addWest();
  paintRect(SPAN, "grass", false);
  blockRect(WEST_RAIL, false);
  paintRect(MOUTH, "erase", false);
  assert.deepEqual(tileStamps(), EAST_GRASS);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});

test("erasing the whole span after the remaining east rail is unblocked clears the stamps, and flush plus reload keeps the empty stamps and the open mouth", () => {
  const m = addEast();
  paintRect(SPAN, "grass", true);
  blockRect(EAST_RAIL, false);
  paintRect(SPAN, "erase", false);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), []);
  flushTiles();
  const raw = stored(m);
  assert.equal(typeof raw, "string");
  reload(raw as string);
  assert.deepEqual(tileStamps(), []);
  assert.deepEqual(tileBlocks(), []);
  assert.deepEqual(row(170), FULL);
});

test("unblocking the remaining west rail after a straddling stamp, while visiting another land, leaves that land unchanged and the homestead mouth open on return", () => {
  for (const wing of [-1, 1, 2] as const) {
    addWest();
    paintRect(SPAN, "grass", false);
    setRealm(wing);
    const before = row(170);
    blockRect(WEST_RAIL, false);
    assert.deepEqual(row(170), before, "wing " + wing);
    setRealm(0);
    assert.deepEqual(tileStamps(), SPAN_GRASS, "back from wing " + wing);
    assert.deepEqual(tileBlocks(), [], "back from wing " + wing);
    assert.deepEqual(row(170), FULL, "back from wing " + wing);
  }
});
