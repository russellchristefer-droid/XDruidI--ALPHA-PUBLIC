import assert from "node:assert/strict";
import test from "node:test";
import { DAY_LEN, clockLabel, createGame, hourOf, isNight } from "./content.ts";
import { step } from "./logic.ts";

// Multi-day cadence guard for the day/night clock (Clock Tier Simulator, 2026-12-10).
// Pins the fixed-seed (7151) headless run of the real step() loop over three game days,
// matching sim/out/multiday-20261209.txt and multiday-20261210.txt in the clock-tier-simulator clone.
// Readability guard only: no tuning value is changed here. If tuning changes on purpose,
// update the expected times below in the same change.

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function run(seed: number, total: number, dt: number) {
  const realRandom = Math.random;
  Math.random = seeded(seed);
  try {
    const s = createGame();
    const input = { mx: 0, my: 0, run: false, frozen: false };
    let wasNight = isNight(s.time);
    let prevDay = s.day;
    const nightOnsets: string[] = [];
    const dayRolls: { at: string; label: string }[] = [];
    let atCap = 0;
    const n = Math.round(total / dt);
    for (let i = 0; i < n; i++) {
      step(s, dt, input as never);
      const t = ((i + 1) * dt).toFixed(2);
      const night = isNight(s.time);
      if (night && !wasNight) nightOnsets.push(t);
      wasNight = night;
      if (s.day !== prevDay) { dayRolls.push({ at: t, label: clockLabel(s.time) }); prevDay = s.day; }
      if (s.time >= 0.999) atCap += dt;
    }
    return { s, nightOnsets, dayRolls, atCap };
  } finally {
    Math.random = realRandom;
  }
}

test("seed 7151: three days of night onsets and day rolls land on the recorded times", () => {
  assert.equal(DAY_LEN, 960);
  const r = run(7151, 2880, 0.05);
  assert.deepEqual(r.nightOnsets, ["763.25", "1560.75", "2358.25"]);
  assert.deepEqual(r.dayRolls.map((d) => d.at), ["768.70", "1566.20", "2362.25"]);
  for (const d of r.dayRolls) assert.equal(d.label, "6:48 AM");
  assert.equal(r.s.day, 4);
});

test("seed 7151: the clock never sits at the 0.999 time cap over three days", () => {
  const r = run(7151, 2880, 0.05);
  assert.equal(r.atCap, 0);
  assert.ok(hourOf(r.s.time) < 22);
});
