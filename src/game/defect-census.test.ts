import { test } from "node:test";
import assert from "node:assert/strict";
import { defectSource, describeDefectCensus, startDefectCensus } from "./defect-census.ts";

test("reads the boundary source without keeping the stack", () => {
  const rec = { message: "boom", context: "react.boundary:\n    at Yard (AssayGame.tsx)" };
  assert.equal(defectSource(["[XDruid defect]", rec]), "react.boundary");
});

test("reads window and rejection sources and ignores other errors", () => {
  assert.equal(defectSource(["[XDruid defect]", { context: "window.error" }]), "window.error");
  assert.equal(defectSource(["[XDruid defect]", { context: "unhandledrejection" }]), "unhandledrejection");
  assert.equal(defectSource(["[XDruid defect]", "no record"]), "unknown");
  assert.equal(defectSource(["[XDruid defect]", { context: 7 }]), "unknown");
  assert.equal(defectSource(["[other] x"]), null);
  assert.equal(defectSource([new Error("x")]), null);
});

test("counts defects by source and still prints every call", () => {
  const printed: unknown[][] = [];
  const sink = { error: (...a: unknown[]) => void printed.push(a) };
  const original = sink.error;
  let t = 1000;
  const census = startDefectCensus(sink, () => t);
  sink.error("[XDruid defect]", { context: "react.boundary:stack" });
  sink.error("[XDruid defect]", { context: "window.error" });
  sink.error("[XDruid defect]", { context: "react.boundary:other" });
  sink.error("plain error");
  t = 4000;
  const c = census.stop();
  assert.equal(printed.length, 4);
  assert.equal(sink.error, original);
  assert.deepEqual(c, { defects: 3, bySource: { "react.boundary": 2, "window.error": 1 }, windowMs: 3000 });
  assert.equal(describeDefectCensus(c), "3 defects logged: react.boundary 2, window.error 1.");
});

test("stop leaves a later wrapper in place", () => {
  const sink = { error: (..._a: unknown[]) => {} };
  const census = startDefectCensus(sink, () => 0);
  const later = (..._a: unknown[]) => {};
  sink.error = later;
  census.stop();
  assert.equal(sink.error, later);
});

test("says so when nothing was logged", () => {
  assert.equal(describeDefectCensus({ defects: 0, bySource: {}, windowMs: 0 }), "No defects logged.");
  assert.equal(describeDefectCensus({ defects: 1, bySource: { "window.error": 1 }, windowMs: 0 }), "1 defect logged: window.error 1.");
});
