import assert from "node:assert/strict";
import test from "node:test";
import { createGame, type GameState } from "./content.ts";
import { takeBleats, tickGoat, type BleatKind } from "./goatsound.ts";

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

// goatsound.ts keeps a module-level "next" timer; every test moves the clock far past it.
let clock = 10_000;
function later(): number {
  clock += 1_000;
  return clock;
}

/** Fresh in-memory game at midday, player at (px, py), goat at (gx, gy), pen state 1 (penned) or 2 (loose). */
function state(px: number, py: number, gx: number, gy: number, pen = 1): GameState {
  const s = createGame();
  s.x = px;
  s.y = py;
  s.time = 0.5;
  s.weather = "clear";
  s.goatPen = pen;
  const goat = s.animals.find((a) => a.kind === "goat");
  assert.ok(goat, "createGame has a goat");
  goat.x = gx;
  goat.y = gy;
  s.clock = later();
  takeBleats();
  return s;
}

test("a new game starts with the goat penned (goatPen 1)", () => {
  const s = createGame();
  assert.equal(s.goatPen, 1);
  assert.ok(s.animals.some((a) => a.kind === "goat"));
});

test("a near penned bleat (under 80 px) comes from the goat with the player position, gain 0.38, next in 32 + r*36", () => {
  const s = state(100, 100, 150, 100);
  withRandom([0.1, 0.5], () => tickGoat(s));
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.deepEqual(b[0], { kind: "single", x: 150, y: 100, px: 100, py: 100, gain: 0.38 });
  const due = s.clock + 32 + 0.5 * 36;
  s.clock = due - 0.01;
  withRandom([0.1], () => tickGoat(s));
  assert.equal(takeBleats().length, 0, "silent just before the timer");
  s.clock = due;
  withRandom([0.1], () => tickGoat(s));
  assert.equal(takeBleats().length, 1, "bleats again when the timer is reached");
});

test("a far penned bleat (80 px or more) has gain 0.28 and next in 52 + r*36", () => {
  const s = state(0, 0, 80, 0);
  withRandom([0.1, 0.25], () => tickGoat(s));
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.equal(b[0].gain, 0.28, "exactly 80 px counts as far");
  const due = s.clock + 52 + 0.25 * 36;
  s.clock = due - 0.01;
  tickGoat(s);
  assert.equal(takeBleats().length, 0);
  s.clock = due;
  withRandom([0.1], () => tickGoat(s));
  assert.equal(takeBleats().length, 1);
});

test("a loose goat (goatPen 2) is louder even when far, gain 0.38, and quicker: next in 16 + r*18", () => {
  const s = state(0, 0, 500, 0, 2);
  withRandom([0.6, 1], () => tickGoat(s));
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.equal(b[0].gain, 0.38);
  const due = s.clock + 16 + 1 * 18;
  s.clock = due - 0.01;
  tickGoat(s);
  assert.equal(takeBleats().length, 0);
  s.clock = due;
  withRandom([0.6], () => tickGoat(s));
  assert.equal(takeBleats().length, 1);
});

test("bleat kind thresholds: penned single < 0.46 <= bleat < 0.74 <= stutter < 0.9 <= baby; loose never single", () => {
  const penned: [number, BleatKind][] = [
    [0, "single"], [0.45, "single"], [0.46, "bleat"], [0.73, "bleat"],
    [0.74, "stutter"], [0.89, "stutter"], [0.9, "baby"], [0.99, "baby"],
  ];
  const loose: [number, BleatKind][] = [
    [0, "stutter"], [0.27, "stutter"], [0.28, "baby"], [0.47, "baby"], [0.48, "bleat"],
    [0.73, "bleat"], [0.74, "stutter"], [0.89, "stutter"], [0.9, "baby"], [0.99, "baby"],
  ];
  for (const [pen, cases] of [[1, penned], [2, loose]] as const) {
    for (const [r, kind] of cases) {
      const s = state(0, 0, 10, 0, pen);
      withRandom([r, 0], () => tickGoat(s));
      const b = takeBleats();
      assert.equal(b.length, 1, pen + "/" + r);
      assert.equal(b[0].kind, kind, pen + "/" + r);
    }
  }
});

test("no bleat in a storm, from hour 20, or without a goat", () => {
  const gates: [string, (s: GameState) => void][] = [
    ["storm", (s) => { s.weather = "storm"; }],
    ["hour 20", (s) => { s.time = 0.875; }],
    ["no goat", (s) => { s.animals = s.animals.filter((a) => a.kind !== "goat"); }],
  ];
  for (const [name, gate] of gates) {
    const s = state(0, 0, 10, 0);
    gate(s);
    withRandom([0.1, 0], () => tickGoat(s));
    assert.equal(takeBleats().length, 0, name);
  }
  const ok = state(0, 0, 10, 0);
  ok.time = 0.87; // hour 19.92, still before 20
  withRandom([0.1, 0], () => tickGoat(ok));
  assert.equal(takeBleats().length, 1, "same setup without a gate bleats");
});

test("takeBleats drains the queue", () => {
  const s = state(0, 0, 10, 0);
  withRandom([0.1, 0], () => tickGoat(s));
  assert.equal(takeBleats().length, 1);
  assert.deepEqual(takeBleats(), []);
});
