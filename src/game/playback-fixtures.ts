/**
 * ANIM-MARKER-011 — canonical playback fixture pack and watcher explainability
 * golden-digest adapter (contract-to-engine adapter).
 *
 * Contract source:
 * - docs/COS_ADDENDUM_16_ANIMATION.md 16.3 item 2 (consequence fires on the exact
 *   contact frame) and 16.4 (never carry over an old marker value).
 * - docs/DRUIDI_MARKER_TABLE.md (ratified tool_contact frames for water, shovel,
 *   scythe, axe, hammer and measured walk foot_land frames for s, e, w, n).
 * - docs/DRUIDI_BOT_CONTRACT.md (readability / watcher explainability & deterministic
 *   QA regression checks).
 *
 * Pure and unwired: zero I/O, zero save-data touch, zero mutation of logic.ts/draw.ts.
 * Builds a complete canonical suite of PlaybackFixture entries covering every measured
 * walk direction and every measured TOOL_ANIM action plus a multi-skill survival chain,
 * runs them through playback-replay.ts, audits coverage, computes a deterministic
 * suite-level FNV-1a digest, and formats a plain-language QA/watcher report.
 */
import type { Dir } from "./content.ts";
import { TOOL_ANIM, WALK_ANIM, type AnimInput } from "./player-anim.ts";
import {
  TOOL_CONTACT_BY_SHEET,
  TOOL_FRAME_MS,
  describeToolContact,
  toolContactDrift,
} from "./tool-clips.ts";
import { WALK_FOOT_LAND_BY_DIR, walkFrameMs } from "./walk-clips.ts";
import {
  replayPlaybackFixture,
  verifyPlaybackReplay,
  type ExpectedMarkerSpec,
  type PlaybackFixture,
  type PlaybackFixtureStep,
  type PlaybackReplayExpectation,
  type PlaybackReplayReport,
  type ReplayVerification,
} from "./playback-replay.ts";

export type FixturePillar =
  | "tile-click-world"
  | "survival"
  | "multi-skill"
  | "open-ended-growth"
  | "deep-occult";

export type CanonicalFixtureEntry = {
  readonly id: string;
  readonly title: string;
  readonly pillars: readonly FixturePillar[];
  readonly coversWalkDirs: readonly Dir[];
  readonly coversTools: readonly string[];
  readonly fixture: PlaybackFixture;
  readonly expectation: PlaybackReplayExpectation;
};

export type FixtureCoverageAudit = {
  readonly ok: boolean;
  readonly expectedWalkDirs: readonly Dir[];
  readonly coveredWalkDirs: readonly Dir[];
  readonly missingWalkDirs: readonly Dir[];
  readonly expectedTools: readonly string[];
  readonly coveredTools: readonly string[];
  readonly missingTools: readonly string[];
};

export type FixturePackItemResult = {
  readonly id: string;
  readonly title: string;
  readonly pillars: readonly FixturePillar[];
  readonly report: PlaybackReplayReport;
  readonly verification: ReplayVerification;
  readonly driftNotes: readonly string[];
};

export type FixturePackRunReport = {
  readonly ok: boolean;
  readonly totalFixtures: number;
  readonly passedFixtures: number;
  readonly failedFixtures: number;
  readonly totalMarkers: number;
  readonly totalErrors: number;
  readonly packDigest: string;
  readonly coverage: FixtureCoverageAudit;
  readonly items: readonly FixturePackItemResult[];
  readonly failures: readonly string[];
};

const ALL_DIRS: readonly Dir[] = ["s", "e", "w", "n"];

function makeWalkInput(dir: Dir, speed: number = WALK_ANIM.refSpeed): AnimInput {
  return {
    dir,
    speed,
    downed: false,
    hands: false,
    action: null,
    cast: false,
    tool: null,
  };
}

function makeIdleInput(dir: Dir = "s"): AnimInput {
  return {
    dir,
    speed: 0,
    downed: false,
    hands: false,
    action: null,
    cast: false,
    tool: null,
  };
}

function makeToolInput(kind: string, dir: Dir = "e"): AnimInput {
  const spec = TOOL_ANIM[kind];
  if (!spec) throw new Error(`unknown tool action: ${kind}`);
  return {
    dir,
    speed: 0,
    downed: false,
    hands: false,
    action: {
      kind,
      elapsed: 0,
      dur: (spec.frames * TOOL_FRAME_MS) / 1000,
    },
    cast: false,
    tool: spec.sheet,
  };
}

