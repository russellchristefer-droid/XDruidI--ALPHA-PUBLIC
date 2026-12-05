/**
 * Paper-doll layer plan for the druid and the companion characters, built only
 * from sheets that already ship in public/game/char and are listed in
 * docs/DRUIDI_ASSET_MANIFEST.csv. This is data and validation only: draw.ts
 * still paints the characters, and nothing here changes what is drawn.
 *
 * Sources: draw.ts rowOf / paintPlayer (rows, foot X, court sheen order),
 * draw.ts charPose and logic.ts TOOL_ANIM (frame counts), content.ts
 * CHAR_W / CHAR_H / CHAR_FOOT_Y and REAPER_FRAMES, assets.ts URLS (keys).
 */

export type DollRow = "front" | "side" | "back";

/** Row order inside every 3-row character sheet (draw.ts rowOf). */
export const DOLL_ROWS: readonly DollRow[] = ["front", "side", "back"];

export type DollSocket = { x: number; y: number } | null;

export type DollPose = {
  /** Frames across one row of the sheet. */
  frames: number;
};

export type DollBody = {
  id: string;
  /** Asset key prefix in assets.ts; the pose name is appended (e.g. plain + Walk). */
  keyPrefix: string;
  /** Folder under public/ holding the sheets. */
  dir: string;
  cellW: number;
  cellH: number;
  /** Pose -> asset key where draw.ts uses a fixed map instead of prefix + Pose (draw.ts REAPER_SHEET, HAND_SHEET). */
  keyOverrides?: Record<string, string>;
  /** Foot socket per row; null means computed at runtime (UNKNOWN as static data). */
  foot: Record<DollRow, DollSocket>;
  /** Pose name -> sheet file (without .png) and frame count. */
  poses: Record<string, DollPose & { file: string }>;
};

/** Druid poses shared by the default, plain and court bodies. */
const DRUID_POSES = {
  idle: { file: "idle", frames: 2 },
  walk: { file: "walk", frames: 8 },
  handsidle: { file: "handsidle", frames: 2 },
  handswalk: { file: "handswalk", frames: 8 },
  water: { file: "water", frames: 8 },
  shovel: { file: "shovel", frames: 7 },
  scythe: { file: "scythe", frames: 5 },
  axe: { file: "axe", frames: 6 },
  hammer: { file: "hammer", frames: 6 },
} as const;

const DRUID_FOOT: Record<DollRow, DollSocket> = {
  front: { x: 35, y: 95 },
  side: { x: 37, y: 95 },
  back: { x: 35, y: 95 },
};

const COMPANION_POSES = {
  ...DRUID_POSES,
  pickaxe: { file: "pickaxe", frames: 6 },
} as const;

export const DOLL_BODIES: readonly DollBody[] = [
  {
    id: "druid-default",
    keyPrefix: "",
    dir: "public/game/char",
    cellW: 80,
    cellH: 112,
    foot: DRUID_FOOT,
    poses: {
      ...DRUID_POSES,
      handsUpIdle: { file: "handsup-idle", frames: 2 },
      handsUpWalk: { file: "handsup-walk", frames: 8 },
    },
  },
  { id: "druid-plain", keyPrefix: "plain", dir: "public/game/char/plain", cellW: 80, cellH: 112, foot: DRUID_FOOT, poses: { ...DRUID_POSES } },
  { id: "druid-court", keyPrefix: "court", dir: "public/game/char/court", cellW: 80, cellH: 112, foot: DRUID_FOOT, poses: { ...DRUID_POSES } },
  { id: "hand", keyPrefix: "hand", dir: "public/game/char/hand", cellW: 80, cellH: 112, foot: DRUID_FOOT, keyOverrides: { handsidle: "handHandsIdle", handswalk: "handHandsWalk" }, poses: { ...COMPANION_POSES } },
  {
    id: "reaper",
    keyPrefix: "reaper",
    dir: "public/game/char/reaper",
    cellW: 32,
    cellH: 32,
    foot: { front: null, side: null, back: null },
    keyOverrides: { handsidle: "reaperHandsIdle", handswalk: "reaperHandsWalk" },
    poses: { ...COMPANION_POSES },
  },
];

/**
 * Back-to-front paint order for the druid (draw.ts paintPlayer). The court
 * sheen layers are only painted while the court body is worn.
 */
export const DRUID_LAYER_ORDER = ["courtSheenUnder", "body", "courtSheenOver", "tackle"] as const;

/** assets.ts key for a body pose, matching how draw.ts names sheets. */
export function dollKey(body: DollBody, pose: string): string {
  const fixed = body.keyOverrides?.[pose];
  if (fixed) return fixed;
  if (!body.keyPrefix) return pose;
  return body.keyPrefix + pose.charAt(0).toUpperCase() + pose.slice(1);
}

/** Expected sheet size for a pose: frames across, three rows down. */
export function dollSheetSize(body: DollBody, pose: string): { w: number; h: number } {
  const p = body.poses[pose];
  if (!p) throw new Error("unknown pose " + pose + " for " + body.id);
  return { w: p.frames * body.cellW, h: DOLL_ROWS.length * body.cellH };
}

/** True when a pixel size sits on the documented 16-pixel art grid. */
export function onSixteenGrid(n: number): boolean {
  return Number.isInteger(n) && n > 0 && n % 16 === 0;
}
