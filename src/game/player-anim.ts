import type { Dir } from "./content.ts";

/** Side-row feet sit on column 36. The draw already anchors column 37, one source pixel over. */
export const SIDE_PIVOT_X = 37;
export const FACE_PIVOT_X = 35;

/**
 * 10 fps at the base walk, which is 64 px/s in logic.ts.
 * Downed is 22, a heavy pack is 36, a run is 112.
 */
export const WALK_ANIM = {
  fpsAtRef: 10,
  refSpeed: 64,
  min: 4,
  max: 16,
  idleFps: 1.6,
} as const;

export const TOOL_ANIM: Record<string, { sheet: string; frames: number; hit: number }> = {
  water: { sheet: "water", frames: 8, hit: 4 },
  fill: { sheet: "water", frames: 8, hit: 4 },
  till: { sheet: "shovel", frames: 7, hit: 2 },
  harvest: { sheet: "scythe", frames: 5, hit: 3 },
  clear: { sheet: "scythe", frames: 5, hit: 3 },
  chop: { sheet: "axe", frames: 6, hit: 4 },
  repair: { sheet: "hammer", frames: 6, hit: 4 },
  sharpen: { sheet: "hammer", frames: 6, hit: 4 },
};

export type AnimInput = {
  dir: Dir;
  speed: number;
  downed: boolean;
  hands: boolean;
  action: { kind: string; elapsed: number; dur: number } | null;
  cast: boolean;
  tool: string | null;
};

export type AnimSample = {
  clip: string;
  facing: Dir;
  frame: number;
  fps: number;
  pivotX: number;
};

type Clip = { clip: string; sheet: string; frames: number };

export function playerPivotX(dir: Dir): number {
  return dir === "e" || dir === "w" ? SIDE_PIVOT_X : FACE_PIVOT_X;
}

export function walkFps(speed: number): number {
  const raw = WALK_ANIM.fpsAtRef * (Math.max(0, speed) / WALK_ANIM.refSpeed);
  return Math.min(WALK_ANIM.max, Math.max(WALK_ANIM.min, raw));
}

export function describeClip(input: AnimInput): Clip {
  if (input.action) {
    const spec = TOOL_ANIM[input.action.kind];
    if (spec) return { clip: `act:${input.action.kind}`, sheet: spec.sheet, frames: spec.frames };
    return { clip: "handsidle", sheet: "handsidle", frames: 2 };
  }
  if (input.cast) {
    if (input.speed > 1) return { clip: "handsUpWalk", sheet: "handsUpWalk", frames: 8 };
    return { clip: "handsUpIdle", sheet: "handsUpIdle", frames: 2 };
  }
  if (input.speed > 1) {
    return input.hands
      ? { clip: "handswalk", sheet: "handswalk", frames: 8 }
      : { clip: "walk", sheet: "walk", frames: 8 };
  }
  if (input.tool && !input.hands) return { clip: input.tool, sheet: input.tool, frames: 1 };
  return input.hands
    ? { clip: "handsidle", sheet: "handsidle", frames: 2 }
    : { clip: "idle", sheet: "idle", frames: 2 };
}

/** World x of the pivot column. Mirrors blit(): the pivot is the transform origin, so a flip does not move it. */
export function footWorldX(worldX: number, footX: number, scale: number, flip: boolean, sw = 80): number {
  const dw = Math.max(1, Math.round(sw * scale));
  const left = Math.round(-footX * scale);
  const local = left + (footX / sw) * dw;
  return worldX + (flip ? -local : local);
}

export function wantsQa(search: string): boolean {
  const q = search.startsWith("?") ? search.slice(1) : search;
  return new URLSearchParams(q).has("qa");
}

let phase = 0;
let fps: number = WALK_ANIM.idleFps;
let facing: Dir = "s";
let clip = "idle";
let downed = false;
let hands = false;
let acting = false;

export function resetPlayerAnim(): void {
  phase = 0;
  fps = WALK_ANIM.idleFps;
  facing = "s";
  clip = "idle";
  downed = false;
  hands = false;
  acting = false;
}

export function animPhase(): number {
  return phase;
}

function walkingClip(name: string): boolean {
  return name === "walk" || name === "handswalk" || name === "handsUpWalk";
}

/** One place decides a reset: clip, idle/walk, action, downed, hands, or facing. */
export function advancePlayerAnim(input: AnimInput, dt: number): void {
  const desc = describeClip(input);
  const nextActing = !!input.action;
  const changed =
    desc.clip !== clip ||
    input.dir !== facing ||
    input.downed !== downed ||
    input.hands !== hands ||
    nextActing !== acting;
  fps = walkingClip(desc.clip) ? walkFps(input.speed) : WALK_ANIM.idleFps;
  if (changed || nextActing) phase = 0;
  else phase += Math.max(0, dt) * fps;
  clip = desc.clip;
  facing = input.dir;
  downed = input.downed;
  hands = input.hands;
  acting = nextActing;
}

export function visibleFrame(input: AnimInput): number {
  const desc = describeClip(input);
  if (input.action) {
    const spec = TOOL_ANIM[input.action.kind];
    if (spec) {
      return Math.min(spec.frames - 1, Math.floor((input.action.elapsed / Math.max(0.05, input.action.dur)) * spec.frames));
    }
  }
  return Math.floor(phase) % Math.max(1, desc.frames);
}

export function animSample(input: AnimInput): AnimSample {
  const desc = describeClip(input);
  return {
    clip: desc.clip,
    facing,
    frame: visibleFrame(input),
    fps,
    pivotX: playerPivotX(input.dir),
  };
}
