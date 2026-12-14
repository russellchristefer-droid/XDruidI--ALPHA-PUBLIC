import assert from "node:assert/strict";
import test from "node:test";
import { DOD6_DAY_MS, compareCensus, errorLabel, startConsoleCensus } from "./console-gate.ts";

test("DoD 6: census counts console.error by label and passes calls through", () => {
  const seen: unknown[][] = [];
  const sink = { error: (...a: unknown[]) => void seen.push(a) };
  let t = 1000;
  const c = startConsoleCensus(sink, () => t);
  sink.error("[XDruid defect]", { x: 1 });
  sink.error(new TypeError("boom"));
  sink.error("plain text");
  t += DOD6_DAY_MS;
  const r = c.stop();
  assert.equal(seen.length, 3);
  assert.equal(r.errors, 3);
  assert.deepEqual(r.byLabel, { "XDruid defect": 1, TypeError: 1, unlabeled: 1 });
  assert.equal(r.windowMs, DOD6_DAY_MS);
  sink.error("[after stop]");
  assert.equal(c.read().errors, 3, "stop() restores the original sink");
});

test("DoD 6: before/after comparison", () => {
  const before = { errors: 1, byLabel: { a: 1 }, windowMs: DOD6_DAY_MS };
  assert.deepEqual(compareCensus(before, { errors: 1, byLabel: { a: 1 }, windowMs: DOD6_DAY_MS }), { pass: true, newErrors: 0, rose: {}, fullDay: true });
  const worse = compareCensus(before, { errors: 2, byLabel: { a: 1, b: 1 }, windowMs: 1000 });
  assert.equal(worse.pass, false);
  assert.equal(worse.newErrors, 1);
  assert.deepEqual(worse.rose, { b: 1 });
  assert.equal(worse.fullDay, false);
  assert.equal(compareCensus(before, { errors: 1, byLabel: { b: 1 }, windowMs: DOD6_DAY_MS }).pass, false, "a new label fails even at equal totals");
});

test("DoD 6: labels never carry message text", () => {
  assert.equal(errorLabel(["[XDruid defect] tail text"]), "XDruid defect");
  assert.equal(errorLabel([{ any: "object" }]), "unlabeled");
});
