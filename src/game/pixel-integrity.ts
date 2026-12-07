import { CHAR_H, CHAR_W } from "./content.ts";
import { TOOL_ANIM, describeClip, type AnimInput } from "./player-anim.ts";

/**
 * PIXEL-RES-001: the contract's "no mixed resolutions" rule as an engine check.
 * Every player sheet must be an exact grid of CHAR_W x CHAR_H cells (content.ts),
 * one row per facing (S, E/W, N), and as many columns as the clip that plays it.
 * Presentation only. Nothing here is saved or changes play.
 */
export const PLAYER_ROWS = 3;

export type SheetSize = { key: string; width: number; height: number; frames: number | null };

/** Reads width and height from a PNG's IHDR chunk. Returns null when the bytes are not a PNG. */
export function readPngSize(bytes: Uint8Array): { width: number; height: number } | null {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 24) return null;
  for (let i = 0; i < 8; i++) if (bytes[i] !== sig[i]) return null;
  if (String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) !== "IHDR") return null;
  const u32 = (o: number) => ((bytes[o] << 24) >>> 0) + (bytes[o + 1] << 16) + (bytes[o + 2] << 8) + bytes[o + 3];
  return { width: u32(16), height: u32(20) };
}

/**
 * Frame count per sheet, taken from the clips player-anim.ts actually plays
 * (actions, casting, walking, idling). A held tool shows frame 0 of its sheet, so it adds no count.
 */
export function playerClipFrames(): Map<string, number> {
  const out = new Map<string, number>();
  const base: AnimInput = { dir: "s", speed: 0, downed: false, hands: false, action: null, cast: false, tool: null };
  const inputs: AnimInput[] = [
    base,
    { ...base, speed: 64 },
    { ...base, hands: true },
    { ...base, hands: true, speed: 64 },
    { ...base, cast: true },
    { ...base, cast: true, speed: 64 },
    ...Object.keys(TOOL_ANIM).map((kind) => ({ ...base, action: { kind, elapsed: 0, dur: 1 } })),
  ];
  for (const input of inputs) {
    const clip = describeClip(input);
    const seen = out.get(clip.sheet);
    out.set(clip.sheet, seen === undefined ? clip.frames : Math.max(seen, clip.frames));
  }
  return out;
}

/** Every way a sheet breaks the single player grid, as plain sentences. Empty means the sheet is clean. */
export function playerSheetIssues(
  sheets: readonly SheetSize[],
  cell: { w: number; h: number } = { w: CHAR_W, h: CHAR_H },
  rows: number = PLAYER_ROWS,
): string[] {
  const issues: string[] = [];
  for (const s of sheets) {
    if (s.width % cell.w !== 0) issues.push(`${s.key}: width ${s.width} is not a whole number of ${cell.w}-px cells.`);
    if (s.height !== rows * cell.h) issues.push(`${s.key}: height ${s.height} should be ${rows} rows of ${cell.h} px (${rows * cell.h}).`);
    if (s.frames !== null && s.width !== s.frames * cell.w) {
      issues.push(`${s.key}: the clip plays ${s.frames} frames, so the sheet should be ${s.frames * cell.w} px wide, not ${s.width}.`);
    }
  }
  return issues;
}
