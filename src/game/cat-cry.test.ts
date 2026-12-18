import assert from "node:assert/strict";
import test from "node:test";
import { mewNow, takeCatCries, tickCatVoice, type CatKind } from "./catsound.ts";
import type { GameState } from "./content.ts";

// AUDIO-CAT-CRY-001 (audio-lead): the cat's cries, distance, and cadence.
// Every cry carries the cat's world position and the druid's listening position (its visual twin),
// drains cleanly via takeCatCries(), is louder when near (< 40 px, 0.64) than far (<= 0.4), and
// respects mode-specific cadence windows. Test only; no playback change.

const scene = (cat: Record<string, unknown>, over: Record<string, unknown> = {}) =>
  ({ x: 0, y: 0, cat: { x: 10, y: 0, mew: 0, mode: "sit", intent: "idle", ...cat }, ...over }) as unknown as GameState;

test("mewNow queues immediately with authored gain (0.72 long, 0.58 other) and 5 s rest", () => {
  takeCatCries();
  const sLong = scene({ x: 12, y: 8, mew: 0 }, { x: 4, y: 2 });
  mewNow(sLong, "long");
  assert.equal((sLong as unknown as { cat: { mew: number } }).cat.mew, 5);
  const longCries = takeCatCries();
  assert.equal(longCries.length, 1);
  assert.equal(longCries[0].kind, "long");
  assert.equal(longCries[0].gain, 0.72);
  assert.deepEqual([longCries[0].x, longCries[0].y, longCries[0].px, longCries[0].py], [12, 8, 4, 2]);
  assert.deepEqual(takeCatCries(), []);

  for (const kind of ["short", "trill", "lick", "groan"] as CatKind[]) {
    const s = scene({ x: 3, y: 4, mew: 0 }, { x: 1, y: 1 });
    mewNow(s, kind);
    assert.equal((s as unknown as { cat: { mew: number } }).cat.mew, 5);
    const c = takeCatCries();
    assert.equal(c.length, 1);
    assert.equal(c[0].kind, kind);
    assert.equal(c[0].gain, 0.58);
  }
});

test("undefined cat.mew defaults to 2.5 s rest before first cry", () => {
  takeCatCries();
  const s = { x: 0, y: 0, cat: { x: 10, y: 0, mode: "sit", intent: "idle" } } as unknown as GameState;
  tickCatVoice(s, 1.0);
  assert.deepEqual(takeCatCries(), []);
  assert.equal((s as unknown as { cat: { mew: number } }).cat.mew, 1.5);
  tickCatVoice(s, 1.5);
  assert.equal(takeCatCries().length, 1);
});

test("near cat (< 40 px) sitting or standing gives louder short/trill (0.64) and 6-11 s cadence", () => {
  takeCatCries();
  const allowed = new Set<CatKind>(["short", "trill"]);
  for (const mode of ["sit", "stand"]) {
    for (let i = 0; i < 15; i++) {
      const s = scene({ x: 30, y: 0, mew: 0, mode, intent: "idle" }, { x: 0, y: 0 });
      tickCatVoice(s, 0.1);
      const cries = takeCatCries();
      assert.equal(cries.length, 1);
      assert.ok(allowed.has(cries[0].kind), cries[0].kind);
      assert.equal(cries[0].gain, 0.64);
      assert.deepEqual([cries[0].x, cries[0].y, cries[0].px, cries[0].py], [30, 0, 0, 0]);
      const rest = (s as unknown as { cat: { mew: number } }).cat.mew;
      assert.ok(rest >= 6 && rest <= 11, `expected 6..11, got ${rest}`);
    }
  }
});

test("far cat (>= 40 px) sitting or standing is quieter (<= 0.4) with 9-17 s cadence", () => {
  takeCatCries();
  const expectedGain: Record<string, number> = { lick: 0.3, trill: 0.38, groan: 0.26, short: 0.4 };
  for (const mode of ["sit", "stand"]) {
    for (let i = 0; i < 20; i++) {
      const s = scene({ x: 40, y: 0, mew: 0, mode, intent: "idle" }, { x: 0, y: 0 }); // exact 40 px boundary -> far
      tickCatVoice(s, 0.1);
      const cries = takeCatCries();
      assert.equal(cries.length, 1);
      assert.ok(cries[0].kind in expectedGain, cries[0].kind);
      assert.equal(cries[0].gain, expectedGain[cries[0].kind]);
      assert.ok(cries[0].gain < 0.64);
      const rest = (s as unknown as { cat: { mew: number } }).cat.mew;
      assert.ok(rest >= 9 && rest <= 17, `expected 9..17, got ${rest}`);
    }
  }
});

test("running cat resets cadence to 3.2 s and only emits short/trill at 0.48 when vocal", () => {
  takeCatCries();
  const allowed = new Set<CatKind>(["short", "trill"]);
  for (let i = 0; i < 30; i++) {
    const s = scene({ x: 10, y: 5, mew: 0, mode: "run", intent: "idle" }, { x: 0, y: 0 });
    tickCatVoice(s, 0.1);
    assert.equal((s as unknown as { cat: { mew: number } }).cat.mew, 3.2);
  }
  const cries = takeCatCries();
  assert.ok(cries.length <= 30);
  for (const c of cries) {
    assert.ok(allowed.has(c.kind), c.kind);
    assert.equal(c.gain, 0.48);
  }
});

test("walking cat sets 8-14 s cadence and only emits short at 0.34 when vocal", () => {
  takeCatCries();
  for (let i = 0; i < 30; i++) {
    const s = scene({ x: 10, y: 5, mew: 0, mode: "walk", intent: "idle" }, { x: 0, y: 0 });
    tickCatVoice(s, 0.1);
    const rest = (s as unknown as { cat: { mew: number } }).cat.mew;
    assert.ok(rest >= 8 && rest <= 14, `expected 8..14, got ${rest}`);
  }
  const cries = takeCatCries();
  assert.ok(cries.length <= 30);
  for (const c of cries) {
    assert.equal(c.kind, "short");
    assert.equal(c.gain, 0.34);
  }
});