/**
 * Builds a canonical 8-frame walk-cycle fixture for one facing at refSpeed (64 px/s),
 * asserting both measured foot_land markers from WALK_FOOT_LAND_BY_DIR.
 */
export function buildWalkDirectionFixture(dir: Dir): CanonicalFixtureEntry {
  const frameMs = walkFrameMs(WALK_ANIM.refSpeed);
  const [f0, f1] = WALK_FOOT_LAND_BY_DIR[dir];
  const steps: PlaybackFixtureStep[] = [];
  for (let i = 1; i <= 7; i++) {
    steps.push({ kind: "tick", dtMs: frameMs, label: `walk-${dir}-f${i}` });
  }

  const expectedMarkerSequence: readonly ExpectedMarkerSpec[] = [
    { clipId: `walk:${dir}`, frame: f0, marker: "foot_land" },
    { clipId: `walk:${dir}`, frame: f1, marker: "foot_land" },
  ];

  return {
    id: `canonical-walk-${dir}`,
    title: `Walk cycle (${dir}) at ref speed`,
    pillars: ["tile-click-world"],
    coversWalkDirs: [dir],
    coversTools: [],
    fixture: {
      id: `canonical-walk-${dir}`,
      description: `8-frame walk (${dir}) verifying foot_land on frames ${f0} and ${f1}`,
      initialInput: makeWalkInput(dir),
      steps,
    },
    expectation: {
      expectedMarkerSequence,
      expectedFinalClipId: `walk:${dir}`,
      expectedFinalFrame: 7,
      maxErrors: 0,
      forbiddenDispatchesOnSeek: true,
      forbiddenDispatchesWhilePaused: true,
    },
  };
}

/**
 * Builds a canonical one-shot tool fixture for a measured TOOL_ANIM action,
 * asserting tool_contact fires on the exact ratified DRUIDI_MARKER_TABLE.md frame.
 */
export function buildToolActionFixture(kind: string, dir: Dir = "e"): CanonicalFixtureEntry {
  const spec = TOOL_ANIM[kind];
  if (!spec) throw new Error(`unknown tool action: ${kind}`);
  const contactFrame = TOOL_CONTACT_BY_SHEET[spec.sheet];
  if (contactFrame === undefined) {
    throw new Error(`unmeasured tool sheet for ${kind}: ${spec.sheet}`);
  }

  const steps: PlaybackFixtureStep[] = [];
  for (let i = 1; i < spec.frames; i++) {
    steps.push({ kind: "tick", dtMs: TOOL_FRAME_MS, label: `${kind}-f${i}` });
  }

  const pillars: readonly FixturePillar[] =
    kind === "chop" || kind === "repair" || kind === "sharpen"
      ? ["survival", "multi-skill"]
      : ["tile-click-world", "survival", "multi-skill"];

  return {
    id: `canonical-tool-${kind}`,
    title: `Tool action (${kind} / ${spec.sheet})`,
    pillars,
    coversWalkDirs: [],
    coversTools: [kind],
    fixture: {
      id: `canonical-tool-${kind}`,
      description: `${spec.frames}-frame ${kind} (${spec.sheet}) verifying tool_contact on frame ${contactFrame}`,
      initialInput: makeToolInput(kind, dir),
      steps,
    },
    expectation: {
      expectedMarkerSequence: [
        { clipId: `act:${kind}`, frame: contactFrame, marker: "tool_contact" },
      ],
      expectedFinalClipId: `act:${kind}`,
      expectedFinalFrame: spec.frames - 1,
      maxErrors: 0,
      forbiddenDispatchesOnSeek: true,
      forbiddenDispatchesWhilePaused: true,
    },
  };
}

/**
 * Builds a curated multi-skill + survival + tile-click-world playback chain that
 * exercises walk -> chop (with pause/seek/resume zero-phantom-marker check) ->
 * water -> till -> harvest -> repair -> idle.
 */
