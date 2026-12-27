import { test } from "node:test";
import assert from "node:assert/strict";
import { TOOL_ANIM, WALK_ANIM } from "./player-anim.ts";
import {
  CADENCE_SPEED_SWEEP,
  describePlaybackBudget,
  unclampedSpeedBand,
  validatePlaybackBudget,
} from "./playback-budget.ts";

test("unclamped band follows WALK_ANIM", () => {
  const b = unclampedSpeedBand();
  assert.equal(b.minSpeed, (WALK_ANIM.min * WALK_ANIM.refSpeed) / WALK_ANIM.fpsAtRef);
  assert.equal(b.maxSpeed, (WALK_ANIM.max * WALK_ANIM.refSpeed) / WALK_ANIM.fpsAtRef);
});

test("current runtime passes every budget and cadence check", () => {
  const r = validatePlaybackBudget();
  assert.equal(r.failures, 0, r.findings.filter((f) => !f.ok).map((f) => f.id).join(", "));
  assert.ok(r.findings.length > CADENCE_SPEED_SWEEP.length * 3);
});

test("speeds outside the band are reported as slide data, not hidden", () => {
  const r = validatePlaybackBudget([8, 64, 256]);
  assert.deepEqual(r.slideOutsideBand.map((s) => s.speed), [8, 256]);
  for (const s of r.slideOutsideBand) assert.notEqual(Number(s.ratio.toFixed(6)), 1);
});

test("tool cycles are deterministic and contact lands inside the cycle", () => {
  const r = validatePlaybackBudget([64]);
  assert.ok(r.toolCycles.length > 0 && r.toolCycles.length <= Object.keys(TOOL_ANIM).length);
  for (const t of r.toolCycles) assert.ok(t.contactMs >= 0 && t.contactMs < t.cycleMs, t.kind);
  assert.equal(JSON.stringify(validatePlaybackBudget()), JSON.stringify(validatePlaybackBudget()));
});

test("watcher line is plain language and names failures", () => {
  const line = describePlaybackBudget();
  assert.match(line, /^Playback budget: all \d+ checks pass/);
  const fake = { ...validatePlaybackBudget([64]), failures: 1, findings: [{ id: "x.y", ok: false, detail: "" }] };
  assert.match(describePlaybackBudget(fake), /1 of 1 checks fail \(x\.y\)/);
});
