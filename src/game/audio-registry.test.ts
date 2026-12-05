import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import test from "node:test";
import { AUDIO_ASSETS, audioAsset, unlicensedAssets } from "./audio-registry.ts";

const tracked = execFileSync("git", ["ls-files", "public/game/audio"], { encoding: "utf8" })
  .split("\n")
  .filter((p) => /\.(ogg|wav|mp3|flac|m4a|webm)$/i.test(p));

test("every tracked audio file has exactly one registry row", () => {
  const listed = AUDIO_ASSETS.flatMap((a) => a.files.map((f) => "public" + f));
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual([...listed].sort(), [...tracked].sort());
});

test("every registry file exists on disk", () => {
  for (const a of AUDIO_ASSETS) for (const f of a.files) assert.ok(existsSync("public" + f), f);
});

test("ids are unique, stable, and path-derived", () => {
  const ids = AUDIO_ASSETS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of AUDIO_ASSETS) {
    assert.match(a.id, /^audio:[a-z0-9/_-]+$/i);
    for (const f of a.files) assert.equal("audio:" + f.replace(/^\/game\/audio\//, "").replace(/\.[^.]+$/, ""), a.id);
  }
  assert.equal(audioAsset(AUDIO_ASSETS[0]!.id), AUDIO_ASSETS[0]);
  assert.equal(audioAsset("audio:not-a-sound"), undefined);
});

test("nothing from mods/ is registered", () => {
  for (const a of AUDIO_ASSETS) for (const f of a.files) assert.ok(!f.includes("mods/"), f);
});

test("unknown licences are reported, not hidden", () => {
  assert.equal(unlicensedAssets().length, AUDIO_ASSETS.filter((a) => a.licence === "UNKNOWN" || a.provenance === "UNKNOWN").length);
});
