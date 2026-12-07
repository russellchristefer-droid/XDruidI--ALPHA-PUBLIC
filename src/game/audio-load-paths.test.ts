import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { AUDIO_ASSETS } from "./audio-registry.ts";

/**
 * AUDIO-REG-002 (audio-lead, 2026-12-06): every file that src/game/audio.ts asks the browser to
 * load must be a registered row in audio-registry.ts. Static check of the source text; no
 * playback, no wiring change. Template parts such as ${id}, ${n} and ${ext} match one path segment.
 */
const src = readFileSync("src/game/audio.ts", "utf8");
const loads = [...src.matchAll(/this\.load\(\s*(["`])(\/game\/audio\/[^"`]+)\1/g)].map((m) => m[2]!);
const files = AUDIO_ASSETS.flatMap((a) => a.files);
const toRe = (p: string) =>
  new RegExp("^" + p.split(/\$\{[^}]+\}/).map((s) => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("[^/]+") + "$");

test("audio.ts has load calls to check", () => {
  assert.ok(loads.length >= 10, `found ${loads.length}`);
});

test("every audio.ts load path resolves to a registered file", () => {
  for (const p of loads) {
    const re = toRe(p);
    assert.ok(files.some((f) => re.test(f)), `unregistered load path ${p}`);
  }
});

test("literal load paths are registered exactly", () => {
  for (const p of loads.filter((p) => !p.includes("${"))) assert.ok(files.includes(p), p);
});

test("no audio.ts load path points into mods/ (owner hold GAP-AUDIO-CHANT-01)", () => {
  assert.equal(/mods\/sounds/.test(src), false);
});

/**
 * AUDIO-REG-003 (audio-lead, 2026-12-07): reverse check. Registered files that no audio.ts load
 * path can reach are served but never played. Template segments match broadly, so this is an
 * upper bound on reachability. The known set is pinned so a new unreached file fails loudly and
 * gets recorded in docs/DRUIDI_AUDIO_MANIFEST.md instead of silently shipping.
 */
const loadRes = loads.map(toRe);
const unreached = files.filter((f) => !loadRes.some((re) => re.test(f)));
const KNOWN_UNREACHED: readonly string[] = ["/game/audio/rooster.mp3"];

test("registered files unreached by any audio.ts load path match the recorded set", () => {
  assert.deepEqual([...unreached].sort(), [...KNOWN_UNREACHED].sort());
});

test("every recorded unreached file is still a registered row", () => {
  for (const f of KNOWN_UNREACHED) assert.ok(files.includes(f), f);
});

