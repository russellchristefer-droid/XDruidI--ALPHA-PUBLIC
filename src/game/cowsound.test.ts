import assert from "node:assert/strict";
import test from "node:test";
import { createGame, type GameState } from "./content.ts";
import { takeMoos, tickCow, type MooKind } from "./cowsound.ts";

/** Run fn with Math.random returning the given values in order (last value repeats). */
function withRandom<T>(values: number[], fn: () => T): T {
  const orig = Math.random;
  let i = 0;
  Math.random = () => values[Math.min(i++, values.length - 1)];
  try {
    return fn();
  } finally {
    Math.random = orig;
  }
}

// cowsound.ts keeps a module-level "next" timer; every test moves the clock far past it.
let clock = 10_000;
function later(): number {
  clock += 1_000;
  return clock;
}

/** Fresh in-memory game in the cow's wing (2) at midday, player at (px, py), cow at (cx, cy). */
function state(px: number, py: number, cx: number, cy: number): GameState {
  const s = createGame();
  s.x = px;
  s.y = py;
  s.wing = 2;
  s.time = 0.5;
  s.weather = "clear";
  const cow = s.animals.find((a) => a.kind === "cow");
  assert.ok(cow, "createGame has a cow");
  cow.x = cx;
  cow.y = cy;
  s.clock = later();
  takeMoos();
  return s;
}

function cowOf(s: GameState) {
  const cow = s.animals.find((a) => a.kind === "cow");
  assert.ok(cow);
  return cow;
}

test("a near moo (under 90 px) comes from the cow with the player position, gain 0.4, next in 28 + r*34", () => {
  const s = state(100, 100, 150, 100);
  withRandom([0.1, 0.5], () => tickCow(s));
  const moos = takeMoos();
  assert.equal(moos.length, 1);
  assert.deepEqual(moos[0], { kind: "single", x: 150, y: 100, px: 100, py: 100, gain: 0.4 });
  const due = s.clock + 28 + 0.5 * 34;
  s.clock = due - 0.01;
  withRandom([0.1], () => tickCow(s));
  assert.equal(takeMoos().length, 0, "silent just before the timer");
  s.clock = due;
  withRandom([0.1], () => tickCow(s));
  assert.equal(takeMoos().length, 1, "moos again when the timer is reached");
});

test("a far moo (90 px or more) has gain 0.3 and next in 46 + r*34", () => {
  const s = state(0, 0, 90, 0);
  withRandom([0.1, 0.25], () => tickCow(s));
  const moos = takeMoos();
  assert.equal(moos.length, 1);
  assert.equal(moos[0].gain, 0.3, "exactly 90 px counts as far");
  const due = s.clock + 46 + 0.25 * 34;
  s.clock = due - 0.01;
  tickCow(s);
  assert.equal(takeMoos().length, 0);
  s.clock = due;
  withRandom([0.1], () => tickCow(s));
  assert.equal(takeMoos().length, 1);
});

test("moo kind thresholds for a fed cow: single < 0.55 <= dry < 0.8 <= long < 0.93 <= sick", () => {
  const cases: [number, MooKind][] = [
    [0, "single"], [0.54, "single"], [0.55, "dry"], [0.79, "dry"],
    [0.8, "long"], [0.92, "long"], [0.93, "sick"], [0.99, "sick"],
  ];
  for (const [r, kind] of cases) {
    const s = state(0, 0, 10, 0);
    cowOf(s).fed = true;
    cowOf(s).ready = true;
    withRandom([r, 0], () => tickCow(s));
    const moos = takeMoos();
    assert.equal(moos.length, 1, String(r));
    assert.equal(moos[0].kind, kind, String(r));
  }
});

test("an unfed cow that is ready sounds sick below 0.35; otherwise the fed thresholds apply", () => {
  const cases: [boolean, boolean, number, MooKind][] = [
    [false, true, 0, "sick"], [false, true, 0.34, "sick"], [false, true, 0.35, "single"],
    [false, false, 0.1, "single"], [true, true, 0.1, "single"], [true, false, 0.1, "single"],
  ];
  for (const [fed, ready, r, kind] of cases) {
    const s = state(0, 0, 10, 0);
    cowOf(s).fed = fed;
    cowOf(s).ready = ready;
    withRandom([r, 0], () => tickCow(s));
    const moos = takeMoos();
    assert.equal(moos.length, 1, fed + "/" + ready + "/" + r);
    assert.equal(moos[0].kind, kind, fed + "/" + ready + "/" + r);
  }
});

test("no moo in a storm, from hour 20, outside wing 2, or without a cow", () => {
  const gates: [string, (s: GameState) => void][] = [
    ["storm", (s) => { s.weather = "storm"; }],
    ["hour 20", (s) => { s.time = 0.875; }],
    ["wing 0", (s) => { s.wing = 0; }],
    ["no cow", (s) => { s.animals = s.animals.filter((a) => a.kind !== "cow"); }],
  ];
  for (const [name, gate] of gates) {
    const s = state(0, 0, 10, 0);
    gate(s);
    withRandom([0.1, 0], () => tickCow(s));
    assert.equal(takeMoos().length, 0, name);
  }
  const ok = state(0, 0, 10, 0);
  ok.time = 0.87; // hour 19.92, still before 20
  withRandom([0.1, 0], () => tickCow(ok));
  assert.equal(takeMoos().length, 1, "same setup without a gate moos");
});

test("takeMoos drains the queue", () => {
  const s = state(0, 0, 10, 0);
  withRandom([0.1, 0], () => tickCow(s));
  assert.equal(takeMoos().length, 1);
  assert.deepEqual(takeMoos(), []);
});
