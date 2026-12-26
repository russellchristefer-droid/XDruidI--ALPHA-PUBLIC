import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCanonicalFixturePack,
  runCanonicalFixturePack,
} from "./playback-fixtures.ts";
import {
  diffFixturePackRuns,
  diffPlaybackReplays,
  formatPlaybackDiffReport,
  summarizeDiffForWatcher,
} from "./playback-diff.ts";

test("diffFixturePackRuns reports CLEAN and identical when comparing two identical canonical runs", () => {
  const baseline = runCanonicalFixturePack();
  const candidate = runCanonicalFixturePack();
  const diff = diffFixturePackRuns(baseline, candidate);

  assert.equal(diff.ok, true);
  assert.equal(diff.identical, true);
  assert.equal(diff.criticalCount, 0);
  assert.equal(diff.warningCount, 0);
  assert.equal(diff.infoCount, 0);
  assert.equal(diff.changedFixtureIds.length, 0);
  assert.equal(diff.findings.length, 0);
  assert.match(summarizeDiffForWatcher(diff), /Playback diff: CLEAN/);
  assert.match(formatPlaybackDiffReport(diff), /No drift detected./);
});

test("diffPlaybackReplays pinpoints marker-frame-shift, missing markers, and extra markers", () => {
  const pack = runCanonicalFixturePack();
  const chopItem = pack.items.find((i) => i.id === "canonical-tool-chop");
  assert.ok(chopItem, "canonical-tool-chop fixture should exist");
  const baseReport = chopItem.report;
  assert.ok(baseReport.markerSequence.length >= 1);

  // Simulate a 1-frame shift on marker #1 (e.g. chop frame 3 -> frame 4 regression)
  const shiftedCandidate = {
    ...baseReport,
    digest: "deadbeef",
    markerSequence: baseReport.markerSequence.map((m, idx) =>
      idx === 0 ? { ...m, frame: m.frame + 1 } : m,
    ),
  };
  const shiftDiff = diffPlaybackReplays(baseReport, shiftedCandidate);
  assert.equal(shiftDiff.identical, false);
  const frameShift = shiftDiff.findings.find(
    (f) => f.category === "marker-frame-shift",
  );
  assert.ok(frameShift, "should detect marker-frame-shift");
  assert.equal(frameShift.severity, "critical");
  assert.match(frameShift.summary, /\+1/);

  // Simulate a missing marker
  const missingCandidate = {
    ...baseReport,
    digest: "cafebabe",
    markerSequence: baseReport.markerSequence.slice(0, -1),
  };
  const missingDiff = diffPlaybackReplays(baseReport, missingCandidate);
  assert.equal(missingDiff.markerCountDelta, -1);
  assert.ok(
    missingDiff.findings.some(
      (f) => f.category === "marker-missing" && f.severity === "critical",
    ),
  );

  // Simulate an extra phantom marker
  const extraCandidate = {
    ...baseReport,
    digest: "12345678",
    markerSequence: [
      ...baseReport.markerSequence,
      { ...baseReport.markerSequence[0], step: 99, key: "phantom" },
    ],
  };
  const extraDiff = diffPlaybackReplays(baseReport, extraCandidate);
  assert.equal(extraDiff.markerCountDelta, 1);
  assert.ok(
    extraDiff.findings.some(
      (f) => f.category === "marker-added" && f.severity === "warning",
    ),
  );
});

test("diffFixturePackRuns flags missing fixtures and coverage regressions as critical", () => {
  const fullEntries = buildCanonicalFixturePack();
  const baseline = runCanonicalFixturePack(fullEntries);
  const trimmedEntries = fullEntries.filter((e) => e.id !== "canonical-tool-fill");
  const candidate = runCanonicalFixturePack(trimmedEntries);

  const diff = diffFixturePackRuns(baseline, candidate);
  assert.equal(diff.ok, false);
  assert.equal(diff.identical, false);
  assert.deepEqual(diff.missingFixtureIds, ["canonical-tool-fill"]);
  assert.ok(diff.criticalCount >= 2);
  assert.ok(
    diff.findings.some(
      (f) => f.category === "fixture-missing" && f.fixtureId === "canonical-tool-fill",
    ),
  );
  assert.ok(
    diff.findings.some((f) => f.category === "coverage-regression"),
  );

  const headline = summarizeDiffForWatcher(diff);
  assert.match(headline, /REGRESSION/);
  assert.match(headline, /canonical-tool-fill/);

  const formatted = formatPlaybackDiffReport(diff);
  assert.match(formatted, /CRITICAL/);
  assert.match(formatted, /fixture-missing/);
});

test("diffFixturePackRuns flags verification regression and error-delta as critical", () => {
  const baseline = runCanonicalFixturePack();
  const targetIdx = baseline.items.findIndex((i) => i.id === "canonical-walk-s");
  assert.ok(targetIdx >= 0);

  const mutatedItems = baseline.items.map((item, idx) =>
    idx !== targetIdx
      ? item
      : {
          ...item,
          verification: {
            ok: false,
            failures: ["expected foot_land at frame 1, got none"],
          },
          report: {
            ...item.report,
            totalErrors: item.report.totalErrors + 2,
            digest: "bad00001",
          },
        },
  );

  const candidate = {
    ...baseline,
    ok: false,
    passedFixtures: baseline.passedFixtures - 1,
    failedFixtures: baseline.failedFixtures + 1,
    totalErrors: baseline.totalErrors + 2,
    packDigest: "badpack1",
    items: mutatedItems,
  };

  const diff = diffFixturePackRuns(baseline, candidate);
  assert.equal(diff.ok, false);
  assert.ok(
    diff.findings.some(
      (f) =>
        f.category === "verification-regression" &&
        f.fixtureId === "canonical-walk-s" &&
        f.severity === "critical",
    ),
  );
  assert.ok(
    diff.findings.some(
      (f) =>
        f.category === "error-delta" &&
        f.fixtureId === "canonical-walk-s" &&
        f.severity === "critical",
    ),
  );
});

test("diffFixturePackRuns records added fixtures as info and digest-only shifts as warning", () => {
  const fullEntries = buildCanonicalFixturePack();
  const baseEntries = fullEntries.filter(
    (e) => e.id !== "canonical-chain-survival-multiskill",
  );
  const baseline = runCanonicalFixturePack(baseEntries);
  const candidate = runCanonicalFixturePack(fullEntries);

  const addedDiff = diffFixturePackRuns(baseline, candidate);
  assert.equal(addedDiff.ok, true);
  assert.deepEqual(addedDiff.addedFixtureIds, ["canonical-chain-survival-multiskill"]);
  assert.ok(
    addedDiff.findings.some(
      (f) =>
        f.category === "fixture-added" &&
        f.fixtureId === "canonical-chain-survival-multiskill" &&
        f.severity === "info",
    ),
  );

  // Digest-only shift with identical markers and passing verification
  const digestOnlyCandidate = {
    ...candidate,
    packDigest: "ffffffff",
    items: candidate.items.map((item, idx) =>
      idx === 0
        ? { ...item, report: { ...item.report, digest: "eeeeeeee" } }
        : item,
    ),
  };
  const digestDiff = diffFixturePackRuns(candidate, digestOnlyCandidate);
  assert.equal(digestDiff.ok, true);
  assert.equal(digestDiff.identical, false);
  assert.ok(digestDiff.warningCount >= 1);
  assert.match(summarizeDiffForWatcher(digestDiff), /PASS WITH WARNINGS/);
});
