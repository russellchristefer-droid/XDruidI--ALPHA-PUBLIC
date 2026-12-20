// ART-SCALE-009: campfire frame data and pivot pinned against the PNG itself (test-only RGBA decoder).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { CAMPFIRE_SHEET, CAMPFIRE_YARD_DEST, campfireFrameIndex, campfireIntegerPlacement, campfireYardSrc } from "./campfireFrames.ts";

function decode(path: string) {
  const b = readFileSync(path);
  let o = 8; const idat: Buffer[] = []; let w = 0, h = 0, depth = 0, type = 0;
  while (o < b.length) {
    const len = b.readUInt32BE(o); const t = b.toString("ascii", o + 4, o + 8); const d = b.subarray(o + 8, o + 8 + len);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; }
    if (t === "IDAT") idat.push(d);
    o += 12 + len;
  }
  assert.equal(depth, 8); assert.equal(type, 6);
  const raw = inflateSync(Buffer.concat(idat)); const s = w * 4; const px = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (s + 1)];
    for (let x = 0; x < s; x++) {
      const v = raw[y * (s + 1) + 1 + x]; const a = x >= 4 ? px[y * s + x - 4] : 0; const up = y ? px[(y - 1) * s + x] : 0;
      const c = x >= 4 && y ? px[(y - 1) * s + x - 4] : 0;
      let p = v;
      if (f === 1) p = v + a; else if (f === 2) p = v + up; else if (f === 3) p = v + ((a + up) >> 1);
      else if (f === 4) { const q = a + up - c; const pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c); }
      px[y * s + x] = p & 255;
    }
  }
  return { w, h, alpha: (x: number, y: number) => px[y * s + x * 4 + 3] };
}

const img = decode("public" + CAMPFIRE_SHEET.sheet);
function bbox(x0: number, y0: number, wd: number, ht: number): number[] | null {
  let a = Infinity, b = Infinity, c = -1, d = -1;
  for (let y = 0; y < ht; y++) for (let x = 0; x < wd; x++) if (img.alpha(x0 + x, y0 + y) > 0) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return c < 0 ? null : [a, b, c, d];
}

test("sheet size matches the file", () => {
  assert.equal(img.w, CAMPFIRE_SHEET.width); assert.equal(img.h, CAMPFIRE_SHEET.height);
  assert.equal(img.w % CAMPFIRE_SHEET.cell, 0); assert.equal(img.h % CAMPFIRE_SHEET.cell, 0);
});

test("4 lit frames in row 1, pivot (23,47) from every lit cell", () => {
  const c = CAMPFIRE_SHEET.cell;
  for (let f = 0; f < CAMPFIRE_SHEET.litFrames; f++) {
    const bb = bbox(f * c, CAMPFIRE_SHEET.litRow * c, c, c);
    assert.ok(bb, "lit frame " + f + " has pixels");
    assert.equal(bb[3], CAMPFIRE_SHEET.pivot.y, "base row");
    assert.equal(bb[0], 4);
    assert.equal(Math.floor((bb[0] + 42) / 2), CAMPFIRE_SHEET.pivot.x);
  }
  assert.ok(bbox(0, 0, c, c), "row 0 col 0 unlit");
  for (let col = 1; col < 4; col++) assert.equal(bbox(col * c, 0, c, c), null);
});

test("yard cut keeps the base row and every lit pixel (ART-SCALE-011: frame 0 no longer clipped)", () => {
  for (let f = 0; f < 4; f++) {
    const [sx, sy, sw, sh] = campfireYardSrc(f);
    assert.equal(sx, f * 48); assert.equal(sy + sh, 96); assert.equal(sy, 55);
    assert.equal(bbox(sx, 48, sw, sy - 48), null, "no lit pixel above the cut, frame " + f);
  }
});

