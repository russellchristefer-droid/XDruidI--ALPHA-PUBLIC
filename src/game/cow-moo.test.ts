import assert from "node:assert/strict";
import test from "node:test";
import { type GameState } from "./content.ts";
import { takeMoos, tickCow } from "./cowsound.ts";

// AUDIO-COW-MOO-002 (audio-lead): the cow's daytime moo, distance and cadence.
// A moo only sounds when a cow is drawn on the druid's wing (its visual twin), comes from where
// she stands, is louder near her (0.4 within 90 px) than far (0.3), and waits out a cooldown of
// 28-62 s near or 46-80 s far. Test only; no behaviour change.

const AFTERNOON = 0.5; // hour 14, inside the moo day

const yard = (animals: unknown, over: Record<string, unknown>) =>
  ({ x: 0, y: 0, clock: 100, time: AFTERNOON, weather: "clear", wing: 2, animals, ...over }) as unknown as GameState;

const cow = [{ kind: "cow", x: 30, y: 10, fed: true, ready: false }];

test("no cow drawn, no moo", () => {
  takeMoos();
  tickCow(yard([], { clock: 100 }));
  tickCow(yard(undefined, { clock: 100 }));
  tickCow(yard([{ kind: "goat", x: 1, y: 1 }], { clock: 100 }));
  assert.deepEqual(takeMoos(), []);
});

test("near cow: louder moo from her position, heard at the druid", () => {
  takeMoos();
  tickCow(yard(cow, { clock: 1000, x: 30, y: 60 })); // 50 px away
  const m = takeMoos();
  assert.equal(m.length, 1);
  assert.equal(m[0].gain, 0.4);
  assert.deepEqual([m[0].x, m[0].y, m[0].px, m[0].py], [30, 10, 30, 60]);
});

test("near cooldown repeats by 62 s", () => {
  takeMoos();
  tickCow(yard(cow, { clock: 1062, x: 30, y: 60 }));
  assert.equal(takeMoos().length, 1);
});

test("far cow: quieter moo, and at least 46 s before the next", () => {
  takeMoos();
  tickCow(yard(cow, { clock: 2000, x: 300, y: 10 })); // 270 px away
  const m = takeMoos();
  assert.equal(m.length, 1);
  assert.equal(m[0].gain, 0.3);
  tickCow(yard(cow, { clock: 2045, x: 300, y: 10 }));
  assert.deepEqual(takeMoos(), []);
  tickCow(yard(cow, { clock: 2080, x: 300, y: 10 }));
  assert.equal(takeMoos().length, 1);
});

test("off her wing the wait is not consumed: she moos on the first tick back", () => {
  takeMoos();
  tickCow(yard(cow, { clock: 3000, wing: 1 }));
  assert.deepEqual(takeMoos(), []);
  tickCow(yard(cow, { clock: 3001, x: 30, y: 60 }));
  assert.equal(takeMoos().length, 1);
});

test("every moo kind is one of the four authored kinds", () => {
  takeMoos();
  const kinds = new Set(["single", "dry", "long", "sick"]);
  for (let i = 0; i < 20; i++) tickCow(yard(cow, { clock: 4000 + i * 100, x: 30, y: 60 }));
  const m = takeMoos();
  assert.equal(m.length, 20);
  for (const x of m) assert.ok(kinds.has(x.kind), x.kind);
});
