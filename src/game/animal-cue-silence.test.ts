import assert from "node:assert/strict";
import test from "node:test";
import { takeCatCries, tickCatVoice } from "./catsound.ts";
import type { GameState } from "./content.ts";
import { takeMoos, tickCow } from "./cowsound.ts";

// AUDIO-SILENCE-001 (audio-lead): authored silence and event-driven animal cues.
// The cow is silent in storms, after 20:00, and off the wing she stands in; she is
// never retriggered inside her cooldown. The cat's drinking lick follows her state.
// Silence here is an authored choice, and every cue has its drawn animal as a visual twin.

const farm = (over: Record<string, unknown>) =>
  ({
    x: 0,
    y: 0,
    clock: 100,
    time: 0.25, // hourOf = 10
    weather: "clear",
    wing: 2,
    animals: [{ kind: "cow", x: 10, y: 0, fed: true, ready: false }],
    ...over,
  }) as unknown as GameState;

test("cow is silent in a storm", () => {
  takeMoos();
  tickCow(farm({ weather: "storm" }));
  assert.deepEqual(takeMoos(), []);
});

test("cow is silent from 20:00", () => {
  takeMoos();
  tickCow(farm({ time: 14 / 16 }));
  assert.deepEqual(takeMoos(), []);
});

test("cow is silent when the druid is off her wing", () => {
  takeMoos();
  tickCow(farm({ wing: 1 }));
  assert.deepEqual(takeMoos(), []);
});

test("cow moos once from where she stands, then waits out her cooldown", () => {
  takeMoos();
  tickCow(farm({}));
  const moos = takeMoos();
  assert.equal(moos.length, 1);
  assert.equal(moos[0].x, 10);
  assert.equal(moos[0].y, 0);
  assert.equal(moos[0].gain, 0.4); // near (< 90 px)
  tickCow(farm({ clock: 127 })); // cooldown is at least 28 s when near
  assert.deepEqual(takeMoos(), []);
});

test("cat drinking gives the lick cue and a short rest, not a random cry", () => {
  takeCatCries();
  const s = { x: 0, y: 0, cat: { x: 5, y: 0, mew: 0, mode: "sit", intent: "drink" } } as unknown as GameState;
  tickCatVoice(s, 0.1);
  const cries = takeCatCries();
  assert.equal(cries.length, 1);
  assert.equal(cries[0].kind, "lick");
  assert.equal(cries[0].gain, 0.42);
  assert.equal((s as unknown as { cat: { mew: number } }).cat.mew, 2.4);
});

test("cat stays quiet while her voice is resting", () => {
  takeCatCries();
  const s = { x: 0, y: 0, cat: { x: 5, y: 0, mew: 3, mode: "sit", intent: "drink" } } as unknown as GameState;
  tickCatVoice(s, 0.5);
  assert.deepEqual(takeCatCries(), []);
});
