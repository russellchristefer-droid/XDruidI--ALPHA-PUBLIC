import assert from "node:assert/strict";
import test from "node:test";
import { DREAM_DEFS, selectDream, type DreamTrigger } from "./dreams.ts";

const TRIGGERS: DreamTrigger[] = ["sleep_night", "ritual_complete", "exhaustion"];

test("every dream id is unique", () => {
  const ids = DREAM_DEFS.map(d => d.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every trigger has at least one dream", () => {
  for (const t of TRIGGERS) {
    assert.ok(DREAM_DEFS.some(d => d.trigger === t), "no dream for " + t);
  }
});

test("every dream has impressions and a waking trace", () => {
  for (const d of DREAM_DEFS) {
    assert.ok(d.impressions.length > 0, d.id + " has no impressions");
    for (const line of d.impressions) assert.ok(line.trim().length > 0);
    assert.ok(d.trace.rememberedSymbol.trim().length > 0, d.id + " symbol");
    assert.ok(d.trace.message.trim().length > 0, d.id + " message");
    if (d.trace.creatureEcho) {
      assert.ok(d.trace.creatureEcho.kind.length > 0);
      assert.ok(Number.isFinite(d.trace.creatureEcho.bondDelta));
    }
    if (d.trace.spiritualDelta !== undefined) assert.ok(Number.isFinite(d.trace.spiritualDelta));
  }
});

test("selectDream is deterministic for the same seed and trigger", () => {
  for (const t of TRIGGERS) {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
      assert.equal(selectDream(r, t)?.id, selectDream(r, t)?.id);
    }
  }
});

test("selectDream only returns a dream that matches the trigger", () => {
  for (const t of TRIGGERS) {
    for (let i = 0; i < 50; i++) {
      const d = selectDream(i / 50, t);
      assert.ok(d, "expected a dream for " + t);
      assert.equal(d.trigger, t);
    }
  }
});

test("selectDream picks the first candidate at 0 and stays in range near 1", () => {
  for (const t of TRIGGERS) {
    const cands = DREAM_DEFS.filter(d => d.trigger === t);
    assert.equal(selectDream(0, t)?.id, cands[0]!.id);
    assert.equal(selectDream(0.999999, t)?.id, cands[cands.length - 1]!.id);
  }
});

test("selectDream returns null for an unknown trigger", () => {
  assert.equal(selectDream(0.5, "no_such_trigger" as DreamTrigger), null);
});