test("frame index cycles 0-3 at 6 fps; yard dest re-anchored (foot row 84 kept)", () => {
  assert.deepEqual([0, 0.17, 0.34, 0.5, 0.67].map(campfireFrameIndex), [0, 1, 2, 3, 0]);
  assert.deepEqual(CAMPFIRE_YARD_DEST, { dx: 28, dy: 57, dw: 32, dh: 28 });
  assert.equal(CAMPFIRE_YARD_DEST.dy + CAMPFIRE_YARD_DEST.dh - 1, 84);
});

test("proposed integer placement is 1:1 with the file pivot on the foot point", () => {
  const p = campfireIntegerPlacement(2, 43, 84);
  assert.deepEqual(p, { sx: 96, sy: 48, sw: 48, sh: 48, dx: 20, dy: 37, dw: 48, dh: 48 });
  assert.equal(p.dw, p.sw); assert.equal(p.dh, p.sh);
});

test("drawCampfire reads its cut and dest from campfireFrames.ts", () => {
  const src = readFileSync("src/game/draw.ts", "utf8");
  const body = src.slice(src.indexOf("function drawCampfire("), src.indexOf("function drawSvarga("));
  assert.match(body, /campfireFrameIndex\(clock\)/);
  assert.match(body, /campfireYardSrc\(frame\)/);
  assert.match(body, /CAMPFIRE_YARD_DEST/);
  assert.doesNotMatch(body, /56, 48, 40/);
});

// ART-SCALE-010: proposals pinned (not wired).
import { CAMPFIRE_LIT_TOP_SHEET_Y, CAMPFIRE_YARD_FOOT_ROW, FIREPIT_RATIFIED_FRAME_MS, campfireCycleMs, campfireYardCutNoClipProposal } from "./campfireFrames.ts";

test("no-clip proposal keeps every lit pixel and the foot row at y 84", () => {
  const c = CAMPFIRE_SHEET.cell;
  let top = Infinity;
  for (let f = 0; f < 4; f++) { const bb = bbox(f * c, c, c, c); assert.ok(bb); top = Math.min(top, bb[1] + c); }
  assert.equal(top, CAMPFIRE_LIT_TOP_SHEET_Y);
  assert.equal(CAMPFIRE_YARD_FOOT_ROW, 84);
  for (let f = 0; f < 4; f++) {
    const p = campfireYardCutNoClipProposal(f);
    assert.equal(p.sy, top); assert.equal(p.sy + p.sh, 96); assert.equal(p.sx, f * c);
    assert.equal(p.dy + p.dh - 1, 84); assert.equal(p.dx, 28); assert.equal(p.dw, 32);
    assert.ok(Number.isInteger(p.dy) && Number.isInteger(p.dh));
    assert.ok(Math.abs(p.dh / p.sh - 27 / 40) < 0.01, "y scale within 1% of current");
  }
  // ART-SCALE-011: the renderer now uses exactly the proposal.
  for (let f = 0; f < 4; f++) {
    const p = campfireYardCutNoClipProposal(f);
    assert.deepEqual(campfireYardSrc(f), [p.sx, p.sy, p.sw, p.sh]);
    assert.deepEqual(CAMPFIRE_YARD_DEST, { dx: p.dx, dy: p.dy, dw: p.dw, dh: p.dh });
  }
});

test("timing comparison: yard 6 fps cycle vs ratified firepit 200 ms/frame", () => {
  assert.equal(Math.round(campfireCycleMs(6)), 667);
  assert.equal(campfireCycleMs(1000 / FIREPIT_RATIFIED_FRAME_MS), 800);
  assert.equal(campfireFrameIndex(1 / 6), 1);
});


// ART-SCALE-011: before/after pixel test. Both cuts are rendered to a test buffer with nearest-neighbour
// sampling (pixel-centre rule, as drawImage with imageSmoothingEnabled = false) and compared.
function renderNN(sx: number, sy: number, sw: number, sh: number, dw: number, dh: number) {
  const rows: { srcY: number; opaque: number }[] = [];
  for (let y = 0; y < dh; y++) {
    const srcY = sy + Math.floor(((y + 0.5) * sh) / dh);
    let opaque = 0;
    for (let x = 0; x < dw; x++) if (img.alpha(sx + Math.floor(((x + 0.5) * sw) / dw), srcY) > 0) opaque++;
    rows.push({ srcY, opaque });
  }
  return rows;
}

