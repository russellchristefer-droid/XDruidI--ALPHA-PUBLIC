import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { cutInSheet, GROVE_STATION_CUTS, lastStripFrame, type SheetCut } from "./spriteFit.ts";

// Minimal decoder for 8-bit RGBA, non-interlaced PNGs (the grove sheets' format). Test-only.
type Rgba = { w: number; h: number; px: Uint8Array };
function readPng(webPath: string): Rgba {
  const buf = readFileSync(new URL("../../public" + webPath, import.meta.url));
  assert.equal(buf.readUInt32BE(12), 0x49484452, webPath + " IHDR");
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  assert.equal(buf[24], 8, webPath + " bit depth 8");
  assert.equal(buf[25], 6, webPath + " colour type RGBA");
  assert.equal(buf[28], 0, webPath + " not interlaced");
  const idat: Buffer[] = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString("latin1", o + 4, o + 8);
    if (type === "IDAT") idat.push(buf.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * 4;
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]!;
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x]!;
      const a = x >= 4 ? px[y * stride + x - 4]! : 0;
      const b = y > 0 ? px[(y - 1) * stride + x]! : 0;
      const c = x >= 4 && y > 0 ? px[(y - 1) * stride + x - 4]! : 0;
      let r = v;
      if (f === 1) r = v + a;
      else if (f === 2) r = v + b;
      else if (f === 3) r = v + ((a + b) >> 1);
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      px[y * stride + x] = r & 255;
    }
  }
  return { w, h, px };
}
const opaqueIn = (img: Rgba, c: SheetCut): number => {
  let n = 0;
  for (let y = c.sy; y < c.sy + c.sh; y++) for (let x = c.sx; x < c.sx + c.sw; x++) if (img.px[(y * img.w + x) * 4 + 3]! > 0) n++;
  return n;
};
const allCuts = (): { name: string; cut: SheetCut }[] => [
  ...GROVE_STATION_CUTS.herbFlowers.map((cut, i) => ({ name: "g-herb flowers " + i, cut })),
  { name: "g-build rocks", cut: GROVE_STATION_CUTS.buildRocks },
  { name: "g-track rocks", cut: GROVE_STATION_CUTS.trackRocks },
  { name: "g-cook campfire", cut: GROVE_STATION_CUTS.cookFire },
];

test("ART-GRID-003: every grove station cut is an integer rect inside its real sheet", () => {
  const cuts = allCuts();
  assert.equal(cuts.length, 9);
  for (const { name, cut } of cuts) {
    const img = readPng(cut.sheet);
    assert.ok(cutInSheet(cut, img.w, img.h), name + " inside " + cut.sheet + " " + img.w + "x" + img.h);
  }
});

test("ART-GRID-003: no grove station cut is empty (opaque pixels > 0)", () => {
  for (const { name, cut } of allCuts()) {
    const n = opaqueIn(readPng(cut.sheet), cut);
    assert.ok(n > 0, name + " opaque " + n);
  }
});

test("ART-GRID-003: Tilled Bed ripe frames (ART-GRID-002) are inside their sheets and not empty", () => {
  for (const sheet of ["/game/crops/greens.png", "/game/crops/tomato.png", "/game/crops/cabbage.png"]) {
    const img = readPng(sheet);
    const f = lastStripFrame(img.w, 32);
    const cut = { sheet, sx: f * 32, sy: 0, sw: 32, sh: img.h };
    assert.ok(cutInSheet(cut, img.w, img.h), sheet);
    assert.ok(opaqueIn(img, cut) > 0, sheet + " ripe frame opaque");
  }
});

test("ART-GRID-003: cutInSheet rejects out-of-sheet, empty and fractional cuts", () => {
  const s = "/x.png";
  assert.equal(cutInSheet({ sheet: s, sx: 40, sy: 0, sw: 16, sh: 16 }, 48, 48), false);
  assert.equal(cutInSheet({ sheet: s, sx: 0, sy: 0, sw: 0, sh: 16 }, 48, 48), false);
  assert.equal(cutInSheet({ sheet: s, sx: 0.5, sy: 0, sw: 16, sh: 16 }, 48, 48), false);
  assert.equal(cutInSheet({ sheet: s, sx: -1, sy: 0, sw: 16, sh: 16 }, 48, 48), false);
  assert.equal(cutInSheet({ sheet: s, sx: 32, sy: 32, sw: 16, sh: 16 }, 48, 48), true);
});
