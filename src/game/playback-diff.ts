import type {
  FixturePackItemResult,
  FixturePackRunReport,
} from "./playback-fixtures.ts";
import type {
  PlaybackReplayReport,
  ReplayMarkerRecord,
} from "./playback-replay.ts";

/**
 * ANIM-MARKER-012 — Watcher-explainability diff & regression-triage adapter.
 *
 * Pure, engine-native comparison between baseline and candidate playback replay
 * or canonical fixture-pack runs. Pinpoints exact clip, frame, marker, error,
 * coverage, and digest shifts for QA triage and watcher-panel explainability.
 * Does not touch save.ts, logic.ts, draw.ts, or player-anim.ts.
 */

export type DiffSeverity = "critical" | "warning" | "info";

export type DiffCategory =
  | "fixture-missing"
  | "fixture-added"
  | "verification-regression"
  | "verification-fixed"
  | "marker-missing"
  | "marker-added"
  | "marker-frame-shift"
  | "marker-clip-shift"
  | "clip-transition-drift"
  | "error-delta"
  | "coverage-regression"
  | "digest-mismatch";

export type PlaybackDiffFinding = {
  readonly severity: DiffSeverity;
  readonly category: DiffCategory;
  readonly fixtureId: string;
  readonly summary: string;
  readonly baselineValue?: string;
  readonly candidateValue?: string;
  readonly step?: number;
  readonly clipId?: string;
  readonly frame?: number;
};

export type ReplayDiffReport = {
  readonly fixtureId: string;
  readonly identical: boolean;
  readonly digestChanged: boolean;
  readonly baselineDigest: string;
  readonly candidateDigest: string;
  readonly markerCountDelta: number;
  readonly errorCountDelta: number;
  readonly clipTransitionsChanged: boolean;
  readonly findings: readonly PlaybackDiffFinding[];
};

export type FixturePackDiffReport = {
  readonly ok: boolean;
  readonly identical: boolean;
  readonly baselinePackDigest: string;
  readonly candidatePackDigest: string;
  readonly totalBaselineFixtures: number;
  readonly totalCandidateFixtures: number;
  readonly changedFixtureIds: readonly string[];
  readonly missingFixtureIds: readonly string[];
  readonly addedFixtureIds: readonly string[];
  readonly criticalCount: number;
  readonly warningCount: number;
  readonly infoCount: number;
  readonly itemDiffs: readonly ReplayDiffReport[];
  readonly findings: readonly PlaybackDiffFinding[];
};

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function formatMarkerRef(m: ReplayMarkerRecord): string {
  return `${m.clipId}@f${m.frame}:${m.marker} (step ${m.step})`;
}

/**
 * Compares two PlaybackReplayReport runs for the same fixture and returns
 * structured findings pinpointing marker, clip, error, and digest drift.
 */
