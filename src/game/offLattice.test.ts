import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// ART-GRID-005 (Art, 2026-12-09): off-lattice character sheets, pinned as a known-exception list.
// Rule (ART-GRID-004 L1): sheet dimensions and frame cells must be multiples of 16. These 7 sheets are not.
// They are flagged, not rescaled (no art change). Frame data is taken only from DRUIDI_ASSET_MANIFEST.md rows
// and the code that cuts the sheet; where neither states it, it is UNKNOWN and the sheet must stay uncut.

const CHAR = "public/game/char";

function pngSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  assert.equal(b.toString("ascii", 12, 16), "IHDR", `${path} is not a PNG with IHDR first`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".png")) out.push(p);
  }
  return out;
}

const KNOWN_OFF_LATTICE: Record<string, { w: number; h: number }> = {
  "goddess-back-3.png": { w: 494, h: 67 },
  "goddess-back.png": { w: 494, h: 67 },
  "goddess-front-3.png": { w: 429, h: 67 },
  "goddess-front.png": { w: 429, h: 67 },
  "maid/north.png": { w: 432, h: 72 },
  "maid/south.png": { w: 432, h: 72 },
  "maid/west.png": { w: 360, h: 72 },
};

test("ART-GRID-005: off-lattice char sheets are exactly the known-exception list", () => {
  const off: Record<string, { w: number; h: number }> = {};
  for (const p of walk(CHAR)) {
    const s = pngSize(p);
    if (s.w % 16 !== 0 || s.h % 16 !== 0) off[p.slice(CHAR.length + 1).split("\\").join("/")] = s;
  }
  assert.deepEqual(off, KNOWN_OFF_LATTICE);
});

test("ART-GRID-005: milkmaid sheets match manifest frame data (72x72 cells, 6/6/5 frames, pivot (36,70))", () => {
  const frames: Record<string, number> = { "maid/north.png": 6, "maid/south.png": 6, "maid/west.png": 5 };
  for (const [f, n] of Object.entries(frames)) {
    const s = pngSize(join(CHAR, f));
    assert.equal(s.h, 72, f);
    assert.equal(s.w % 72, 0, f);
    assert.equal(s.w / 72, n, f);
  }
  const draw = readFileSync("src/game/draw.ts", "utf8");
  assert.ok(draw.includes("blit(ctx, img, col * 72, 0, 72, 72, m.x, m.y, 0.46, east, 36, 70)"), "maid cut/pivot in draw.ts changed");
});

test("ART-GRID-005: goddess sheets have UNKNOWN frame data and stay uncut by draw code", () => {
  const draw = readFileSync("src/game/draw.ts", "utf8");
  assert.equal(/goddess/i.test(draw), false, "draw.ts now cuts a goddess sheet; frame data must be recorded first");
});
