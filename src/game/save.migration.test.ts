import assert from "node:assert/strict";
import test from "node:test";
import { createGame, ensureCreatureMemory, SAVE_KEY } from "./content.ts";
import { checksum, encodeState, readSaveFrom, writeSave, QUARANTINE, QUARANTINE_INDEX, type SaveStore } from "./save.ts";

// Main-line MEMORY-001 save tests, ported to the live save system (owner ruling 2026-12-05 9:02 PM ET:
// rebuild main on the live game's code). Live behaviour is asserted where main and live differ.

function memoryStore(): SaveStore & { bag: Map<string, string> } {
  const bag = new Map<string, string>();
  return {
    bag,
    get: (k) => bag.get(k) ?? null,
    set: (k, v) => void bag.set(k, v),
    del: (k) => void bag.delete(k),
    keys: () => [...bag.keys()],
  };
}

function freshSession() {
  readSaveFrom(memoryStore()); // clear any recovery lock left by an earlier test (module session state)
}

/** A real v1 envelope written before MEMORY-001: no creature memory, valid checksum. */
function historicalBaselineSave(): string {
  const s = createGame();
  for (const a of s.animals) delete (a as { memory?: unknown }).memory;
  if (s.cat) delete (s.cat as { memory?: unknown }).memory;
  const body = JSON.stringify(s);
  return JSON.stringify({ version: 1, sum: checksum(body), state: s });
}

test("historical v1 baseline (pre-memory) loads losslessly through the live loader and gains defaults", () => {
  freshSession();
  const store = memoryStore();
  const raw = historicalBaselineSave();
  const before = JSON.parse(raw).state;
  store.set(SAVE_KEY, raw);
  const r = readSaveFrom(store);
  assert.equal(r.source, "main");
  assert.equal(r.recovered, false);
  assert.equal(r.state.version, 1);
  assert.equal(r.state.pack.length, 28);
  assert.equal(r.state.day, before.day);
  assert.equal(r.state.purse, before.purse);
  assert.deepEqual(r.state.pack, before.pack);
  assert.ok(r.state.animals.every((a) => a.memory && typeof a.memory.bond === "number"));
  assert.ok(r.state.cat?.memory);
  // The load does not rewrite or quarantine the stored copy.
  assert.equal(store.get(SAVE_KEY), raw);
  assert.equal([...store.bag.keys()].some((k) => k.startsWith(QUARANTINE)), false);
});

test("ensureCreatureMemory is additive and idempotent", () => {
  const s = createGame();
  s.animals[0].memory = { bond: 55, interactions: 9, lastClock: 3, closeApproach: 20, toolReaction: "wary", moodEcho: 0.4 };
  ensureCreatureMemory(s);
  ensureCreatureMemory(s);
  assert.equal(s.animals[0].memory?.bond, 55);
  assert.equal(s.animals[0].memory?.toolReaction, "wary");
});

test("current save round-trips through encode/decode and keeps creature memory", () => {
  freshSession();
  const store = memoryStore();
  const original = createGame();
  original.day = 42;
  original.purse = 100;
  assert.equal(writeSave(store, original).ok, true);
  const r = readSaveFrom(store);
  assert.equal(r.source, "main");
  assert.equal(r.state.day, 42);
  assert.equal(r.state.purse, 100);
  assert.equal(r.state.version, 1);
  assert.ok(r.state.animals[0]?.memory);
  assert.equal(encodeState(r.state).length > 0, true);
});

test("backup rotation is restorable and checksummed (live: player picks, bad main kept aside)", () => {
  freshSession();
  const store = memoryStore();
  for (let d = 1; d <= 3; d++) {
    const s = createGame();
    s.day = d;
    assert.equal(writeSave(store, s).ok, true);
  }
  const env = JSON.parse(store.bag.get(SAVE_KEY)!);
  env.state.day = 999; // checksum no longer matches
  const bad = JSON.stringify(env);
  store.bag.set(SAVE_KEY, bad);
  const r = readSaveFrom(store);
  assert.equal(r.recovered, true);
  assert.equal(r.source, "bak1");
  assert.equal(r.state.day, 2);
  assert.equal(r.pending, true);
  assert.equal(store.bag.get(SAVE_KEY), bad, "the bad main copy is not deleted");
  const kept = [...store.bag.entries()].filter(([k]) => k.startsWith(`${QUARANTINE}-`) && k !== QUARANTINE_INDEX).map(([, v]) => v);
  assert.ok(kept.includes(bad));
  freshSession();
});
