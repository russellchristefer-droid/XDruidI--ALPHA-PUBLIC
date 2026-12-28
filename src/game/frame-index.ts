/**
 * ANIM-MARKER-014: watcher frame index-base adapter.
 *
 * DRUIDI_MARKER_TABLE.md line 29 counts frames from 0 ("0-based frame index"). The watcher
 * lines in anim-markers.ts and clip-session.ts print frames counted from 1 (frame + 1), so a
 * table frame-3 tool_contact reads as "frame 4" (action-marker-validator run 23 observation).
 * This adapter states the base explicitly and converts between the two counts. It changes no
 * existing watcher string, marker value or timing. Pure and unwired: draw.ts, logic.ts and save
 * code are untouched.
 */
import { describeClipSession, type ClipSession } from "./clip-session.ts";
import type { MarkerKind } from "./anim-markers.ts";

/** DRUIDI_MARKER_TABLE.md frame index base (line 29: "0-based frame index"). */
export const TABLE_FRAME_BASE = 0;
/** Base used by describePlayback / describeClipSession watcher text (frame + 1). */
export const WATCHER_FRAME_BASE = 1;

export const FRAME_INDEX_NOTE =
  "Frames in watcher lines count from 1; DRUIDI_MARKER_TABLE.md counts from 0, so watcher frame N is table frame N-1.";

function assertIndex(n: number, min: number, label: string): void {
  if (!Number.isInteger(n) || n < min) {
    throw new RangeError(label + " must be an integer >= " + min + ", got " + String(n));
  }
}

/** Table (0-based) frame -> watcher (1-based) frame. */
export function toWatcherFrame(tableFrame: number): number {
  assertIndex(tableFrame, TABLE_FRAME_BASE, "table frame");
  return tableFrame - TABLE_FRAME_BASE + WATCHER_FRAME_BASE;
}

/** Watcher (1-based) frame -> table (0-based) frame. */
export function toTableFrame(watcherFrame: number): number {
  assertIndex(watcherFrame, WATCHER_FRAME_BASE, "watcher frame");
  return watcherFrame - WATCHER_FRAME_BASE + TABLE_FRAME_BASE;
}

/** One marker in both counts, e.g. "tool contact on frame 4 (table frame 3, 0-based)". */
export function describeMarkerFrame(kind: MarkerKind, tableFrame: number): string {
  return kind.replace("_", " ") + " on frame " + toWatcherFrame(tableFrame) + " (table frame " + tableFrame + ", 0-based)";
}

/**
 * describeClipSession() output plus the explicit index base. When a marker has fired, its
 * table frame is stated so it can be compared with DRUIDI_MARKER_TABLE.md directly.
 */
export function describeClipSessionIndexed(session: ClipSession): string {
  const base = describeClipSession(session);
  const table = session.lastEvent
    ? " Last marker in table terms: " + describeMarkerFrame(session.lastEvent.kind, session.lastEvent.frame) + "."
    : "";
  return base + table + " " + FRAME_INDEX_NOTE;
}
