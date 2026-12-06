import assert from "node:assert/strict";
import test from "node:test";
import { DAY_LEN, clockLabel, createGame, hourOf, isNight } from "./content.ts";
import { step } from "./logic.ts";

// Locks the day/night clock contract as written in content.ts (DAY_LEN, hourOf, isNight, clockLabel).
// Readability guard only: no tuning value is changed here.

test("one in-game day is DAY_LEN real seconds from 6 AM to 10 PM", () => {
  assert.equal(DAY_LEN, 960);
  assert.equal(hourOf(0), 6);
  assert.equal(hourOf(1), 22);
  assert.equal(hourOf(0.5), 14);
});

test("night begins exactly at 8 PM (time 0.875)", () => {
  assert.equal(isNight(0.874), false);
  assert.equal(isNight(0.875), true);
  assert.equal(isNight(0.999), true);
  assert.equal(clockLabel(0.875), "8:00 PM");
});

test("clock label reads morning, noon and the cap", () => {
  assert.equal(clockLabel(0), "6:00 AM");
  assert.equal(clockLabel(0.375), "12:00 PM");
  assert.equal(clockLabel(0.05), "6:48 AM");
  assert.equal(clockLabel(0.999), "9:59 PM");
});

test("a new game starts on day 1 at 7:16 AM with the clock at zero", () => {
  const s = createGame();
  assert.equal(s.day, 1);
  assert.equal(s.time, 0.08);
  assert.equal(clockLabel(s.time), "7:16 AM");
  assert.equal(s.clock, 0);
});

test("step advances time by dt / DAY_LEN and the real clock by dt", () => {
  const s = createGame();
  const t0 = s.time;
  step(s, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.ok(Math.abs(s.clock - 0.05) < 1e-9);
  assert.ok(Math.abs(s.time - (t0 + 0.05 / DAY_LEN)) < 1e-9);
});

test("step clamps dt to 0.05 so a long frame cannot skip a tier", () => {
  const s = createGame();
  const t0 = s.time;
  step(s, 5, { mx: 0, my: 0, run: false, frozen: false });
  assert.ok(Math.abs(s.clock - 0.05) < 1e-9);
  assert.ok(Math.abs(s.time - (t0 + 0.05 / DAY_LEN)) < 1e-9);
});
