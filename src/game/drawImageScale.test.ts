// ART-SCALE-007: inventory of every direct drawImage( call in src/game/draw.ts.
// Rule (VISUAL_STYLE_GUIDE, contract art rules): integer nearest-neighbour scale.
// Classes, read from the call's own arguments (no runtime values are guessed):
//   a3    drawImage(img, x, y)                  -> native 1:1 blit
//   a5    drawImage(img, x, y, w, h)            -> stretch to w,h (ratio depends on runtime size)
//   a9eq  9-arg, source w,h text equals dest w,h text -> 1:1 crop
//   a9lit 9-arg, all four sizes numeric literals and unequal -> literal resample (pinned below)
//   a9var 9-arg, sizes are variables or expressions -> ratio decided at runtime
// Observed 2026-12-11 on draw.ts; this test changes no scale. A new or changed
// drawImage call must update these pins on purpose (after art review).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/game/draw.ts", "utf8");

// Pins observed 2026-12-11 .
const PINNED_CLASSES = { a3: 32, a5: 4, a9eq: 17, a9lit: 1, a9var: 11 };
// ART-SCALE-009 (2026-12-13): the campfire call now reads its cut/dest from campfireFrames.ts (a9lit -> a9var);
// its 48x40 -> 32x27 ratio is pinned there (campfireFrames.test.ts), not here.
// 1272 spell-pool sheet 72x72 -> 36x20 (x 0.5, y 0.278, non-uniform); 3112 campfire 48x40 -> 32x27 (x 0.667, y 0.675); ART-SCALE-011 (2026-12-15): campfire now 48x41 -> 32x28 (y 0.683), still a9var.
const PINNED_LITERAL = ["72x72x36x20"];
const PINNED_STRETCH = [
  "veil->Math.max(1, Math.round(CHAR_W * CHAR)),Math.max(1, Math.round(CHAR_H * CHAR))",
  "space->WORLD_W,WORLD_H - FARM_H",
  "sheet->WORLD_W,h",
  "sheet->WORLD_W,hSky() - 16",
];
// No imageSmoothingEnabled = false inside the function itself (drawCampfire, fitStamp, sitSprite x2);
// they may inherit it from the caller's context state; not determined statically.
const PINNED_NO_LOCAL_SMOOTH_OFF = ["sheet:a9var", "img:a9var", "img:a9var", "img!:a9var"];


function argsAt(src: string, open: number): string[] {
  const args: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = open + 1; i < src.length; i++) {
    const c = src[i];
    if (c === "(" || c === "[" || c === "{") depth++;
    if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) break;
      depth--;
    }
    if (c === "," && depth === 0) {
      args.push(cur.trim());
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) args.push(cur.trim());
  return args.map((a) => a.replace(/\s+/g, " "));
}

type Call = { line: number; args: string[]; cls: string };

function calls(): Call[] {
  const out: Call[] = [];
  const re = /\.drawImage\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(SRC))) {
    const open = m.index + ".drawImage".length;
    const args = argsAt(SRC, open);
    const line = SRC.slice(0, m.index).split("\n").length;
    let cls = "a" + args.length;
    if (args.length === 9) {
      const [sw, sh, dw, dh] = [args[3], args[4], args[7], args[8]];
      const lit = (s: string) => /^\d+(\.\d+)?$/.test(s);
      if (sw === dw && sh === dh) cls = "a9eq";
      else if ([sw, sh, dw, dh].every(lit)) cls = "a9lit";
      else cls = "a9var";
    }
    out.push({ line, args, cls });
  }
  return out;
}

const ALL = calls();
const count = (c: string) => ALL.filter((x) => x.cls === c).length;

test("draw.ts has exactly the pinned number of drawImage calls", () => {
  assert.equal(ALL.length, 65);
});

test("drawImage calls split into the pinned classes", () => {
  assert.deepEqual(
    { a3: count("a3"), a5: count("a5"), a9eq: count("a9eq"), a9lit: count("a9lit"), a9var: count("a9var") },
    PINNED_CLASSES,
  );
  assert.equal(ALL.filter((x) => !["a3", "a5", "a9eq", "a9lit", "a9var"].includes(x.cls)).length, 0);
});

test("literal resamples are exactly the pinned known exceptions (off the integer-scale rule)", () => {
  const lit = ALL.filter((x) => x.cls === "a9lit").map((x) => [x.args[3], x.args[4], x.args[7], x.args[8]].join("x"));
  assert.deepEqual(lit, PINNED_LITERAL);
});

test("5-arg stretches are exactly the pinned list", () => {
  const s = ALL.filter((x) => x.cls === "a5").map((x) => x.args[0] + "->" + x.args[3] + "," + x.args[4]);
  assert.deepEqual(s, PINNED_STRETCH);
});

test("every resampling call (a5, a9lit, a9var) has imageSmoothingEnabled = false earlier in its function", () => {
  const missing: number[] = [];
  for (const c of ALL.filter((x) => x.cls === "a5" || x.cls === "a9lit" || x.cls === "a9var")) {
    const before = SRC.split("\n").slice(0, c.line - 1);
    let ok = false;
    for (let i = before.length - 1; i >= 0; i--) {
      if (/imageSmoothingEnabled = false/.test(before[i])) { ok = true; break; }
      if (/^(export )?function |^const \w+ = \(/.test(before[i])) break;
    }
    if (!ok) missing.push(c.line);
  }
  assert.deepEqual(missing.map((l) => ALL.find((c) => c.line === l)!.args.slice(0, 1).join() + ":" + ALL.find((c) => c.line === l)!.cls), PINNED_NO_LOCAL_SMOOTH_OFF);
});
