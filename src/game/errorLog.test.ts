import assert from "node:assert/strict";
import test from "node:test";
import { logError, getErrorLog, clearErrorLog } from "./errorLog.ts";
import { listValidBackups, type SaveStore } from "./save.ts";

// Main-line ERR-001 tests, ported to the live save system (owner ruling 2026-12-05 9:02 PM ET).

const store: Record<string, string> = {};
(globalThis as { localStorage?: Storage }).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
  key: () => null,
  length: 0,
} as Storage;

test("safe snapshot does not throw on partial or null state", () => {
  clearErrorLog();
  const rec = logError(new Error("test"), "unit", null);
  assert.equal(rec.stateSnapshot, undefined);
  const partial = { version: 1, x: 10 } as never;
  const rec2 = logError(new Error("partial"), "unit", partial);
  assert.equal(rec2.stateSnapshot?.x, 10);
  assert.ok(rec2.stateSnapshot?.packCount === undefined);
});

test("recovery list includes an unreadable main save as damaged, with its reason", () => {
  const mem: SaveStore = {
    get: (k) => (k === "assay-homestead-v2" ? "not json" : null),
    set: () => {},
    del: () => {},
    keys: () => ["assay-homestead-v2"],
  };
  const rows = listValidBackups(mem);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].source, "main");
  assert.equal(rows[0].status, "damaged");
  assert.equal(rows[0].selectable, false);
  assert.equal(rows[0].reason, "unreadable");
});

test("every logged error files a defect record", () => {
  clearErrorLog();
  logError("boom", "context");
  const log = getErrorLog();
  assert.equal(log.length, 1);
  assert.equal(log[0].context, "context");
  assert.match(log[0].message, /boom/);
});
