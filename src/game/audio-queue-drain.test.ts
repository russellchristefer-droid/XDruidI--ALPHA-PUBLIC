import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { playBirdsongs, soundState, toggleMute } from "./audio.ts";
import { mewNow, takeCatCries } from "./catsound.ts";
import type { GameState } from "./content.ts";

// AUDIO-QUEUE-001 (audio-lead): animal cue queues must drain every frame, muted or not,
// so unmuting never releases a backlog burst and queues never grow while silent.

const yard = () => ({ x: 0, y: 0, cat: { x: 3, y: 4, mew: 0 } }) as unknown as GameState;

test("unmuted with no audio context: queued cat cries are drained, not kept", () => {
  takeCatCries();
  assert.equal(soundState().muted, false);
  mewNow(yard(), "short");
  playBirdsongs();
  assert.deepEqual(takeCatCries(), []);
});

test("muted: queued cat cries are drained so unmute releases no backlog", () => {
  takeCatCries();
  toggleMute();
  try {
    assert.equal(soundState().muted, true);
    for (let i = 0; i < 3; i++) mewNow(yard(), "long");
    playBirdsongs();
    assert.deepEqual(takeCatCries(), []);
  } finally {
    toggleMute();
  }
  assert.equal(soundState().muted, false);
});

test("muted branch of playBirdsongs drains all five animal queues", () => {
  const src = readFileSync(new URL("./audio.ts", import.meta.url), "utf8");
  const start = src.indexOf("export function playBirdsongs()");
  assert.ok(start >= 0);
  const body = src.slice(start, src.indexOf("\n}\n", start));
  const muted = body.slice(body.indexOf(".muted)"), body.indexOf("return;"));
  for (const take of ["takeSongs()", "takeCatCries()", "takeCrows()", "takeMoos()", "takeBleats()"]) {
    assert.ok(muted.includes(take), take + " missing from muted drain");
  }
});