export function diffPlaybackReplays(
  baseline: PlaybackReplayReport,
  candidate: PlaybackReplayReport,
): ReplayDiffReport {
  const fixtureId = baseline.fixtureId;
  const findings: PlaybackDiffFinding[] = [];

  const errorCountDelta = candidate.totalErrors - baseline.totalErrors;
  if (errorCountDelta !== 0) {
    findings.push({
      severity: errorCountDelta > 0 ? "critical" : "info",
      category: "error-delta",
      fixtureId,
      summary:
        errorCountDelta > 0
          ? `Playback error count increased from ${baseline.totalErrors} to ${candidate.totalErrors} (+${errorCountDelta})`
          : `Playback error count decreased from ${baseline.totalErrors} to ${candidate.totalErrors} (${errorCountDelta})`,
      baselineValue: String(baseline.totalErrors),
      candidateValue: String(candidate.totalErrors),
    });
  }

  const clipTransitionsChanged = !arraysEqual(
    baseline.clipTransitions,
    candidate.clipTransitions,
  );
  if (clipTransitionsChanged) {
    findings.push({
      severity: "warning",
      category: "clip-transition-drift",
      fixtureId,
      summary: `Clip transition sequence changed (${baseline.clipTransitions.join(" -> ")} vs ${candidate.clipTransitions.join(" -> ")})`,
      baselineValue: baseline.clipTransitions.join(" -> "),
      candidateValue: candidate.clipTransitions.join(" -> "),
    });
  }

  const baseMarkers = baseline.markerSequence;
  const candMarkers = candidate.markerSequence;
  const minLen = Math.min(baseMarkers.length, candMarkers.length);

  for (let i = 0; i < minLen; i++) {
    const b = baseMarkers[i];
    const c = candMarkers[i];
    if (b.clipId === c.clipId && b.marker === c.marker && b.frame === c.frame) {
      continue;
    }
    if (b.clipId === c.clipId && b.marker === c.marker && b.frame !== c.frame) {
      const delta = c.frame - b.frame;
      const sign = delta > 0 ? `+${delta}` : String(delta);
      findings.push({
        severity: "critical",
        category: "marker-frame-shift",
        fixtureId,
        summary: `Marker #${i + 1} (${b.marker}) in ${b.clipId} shifted from frame ${b.frame} to frame ${c.frame} (${sign})`,
        baselineValue: formatMarkerRef(b),
        candidateValue: formatMarkerRef(c),
        step: c.step,
        clipId: c.clipId,
        frame: c.frame,
      });
    } else {
      findings.push({
        severity: "critical",
        category: "marker-clip-shift",
        fixtureId,
        summary: `Marker #${i + 1} changed from ${formatMarkerRef(b)} to ${formatMarkerRef(c)}`,
        baselineValue: formatMarkerRef(b),
        candidateValue: formatMarkerRef(c),
        step: c.step,
        clipId: c.clipId,
        frame: c.frame,
      });
    }
  }

  if (baseMarkers.length > candMarkers.length) {
    for (let i = minLen; i < baseMarkers.length; i++) {
      const b = baseMarkers[i];
      findings.push({
        severity: "critical",
        category: "marker-missing",
        fixtureId,
        summary: `Missing marker #${i + 1}: expected ${formatMarkerRef(b)}`,
        baselineValue: formatMarkerRef(b),
        step: b.step,
        clipId: b.clipId,
        frame: b.frame,
      });
    }
  } else if (candMarkers.length > baseMarkers.length) {
    for (let i = minLen; i < candMarkers.length; i++) {
      const c = candMarkers[i];
      findings.push({
        severity: "warning",
        category: "marker-added",
        fixtureId,
        summary: `Unexpected extra marker #${i + 1}: ${formatMarkerRef(c)}`,
        candidateValue: formatMarkerRef(c),
        step: c.step,
        clipId: c.clipId,
        frame: c.frame,
      });
    }
  }

  const digestChanged = baseline.digest !== candidate.digest;
  if (digestChanged && findings.length === 0) {
    findings.push({
      severity: "warning",
      category: "digest-mismatch",
      fixtureId,
      summary: `Replay digest changed (${baseline.digest} -> ${candidate.digest}) without marker sequence change (trace/timing shift)`,
      baselineValue: baseline.digest,
      candidateValue: candidate.digest,
    });
  }

  return {
    fixtureId,
    identical: !digestChanged && findings.length === 0,
    digestChanged,
    baselineDigest: baseline.digest,
    candidateDigest: candidate.digest,
    markerCountDelta: candMarkers.length - baseMarkers.length,
    errorCountDelta,
    clipTransitionsChanged,
    findings,
  };
}

/**
 * Compares two FixturePackRunReport runs (baseline vs candidate) and returns a
 * complete regression-triage report with severity counts and per-fixture diffs.
 */
