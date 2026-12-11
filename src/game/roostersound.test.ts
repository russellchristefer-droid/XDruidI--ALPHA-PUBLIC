import assert from "node:assert/strict";
import test from "node:test";
import { createGame, type GameState } from "./content.ts";
import { takeCrows, tickRooster } from "./roostersound.ts";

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

// roostersound.ts keeps module-level morning and cluck timers; every test starts far past them
// and first ticks at midday (outside the 6-9 morning window) so the next dawn is a fresh morning.
let clock = 10_000;
function later(): number {
  clock += 10_000;
  return clock;
}

// hourOf(time) = 6 + time * 16, so time 0 is hour 6, 0.1875 is hour 9, 0.5 is hour 14.
function state(time: number): GameState {
  const s = createGame();
  s.x = 40;
  s.y = 60;
  s.weather = "clear";
  s.time = 0.5;
  s.clock = later();
  withRandom([0], () => tickRooster(s)); // leave any morning
  takeCrows();
  s.clock = later();
  s.time = time;
  return s;
}

function rooster(s: GameState) {
  const bird = s.animals.find((a) => a.kind === "rooster");
  assert.ok(bird, "createGame has a rooster");
  return bird;
}

test("a new game has exactly one rooster", () => {
  const s = createGame();
  assert.equal(s.animals.filter((a) => a.kind === "rooster").length, 1);
});

test("dawn brings three crows from the rooster (gain 0.42), 2.4 s in, then 34 + r*28 apart; crows block the cluck", () => {
  const s = state(0.05);
  const bird = rooster(s);
  const start = s.clock;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["cluck"], "the first dawn tick only clucks");
  s.clock = start + 2.4 - 0.01;
  tickRooster(s);
  assert.equal(takeCrows().length, 0, "silent just before the first crow");
  s.clock = start + 2.4;
  withRandom([0.1], () => tickRooster(s));
  assert.deepEqual(takeCrows(), [{ x: bird.x, y: bird.y, px: 40, py: 60, gain: 0.42, kind: "crow" }]);
  // first cluck (r 0) set the next cluck to start + 42; the second crow is due at start + 2.4 + 34 + 0.1*28 = 39.2.
  const due = s.clock + 34 + 0.1 * 28;
  s.clock = due - 0.01;
  tickRooster(s);
  assert.equal(takeCrows().length, 0, "silent just before the second crow");
  s.clock = due;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["crow"], "second crow");
  // jump straight to the third crow (r 0: due + 34), well past the cluck timer at start + 42.
  s.clock = due + 34;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["crow"], "the cluck is due too, but a crow tick does not cluck");
  s.clock += 1_000;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["cluck"], "no fourth crow, only a cluck");
});

test("the crows come back the next morning", () => {
  const s = state(0.1);
  const start = s.clock;
  withRandom([0], () => tickRooster(s));
  takeCrows();
  s.clock = start + 2.4;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["crow"]);
});

test("from hour 9 on there are no crows, only a quieter cluck (gain 0.26) from the rooster", () => {
  const s = state(0.1875);
  const bird = rooster(s);
  for (let i = 0; i < 5; i++) {
    withRandom([0], () => tickRooster(s));
    for (const c of takeCrows()) {
      assert.deepEqual(c, { x: bird.x, y: bird.y, px: 40, py: 60, gain: 0.26, kind: "cluck" });
    }
    s.clock += 1_000;
  }
  // control: just before hour 9, a fresh morning does crow.
  const m = state(0.18);
  const start = m.clock;
  withRandom([0], () => tickRooster(m));
  takeCrows();
  m.clock = start + 2.4;
  withRandom([0], () => tickRooster(m));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["crow"]);
});

test("clucks are 42 + r*36 apart", () => {
  const s = state(0.5);
  withRandom([0.5], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["cluck"]);
  const due = s.clock + 42 + 0.5 * 36;
  s.clock = due - 0.01;
  tickRooster(s);
  assert.equal(takeCrows().length, 0, "silent just before the timer");
  s.clock = due;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["cluck"]);
});

test("a storm silences the rooster at dawn and midday; the crows start 2.4 s after it clears in the morning", () => {
  const s = state(0.05);
  s.weather = "storm";
  for (let i = 0; i < 4; i++) {
    withRandom([0], () => tickRooster(s));
    s.clock += 100;
  }
  s.time = 0.5;
  withRandom([0], () => tickRooster(s));
  assert.equal(takeCrows().length, 0, "nothing in a storm");
  s.time = 0.05;
  s.weather = "clear";
  const start = s.clock;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["cluck"]);
  s.clock = start + 2.4;
  withRandom([0], () => tickRooster(s));
  assert.deepEqual(takeCrows().map((c) => c.kind), ["crow"]);
});

test("no rooster, no sound; takeCrows drains the queue", () => {
  const s = state(0.05);
  s.animals = s.animals.filter((a) => a.kind !== "rooster");
  for (let i = 0; i < 4; i++) {
    withRandom([0], () => tickRooster(s));
    s.clock += 100;
  }
  assert.equal(takeCrows().length, 0);
  const t = state(0.5);
  withRandom([0], () => tickRooster(t));
  assert.equal(takeCrows().length, 1);
  assert.equal(takeCrows().length, 0, "drained");
});
