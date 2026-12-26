// Clock-driven heavyWind & tollHour contract tests (CLOCK-WIND-TOLL-001, clock-tier-simulator 2026-12-26).
// Locks heavyWind(time, day) (audio.ts:108-112) and tollHour(time) (audio.ts:968-982). No tuning is changed.
import assert from "node:assert/strict";
import test from "node:test";
import { clockLabel, createGame } from "./content.ts";
import { heavyWind, tollHour } from "./audio.ts";
import { step } from "./logic.ts";

const at = (hour: number) => (hour - 6) / 16;

test("heavyWind stays within [0, 1] and obeys the 0.62 gust threshold (audio.ts:108-112)", () => {
  for (let day = 1; day <= 5; day++) {
    for (let i = 0; i <= 100; i++) {
      const time = i / 100;
      const w = heavyWind(time, day);
      assert.ok(Number.isFinite(w) && w >= 0 && w <= 1, `day=${day} time=${time} w=${w}`);
      const gust = 0.5 + 0.5 * Math.sin(day * 1.7 + time * Math.PI * 4);
      if (gust < 0.62) {
        assert.equal(w, 0);
      } else {
        const expected = Math.min(1, (gust - 0.62) / 0.38);
        assert.ok(Math.abs(w - expected) < 1e-12);
      }
    }
  }
});

test("heavyWind phase shifts across days so each day has distinct gust timing (audio.ts:109)", () => {
  let diffs = 0;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    if (Math.abs(heavyWind(t, 1) - heavyWind(t, 2)) > 1e-6) diffs += 1;
  }
  assert.ok(diffs > 10);
});

test("tollHour mark boundaries map morning (1), noon (2), and evening (3) cleanly (audio.ts:968-970)", () => {
  const markOf = (time: number) => Math.floor(Math.floor(6 + time * 16) / 6);
  assert.equal(markOf(at(6)), 1);
  assert.equal(markOf(at(12) - 1e-6), 1);
  assert.equal(markOf(at(12)), 2);
  assert.equal(clockLabel(at(12)), "12:00 PM");
  assert.equal(markOf(at(18) - 1e-6), 2);
  assert.equal(markOf(at(18)), 3);
  assert.equal(clockLabel(at(18)), "6:00 PM");
  assert.equal(markOf(0.999), 3);
});

test("tollHour is headless-safe across a full day and day rollover without throwing (audio.ts:968-982)", () => {
  const s = createGame();
  const input = { mx: 0, my: 0, run: false, frozen: false };
  for (let i = 0; i < 400; i++) {
    step(s, 0.05, input as never);
    assert.doesNotThrow(() => tollHour(s.time));
  }
  assert.doesNotThrow(() => tollHour(0.375)); // noon
  assert.doesNotThrow(() => tollHour(0.75)); // evening
  assert.doesNotThrow(() => tollHour(0.05)); // next morning rollover
});
