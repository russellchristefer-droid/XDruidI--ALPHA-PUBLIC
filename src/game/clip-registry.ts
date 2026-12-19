/**
 * ANIM-MARKER-005 — combined animation clip registry and watcher summary adapter.
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md (16.2–16.3) and
 * docs/DRUIDI_MARKER_TABLE.md. Bridges player-anim.ts clip selection (describeClip)
 * with the measured contract adapters in tool-clips.ts (ANIM-MARKER-002) and
 * walk-clips.ts (ANIM-MARKER-004) without inventing markers for unmeasured clips.
 *
 * Pure and unwired: draw.ts, logic.ts, and save code are untouched. Gives the watcher
 * and future Lead-Engineer-reviewed wiring (ANIM-MARKER-003) one place to resolve an
 * active AnimInput to a validated AnimClip or an explicit unmeasured reason.
 */
import type { AnimClip } from "./anim-markers.ts";
import type { Dir } from "./content.ts";
import { describeClip, TOOL_ANIM, WALK_ANIM, type AnimInput } from "./player-anim.ts";
import { describeToolContact, toolClip, toolContactDrift, type ContactDrift } from "./tool-clips.ts";
import { describeWalkFootfalls, walkClip } from "./walk-clips.ts";

export const DIRS: readonly Dir[] = ["s", "e", "w", "n"];

export type UnmeasuredClipClause = {
  readonly id: string;
  readonly reason: string;
};

/** Clips explicitly marked UNMEASURED or without a marker-table entry in DRUIDI_MARKER_TABLE.md. */
export const UNMEASURED_CLIP_CLAUSES: readonly UnmeasuredClipClause[] = [
  { id: "cast", reason: "spell_release is UNMEASURED in DRUIDI_MARKER_TABLE.md (2-frame handsup-idle, steady 4-frame spell FX)" },
  { id: "idle", reason: "idle breath/shift has no ratified marker-table frames yet" },
  { id: "pickup", reason: "hand_reach / item_pickup is UNMEASURED (no sheet; pickup is instant)" },
  { id: "drop", reason: "hand_reach / item_drop is UNMEASURED (no sheet; drop is instant)" },
];

export type ClipResolution =
  | {
      readonly status: "mapped";
      readonly kind: "tool";
      readonly clip: AnimClip;
      readonly action: string;
      readonly sheet: string;
      readonly driftFrames: number;
      readonly note: string;
    }
  | {
      readonly status: "mapped";
      readonly kind: "walk";
      readonly clip: AnimClip;
      readonly dir: Dir;
      readonly speed: number;
      readonly variant: "walk" | "handswalk";
      readonly note: string;
    }
  | {
      readonly status: "unmeasured";
      readonly clipId: string;
      readonly sheet: string;
      readonly reason: string;
      readonly note: string;
    };

export type ClipRegistrySummary = {
  readonly measuredClips: number;
  readonly toolClips: number;
  readonly walkClips: number;
  readonly driftingTools: readonly ContactDrift[];
  readonly unmeasuredClauses: readonly UnmeasuredClipClause[];
};

/** Resolve any live AnimInput into either a validated contract AnimClip or an explicit unmeasured result. */
export function resolveAnimClip(input: AnimInput): ClipResolution {
  const desc = describeClip(input);

  if (input.action) {
    const spec = TOOL_ANIM[input.action.kind];
    const clip = toolClip(input.action.kind);
    if (spec && clip) {
      const driftFrames = spec.hit - clip.markers[0].frame;
      return {
        status: "mapped",
        kind: "tool",
        clip,
        action: input.action.kind,
        sheet: spec.sheet,
        driftFrames,
        note: describeToolContact(input.action.kind),
      };
    }
    const reason = `action "${input.action.kind}" has no measured contact frame in DRUIDI_MARKER_TABLE.md`;
    return {
      status: "unmeasured",
      clipId: desc.clip,
      sheet: desc.sheet,
      reason,
      note: `${input.action.kind}: ${reason}.`,
    };
  }

  if (desc.clip === "walk" || desc.clip === "handswalk") {
    const clip = walkClip(input.dir, input.speed);
    return {
      status: "mapped",
      kind: "walk",
      clip,
      dir: input.dir,
      speed: input.speed,
      variant: desc.clip,
      note: describeWalkFootfalls(input.dir, input.speed),
    };
  }

  if (desc.clip === "handsUpIdle" || desc.clip === "handsUpWalk") {
    const reason = "cast spell_release is UNMEASURED in DRUIDI_MARKER_TABLE.md";
    return {
      status: "unmeasured",
      clipId: desc.clip,
      sheet: desc.sheet,
      reason,
      note: `${desc.clip}: ${reason}.`,
    };
  }

  if (desc.clip === "idle" || desc.clip === "handsidle") {
    const reason = "idle clip has no ratified marker-table frames yet";
    return {
      status: "unmeasured",
      clipId: desc.clip,
      sheet: desc.sheet,
      reason,
      note: `${desc.clip}: ${reason}.`,
    };
  }

  const reason = "static held-tool pose has no animation markers";
  return {
    status: "unmeasured",
    clipId: desc.clip,
    sheet: desc.sheet,
    reason,
    note: `${desc.clip}: ${reason}.`,
  };
}

/** All validated contract AnimClips currently registered (every measured tool action + 4 directional walks). */
export function listMeasuredClips(speed: number = WALK_ANIM.refSpeed): AnimClip[] {
  const clips: AnimClip[] = [];
  for (const kind of Object.keys(TOOL_ANIM)) {
    const clip = toolClip(kind);
    if (clip) clips.push(clip);
  }
  for (const dir of DIRS) {
    clips.push(walkClip(dir, speed));
  }
  return clips;
}

/** Structured registry coverage and runtime-vs-table drift summary. */
export function clipRegistrySummary(speed: number = WALK_ANIM.refSpeed): ClipRegistrySummary {
  let toolClips = 0;
  for (const kind of Object.keys(TOOL_ANIM)) {
    if (toolClip(kind)) toolClips += 1;
  }
  const walkClips = DIRS.length;
  // Touch walkClip at the requested speed so summary stays consistent with listMeasuredClips.
  void walkClip("s", speed);
  return {
    measuredClips: toolClips + walkClips,
    toolClips,
    walkClips,
    driftingTools: toolContactDrift(),
    unmeasuredClauses: UNMEASURED_CLIP_CLAUSES,
  };
}

/** Plain-language watcher summary line for the full animation clip registry. */
export function describeClipRegistry(speed: number = WALK_ANIM.refSpeed): string {
  const s = clipRegistrySummary(speed);
  const driftPart =
    s.driftingTools.length === 0
      ? "0 tools drift from the marker table"
      : `${s.driftingTools.length} tool${s.driftingTools.length === 1 ? "" : "s"} drift${s.driftingTools.length === 1 ? "s" : ""} from the marker table (${s.driftingTools
          .map((d) => `${d.kind}: runtime frame ${d.runtimeHit + 1} vs table frame ${d.tableContact + 1}`)
          .join(", ")})`;
  const unmeasuredNames = s.unmeasuredClauses.map((u) => u.id).join(", ");
  return `Animation registry: ${s.measuredClips} measured clips (${s.toolClips} tool, ${s.walkClips} walk); ${driftPart}; unmeasured: ${unmeasuredNames}.`;
}

/** Plain-language watcher line for any live AnimInput. */
export function describeActiveClip(input: AnimInput): string {
  return resolveAnimClip(input).note;
}