export function diffFixturePackRuns(
  baseline: FixturePackRunReport,
  candidate: FixturePackRunReport,
): FixturePackDiffReport {
  const findings: PlaybackDiffFinding[] = [];
  const itemDiffs: ReplayDiffReport[] = [];
  const changedFixtureIds: string[] = [];
  const missingFixtureIds: string[] = [];
  const addedFixtureIds: string[] = [];

  const baseById = new Map<string, FixturePackItemResult>();
  for (const item of baseline.items) {
    baseById.set(item.id, item);
  }
  const candById = new Map<string, FixturePackItemResult>();
  for (const item of candidate.items) {
    candById.set(item.id, item);
  }

  // Coverage regressions
  const baseWalkSet = new Set(baseline.coverage.coveredWalkDirs);
  const candWalkSet = new Set(candidate.coverage.coveredWalkDirs);
  const lostWalkDirs = [...baseWalkSet].filter((d) => !candWalkSet.has(d));
  if (lostWalkDirs.length > 0) {
    findings.push({
      severity: "critical",
      category: "coverage-regression",
      fixtureId: "$pack",
      summary: `Walk direction coverage regressed: lost ${lostWalkDirs.join(", ")}`,
      baselineValue: baseline.coverage.coveredWalkDirs.join(", "),
      candidateValue: candidate.coverage.coveredWalkDirs.join(", "),
    });
  }

  const baseToolSet = new Set(baseline.coverage.coveredTools);
  const candToolSet = new Set(candidate.coverage.coveredTools);
  const lostTools = [...baseToolSet].filter((t) => !candToolSet.has(t));
  if (lostTools.length > 0) {
    findings.push({
      severity: "critical",
      category: "coverage-regression",
      fixtureId: "$pack",
      summary: `Tool action coverage regressed: lost ${lostTools.join(", ")}`,
      baselineValue: baseline.coverage.coveredTools.join(", "),
      candidateValue: candidate.coverage.coveredTools.join(", "),
    });
  }

  // Per-fixture matching
  for (const baseItem of baseline.items) {
    const candItem = candById.get(baseItem.id);
    if (!candItem) {
      missingFixtureIds.push(baseItem.id);
      changedFixtureIds.push(baseItem.id);
      findings.push({
        severity: "critical",
        category: "fixture-missing",
        fixtureId: baseItem.id,
        summary: `Fixture "${baseItem.id}" (${baseItem.title}) is missing from candidate pack`,
        baselineValue: baseItem.report.digest,
      });
      continue;
    }

    let fixtureChanged = false;

    if (baseItem.verification.ok && !candItem.verification.ok) {
      fixtureChanged = true;
      findings.push({
        severity: "critical",
        category: "verification-regression",
        fixtureId: baseItem.id,
        summary: `Fixture "${baseItem.id}" regressed from PASS to FAIL: ${candItem.verification.failures.join("; ")}`,
        baselineValue: "PASS",
        candidateValue: `FAIL (${candItem.verification.failures.length})`,
      });
    } else if (!baseItem.verification.ok && candItem.verification.ok) {
      fixtureChanged = true;
      findings.push({
        severity: "info",
        category: "verification-fixed",
        fixtureId: baseItem.id,
        summary: `Fixture "${baseItem.id}" recovered from FAIL to PASS`,
        baselineValue: `FAIL (${baseItem.verification.failures.length})`,
        candidateValue: "PASS",
      });
    }

    const replayDiff = diffPlaybackReplays(baseItem.report, candItem.report);
    itemDiffs.push(replayDiff);
    if (!replayDiff.identical) {
      fixtureChanged = true;
      for (const f of replayDiff.findings) {
        findings.push(f);
      }
    }

    if (fixtureChanged) {
      changedFixtureIds.push(baseItem.id);
    }
  }

  for (const candItem of candidate.items) {
    if (!baseById.has(candItem.id)) {
      addedFixtureIds.push(candItem.id);
      changedFixtureIds.push(candItem.id);
      findings.push({
        severity: "info",
        category: "fixture-added",
        fixtureId: candItem.id,
        summary: `New fixture "${candItem.id}" (${candItem.title}) added to candidate pack (digest ${candItem.report.digest})`,
        candidateValue: candItem.report.digest,
      });
    }
  }

  if (baseline.packDigest !== candidate.packDigest) {
    const hasCritical = findings.some((f) => f.severity === "critical");
    findings.push({
      severity: hasCritical ? "info" : "warning",
      category: "digest-mismatch",
      fixtureId: "$pack",
      summary: `Pack digest changed: ${baseline.packDigest} -> ${candidate.packDigest}`,
      baselineValue: baseline.packDigest,
      candidateValue: candidate.packDigest,
    });
  }

  let criticalCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  for (const f of findings) {
    if (f.severity === "critical") criticalCount++;
    else if (f.severity === "warning") warningCount++;
    else infoCount++;
  }

  return {
    ok: criticalCount === 0,
    identical:
      baseline.packDigest === candidate.packDigest && findings.length === 0,
    baselinePackDigest: baseline.packDigest,
    candidatePackDigest: candidate.packDigest,
    totalBaselineFixtures: baseline.totalFixtures,
    totalCandidateFixtures: candidate.totalFixtures,
    changedFixtureIds,
    missingFixtureIds,
    addedFixtureIds,
    criticalCount,
    warningCount,
    infoCount,
    itemDiffs,
    findings,
  };
}

/**
 * Compact single-line headline for the watcher explainability panel.
 */
export function summarizeDiffForWatcher(diff: FixturePackDiffReport): string {
  if (diff.identical) {
    return `Playback diff: CLEAN (${diff.totalCandidateFixtures} fixtures, digest ${diff.candidatePackDigest})`;
  }
  const verdict = !diff.ok
    ? "REGRESSION"
    : diff.warningCount > 0
      ? "PASS WITH WARNINGS"
      : "CHANGED (INFO)";
  const fixtures =
    diff.changedFixtureIds.length > 0
      ? ` [${diff.changedFixtureIds.join(", ")}]`
      : "";
  return `Playback diff: ${verdict} — ${diff.criticalCount} critical, ${diff.warningCount} warning, ${diff.infoCount} info across ${diff.changedFixtureIds.length} fixture(s)${fixtures}`;
}

/**
 * Plain-language QA/watcher triage report for automated regression checks.
 */
export function formatPlaybackDiffReport(diff: FixturePackDiffReport): string {
  const lines: string[] = [
    summarizeDiffForWatcher(diff),
    `Digests: baseline ${diff.baselinePackDigest} (${diff.totalBaselineFixtures} fixtures) vs candidate ${diff.candidatePackDigest} (${diff.totalCandidateFixtures} fixtures)`,
  ];

  if (diff.findings.length === 0) {
    lines.push("No drift detected.");
    return lines.join("\n");
  }

  const order: readonly DiffSeverity[] = ["critical", "warning", "info"];
  for (const sev of order) {
    const group = diff.findings.filter((f) => f.severity === sev);
    if (group.length === 0) continue;
    lines.push(`${sev.toUpperCase()} (${group.length}):`);
    for (const f of group) {
      lines.push(`  - [${f.fixtureId}] (${f.category}) ${f.summary}`);
    }
  }

  return lines.join("\n");
}
