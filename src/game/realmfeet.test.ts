import { test } from "node:test";
import assert from "node:assert/strict";
import { realmPlateSolid } from "./realmFeet.ts";

// Svarga plate (wing 1): geometric ground, no row table.
test("svarga plate walls the outer edge and the south lip", () => {
  assert.equal(realmPlateSolid(1, 1, 100), true);
  assert.equal(realmPlateSolid(1, 2, 100), false);
  assert.equal(realmPlateSolid(1, 344, 100), false);
  assert.equal(realmPlateSolid(1, 345, 100), true);
  assert.equal(realmPlateSolid(1, 100, 511), false);
  assert.equal(realmPlateSolid(1, 100, 512), true);
});

test("svarga plate blocks the round dais strictly inside radius 36", () => {
  assert.equal(realmPlateSolid(1, 173, 286), true);
  assert.equal(realmPlateSolid(1, 173 + 35, 286), true);
  assert.equal(realmPlateSolid(1, 173 + 36, 286), false);
  assert.equal(realmPlateSolid(1, 173, 286 - 35), true);
});

test("svarga plate blocks the north block with inclusive edges", () => {
  assert.equal(realmPlateSolid(1, 150, 150), true);
  assert.equal(realmPlateSolid(1, 184, 198), true);
  assert.equal(realmPlateSolid(1, 185, 198), false);
  assert.equal(realmPlateSolid(1, 184, 199), false);
  assert.equal(realmPlateSolid(1, 149, 170), false);
});

test("svarga plate leaves open ground walkable", () => {
  assert.equal(realmPlateSolid(1, 100, 100), false);
});

// Naraka plate (wing -1): inclusive [start, end] runs per row.
test("naraka runs are inclusive and x is truncated to a pixel column", () => {
  assert.equal(realmPlateSolid(-1, 171, 400), false);
  assert.equal(realmPlateSolid(-1, 172, 400), true);
  assert.equal(realmPlateSolid(-1, 177, 400), true);
  assert.equal(realmPlateSolid(-1, 178, 400), false);
  assert.equal(realmPlateSolid(-1, 177.9, 400), true);
  assert.equal(realmPlateSolid(-1, 171.9, 400), false);
  assert.equal(realmPlateSolid(-1, 172, 400.7), true);
});

test("naraka rows outside the table are open, not a crash", () => {
  assert.equal(realmPlateSolid(-1, 100, -1), false);
  assert.equal(realmPlateSolid(-1, 100, 5000), false);
});

test("naraka keeps the central walk window clear", () => {
  for (let y = 318; y <= 356; y += 2) {
    for (let x = 124; x <= 218; x += 2) {
      assert.equal(realmPlateSolid(-1, x, y), false, `(${x},${y})`);
    }
  }
});

test("naraka plate has some ground and some floor", () => {
  let solid = 0;
  let open = 0;
  for (let y = 0; y < 520; y += 4) {
    for (let x = 0; x < 350; x += 4) {
      if (realmPlateSolid(-1, x, y)) solid++;
      else open++;
    }
  }
  assert.ok(solid > 0);
  assert.ok(open > 0);
});
