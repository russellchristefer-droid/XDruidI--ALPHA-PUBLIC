import assert from "node:assert/strict";
import test from "node:test";
import { DRESS, MEADOW_PROPS, meadowSolid, type MeadowProp } from "./meadow.ts";

test("every meadow prop id has a DRESS sprite rect", () => {
  for (const p of MEADOW_PROPS) {
    assert.ok(DRESS[p.id], "no DRESS entry for " + p.id);
  }
});

test("DRESS rects have positive width and height", () => {
  for (const [id, r] of Object.entries(DRESS)) {
    assert.ok(r[2] > 0 && r[3] > 0, id + " has non-positive size");
  }
});

test("meadow props have finite, non-negative coordinates", () => {
  for (const p of MEADOW_PROPS) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.y >= 0, p.id + " bad position");
  }
});

test("meadowSolid returns a bottom-anchored box or null, never NaN", () => {
  for (const p of MEADOW_PROPS) {
    const s = meadowSolid(p);
    if (s === null) continue;
    assert.ok(s.w > 0 && s.h > 0, p.id + " solid has no size");
    for (const v of [s.x, s.y, s.w, s.h]) assert.ok(Number.isFinite(v));
    assert.equal(s.y + s.h, p.y, p.id + " solid is not anchored at the prop base");
    assert.equal(s.x + s.w / 2, p.x, p.id + " solid is not centred on the prop");
  }
});

test("flowers and weeds are walkable (no solid box)", () => {
  for (const id of ["fl-w", "fl-p", "fl-u", "fl-y", "weed"] as const) {
    const p: MeadowProp = { id, x: 50, y: 50 };
    assert.equal(meadowSolid(p), null, id + " should not block movement");
  }
});