export function buildMultiSkillSurvivalChainFixture(): CanonicalFixtureEntry {
  const walkMs = walkFrameMs(WALK_ANIM.refSpeed);
  const steps: PlaybackFixtureStep[] = [
    // Walk east through first foot_land (frame 2)
    { kind: "tick", dtMs: walkMs * 3, label: "walk-east-footfall-1" },
    // Switch to chop (axe), pause before contact, tick while paused, seek past contact, resume
    { kind: "tick", dtMs: TOOL_FRAME_MS, input: makeToolInput("chop", "e"), label: "start-chop" },
    { kind: "pause", label: "pause-mid-chop" },
    { kind: "tick", dtMs: TOOL_FRAME_MS * 4, label: "tick-paused-no-phantom" },
    { kind: "seek", frame: 4, label: "seek-past-chop-contact-no-phantom" },
    { kind: "resume", label: "resume-chop" },
    { kind: "tick", dtMs: TOOL_FRAME_MS, label: "finish-chop" },
    // Switch to water (contact frame 4)
    { kind: "tick", dtMs: TOOL_FRAME_MS, input: makeToolInput("water", "s"), label: "start-water" },
    { kind: "tick", dtMs: TOOL_FRAME_MS * 5, label: "water-through-contact" },
    // Switch to till (shovel, contact frame 2)
    { kind: "tick", dtMs: TOOL_FRAME_MS, input: makeToolInput("till", "s"), label: "start-till" },
    { kind: "tick", dtMs: TOOL_FRAME_MS * 3, label: "till-through-contact" },
    // Switch to harvest (scythe, contact frame 3)
    { kind: "tick", dtMs: TOOL_FRAME_MS, input: makeToolInput("harvest", "w"), label: "start-harvest" },
    { kind: "tick", dtMs: TOOL_FRAME_MS * 4, label: "harvest-through-contact" },
    // Switch to repair (hammer, contact frame 4)
    { kind: "tick", dtMs: TOOL_FRAME_MS, input: makeToolInput("repair", "n"), label: "start-repair" },
    { kind: "tick", dtMs: TOOL_FRAME_MS * 5, label: "repair-through-contact" },
    // Settle to idle
    { kind: "tick", dtMs: 200, input: makeIdleInput("s"), label: "settle-idle" },
  ];

  return {
    id: "canonical-chain-survival-multiskill",
    title: "Multi-skill survival chain with pause/seek control guard",
    pillars: ["tile-click-world", "survival", "multi-skill"],
    coversWalkDirs: ["e"],
    coversTools: ["chop", "water", "till", "harvest", "repair"],
    fixture: {
      id: "canonical-chain-survival-multiskill",
      description:
        "Walk east -> chop (pause/seek guard) -> water -> till -> harvest -> repair -> idle",
      initialInput: makeWalkInput("e"),
      steps,
    },
    expectation: {
      expectedMarkerSequence: [
        { clipId: "walk:e", frame: 2, marker: "foot_land" },
        { clipId: "act:water", frame: 4, marker: "tool_contact" },
        { clipId: "act:till", frame: 2, marker: "tool_contact" },
        { clipId: "act:harvest", frame: 3, marker: "tool_contact" },
        { clipId: "act:repair", frame: 4, marker: "tool_contact" },
      ],
      expectedFinalClipId: "idle",
      maxErrors: 0,
      forbiddenDispatchesOnSeek: true,
      forbiddenDispatchesWhilePaused: true,
    },
  };
}

/**
 * Returns the complete canonical fixture pack:
 * 4 walk directions + every measured TOOL_ANIM action + 1 multi-skill survival chain.
 */
export function buildCanonicalFixturePack(): readonly CanonicalFixtureEntry[] {
  const walkEntries = ALL_DIRS.map((dir) => buildWalkDirectionFixture(dir));
  const toolEntries = Object.entries(TOOL_ANIM)
    .filter(([, spec]) => TOOL_CONTACT_BY_SHEET[spec.sheet] !== undefined)
    .map(([kind]) => buildToolActionFixture(kind));
  return [...walkEntries, ...toolEntries, buildMultiSkillSurvivalChainFixture()];
}

/**
 * Audits that a fixture pack covers every walk direction (s, e, w, n) and every
 * TOOL_ANIM action whose sheet has a ratified marker in TOOL_CONTACT_BY_SHEET.
 */
export function auditFixtureCoverage(
  entries: readonly CanonicalFixtureEntry[],
): FixtureCoverageAudit {
  const expectedTools = Object.entries(TOOL_ANIM)
    .filter(([, spec]) => TOOL_CONTACT_BY_SHEET[spec.sheet] !== undefined)
    .map(([kind]) => kind);

  const dirSet = new Set<Dir>();
  const toolSet = new Set<string>();
  for (const e of entries) {
    for (const d of e.coversWalkDirs) dirSet.add(d);
    for (const t of e.coversTools) toolSet.add(t);
  }

  const coveredWalkDirs = ALL_DIRS.filter((d) => dirSet.has(d));
  const missingWalkDirs = ALL_DIRS.filter((d) => !dirSet.has(d));
  const coveredTools = expectedTools.filter((t) => toolSet.has(t));
  const missingTools = expectedTools.filter((t) => !toolSet.has(t));

  return {
    ok: missingWalkDirs.length === 0 && missingTools.length === 0,
    expectedWalkDirs: ALL_DIRS,
    coveredWalkDirs,
    missingWalkDirs,
    expectedTools,
    coveredTools,
    missingTools,
  };
}

