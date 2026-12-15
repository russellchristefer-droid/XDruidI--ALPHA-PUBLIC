import assert from "node:assert/strict";
import test from "node:test";
import type { GameState } from "./content.ts";
import { takeBleats, tickGoat } from "./goatsound.ts";
import { takeCrows, tickRooster } from "./roostersound.ts";

// AUDIO-SILENCE-002 (audio-lead): authored silence and cooldowns for the goat and rooster.
// The goat is silent in storms and from 20:00, bleats once from where he stands, then waits
// out his cooldown (shorter when loose). The rooster is silent in storms, crows after dawn
// (a crow is never doubled with a cluck), then waits. Every cue has its drawn animal as a visual twin.

const KINDS = ["single", "bleat", "stutter", "baby"];

const yard = (animals: unknown[], over: Record<string, unknown>) =>
  ({ x: 0, y: 0, clock: 100, time: 0.25, weather: "clear", animals, ...over }) as unknown as GameState;

const goat = [{ kind: "goat", x: 10, y: 0 }];
const rooster = [{ kind: "rooster", x: 20, y: 0 }];

test("goat is silent in a storm", () => {
  takeBleats();
  tickGoat(yard(goat, { weather: "storm" }));
  assert.deepEqual(takeBleats(), []);
});

test("goat is silent from 20:00", () => {
  takeBleats();
  tickGoat(yard(goat, { time: 14 / 16 })); // hourOf = 20
  assert.deepEqual(takeBleats(), []);
});

test("goat bleats once from where he stands, then waits out his near cooldown", () => {
  takeBleats();
  tickGoat(yard(goat, { clock: 1000 }));
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.ok(KINDS.includes(b[0].kind));
  assert.equal(b[0].x, 10);
  assert.equal(b[0].y, 0);
  assert.equal(b[0].gain, 0.38); // near (< 80 px)
  tickGoat(yard(goat, { clock: 1031 })); // near cooldown is at least 32 s
  assert.deepEqual(takeBleats(), []);
});

test("far penned goat is quieter; loose goat has the shorter cooldown", () => {
  takeBleats();
  tickGoat(yard(goat, { clock: 2000, x: 500 }));
  const far = takeBleats();
  assert.equal(far.length, 1);
  assert.equal(far[0].gain, 0.28);
  tickGoat(yard(goat, { clock: 3000, goatPen: 2, x: 500 }));
  const loose = takeBleats();
  assert.equal(loose.length, 1);
  assert.equal(loose[0].gain, 0.38);
  tickGoat(yard(goat, { clock: 3015, goatPen: 2, x: 500 })); // loose cooldown is at least 16 s
  assert.deepEqual(takeBleats(), []);
});

test("rooster is silent in a storm, even at dawn", () => {
  takeCrows();
  tickRooster(yard(rooster, { weather: "storm", time: 0.05, clock: 50 }));
  tickRooster(yard(rooster, { weather: "storm", time: 0.05, clock: 60 }));
  assert.deepEqual(takeCrows(), []);
});

test("rooster crows after dawn from where he stands, never doubled with a cluck", () => {
  takeCrows();
  tickRooster(yard(rooster, { time: 0.05, clock: 100 })); // hourOf = 6.8, crow waits 2.4 s
  const first = takeCrows();
  assert.ok(first.every((c) => c.kind === "cluck"));
  tickRooster(yard(rooster, { time: 0.05, clock: 103 }));
  const crow = takeCrows();
  assert.equal(crow.length, 1);
  assert.equal(crow[0].kind, "crow");
  assert.equal(crow[0].gain, 0.42);
  assert.equal(crow[0].x, 20);
  tickRooster(yard(rooster, { time: 0.05, clock: 104 })); // next crow at least 34 s, cluck waits
  assert.deepEqual(takeCrows(), []);
});
