import test from "node:test";
import assert from "node:assert/strict";
import {
  auditFixtureCoverage,
  buildCanonicalFixturePack,
  buildMultiSkillSurvivalChainFixture,
  buildToolActionFixture,
  buildWalkDirectionFixture,
  formatFixturePackReport,
  runCanonicalFixturePack,
} from "./playback-fixtures.ts";
import { TOOL_ANIM } from "./player-anim.ts";
import { TOOL_CONTACT_BY_SHEET } from "./tool-clips.ts";
import { WALK_FOOT_LAND_BY_DIR } from "./walk-clips.ts";

test("ANIM-MARKER-011: canonical fixture pack covers 100% of walk directions and measured tools", () => {
  const pack = buildCanonicalFixturePack();
  const audit = auditFixtureCoverage(pack);

  assert.equal(audit.ok, true);
  assert.deepEqual(audit.missingWalkDirs, []);
  assert.deepEqual(audit.missingTools, []);
  assert.equal(audit.coveredWalkDirs.length, 4);
  assert.equal(audit.coveredTools.length, Object.keys(TOOL_ANIM).length);
  // 4 walk + 8 tool + 1 multi-skill survival chain = 13 canonical fixtures
  assert.equal(pack.length, 4 + Object.keys(TOOL_ANIM).length + 1);
});

test("ANIM-MARKER-011: runCanonicalFixturePack passes all fixtures with deterministic golden digest", () => {
  const runA = runCanonicalFixturePack();
  const runB = runCanonicalFixturePack();

  assert.equal(runA.ok, true, runA.failures.join("; "));
  assert.equal(runA.failedFixtures, 0);
  assert.equal(runA.totalErrors, 0);
  assert.equal(runA.packDigest, runB.packDigest, "packDigest must be deterministic");
  assert.match(runA.packDigest, /^[0-9a-f]{8}$/);

  const verified = runCanonicalFixturePack(undefined, runA.packDigest);
  assert.equal(verified.ok, true);
});

test("ANIM-MARKER-011: every tool fixture fires tool_contact on ratified table frame and notes chop drift", () => {
  for (const [kind, spec] of Object.entries(TOOL_ANIM)) {
    const entry = buildToolActionFixture(kind);
    const run = runCanonicalFixturePack([entry]);
    const item = run.items[0];
    assert.equal(item.verification.ok, true, `${kind}: ${item.verification.failures.join("; ")}`);
    assert.equal(item.report.markerSequence.length, 1);
    assert.equal(item.report.markerSequence[0].marker, "tool_contact");
    assert.equal(item.report.markerSequence[0].frame, TOOL_CONTACT_BY_SHEET[spec.sheet]);

    if (kind === "chop") {
      assert.equal(item.report.markerSequence[0].frame, 3, "chop must resolve on ratified frame 3");
      assert.equal(item.driftNotes.length, 1, "chop must carry watcher drift note");
      assert.match(item.driftNotes[0], /frame 4 of 6.*1 frame late/i);
    } else {
      assert.equal(item.driftNotes.length, 0);
    }
  }
});

test("ANIM-MARKER-011: every walk fixture fires foot_land on measured frames per direction", () => {
  for (const dir of ["s", "e", "w", "n"] as const) {
    const entry = buildWalkDirectionFixture(dir);
    const run = runCanonicalFixturePack([entry]);
    const item = run.items[0];
    assert.equal(item.verification.ok, true, `walk:${dir}: ${item.verification.failures.join("; ")}`);
    const frames = item.report.markerSequence.map((m) => m.frame);
    assert.deepEqual(frames, [...WALK_FOOT_LAND_BY_DIR[dir]]);
  }
});

test("ANIM-MARKER-011: multi-skill survival chain blocks phantom markers and pack flags digest mismatch", () => {
  const chain = buildMultiSkillSurvivalChainFixture();
  const chainRun = runCanonicalFixturePack([chain]);
  const item = chainRun.items[0];
  assert.equal(item.verification.ok, true, item.verification.failures.join("; "));
  // chop was paused and seeked past frame 3, so act:chop must NOT emit tool_contact
  const chopMarkers = item.report.markerSequence.filter((m) => m.clipId === "act:chop");
  assert.equal(chopMarkers.length, 0, "seeked chop must emit zero phantom markers");

  const badDigest = runCanonicalFixturePack(undefined, "00000000");
  assert.equal(badDigest.ok, false);
  assert.ok(badDigest.failures.some((f) => f.includes("packDigest mismatch")));
});

test("ANIM-MARKER-011: formatFixturePackReport produces readable watcher/QA summary with drift note", () => {
  const run = runCanonicalFixturePack();
  const text = formatFixturePackReport(run);

  assert.match(text, /Playback Fixture Pack: PASS \(13\/13 fixtures/);
  assert.match(text, /Coverage: walk 4\/4, tools 8\/8/);
  assert.match(text, /canonical-tool-chop/);
  assert.match(text, /drift note: chop: the axe lands on frame 4 of 6/);
});