test("before/after: wired cut samples sheet row 55 on dest row 57, foot row 84 identical", () => {
  const before = renderNN(0, 56, 48, 40, 32, 27); // pre-011 cut, dest y 58..84
  const after = renderNN(0, 55, 48, 41, 32, 28);  // wired cut, dest y 57..84
  assert.equal(after[0].srcY, 55, "after: top dest row reads the top flame row");
  assert.ok(!before.some((r) => r.srcY === 55), "before: row 55 never sampled (the clip)");
  assert.deepEqual(after[after.length - 1], before[before.length - 1], "foot row unchanged");
  assert.equal(after[after.length - 1].srcY, 95);
  for (let f = 0; f < 4; f++) {
    const [sx, sy, sw, sh] = campfireYardSrc(f);
    const r = renderNN(sx, sy, sw, sh, CAMPFIRE_YARD_DEST.dw, CAMPFIRE_YARD_DEST.dh);
    assert.equal(r.length, 28); assert.ok(r[r.length - 1].opaque > 0, "base drawn, frame " + f);
  }
});

test("ART-SCALE-012: glow centre x derived from the file pivot, visual unchanged (44,78) r 7", async () => {
  const m = await import("./campfireFrames.ts");
  const pv = m.campfirePivotOnYard();
  assert.ok(Math.abs(pv.x - (28 + (23.5 * 32) / 48)) < 1e-9, "pivot x through cut/dest");
  assert.ok(Math.abs(pv.y - (57 + (40.5 * 28) / 41)) < 1e-9, "pivot y through cut/dest");
  assert.equal(Math.floor(pv.y), m.CAMPFIRE_YARD_FOOT_ROW, "pivot lands on the foot row");
  assert.deepEqual({ ...m.CAMPFIRE_YARD_GLOW }, { x: 44, y: 78, r: 7 }, "glow pinned to the pre-slice literal");
  assert.equal(m.CAMPFIRE_YARD_GLOW.x - 44, 0, "derived delta vs old literal");
  const d = CAMPFIRE_YARD_DEST;
  assert.ok(m.CAMPFIRE_YARD_GLOW.x >= d.dx && m.CAMPFIRE_YARD_GLOW.x < d.dx + d.dw, "glow x inside the drawn fire");
  assert.ok(m.CAMPFIRE_YARD_GLOW.y >= d.dy && m.CAMPFIRE_YARD_GLOW.y <= m.CAMPFIRE_YARD_FOOT_ROW, "glow y inside the drawn fire");
  const src = readFileSync("src/game/draw.ts", "utf8");
  const body = src.slice(src.indexOf("function drawCampfire("), src.indexOf("function drawSvarga("));
  assert.ok(body.includes("ctx.arc(CAMPFIRE_YARD_GLOW.x, CAMPFIRE_YARD_GLOW.y, CAMPFIRE_YARD_GLOW.r,"), "drawCampfire reads the glow");
  assert.ok(!/ctx\.arc\(\s*\d/.test(body), "no literal arc centre left in drawCampfire");
});

test("ART-LIGHT-013: glow alpha follows the drawn frame's lit-pixel count read from the file", async () => {
  const m = await import("./campfireFrames.ts");
  const c = CAMPFIRE_SHEET.cell;
  for (let f = 0; f < CAMPFIRE_SHEET.litFrames; f++) {
    let n = 0;
    for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (img.alpha(f * c + x, CAMPFIRE_SHEET.litRow * c + y) > 0) n++;
    assert.equal(m.CAMPFIRE_LIT_PIXELS[f], n, "lit pixels frame " + f);
  }
  const a = [0, 1, 2, 3].map(m.campfireGlowAlpha);
  for (const v of a) assert.ok(v >= m.CAMPFIRE_GLOW_ALPHA_MIN - 1e-9 && v <= m.CAMPFIRE_GLOW_ALPHA_MAX + 1e-9);
  const lo = Math.min(...m.CAMPFIRE_LIT_PIXELS), hi = Math.max(...m.CAMPFIRE_LIT_PIXELS);
  for (let f = 0; f < 4; f++) {
    if (m.CAMPFIRE_LIT_PIXELS[f] === hi) assert.ok(Math.abs(a[f] - m.CAMPFIRE_GLOW_ALPHA_MAX) < 1e-9);
    if (m.CAMPFIRE_LIT_PIXELS[f] === lo) assert.ok(Math.abs(a[f] - m.CAMPFIRE_GLOW_ALPHA_MIN) < 1e-9);
  }
  assert.equal(m.campfireGlowAlpha(4), a[0], "wraps with the frame cycle");
  const src = readFileSync("src/game/draw.ts", "utf8");
  const body = src.slice(src.indexOf("function drawCampfire"), src.indexOf("function drawSvarga"));
  assert.ok(/campfireGlowAlpha\(frame\)/.test(body), "drawCampfire reads glow alpha from the drawn frame");
  assert.ok(!/Math\.sin\(/.test(body), "no free sin flicker left in drawCampfire");
});

test("ART-LIGHT-014: glow alpha scales with draw.ts skyWash darkness (dim at noon, brighter at night)", async () => {
  const m = await import("./campfireFrames.ts");
  const src = readFileSync("src/game/draw.ts", "utf8");
  const skyBody = src.slice(src.indexOf("function skyWash("), src.indexOf("function drawVimanaTone("));
  const capMatch = skyBody.match(/Math\.min\(([0-9.]+),/);
  assert.ok(capMatch, "skyWash night cap present in draw.ts");
  assert.equal(Number(capMatch[1]), m.CAMPFIRE_SKY_WASH_MAX, "CAMPFIRE_SKY_WASH_MAX matches draw.ts skyWash cap");
  assert.equal(m.campfireDayNightScale(0), m.CAMPFIRE_GLOW_DAY_SCALE, "noon scale");
  assert.equal(m.campfireDayNightScale(m.CAMPFIRE_SKY_WASH_MAX), m.CAMPFIRE_GLOW_NIGHT_SCALE, "full night scale");
  assert.equal(m.campfireDayNightScale(-0.2), m.CAMPFIRE_GLOW_DAY_SCALE, "clamps below 0");
  assert.equal(m.campfireDayNightScale(1.0), m.CAMPFIRE_GLOW_NIGHT_SCALE, "clamps above max");
  const dusk = m.campfireDayNightScale(0.28);
  assert.ok(dusk > m.CAMPFIRE_GLOW_DAY_SCALE && dusk < m.CAMPFIRE_GLOW_NIGHT_SCALE, "dusk sits between noon and night");
  for (let f = 0; f < CAMPFIRE_SHEET.litFrames; f++) {
    const noonA = m.campfireGlowAlpha(f) * m.campfireDayNightScale(0);
    const nightA = m.campfireGlowAlpha(f) * m.campfireDayNightScale(m.CAMPFIRE_SKY_WASH_MAX);
    assert.ok(noonA < 0.03, "near-invisible at noon, frame " + f);
    assert.ok(nightA > noonA * 5 && nightA <= 0.25, "clearly brighter at night and bounded, frame " + f);
  }
  const fnBody = src.slice(src.indexOf("function drawCampfire("), src.indexOf("function drawSvarga("));
  assert.ok(/campfireDayNightScale\(washAlpha\)/.test(fnBody), "drawCampfire scales glow by washAlpha");
  const calls = [...src.matchAll(/drawCampfire\(ctx,\s*sheets\.campfire,\s*s\.clock,\s*wash\?\.alpha\s*\?\?\s*0(?:\)|,)/g)];
  assert.equal(calls.length, 2, "both drawCampfire call sites pass skyWash(s.time) alpha");
});

test("ART-LIGHT-015: glow alpha damps with s.weather (rain/storm) and s.wet ground wetness", async () => {
  const m = await import("./campfireFrames.ts");
  const contentSrc = readFileSync("src/game/content.ts", "utf8");
  const skyLine = contentSrc.match(/export type Sky = ([^;]+);/);
  assert.ok(skyLine, "export type Sky present in src/game/content.ts");
  const skyKeys = [...skyLine[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]).sort();
  assert.deepEqual(Object.keys(m.CAMPFIRE_WEATHER_SCALE).sort(), skyKeys, "weather keys match Sky union");
  assert.equal(m.campfireWeatherScale("clear", 0), 1, "dry clear = 1.0x (parity with ART-LIGHT-014)");
  assert.ok(Math.abs(m.campfireWeatherScale("clear", 1) - (1 - m.CAMPFIRE_WET_DAMP_MAX)) < 1e-9, "soaked clear damps by CAMPFIRE_WET_DAMP_MAX");
  assert.equal(m.campfireWeatherScale("rain", 0), m.CAMPFIRE_WEATHER_SCALE.rain, "dry rain scale");
  assert.equal(m.campfireWeatherScale("storm", 0), m.CAMPFIRE_WEATHER_SCALE.storm, "dry storm scale");
  assert.ok(Math.abs(m.campfireWeatherScale("storm", 1) - 0.595) < 1e-9, "soaked storm = 0.70 * 0.85 = 0.595");
  assert.equal(m.campfireWeatherScale("clear", -0.5), 1, "clamps wet below 0");
  assert.equal(m.campfireWeatherScale("clear", 2.5), m.campfireWeatherScale("clear", 1), "clamps wet above 1");
  assert.equal(m.campfireWeatherScale("rain", Number.NaN), m.CAMPFIRE_WEATHER_SCALE.rain, "non-finite wet treated as 0");
  for (const w of [0, 0.5, 1]) {
    assert.ok(m.campfireWeatherScale("clear", w) > m.campfireWeatherScale("rain", w), "clear > rain at wet=" + w);
    assert.ok(m.campfireWeatherScale("rain", w) > m.campfireWeatherScale("storm", w), "rain > storm at wet=" + w);
    assert.ok(m.campfireWeatherScale("storm", w) >= m.CAMPFIRE_WEATHER_DAMP_FLOOR, "floored above CAMPFIRE_WEATHER_DAMP_FLOOR");
  }
  for (const sk of ["clear", "rain", "storm"] as const) {
    assert.ok(m.campfireWeatherScale(sk, 0) > m.campfireWeatherScale(sk, 0.5), "wet 0 > 0.5 for " + sk);
    assert.ok(m.campfireWeatherScale(sk, 0.5) > m.campfireWeatherScale(sk, 1), "wet 0.5 > 1 for " + sk);
  }
  for (let f = 0; f < CAMPFIRE_SHEET.litFrames; f++) {
    const clearNight = m.campfireGlowAlpha(f) * m.campfireDayNightScale(m.CAMPFIRE_SKY_WASH_MAX) * m.campfireWeatherScale("clear", 0);
    const stormNight = m.campfireGlowAlpha(f) * m.campfireDayNightScale(m.CAMPFIRE_SKY_WASH_MAX) * m.campfireWeatherScale("storm", 1);
    assert.ok(stormNight < clearNight && stormNight > 0.05 && stormNight <= 0.25, "storm night glow damped yet readable, frame " + f);
  }
  const drawSrc = readFileSync("src/game/draw.ts", "utf8");
  const fnBody = drawSrc.slice(drawSrc.indexOf("function drawCampfire("), drawSrc.indexOf("function drawSvarga("));
  assert.ok(/campfireWeatherScale\(weather,\s*wet\)/.test(fnBody), "drawCampfire scales glow by weather and wet");
  const calls = [...drawSrc.matchAll(/drawCampfire\(ctx,\s*sheets\.campfire,\s*s\.clock,\s*wash\?\.alpha\s*\?\?\s*0,\s*s\.weather,\s*s\.wet\)/g)];
  assert.equal(calls.length, 2, "both drawCampfire call sites pass s.weather and s.wet");
});

test("ART-LIGHT-016: pixel-stepped warm ground rim anchored at foot row reflects brighter on wet ground", async () => {
  const m = await import("./campfireFrames.ts");
  assert.equal(m.CAMPFIRE_GROUND_RIM.x, m.CAMPFIRE_YARD_GLOW.x, "rim x anchored to pivot-derived glow x (44)");
  assert.equal(m.CAMPFIRE_GROUND_RIM.y, m.CAMPFIRE_YARD_FOOT_ROW, "rim y anchored to wired foot row (84)");
  assert.ok(
    Number.isInteger(m.CAMPFIRE_GROUND_RIM.x) &&
      Number.isInteger(m.CAMPFIRE_GROUND_RIM.y) &&
      Number.isInteger(m.CAMPFIRE_GROUND_RIM.rx) &&
      Number.isInteger(m.CAMPFIRE_GROUND_RIM.ry),
    "rim geometry is integer pixel-grid aligned",
  );
  const d = CAMPFIRE_YARD_DEST;
  assert.ok(
    m.CAMPFIRE_GROUND_RIM.x - m.CAMPFIRE_GROUND_RIM.rx >= d.dx &&
      m.CAMPFIRE_GROUND_RIM.x + m.CAMPFIRE_GROUND_RIM.rx <= d.dx + d.dw,
    "rim horizontal span stays within campfire yard destination footprint",
  );
  const noonDry = m.campfireGroundRimAlpha(0, 0, "clear", 0);
  const nightDry = m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "clear", 0);
  const nightWetClear = m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "clear", 1);
  const nightDryStorm = m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "storm", 0);
  const nightWetStorm = m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "storm", 1);
  assert.ok(noonDry < 0.02, "noon dry rim near-invisible");
  assert.ok(nightDry > noonDry * 5 && nightDry <= 0.15, "night dry rim clearly visible and bounded");
  assert.ok(nightWetClear > nightDry, "wet clear ground reflects warmer than dry clear ground");
  assert.ok(Math.abs(nightWetClear / nightDry - 1.275) < 1e-9, "wet/dry clear contrast ratio is 0.85 * 1.5 = 1.275");
  assert.ok(nightWetStorm > nightDryStorm && nightWetStorm > 0.05 && nightWetStorm <= 0.15, "soaked storm night rim readable and brighter than dry storm");
  assert.equal(m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "clear", -0.5), nightDry, "clamps wet below 0");
  assert.equal(m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "clear", 2.5), nightWetClear, "clamps wet above 1");
  assert.equal(m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "rain", Number.NaN), m.campfireGroundRimAlpha(0, m.CAMPFIRE_SKY_WASH_MAX, "rain", 0), "non-finite wet treated as 0");
  const drawSrc = readFileSync("src/game/draw.ts", "utf8");
  const fnBody = drawSrc.slice(drawSrc.indexOf("function drawCampfire("), drawSrc.indexOf("function drawSvarga("));
  assert.ok(/fillOval\(\s*ctx,\s*CAMPFIRE_GROUND_RIM\.x,\s*CAMPFIRE_GROUND_RIM\.y,\s*CAMPFIRE_GROUND_RIM\.rx,\s*CAMPFIRE_GROUND_RIM\.ry,/.test(fnBody), "drawCampfire draws integer-stepped ground rim via fillOval");
  assert.ok(/campfireGroundRimAlpha\(frame,\s*washAlpha,\s*weather,\s*wet\)/.test(fnBody), "drawCampfire computes rim alpha from frame/time/weather/wet");
});
