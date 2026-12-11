// Clock tier boundaries (CLOCK-BOUNDARY-TEST-001, clock-tier-simulator 2026-12-11).
// Pins the hour and label each documented tier boundary reads at, so a
// rounding change cannot move a tier by a minute. No tuning is changed.
// Sources: hourOf content.ts:2509, isNight content.ts:2513, clockLabel content.ts:2517.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hourOf, isNight, clockLabel } from "./content.ts";

const at = (hour: number) => (hour - 6) / 16;

// Boundary hours from the tier table in docs/SYSTEM_MAPS.md (CLOCK-TIER-TABLE-001).
const BOUNDARIES: [number, string][] = [
  [6, "6:00 AM"], // day start, rooster on
  [8, "8:00 AM"], // sky wash dawn-amber ends
  [9, "9:00 AM"], // bird pace dawn ends, rooster off
  [12, "12:00 PM"], // toll mark 1 -> 2
  [17, "5:00 PM"], // dusk-violet, bird pace dusk
  [18, "6:00 PM"], // toll mark 2 -> 3
  [20, "8:00 PM"], // night
];

test("each tier boundary hour maps back from its time exactly or within float noise", () => {
  for (const [h] of BOUNDARIES) assert.ok(Math.abs(hourOf(at(h)) - h) < 1e-9, `hour ${h}`);
});

test("clock label reads the boundary minute, never one minute early", () => {
  for (const [h, label] of BOUNDARIES) assert.equal(clockLabel(at(h)), label);
});

test("night flag flips at 8 PM and not before", () => {
  assert.equal(isNight(at(20)), true);
  assert.equal(isNight(at(20) - 1e-6), false);
  for (const [h] of BOUNDARIES) if (h < 20) assert.equal(isNight(at(h)), false, `hour ${h}`);
});

test("the 0.999 time cap reads 9:59 PM, inside the night tier", () => {
  assert.equal(clockLabel(0.999), "9:59 PM");
  assert.equal(isNight(0.999), true);
});
