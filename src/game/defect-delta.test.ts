import { test } from "node:test";
import assert from "node:assert/strict";
import { diffDefectCensus, describeDefectDelta } from "./defect-delta.ts";

const c = (bySource: Record<string, number>, windowMs = 60000) => ({
  defects: Object.values(bySource).reduce((a, b) => a + b, 0), bySource, windowMs,
});

test("names the source that rose", () => {
  const d = diffDefectCensus(c({ "window.error": 1 }), c({ "window.error": 1, "react.boundary": 2 }));
  assert.equal(d.regressed, true);
  assert.deepEqual(d.rose, [{ source: "react.boundary", before: 0, after: 2, delta: 2 }]);
  assert.equal(describeDefectDelta(d), "Defects rose from react.boundary 0 -> 2.");
});

test("unchanged counts do not regress", () => {
  const d = diffDefectCensus(c({ "window.error": 3 }), c({ "window.error": 3 }));
  assert.equal(d.regressed, false);
  assert.equal(describeDefectDelta(d), "Defects unchanged (3 before, 3 after).");
  assert.equal(describeDefectDelta(diffDefectCensus(c({}), c({}))), "Defects unchanged (0 before, 0 after).");
});

test("a falling source is reported but does not fail the gate", () => {
  const d = diffDefectCensus(c({ unhandledrejection: 4 }), c({ unhandledrejection: 1 }));
  assert.equal(d.regressed, false);
  assert.equal(d.fell[0].delta, -3);
  assert.equal(describeDefectDelta(d), "No source rose; fewer defects from unhandledrejection 4 -> 1.");
});

test("adjusts for a longer after-window", () => {
  // 2 in 1 min before vs 4 in 2 min after is the same rate: no rise.
  const same = diffDefectCensus(c({ "window.error": 2 }, 60000), c({ "window.error": 4 }, 120000));
  assert.equal(same.regressed, false);
  const rose = diffDefectCensus(c({ "window.error": 2 }, 60000), c({ "window.error": 6 }, 120000));
  assert.equal(rose.rose[0].delta, 1);
});

test("orders rises by size, then name, and lists every rise", () => {
  const d = diffDefectCensus(c({}), c({ b: 1, a: 1, "react.boundary": 3 }));
  assert.deepEqual(d.rose.map((s) => s.source), ["react.boundary", "a", "b"]);
  assert.equal(describeDefectDelta(d), "Defects rose from react.boundary 0 -> 3, a 0 -> 1, b 0 -> 1.");
});
