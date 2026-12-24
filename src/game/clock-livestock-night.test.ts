// Cow & goat night-silence clock-tier contract tests (CLOCK-LIVESTOCK-NIGHT-001, clock-tier-simulator 2026-12-24).
// Locks the 8:00 PM night-silence gate (hourOf >= 20 at cowsound.ts:33 & goatsound.ts:34),
// storm-silence gate (cowsound.ts:32 & goatsound.ts:33), and wing===2 gate (cowsound.ts:35). No tuning is changed.
import assert from "node:assert/strict";
import test from "node:test";
import { createGame, hourOf, isNight } from "./content.ts";
import { takeMoos, tickCow } from "./cowsound.ts";
import { takeBleats, tickGoat } from "./goatsound.ts";

let clockCursor = 1000;
function nextClock(): number {
  clockCursor += 200;
  return clockCursor;
}

test("tickCow emits just before 8:00 PM and is silent at/after 8:00 PM (cowsound.ts:33)", () => {
  takeMoos();
  const s = createGame();
  s.wing = 2;
  s.weather = "clear";

  s.time = 0.875; // 8:00 PM (hourOf === 20)
  s.clock = nextClock();
  assert.equal(hourOf(s.time), 20);
  assert.equal(isNight(s.time), true);
  tickCow(s);
  assert.equal(takeMoos().length, 0);

  s.time = 0.95; // 9:12 PM
  s.clock = nextClock();
  tickCow(s);
  assert.equal(takeMoos().length, 0);

  s.time = 0.8749; // 7:59 PM (hourOf < 20)
  s.clock = nextClock();
  assert.equal(isNight(s.time), false);
  tickCow(s);
  assert.equal(takeMoos().length, 1);
});

test("tickGoat emits just before 8:00 PM and is silent at/after 8:00 PM (goatsound.ts:34)", () => {
  takeBleats();
  const s = createGame();
  s.weather = "clear";

  s.time = 0.875; // 8:00 PM (hourOf === 20)
  s.clock = nextClock();
  assert.equal(hourOf(s.time), 20);
  assert.equal(isNight(s.time), true);
  tickGoat(s);
  assert.equal(takeBleats().length, 0);

  s.time = 0.95; // 9:12 PM
  s.clock = nextClock();
  tickGoat(s);
  assert.equal(takeBleats().length, 0);

  s.time = 0.8749; // 7:59 PM (hourOf < 20)
  s.clock = nextClock();
  assert.equal(isNight(s.time), false);
  tickGoat(s);
  assert.equal(takeBleats().length, 1);
});

test("tickCow and tickGoat stay silent during a daytime storm and resume when clear (cowsound.ts:32, goatsound.ts:33)", () => {
  takeMoos();
  takeBleats();
  const s = createGame();
  s.wing = 2;
  s.time = 0.5; // 2:00 PM
  s.weather = "storm";
  s.clock = nextClock();
  tickCow(s);
  tickGoat(s);
  assert.equal(takeMoos().length, 0);
  assert.equal(takeBleats().length, 0);

  s.weather = "clear";
  s.clock = nextClock();
  tickCow(s);
  tickGoat(s);
  assert.equal(takeMoos().length, 1);
  assert.equal(takeBleats().length, 1);
});

test("tickCow requires wing === 2 while tickGoat fires at wing === 0 (cowsound.ts:35, goatsound.ts:32)", () => {
  takeMoos();
  takeBleats();
  const s = createGame();
  s.wing = 0;
  s.time = 0.5;
  s.weather = "clear";
  s.clock = nextClock();
  tickCow(s);
  tickGoat(s);
  assert.equal(takeMoos().length, 0);
  assert.equal(takeBleats().length, 1);
});
