/**
 * ANIM-MARKER-017 (2026-12-31): player-facing chant state notices (MANTRA-001, deep occult).
 *
 * Separate from the developer-only describeChant and describeChantSession diagnostics. Reads only
 * the session state, so raw interruption reasons, frame indices, counts and milliseconds can never
 * reach the player through this line.
 *
 * - chanting: no notice. The chant itself stays silent; the pose, count and ring remain the
 *   existing MANTRA-001 presentation.
 * - paused: "Chant paused." (the example named by ANIM-MARKER-016a).
 * - interrupted: the existing SPEC_MANTRA-001.md section 4 message, which tells the player that
 *   completed rounds are kept.
 * - released: no notice. The existing round-end cue and result screen remain in charge.
 *
 * Pure and unwired: nothing here plays audio, persists state, pays rewards or changes a session.
 */
import type { ChantSession } from "./chant-session.ts";

type ChantStateView = Pick<ChantSession, "state">;

export const CHANT_PAUSED_NOTICE = "Chant paused.";
export const CHANT_INTERRUPTED_NOTICE = "The round is broken. Completed rounds still count.";

/** The player line for the current session state, or null when no extra line is shown. */
export function chantNotice(session: ChantStateView): string | null {
  switch (session.state) {
    case "paused":
      return CHANT_PAUSED_NOTICE;
    case "interrupted":
      return CHANT_INTERRUPTED_NOTICE;
    case "chanting":
    case "released":
      return null;
  }
}

/**
 * The notice to announce when a session moves from before to after. Returns null while the state
 * is unchanged, so a caller that runs every frame announces one pause or interruption only once.
 */
export function chantNoticeTransition(before: ChantStateView, after: ChantStateView): string | null {
  if (before.state === after.state) return null;
  return chantNotice(after);
}
