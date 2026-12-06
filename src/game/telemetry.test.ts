import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { mock } from "node:test";

// PRIV-001: the player may be opted in, yet nothing leaves the device in this build.

const store: Record<string, string> = { "xdruid-telemetry-optin": "1" };
(globalThis as { localStorage?: Storage }).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
  clear: () => {},
  key: () => null,
  length: 0,
} as Storage;

const calls: string[] = [];
(globalThis as { fetch?: unknown }).fetch = (...a: unknown[]) => {
  calls.push(`fetch ${String(a[0])}`);
  return Promise.resolve({ ok: true });
};
Object.defineProperty(globalThis.navigator, "sendBeacon", {
  configurable: true,
  value: (...a: unknown[]) => {
    calls.push(`beacon ${String(a[0])}`);
    return true;
  },
});
const XHR = function () { calls.push("xhr"); };
(globalThis as { XMLHttpRequest?: unknown }).XMLHttpRequest = XHR;

mock.timers.enable({ apis: ["setTimeout"] }); // the module arms a 15 s flush timer on load when opted in
const tele = await import("./telemetry.ts");
const { logError } = await import("./errorLog.ts");

test("opted-in player: zero network calls from timer flush, 40+ buffer flush, session end and the errorLog forward", async () => {
  assert.equal(tele.isTelemetryOptedIn(), true);
  for (let i = 0; i < 45; i++) tele.trackAction("walk", `step${i}`);
  tele.trackSave(true);
  logError(new Error("forwarded"), "telemetry-unit");
  tele.startSession();
  mock.timers.tick(20000);
  tele.endSession();
  await Promise.resolve();
  await Promise.resolve();
  mock.timers.reset();
  assert.deepEqual(calls, []);
});

test("opt-in state and local events persist as before", () => {
  assert.equal(store["xdruid-telemetry-optin"], "1");
  const events = tele.getStoredEvents();
  assert.ok(events.length > 0, "events are stored locally");
  assert.ok(events.some((e) => e.name === "failure" && /defect:telemetry-unit/.test(e.detail ?? "")));
  tele.setTelemetryOptIn(false);
  assert.equal(store["xdruid-telemetry-optin"], "0");
  tele.setTelemetryOptIn(true);
  assert.equal(store["xdruid-telemetry-optin"], "1");
  assert.deepEqual(calls, []);
});

test("the notice is plain, the /telemetry page and the title page use it, and 'No personal data' is gone", () => {
  assert.match(tele.DEVICE_ONLY_NOTE, /only on this device/);
  assert.match(tele.DEVICE_ONLY_NOTE, /Nothing is sent/);
  const dash = readFileSync(new URL("../components/TelemetryDashboard.tsx", import.meta.url), "utf8");
  const game = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
  assert.match(dash, /\{DEVICE_ONLY_NOTE\}/);
  assert.match(game, /\{DEVICE_ONLY_NOTE\}/);
  assert.doesNotMatch(dash, /No personal data/i);
  assert.match(dash, /nothing is sent from your device/);
  const src = readFileSync(new URL("./telemetry.ts", import.meta.url), "utf8");
  assert.match(src, /const TELEMETRY_SEND_ENABLED = false;/);
});
