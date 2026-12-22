// Night-bed & dawn-rollover clock-tier contract tests (CLOCK-NIGHTBED-TIERS-001, clock-tier-simulator 2026-12-22).
// Locks night-bed autonomy onset (logic.ts:2641-2666), sleep rollover to 6:48 AM + save event (logic.ts:1354-1365, 1880-1884),
// pre-night non-sleep guard, and night tiredness face threshold (logic.ts:3682). No tuning is changed.
import assert from "node:assert/strict";
import test from "node:test";
import { clockLabel, createGame, isNight } from "./content.ts";
import { step } from "./logic.ts";

const IDLE = { mx: 0, my: 0, run: false, frozen: false };

test("night onset at 8:00 PM switches autonomy to rest errand toward the house bed", () => {
  const s = createGame();
  s.time = 0.875; // 8:00 PM (isNight true)
  s.x = 60;
  s.y = 120;
  s.life.hunger = 10;
  s.life.thirst = 10;
  s.stamina = 80;
  assert.equal(isNight(s.time), true);
  step(s, 0.05, IDLE);
  assert.equal(s.life.errand, "rest");
  assert.equal(s.message, "He heads in to sleep.");
});

test("reaching the house bed at night rolls the day to 6:48 AM and emits a save uiEvent", () => {
  const s = createGame();
  s.time = 0.875; // 8:00 PM
  s.x = 118;
  s.y = 70;
  s.life.hunger = 10;
  s.life.thirst = 10;
  s.stamina = 80;
  const dayBefore = s.day;
  step(s, 0.05, IDLE);
  assert.equal(s.day, dayBefore + 1);
  assert.equal(s.time, 0.05);
  assert.equal(clockLabel(s.time), "6:48 AM");
  assert.equal(s.uiEvent?.save, true);
  assert.equal(s.life.errand, null);
  assert.match(s.message, /^He lies down in the house./);
});

test("standing on the house bed just before 8:00 PM does not trigger autonomous night sleep", () => {
  const s = createGame();
  s.time = 0.874; // 7:59 PM (isNight false)
  s.x = 118;
  s.y = 70;
  s.life.hunger = 10;
  s.life.thirst = 10;
  s.stamina = 80;
  const dayBefore = s.day;
  step(s, 0.05, IDLE);
  assert.equal(isNight(s.time), false);
  assert.equal(s.day, dayBefore);
});

test("night tiredness face threshold (stamina < 48 at night vs < 32 in day, logic.ts:3682)", () => {
  const setup = (time: number) => {
    const s = createGame();
    s.auto = false;
    s.time = time;
    s.weather = "rain";
    s.stamina = 40; // between 32 and 48
    s.life.hunger = 40;
    s.life.thirst = 40;
    s.life.dirt = 40; // recomputed mood ~64 -> neutral ("ok") in rain when not tired
    s.life.emote = 0;
    s.life.face = "ok";
    step(s, 0.05, IDLE);
    return s.life.face;
  };
  assert.equal(setup(0.5), "ok"); // 2:00 PM, stamina 40 -> not tired
  assert.equal(setup(0.875), "tired"); // 8:00 PM, stamina 40 -> tired
});