/**
 * Pure FNV-1a 32-bit hex digest over canonical fixture result lines (browser- and
 * Node-identical, zero external deps).
 */
export function computePackDigest(items: readonly FixturePackItemResult[]): string {
  let hash = 0x811c9dc5;
  for (const item of items) {
    const line = [
      item.id,
      item.report.digest,
      item.verification.ok ? "ok" : "fail",
      String(item.report.totalDispatched),
      String(item.report.totalErrors),
    ].join("|");
    for (let i = 0; i < line.length; i++) {
      hash ^= line.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    hash ^= 10;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Runs every fixture in the pack through playback-replay.ts, audits coverage,
 * annotates known runtime-vs-table tool contact drift for watcher explainability,
 * and computes a deterministic suite-level golden digest.
 */
export function runCanonicalFixturePack(
  entries: readonly CanonicalFixtureEntry[] = buildCanonicalFixturePack(),
  expectedPackDigest?: string,
): FixturePackRunReport {
  const driftKinds = new Set(toolContactDrift().map((d) => d.kind));
  const coverage = auditFixtureCoverage(entries);
  const items: FixturePackItemResult[] = [];
  const failures: string[] = [];

  let passedFixtures = 0;
  let totalMarkers = 0;
  let totalErrors = 0;

  for (const entry of entries) {
    const report = replayPlaybackFixture(entry.fixture);
    const verification = verifyPlaybackReplay(report, entry.expectation);
    const driftNotes = entry.coversTools
      .filter((k) => driftKinds.has(k))
      .map((k) => describeToolContact(k));

    if (verification.ok) {
      passedFixtures++;
    } else {
      for (const f of verification.failures) {
        failures.push(`${entry.id}: ${f}`);
      }
    }

    totalMarkers += report.totalDispatched;
    totalErrors += report.totalErrors;

    items.push({
      id: entry.id,
      title: entry.title,
      pillars: entry.pillars,
      report,
      verification,
      driftNotes,
    });
  }

  if (!coverage.ok) {
    if (coverage.missingWalkDirs.length > 0) {
      failures.push(`missing walk coverage: ${coverage.missingWalkDirs.join(", ")}`);
    }
    if (coverage.missingTools.length > 0) {
      failures.push(`missing tool coverage: ${coverage.missingTools.join(", ")}`);
    }
  }

  const packDigest = computePackDigest(items);
  if (expectedPackDigest !== undefined && packDigest !== expectedPackDigest) {
    failures.push(`packDigest mismatch: expected ${expectedPackDigest}, got ${packDigest}`);
  }

  const failedFixtures = items.length - passedFixtures;
  return {
    ok: failures.length === 0,
    totalFixtures: items.length,
    passedFixtures,
    failedFixtures,
    totalMarkers,
    totalErrors,
    packDigest,
    coverage,
    items,
    failures,
  };
}

/**
 * Plain-language watcher/QA summary for the canonical fixture pack run.
 */
export function formatFixturePackReport(pack: FixturePackRunReport): string {
  const lines: string[] = [
    `Playback Fixture Pack: ${pack.ok ? "PASS" : "FAIL"} (${pack.passedFixtures}/${pack.totalFixtures} fixtures, ${pack.totalMarkers} markers, ${pack.totalErrors} errors, digest ${pack.packDigest})`,
    `Coverage: walk ${pack.coverage.coveredWalkDirs.length}/${pack.coverage.expectedWalkDirs.length}, tools ${pack.coverage.coveredTools.length}/${pack.coverage.expectedTools.length}`,
  ];

  for (const item of pack.items) {
    const status = item.verification.ok ? "PASS" : "FAIL";
    lines.push(
      `- [${status}] ${item.id} (${item.title}): ${item.report.totalDispatched} marker(s), digest ${item.report.digest}`,
    );
    for (const note of item.driftNotes) {
      lines.push(`  drift note: ${note}`);
    }
  }

  if (pack.failures.length > 0) {
    lines.push("Failures:");
    for (const f of pack.failures) {
      lines.push(`  * ${f}`);
    }
  }

  return lines.join("\n");
}
