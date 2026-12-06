/**
 * ANIM-MARKER-002 — tool clips built from the marker table (contract-to-engine adapter).
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md 16.3 item 2 (a consequence fires on the
 * exact contact frame; one frame late is a bug) and 16.4 (never carry over an old marker
 * value). Contact frames come from docs/DRUIDI_MARKER_TABLE.md, the measured table
 * (CoS contact definition 2026-10-26: first frame where the tool reaches the target; for
 * chop and repair the impact frame, not the follow-through), re-validated by
 * action-marker-validator on 2026-12-05 (values water 4, shovel 2, scythe 3, axe 3,
 * hammer 4, same for every facing). Frame time is the table's 125 ms per frame.
 *
 * Pure and unwired: logic.ts still resolves contact from TOOL_ANIM.hit on a timer. This
 * module lets the watcher explain where the two disagree and gives the playback layer
 * (anim-markers.ts) one clip per tool action, ready for a reviewed wiring slice.
 */
import { validateClip, type AnimClip } from "./anim-markers.ts";
import { TOOL_ANIM } from "./player-anim.ts";

/** ms per frame for tool sheets, from the DRUIDI_MARKER_TABLE.md Sheets table. */
export const TOOL_FRAME_MS = 125;

/** Measured tool_contact frame (0-based) per sheet, from DRUIDI_MARKER_TABLE.md. */
export const TOOL_CONTACT_BY_SHEET: Readonly<Record<string, number>> = {
  water: 4,
  shovel: 2,
  scythe: 3,
  axe: 3,
  hammer: 4,
};

export type ContactDrift = { readonly kind: string; readonly sheet: string; readonly runtimeHit: number; readonly tableContact: number };

/** One-shot clip for a tool action, with its tool_contact marker. Null for unknown kinds or unmeasured sheets. */
export function toolClip(kind: string): AnimClip | null {
  const spec = TOOL_ANIM[kind];
  if (!spec) return null;
  const contact = TOOL_CONTACT_BY_SHEET[spec.sheet];
  if (contact === undefined) return null;
  const clip: AnimClip = {
    id: `act:${kind}`,
    frameCount: spec.frames,
    frameMs: TOOL_FRAME_MS,
    loop: false,
    markers: [{ frame: contact, kind: "tool_contact" }],
  };
  return validateClip(clip).length ? null : clip;
}

/** ms from the start of the action until the contact frame is shown. */
export function toolContactMs(kind: string): number | null {
  const clip = toolClip(kind);
  return clip ? clip.markers[0].frame * clip.frameMs : null;
}

/** Every tool action whose live TOOL_ANIM.hit differs from the measured table. */
export function toolContactDrift(): ContactDrift[] {
  const out: ContactDrift[] = [];
  for (const [kind, spec] of Object.entries(TOOL_ANIM)) {
    const tableContact = TOOL_CONTACT_BY_SHEET[spec.sheet];
    if (tableContact !== undefined && tableContact !== spec.hit) {
      out.push({ kind, sheet: spec.sheet, runtimeHit: spec.hit, tableContact });
    }
  }
  return out;
}

/** Plain-language line for the watcher about where a tool action lands. */
export function describeToolContact(kind: string): string {
  const spec = TOOL_ANIM[kind];
  const clip = toolClip(kind);
  if (!spec || !clip) return `${kind}: no measured contact frame.`;
  const contact = clip.markers[0].frame;
  const base = `${kind}: the ${spec.sheet} lands on frame ${contact + 1} of ${spec.frames}`;
  if (spec.hit === contact) return `${base}.`;
  const diff = spec.hit - contact;
  return `${base}; the game currently resolves it on frame ${spec.hit + 1}, ${Math.abs(diff)} frame${Math.abs(diff) === 1 ? "" : "s"} ${diff > 0 ? "late" : "early"}.`;
}
