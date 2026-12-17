import assert from "node:assert/strict";
import test from "node:test";
import { FACE_PIVOT_X, SIDE_PIVOT_X, footWorldX } from "./player-anim.ts";

// Player footing: footWorldX gives the world x of the farmer's pivot column and
// mirrors blit() in draw.ts. The pivot is the transform origin, so turning from
// east to west mirrors the rounding offset around the farmer instead of moving
// the pivot to a different spot. These tests pin the flip, scale and sheet-width
// edges. Pure function only: no storage, no save data.

const PIVOTS = [FACE_PIVOT_X, SIDE_PIVOT_X];
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) <= eps;

test("a flip mirrors the pivot offset around the farmer's world x", () => {
  let checked = 0;
  for (let scale = 0.05; scale <= 4; scale += 0.05) {
    for (const footX of PIVOTS) {
      for (const sw of [64, 80, 160]) {
        const east = footWorldX(180, footX, scale, false, sw);
        const west = footWorldX(180, footX, scale, true, sw);
        assert.ok(near(east - 180, -(west - 180)), `scale ${scale.toFixed(2)} footX ${footX} sw ${sw}: ${east} vs ${west}`);
        checked++;
      }
    }
  }
  assert.equal(checked, 80 * 2 * 3);
});

test("the pivot stays within one world pixel of the farmer at every scale from 0.05 to 4", () => {
  for (let scale = 0.05; scale <= 4; scale += 0.01) {
    for (const footX of PIVOTS) {
      for (const flip of [false, true]) {
        const off = footWorldX(180, footX, scale, flip) - 180;
        assert.ok(Math.abs(off) < 1, `scale ${scale.toFixed(2)} footX ${footX} flip ${flip}: offset ${off}`);
      }
    }
  }
});

test("whole-number scales put the pivot exactly on the farmer, facing either way", () => {
  for (const scale of [1, 2, 3]) {
    for (const footX of PIVOTS) {
      assert.equal(footWorldX(180, footX, scale, false), 180);
      assert.equal(footWorldX(180, footX, scale, true), 180);
    }
  }
});

test("a pivot on the left edge of the sheet stays on the farmer", () => {
  for (const scale of [0.42, 0.5, 1, 1.5, 2]) {
    assert.equal(footWorldX(180, 0, scale, false), 180);
    assert.equal(footWorldX(180, 0, scale, true), 180);
  }
});

test("moving the farmer moves the pivot by the same amount, flipped or not", () => {
  for (const flip of [false, true]) {
    const base = footWorldX(0, SIDE_PIVOT_X, 0.42, flip);
    for (const x of [-50, 12.25, 180, 640.5]) {
      assert.ok(near(footWorldX(x, SIDE_PIVOT_X, 0.42, flip), x + base));
    }
  }
});

test("the default sheet width is 80", () => {
  for (const footX of PIVOTS) {
    for (const flip of [false, true]) {
      assert.equal(footWorldX(180, footX, 0.42, flip), footWorldX(180, footX, 0.42, flip, 80));
    }
  }
  assert.notEqual(footWorldX(180, SIDE_PIVOT_X, 0.42, false), footWorldX(180, SIDE_PIVOT_X, 0.42, false, 160));
});

test("a sheet that shrinks below one pixel wide still draws one pixel, so the pivot drifts but stays under half a pixel", () => {
  // dw = Math.max(1, Math.round(sw * scale)); at scale 0.001 the 80 px sheet is drawn 1 px wide.
  const east = footWorldX(180, SIDE_PIVOT_X, 0.001, false);
  const west = footWorldX(180, SIDE_PIVOT_X, 0.001, true);
  assert.ok(east > 180 && east - 180 < 0.5, `east ${east}`);
  assert.ok(west < 180 && 180 - west < 0.5, `west ${west}`);
  assert.ok(near(east - 180, -(west - 180)));
});

test("east and west differ by less than one pixel at the game's 0.42 scale, as anim.test.ts checks", () => {
  for (const footX of PIVOTS) {
    const d = Math.abs(footWorldX(180, footX, 0.42, false) - footWorldX(180, footX, 0.42, true));
    assert.ok(d < 1, `footX ${footX}: ${d}`);
  }
});
