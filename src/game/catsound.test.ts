import assert from "node:assert/strict";
import test from "node:test";
import { createGame, type GameState } from "./content.ts";
import { mewNow, takeCatCries, tickCatVoice, type CatKind } from "./catsound.ts";

const KINDS: CatKind[] = ["short", "long", "trill", "lick", "groan"];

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

/** Fresh in-memory game with the player at (px, py) and the cat at (cx, cy). */
function state(px: number, py: number, cx: number, cy: number): GameState {
  const s = createGame();
  s.x = px;
  s.y = py;
  s.cat.x = cx;
  s.cat.y = cy;
  s.cat.mew = 0;
  takeCatCries();
  return s;
}

test("mewNow queues one cry at the cat, with the player position, and resets the mew timer to 5", () => {
  for (const kind of KINDS) {
    const s = state(10, 20, 300, 400);
    mewNow(s, kind);
    const cries = takeCatCries();
    assert.equal(cries.length, 1, kind);
    assert.deepEqual(cries[0], { kind, x: 300, y: 400, px: 10, py: 20, gain: kind === "long" ? 0.72 : 0.58 });
    assert.equal(s.cat.mew, 5, kind + " mew timer");
  }
});

test("takeCatCries drains the queue (second call is empty)", () => {
  const s = state(0, 0, 0, 0);
  mewNow(s, "short");
  mewNow(s, "trill");
  assert.equal(takeCatCries().length, 2);
  assert.equal(takeCatCries().length, 0);
});

test("tickCatVoice is silent while the mew timer is still running", () => {
  const s = state(100, 100, 100, 100);
  s.cat.mew = 3;
  withRandom([0], () => tickCatVoice(s, 1));
  assert.equal(s.cat.mew, 2);
  assert.equal(takeCatCries().length, 0);
});

test("sitting cat that intends to drink licks at gain 0.42 and waits 2.4 s", () => {
  const s = state(0, 0, 300, 300);
  s.cat.mode = "sit";
  s.cat.intent = "drink";
  withRandom([0.99], () => tickCatVoice(s, 0.1));
  const cries = takeCatCries();
  assert.equal(cries.length, 1);
  assert.equal(cries[0].kind, "lick");
  assert.equal(cries[0].gain, 0.42);
  assert.equal(s.cat.mew, 2.4);
});

test("running cat cries only when the first roll is below 0.4 (short below 0.7, else trill), timer 3.2 s", () => {
  const cases: [number[], CatKind | null][] = [
    [[0.1, 0.1], "short"],
    [[0.1, 0.9], "trill"],
    [[0.5, 0.1], null],
  ];
  for (const [rolls, expected] of cases) {
    const s = state(0, 0, 300, 300);
    s.cat.mode = "run";
    withRandom(rolls, () => tickCatVoice(s, 0.1));
    const cries = takeCatCries();
    assert.equal(cries.length, expected ? 1 : 0, JSON.stringify(rolls));
    if (expected) {
      assert.equal(cries[0].kind, expected);
      assert.equal(cries[0].gain, 0.48);
    }
    assert.equal(s.cat.mew, 3.2);
  }
});

test("nearby (distance < 40) sitting or standing cat always cries short or trill at gain 0.64, timer 6 to 11 s", () => {
  for (const mode of ["sit", "stand"] as const) {
    for (const [roll, kind] of [[0.1, "short"], [0.9, "trill"]] as const) {
      const s = state(100, 100, 120, 100);
      s.cat.mode = mode;
      withRandom([roll, 0.5], () => tickCatVoice(s, 0.1));
      const cries = takeCatCries();
      assert.equal(cries.length, 1, mode);
      assert.equal(cries[0].kind, kind, mode);
      assert.equal(cries[0].gain, 0.64, mode);
      assert.ok(s.cat.mew! >= 6 && s.cat.mew! <= 11, mode + " timer " + s.cat.mew);
    }
  }
});

test("far sitting or standing cat picks lick / trill / groan / short by roll thresholds 0.4, 0.65, 0.8, timer 9 to 17 s", () => {
  const cases: [number, CatKind, number][] = [
    [0.1, "lick", 0.3],
    [0.5, "trill", 0.38],
    [0.7, "groan", 0.26],
    [0.9, "short", 0.4],
  ];
  for (const [roll, kind, gain] of cases) {
    const s = state(0, 0, 300, 300);
    s.cat.mode = "sit";
    withRandom([roll, 0.5], () => tickCatVoice(s, 0.1));
    const cries = takeCatCries();
    assert.equal(cries.length, 1);
    assert.equal(cries[0].kind, kind, "roll " + roll);
    assert.equal(cries[0].gain, gain, "roll " + roll);
    assert.ok(s.cat.mew! >= 9 && s.cat.mew! <= 17, "timer " + s.cat.mew);
  }
});

test("walking cat cries short at gain 0.34 only when the roll is below 0.3, timer 8 to 14 s", () => {
  for (const [roll, count] of [[0.1, 1], [0.5, 0]] as const) {
    const s = state(100, 100, 100, 100);
    s.cat.mode = "walk";
    withRandom([roll, 0.5], () => tickCatVoice(s, 0.1));
    const cries = takeCatCries();
    assert.equal(cries.length, count, "roll " + roll);
    if (count) {
      assert.equal(cries[0].kind, "short");
      assert.equal(cries[0].gain, 0.34);
    }
    assert.ok(s.cat.mew! >= 8 && s.cat.mew! <= 14, "timer " + s.cat.mew);
  }
});

test("an unset mew timer starts from 2.5 s", () => {
  const s = state(0, 0, 300, 300);
  delete s.cat.mew;
  withRandom([0], () => tickCatVoice(s, 1));
  assert.equal(s.cat.mew, 1.5);
  assert.equal(takeCatCries().length, 0);
});
