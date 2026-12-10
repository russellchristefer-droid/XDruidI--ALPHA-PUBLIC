// ART-SCALE-006: inventory of every blit()/blitAether() scale argument in draw.ts.
// Rule (VISUAL_STYLE_GUIDE, contract art rules): integer nearest-neighbour scale.
// The fractional entries below are KNOWN EXCEPTIONS pinned as observed on 2026-12-10;
// this test changes no scale. A new or changed scale must update this list on purpose.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/game/draw.ts", "utf8");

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
  return args;
}

function scales(fn: string): string[] {
  const out: string[] = [];
  const re = new RegExp("(?<![\\w.])" + fn + "\\(", "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(SRC))) {
    if (SRC.slice(Math.max(0, m.index - 9), m.index).endsWith("function ")) continue;
    out.push((argsAt(SRC, m.index + fn.length)[8] ?? "?").replace(/\s+/g, " "));
  }
  return out.sort();
}

// Observed 2026-12-10 on origin/main a719e92 (+ lane branch); sorted expression text.
const BLIT_SCALES = [
  "0.32", "0.36", "0.36", "0.4", "0.46", "0.7", "0.9",
  "1", "1", "1", "1", "1", "1",
  "1.6", "CHAR", "CHAR", "XIANG64_SCALE", "a.scale", "r.s", "scale", "show / STABLE_CELLS",
].sort();
const BLIT_AETHER_SCALES = ["0.4"];

test("every blit() scale in draw.ts matches the pinned inventory (21 calls)", () => {
  assert.deepEqual(scales("blit"), BLIT_SCALES);
});

test("every blitAether() scale in draw.ts matches the pinned inventory (1 call)", () => {
  assert.deepEqual(scales("blitAether"), BLIT_AETHER_SCALES);
});

test("integer vs fractional split: 6 integer literals, 9 fractional literals, 7 named/computed", () => {
  const all = [...scales("blit"), ...scales("blitAether")];
  const lit = all.filter((s) => /^\d+(\.\d+)?$/.test(s));
  const integer = lit.filter((s) => Number.isInteger(Number(s)));
  const fractional = lit.filter((s) => !Number.isInteger(Number(s)));
  assert.equal(integer.length, 6);
  assert.equal(fractional.length, 9);
  assert.equal(all.length - lit.length, 7);
});

test("named scale constants keep their observed (fractional) values", () => {
  const val = (name: string) => {
    const m = SRC.match(new RegExp("^const " + name + " = ([0-9.]+);", "m"));
    return m ? Number(m[1]) : NaN;
  };
  assert.equal(val("CHAR"), 0.42);
  assert.equal(val("XIANG64_SCALE"), 0.67);
  assert.equal(val("STABLE_SCALE"), 0.18);
  assert.equal(val("STABLE_CELLS"), 14);
});

test("blit and blitAether keep nearest-neighbour sampling and rounded destinations", () => {
  for (const fn of ["blit", "blitAether"]) {
    const start = SRC.indexOf("function " + fn + "(");
    assert.ok(start >= 0, fn + " missing");
    const body = SRC.slice(start, SRC.indexOf("\n}\n", start));
    assert.match(body, /imageSmoothingEnabled = false/, fn + " smoothing");
    assert.match(body, /Math\.round\(sw \* scale\)/, fn + " dw rounding");
  }
});
