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

// PRIV-001: device-only error log.
test("records carry the pathname only and no user-agent", () => {
  (globalThis as { location?: unknown }).location = {
    href: "https://xdruidi.grok.me/play/yard?token=abc&x=1#frag",
    pathname: "/play/yard",
    search: "?token=abc&x=1",
    hash: "#frag",
    origin: "https://xdruidi.grok.me",
  };
  clearErrorLog();
  const rec = logError(new Error("priv"), "priv-unit");
  assert.equal(rec.path, "/play/yard");
  const raw = store["xdruid-error-log"];
  assert.ok(!/userAgent|"url"|token=abc|#frag|xdruidi\.grok\.me/.test(raw), raw);
  assert.ok(!raw.includes(String(navigator.userAgent)));
  const stored = getErrorLog()[0] as Record<string, unknown>;
  assert.equal("userAgent" in stored, false);
  assert.equal("url" in stored, false);
  assert.equal(stored.path, "/play/yard");
});

test("legacy records are sanitized on read and on the next write, none are dropped", () => {
  const legacy = [
    { t: 1, message: "old-a", context: "c1", userAgent: "Mozilla/5.0 Legacy", url: "https://xdruidi.grok.me/a/b?q=1#h" },
    { t: 2, message: "old-b", context: "c2", stack: "Error: x\n at f", userAgent: "UA2" },
    { t: 3, message: "old-c", context: "c3", url: "not a url \u0000" },
    { t: 4, message: "clean", context: "c4", path: "/ok" },
  ];
  store["xdruid-error-log"] = JSON.stringify(legacy);
  const read = getErrorLog();
  assert.equal(read.length, 4);
  assert.deepEqual(read.map((r) => r.message), ["old-a", "old-b", "old-c", "clean"]);
  assert.equal(read[0].path, "/a/b");
  assert.equal(read[1].stack, "Error: x\n at f");
  assert.equal(read[3].path, "/ok");
  assert.ok(!/userAgent|"url"|Legacy|UA2|q=1|#h/.test(store["xdruid-error-log"]), "read rewrites a sanitized log");
  // next write path: legacy log written back unsanitized, then logError
  store["xdruid-error-log"] = JSON.stringify(legacy);
  logError("fresh", "c5");
  const after = getErrorLog();
  assert.equal(after.length, 5);
  assert.deepEqual(after.slice(0, 4).map((r) => r.message), ["old-a", "old-b", "old-c", "clean"]);
  assert.ok(!/userAgent|"url"|Legacy|UA2|q=1|#h/.test(store["xdruid-error-log"]));
});

test("the 50-record cap and the storage key are kept", () => {
  clearErrorLog();
  for (let i = 0; i < 55; i++) logError(`e${i}`, "cap");
  const log = getErrorLog();
  assert.equal(log.length, 50);
  assert.equal(log[0].message, "e5");
  assert.ok("xdruid-error-log" in store);
});
