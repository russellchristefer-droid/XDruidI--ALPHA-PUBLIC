import assert from "node:assert/strict";
import test from "node:test";
import { createGame } from "./content.ts";
import { clearErrorLog, getErrorLog } from "./errorLog.ts";
import { BAK1, BAK2, LANDMARK, QUARANTINE, QUARANTINE_INDEX, readSaveFrom, writeSave, type SaveStore } from "./save.ts";

// Main-line SAVE-005 tests, ported to the live save system kept by the reconcile (owner KEEP of the live build,
// as relayed by CoS). Where main and live behave differently, the live behaviour is the one asserted and the
// difference is named. See docs/reviews/LE_RECONCILE_TRIAL_2026-11-02.md (C4).

const MAIN = "assay-homestead-v2";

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

function threeSaves() {
  readSaveFrom(memoryStore()); // clear any recovery lock left by an earlier test (module session state)
  const store = memoryStore();
  for (const day of [2, 3, 4]) {
    const s = createGame();
    s.day = day;
    assert.equal(writeSave(store, s).ok, true);
  }
  return store;
}

function corrupt(store: ReturnType<typeof memoryStore>, key: string, how: "edit" | "garbage" = "edit") {
  const raw = store.bag.get(key)!;
  if (how === "garbage") return store.bag.set(key, "{ not json");
  const env = JSON.parse(raw) as { state: { day: number } };
  env.state.day += 100; // checksum no longer matches
  store.bag.set(key, JSON.stringify(env));
}

function keptCopies(store: ReturnType<typeof memoryStore>): string[] {
  return [...store.bag.entries()]
    .filter(([k]) => k.startsWith(`${QUARANTINE}-`) && k !== QUARANTINE_INDEX)
    .map(([, v]) => v);
}

test("a clean load says so", () => {
  const r = readSaveFrom(threeSaves());
  assert.equal(r.source, "main");
  assert.equal(r.state.day, 4);
  assert.equal(r.recovered, false);
  assert.equal(r.pending, false);
  assert.equal(r.notice, "");
});

test("a bad main save falls back to a backup and tells the player", () => {
  const store = threeSaves();
  corrupt(store, MAIN);
  const bad = store.bag.get(MAIN)!;
  const r = readSaveFrom(store);
  assert.equal(r.source, "bak1");
  assert.equal(r.state.day, 3);
  assert.equal(r.recovered, true);
  assert.ok(r.notice.length > 0, "the player is told");
  // Live difference from main: the player picks on the recovery panel (pending), and the bad main copy is
  // copied aside, never deleted (main deleted it after moving it to quarantine).
  assert.equal(r.pending, true);
  assert.ok(keptCopies(store).includes(bad));
  assert.equal(store.bag.get(MAIN), bad);
});

// CHR-27 / DRUIDI-SAVE-005
test("when main and both backups are bad, every one is kept and the player is told", () => {
  const store = threeSaves();
  corrupt(store, MAIN, "garbage");
  corrupt(store, BAK1);
  store.bag.set(BAK2, store.bag.get(BAK1)!); // byte-identical backups (the QA seed from the report)
  store.bag.delete(LANDMARK);
  const mainBad = store.bag.get(MAIN)!;
  const bakBad = store.bag.get(BAK1)!;
  const r = readSaveFrom(store);
  assert.equal(r.source, "fresh");
  assert.match(r.notice, /unreadable/i);
  // Nothing is thrown away: each distinct bad payload is kept once; identical copies share one kept copy and are
  // all listed in the quarantine index.
  const kept = keptCopies(store);
  assert.ok(kept.includes(mainBad));
  assert.equal(kept.filter((v) => v === bakBad).length, 1);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { key: string }[];
  assert.deepEqual(index.map((e) => e.key).sort(), [BAK1, BAK2, MAIN].sort());
});

test("a later bad load does not overwrite evidence quarantined earlier", () => {
  const store = threeSaves();
  store.bag.set(QUARANTINE, "oldest evidence");
  store.bag.set(`${QUARANTINE}-${MAIN}`, "older evidence");
  corrupt(store, MAIN);
  readSaveFrom(store);
  assert.equal(store.bag.get(QUARANTINE), "oldest evidence");
  assert.equal(store.bag.get(`${QUARANTINE}-${MAIN}`), "older evidence");
  assert.equal(keptCopies(store).filter((v) => v === store.bag.get(MAIN)).length, 1);
});

test("no save at all is a fresh start, not an error", () => {
  const r = readSaveFrom(memoryStore());
  assert.equal(r.source, "fresh");
  assert.equal(r.notice, "");
});

// Retired main test "readSaveFrom still returns just the state": on the live save system readSaveFrom returns a
// LoadResult ({ state, source, notice, ... }); every live caller uses `.state`. Covered by "a clean load says so".

// Reconcile graft (main ERR-001 on the live save system): a bad copy found at load is written to the structured
// error log with the key it came from; a clean save and load log nothing.
test("a bad copy at load is logged once with its key, a clean round trip logs nothing", () => {
  const bag = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => bag.get(k) ?? null,
    setItem: (k: string, v: string) => void bag.set(k, v),
    removeItem: (k: string) => void bag.delete(k),
  };
  const quiet = console.error;
  console.error = () => {};
  try {
    clearErrorLog();
    readSaveFrom(threeSaves());
    assert.equal(getErrorLog().length, 0);
    const store = threeSaves();
    corrupt(store, MAIN);
    readSaveFrom(store);
    const log = getErrorLog();
    assert.equal(log.length, 1);
    assert.equal(log[0]!.context, `readSave:${MAIN}`);
  } finally {
    console.error = quiet;
    delete (globalThis as { localStorage?: unknown }).localStorage;
  }
});
