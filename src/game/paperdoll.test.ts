import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";
import { CHAR_FOOT_Y, CHAR_H, CHAR_W, REAPER_FRAMES } from "./content.ts";
import { TOOL_ANIM } from "./logic.ts";
import { DOLL_BODIES, DOLL_ROWS, DRUID_LAYER_ORDER, dollKey, dollSheetSize, onSixteenGrid } from "./paperdoll.ts";

const assetsSrc = readFileSync("src/game/assets.ts", "utf8");

function pngSize(path: string): { w: number; h: number } {
  const buf = readFileSync(path);
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

test("every paper-doll sheet exists and matches frames x cell size", () => {
  let n = 0;
  for (const body of DOLL_BODIES) {
    for (const [pose, p] of Object.entries(body.poses)) {
      const path = body.dir + "/" + p.file + ".png";
      assert.ok(existsSync(path), path + " is missing");
      assert.deepEqual(pngSize(path), dollSheetSize(body, pose), path);
      n++;
    }
  }
  assert.equal(n, 49);
});

test("every paper-doll sheet has the asset key draw.ts asks for", () => {
  for (const body of DOLL_BODIES) {
    for (const [pose, p] of Object.entries(body.poses)) {
      const key = dollKey(body, pose);
      const line = new RegExp("\\b" + key + ': art\\("/' + body.dir.replace(/^public\//, "") + "/" + p.file + '\\.png"\\)');
      assert.ok(line.test(assetsSrc), "asset key " + key + " for " + p.file);
    }
  }
});

test("druid cell and foot socket agree with content.ts", () => {
  for (const body of DOLL_BODIES.filter((b) => b.cellW === 80)) {
    assert.equal(body.cellW, CHAR_W);
    assert.equal(body.cellH, CHAR_H);
    for (const row of DOLL_ROWS) assert.equal(body.foot[row]?.y, CHAR_FOOT_Y);
  }
});

test("tool frame counts agree with TOOL_ANIM and REAPER_FRAMES", () => {
  const druid = DOLL_BODIES[0];
  for (const spec of Object.values(TOOL_ANIM)) assert.equal(druid.poses[spec.sheet]?.frames, spec.frames, spec.sheet);
  const reaper = DOLL_BODIES.find((b) => b.id === "reaper");
  assert.ok(reaper);
  for (const [pose, frames] of Object.entries(REAPER_FRAMES)) assert.equal(reaper.poses[pose]?.frames, frames, pose);
});

test("every doll cell sits on the 16-pixel grid and layer order is fixed", () => {
  for (const body of DOLL_BODIES) {
    assert.ok(onSixteenGrid(body.cellW), body.id + " width");
    assert.ok(onSixteenGrid(body.cellH), body.id + " height");
  }
  assert.equal(onSixteenGrid(72), false);
  assert.deepEqual([...DRUID_LAYER_ORDER], ["courtSheenUnder", "body", "courtSheenOver", "tackle"]);
});
