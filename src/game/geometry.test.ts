import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CHAR_FOOT_Y, CHAR_H, CHAR_W, REAPER_FRAMES, PROP_SOLIDS, REAPER_POSES, SOLIDS, WORLD_H, WORLD_W } from "./content.ts";
import { TOOL_ANIM } from "./logic.ts";

/** Static geometry checks (geometry-socket-checker, first-run slice). Reads existing PNG headers and exported constants only. */

function pngSize(path: string): { w: number; h: number } {
  const buf = readFileSync(path);
  assert.equal(buf.toString("latin1", 1, 4), "PNG", `${path} is not a PNG`);
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

// Sheet file names as drawn: draw.ts wornSheet() and the REAPER_SHEET / HAND_SHEET tables.
const SHEET_FILE: Record<string, string> = {
  idle: "idle",
  walk: "walk",
  handsidle: "handsidle",
  handswalk: "handswalk",
  water: "water",
  shovel: "shovel",
  scythe: "scythe",
  axe: "axe",
  hammer: "hammer",
  pickaxe: "pickaxe",
};

test("player sheet cell geometry: foot anchor row sits inside the cell", () => {
  assert.ok(CHAR_FOOT_Y >= 0 && CHAR_FOOT_Y < CHAR_H);
  for (const footX of [35, 37]) assert.ok(footX >= 0 && footX < CHAR_W); // draw.ts paintPlayer footX values
  assert.equal(CHAR_W % 16, 0);
  assert.equal(CHAR_H % 16, 0);
});

test("player tool sheets: width equals TOOL_ANIM frames x CHAR_W and height is three CHAR_H rows", () => {
  for (const dir of ["", "plain/", "court/"]) {
    for (const spec of Object.values(TOOL_ANIM)) {
      const { w, h } = pngSize(`public/game/char/${dir}${spec.sheet}.png`);
      assert.equal(w, spec.frames * CHAR_W, `${dir}${spec.sheet}.png width`);
      assert.equal(h, 3 * CHAR_H, `${dir}${spec.sheet}.png height`);
    }
  }
});

test("hand-farmer sheets use CHAR_W x CHAR_H cells and the REAPER_FRAMES counts", () => {
  for (const pose of REAPER_POSES) {
    const { w, h } = pngSize(`public/game/char/hand/${SHEET_FILE[pose]}.png`);
    assert.equal(w, REAPER_FRAMES[pose] * CHAR_W, `hand/${pose} width`);
    assert.equal(h, 3 * CHAR_H, `hand/${pose} height`);
  }
});

test("reaper sheets use 32x32 cells and the REAPER_FRAMES counts", () => {
  for (const pose of REAPER_POSES) {
    const { w, h } = pngSize(`public/game/char/reaper/${SHEET_FILE[pose]}.png`);
    assert.equal(w, REAPER_FRAMES[pose] * 32, `reaper/${pose} width`);
    assert.equal(h, 3 * 32, `reaper/${pose} height`);
  }
});

test("SOLIDS collision rectangles are positive and inside the world", () => {
  for (const [i, r] of SOLIDS.entries()) {
    assert.ok(r.w > 0 && r.h > 0, `SOLIDS[${i}] has size`);
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= WORLD_W && r.y + r.h <= WORLD_H, `SOLIDS[${i}] inside ${WORLD_W}x${WORLD_H}`);
  }
});

test("PROP_SOLIDS collision rectangles are positive and inside the world (geometry-socket-checker 2026-12-05)", () => {
  assert.equal(PROP_SOLIDS.length, 9);
  for (const [i, r] of PROP_SOLIDS.entries()) {
    assert.ok(r.w > 0 && r.h > 0, `PROP_SOLIDS[${i}] has size`);
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= WORLD_W && r.y + r.h <= WORLD_H, `PROP_SOLIDS[${i}] inside ${WORLD_W}x${WORLD_H}`);
  }
});

test("footBlocked 8x5 foot box around each player foot socket stays inside the 80x112 cell", () => {
  // footBlocked (content.ts) tests { x: x - 4, y: y - 4, w: 8, h: 5 }; paintPlayer foot X is 35 (front/back) or 37 (side).
  for (const footX of [35, 37]) {
    const box = { x: footX - 4, y: CHAR_FOOT_Y - 4, w: 8, h: 5 };
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= CHAR_W && box.y + box.h <= CHAR_H, `foot box at x=${footX} inside cell`);
  }
});

