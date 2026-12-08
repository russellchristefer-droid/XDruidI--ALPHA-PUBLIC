import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

/**
 * AUDIO-MUTE-004 (audio-lead, 2026-12-08): static check that every sound src/game/audio.ts can
 * start reaches the speakers only through the master gain, and that the master gain is 0 while
 * muted. Together these mean the mute toggle silences every cue. Source-text check only; no
 * playback and no wiring change.
 */
const src = readFileSync("src/game/audio.ts", "utf8");
const connects = [...src.matchAll(/([\w.!]+)\.connect\(\s*([\w.!]+)\s*\)/g)].map((m) => ({
  from: m[1]!.replace(/!/g, ""),
  to: m[2]!.replace(/!/g, ""),
}));
const LOCAL_NODES = new Set(["gain", "panner", "dest", "bus"]);

test("audio.ts has connect calls to check", () => {
  assert.ok(connects.length >= 20, `found ${connects.length}`);
});

test("only the master gain connects to the audio destination", () => {
  const toDest = connects.filter((c) => /destination$/.test(c.to));
  assert.deepEqual(toDest.map((c) => c.from), ["this.master"]);
  assert.equal((src.match(/\.destination\b/g) ?? []).length, 1, "one destination reference");
});

test("every named bus feeds the master gain", () => {
  const buses = connects.filter((c) => /^this\.\w+Bus$/.test(c.from));
  assert.ok(buses.length >= 7, `found ${buses.length}`);
  for (const b of buses) assert.equal(b.to, "this.master", `${b.from} -> ${b.to}`);
});

test("every other connect targets master, a named bus, or a local node", () => {
  for (const c of connects) {
    if (c.from === "this.master") continue;
    const ok = c.to === "this.master" || /^this\.\w+Bus$/.test(c.to) || LOCAL_NODES.has(c.to);
    assert.ok(ok, `${c.from} -> ${c.to} bypasses the master gain`);
  }
});

test("master gain is 0 while muted, and mute persists", () => {
  assert.match(src, /const master = this\.muted \? 0 :/);
  const toggle = src.match(/toggleMute\(\) \{([\s\S]*?)\n {2}\}/);
  assert.ok(toggle, "toggleMute method found");
  assert.match(toggle[1]!, /this\.muted = !this\.muted/);
  assert.match(toggle[1]!, /this\.persist\(\)/);
  assert.match(toggle[1]!, /this\.apply\(/);
});
