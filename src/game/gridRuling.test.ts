import { test } from "node:test";
import assert from "node:assert/strict";
import { GROVE_PLOTS, GROVE_SOLIDS } from "./content.ts";

// ART-GRID-004 (Art ruling, 2026-12-08): which coordinates the 16x16 lattice governs.
// Lattice (multiple of 16): sheet dimensions and frame cells (VISUAL_STYLE_GUIDE G1/R3), e.g. 80x112 character cells.
// Integer pixel, NOT lattice: collision / interaction / navigation rects such as GROVE_SOLIDS. They are footprint
// geometry owned by gameplay; snapping them to 16 would move collision for a visual reason, so they are pinned here.
// Integer pixel, sprite-local, NOT lattice: pivots and sockets, e.g. (35,95) front/back and (37,95) side on 80x112.

const GROVE_FIELD = { x0: 20, x1: 328, y0: 40, y1: 512 }; // groveFeet bounds, content.ts

test("ART-GRID-004: GROVE_SOLIDS are integer-pixel footprints inside the grove field", () => {
  for (const s of GROVE_SOLIDS) {
    for (const v of [s.x, s.y, s.w, s.h]) assert.ok(Number.isInteger(v), `non-integer value in ${JSON.stringify(s)}`);
    assert.ok(s.w > 0 && s.h > 0, `empty solid ${JSON.stringify(s)}`);
    assert.ok(s.x >= GROVE_FIELD.x0 && s.x + s.w <= GROVE_FIELD.x1, `solid outside field x ${JSON.stringify(s)}`);
    assert.ok(s.y >= GROVE_FIELD.y0 && s.y + s.h <= GROVE_FIELD.y1, `solid outside field y ${JSON.stringify(s)}`);
  }
});

test("ART-GRID-004: GROVE_SOLIDS are not lattice-snapped by art work (values pinned)", () => {
  assert.deepEqual(GROVE_SOLIDS, [
    { x: 244, y: 94, w: 12, h: 12 },
    { x: 58, y: 196, w: 28, h: 10 },
    { x: 44, y: 268, w: 52, h: 28 },
    { x: 46, y: 328, w: 26, h: 26 },
    { x: 48, y: 420, w: 16, h: 28 },
    { x: 258, y: 156, w: 20, h: 16 },
    { x: 250, y: 216, w: 24, h: 16 },
    { x: 218, y: 276, w: 80, h: 30 },
    { x: 246, y: 378, w: 32, h: 18 },
    { x: 286, y: 430, w: 14, h: 22 },
  ]);
});

test("ART-GRID-004: character frame cells are on the lattice, pivots are sprite-local integers inside the cell", () => {
  const cell = { w: 80, h: 112 };
  assert.equal(cell.w % 16, 0);
  assert.equal(cell.h % 16, 0);
  for (const [px, py] of [[35, 95], [37, 95]] as const) {
    assert.ok(Number.isInteger(px) && Number.isInteger(py));
    assert.ok(px >= 0 && px < cell.w && py >= 0 && py < cell.h);
  }
});

test("ART-GRID-004 observation: solids identical to their station's interaction rect (known, not fixed here)", () => {
  const same = GROVE_PLOTS.filter((p) => GROVE_SOLIDS.some((s) => s.x === p.x && s.y === p.y && s.w === p.w && s.h === p.h)).map((p) => p.id);
  assert.deepEqual(same, ["g-build", "g-explore", "g-magic"]);
});
