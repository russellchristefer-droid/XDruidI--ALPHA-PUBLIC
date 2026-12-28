// Clock-driven skyWash sky-tint contract tests (CLOCK-SKYWASH-001, clock-tier-simulator 2026-12-28).
// Locks skyWash(time) (draw.ts:2972-2978, unexported; read from source text by sim/skywash-extract.ts). No tuning is changed.
import assert from "node:assert/strict";
import test from "node:test";
import { hourOf, isNight } from "./content.ts";
import { loadSkyWash } from "../../sim/skywash-extract.ts";

const { fn: skyWash } = await loadSkyWash(new URL("./draw.ts", import.meta.url).pathname);
const at = (hour: number) => (hour - 6) / 16;
const alpha = (t: number) => skyWash(t)?.alpha ?? 0;

test("skyWash tiers: dawn < 8, none 8-17, dusk 17-20, night >= 20 (draw.ts:2974-2977)", () => {
  assert.equal(skyWash(at(7.99))?.tone, "255, 168, 80");
  assert.equal(skyWash(at(8)), null);
  assert.equal(skyWash(at(16.99)), null);
  assert.equal(skyWash(at(17))?.tone, "92, 54, 92");
  assert.equal(skyWash(at(19.99))?.tone, "92, 54, 92");
  assert.equal(skyWash(at(20))?.tone, "8, 14, 36");
});

test("skyWash alpha is continuous at 8:00, 17:00 and 20:00 and stays in [0, 1]", () => {
  for (const h of [8, 17, 20]) {
    assert.ok(Math.abs(alpha(at(h)) - alpha(at(h) - 1e-9)) < 1e-6, `jump at ${h}`);
  }
  for (let i = 0; i <= 1000; i++) {
    const a = alpha(i / 1000 * 0.999);
    assert.ok(a >= 0 && a <= 1, `i=${i} a=${a}`);
  }
});

test("night sky tier agrees with isNight (content.ts:2513) across the day", () => {
  for (let i = 0; i <= 999; i++) {
    const t = i / 1000;
    assert.equal(skyWash(t)?.tone === "8, 14, 36", isNight(t), `t=${t} hour=${hourOf(t)}`);
  }
});

test("observed: night alpha 0.62 cap is not reached before the 0.999 time cap (logic.ts:2396)", () => {
  assert.ok(alpha(0.999) < 0.62, `alpha at cap ${alpha(0.999)}`);
});
