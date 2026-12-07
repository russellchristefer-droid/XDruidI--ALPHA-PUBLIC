import assert from "node:assert/strict";
import test from "node:test";
import { createGame, hourOf, isNight, clockLabel } from "./content.ts";
import { step } from "./logic.ts";
import { readSaveFrom, writeSave, type SaveStore } from "./save.ts";

// Clock Tier Simulator (2026-12-07): clock state must survive the save format unchanged, so a player who saves
// at dusk or at night loads back into the same time tier. In-memory store only; no real player saves are read.

function memoryStore(): SaveStore {
  const bag = new Map<string, string>();
  return { get: (k) => bag.get(k) ?? null, set: (k, v) => void bag.set(k, v), del: (k) => void bag.delete(k), keys: () => [...bag.keys()] };
}

function roundTrip(time: number, day: number, clock: number) {
  readSaveFrom(memoryStore()); // clear any module-level recovery lock left by an earlier test
  const store = memoryStore();
  const s = createGame();
  s.time = time; s.day = day; s.clock = clock;
  assert.equal(writeSave(store, s).ok, true);
  const r = readSaveFrom(store);
  assert.ok(r.state, "save loads back");
  return { s, r: r.state! };
}

for (const [label, time] of [["morning", 0.08], ["noon", 0.375], ["dusk", 0.6875], ["night onset", 0.875], ["cap", 0.999]] as const) {
  test(`clock state round-trips at ${label} (time ${time})`, () => {
    const { s, r } = roundTrip(time, 3, 1234.5);
    assert.equal(r.time, s.time);
    assert.equal(r.day, s.day);
    assert.equal(r.clock, s.clock);
    assert.equal(isNight(r.time), isNight(s.time));
    assert.equal(clockLabel(r.time), clockLabel(s.time));
    assert.equal(hourOf(r.time), hourOf(s.time));
  });
}

test("clock state round-trips after a stepped day rollover", () => {
  readSaveFrom(memoryStore());
  const s = createGame();
  const input = { mx: 0, my: 0, run: false, frozen: false };
  for (let i = 0; i < Math.round(800 / 0.05) && s.day === 1; i++) step(s, 0.05, input as any);
  assert.ok(s.day >= 2, "day rolled over within 800 s");
  const store = memoryStore();
  assert.equal(writeSave(store, s).ok, true);
  const r = readSaveFrom(store).state!;
  assert.equal(r.time, s.time);
  assert.equal(r.day, s.day);
  assert.equal(r.clock, s.clock);
});
