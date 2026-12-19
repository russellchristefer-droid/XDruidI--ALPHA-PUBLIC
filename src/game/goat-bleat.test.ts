import assert from "node:assert/strict";
import test from "node:test";
import { hourOf, type GameState } from "./content.ts";
import { takeBleats, tickGoat } from "./goatsound.ts";

// AUDIO-GOAT-BLEAT-001 (audio-lead): the goat's daytime bleat, distance, loose-pen cadence, and kinds.
// A bleat only sounds when a goat is drawn (its visual twin), comes from where he stands, is louder
// near him (0.38 within 80 px) or when loose out of the pen (goatPen === 2) than penned far (0.28),
// and waits out 16-34 s loose, 32-68 s penned near, or 52-88 s penned far. Test only; no behaviour change.

const AFTERNOON = 0.5; // daytime hour (< 20)

const yard = (animals: unknown, over: Record<string, unknown>) =>
  ({ x: 0, y: 0, clock: 100, time: AFTERNOON, weather: "clear", goatPen: 1, animals, ...over }) as unknown as GameState;

const goat = [{ kind: "goat", x: 30, y: 10 }];

test("no goat drawn, no bleat", () => {
  takeBleats();
  tickGoat(yard([], { clock: 100 }));
  tickGoat(yard(undefined, { clock: 100 }));
  tickGoat(yard([{ kind: "cow", x: 1, y: 1 }], { clock: 100 }));
  assert.deepEqual(takeBleats(), []);
});

test("penned near goat: louder bleat from his position, heard at the druid, 32-68 s cooldown", () => {
  takeBleats();
  tickGoat(yard(goat, { clock: 1000, x: 30, y: 60 })); // 50 px away (< 80)
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.equal(b[0].gain, 0.38);
  assert.deepEqual([b[0].x, b[0].y, b[0].px, b[0].py], [30, 10, 30, 60]);
  tickGoat(yard(goat, { clock: 1031, x: 30, y: 60 }));
  assert.deepEqual(takeBleats(), []);
  tickGoat(yard(goat, { clock: 1068, x: 30, y: 60 }));
  assert.equal(takeBleats().length, 1);
});

test("penned far goat: quieter bleat (0.28), 52-88 s cooldown", () => {
  takeBleats();
  tickGoat(yard(goat, { clock: 2000, x: 230, y: 10 })); // 200 px away (>= 80)
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.equal(b[0].gain, 0.28);
  tickGoat(yard(goat, { clock: 2051, x: 230, y: 10 }));
  assert.deepEqual(takeBleats(), []);
  tickGoat(yard(goat, { clock: 2088, x: 230, y: 10 }));
  assert.equal(takeBleats().length, 1);
});

test("loose goat out of pen (goatPen === 2): louder even when far, quicker 16-34 s cooldown", () => {
  takeBleats();
  tickGoat(yard(goat, { clock: 3000, x: 230, y: 10, goatPen: 2 })); // 200 px away, loose
  const b = takeBleats();
  assert.equal(b.length, 1);
  assert.equal(b[0].gain, 0.38);
  tickGoat(yard(goat, { clock: 3015, x: 230, y: 10, goatPen: 2 }));
  assert.deepEqual(takeBleats(), []);
  tickGoat(yard(goat, { clock: 3034, x: 230, y: 10, goatPen: 2 }));
  assert.equal(takeBleats().length, 1);
});

test("storm and night silence do not consume the wait: he bleats on the first clear daytime tick", () => {
  takeBleats();
  assert.ok(hourOf(0.9) >= 20, "0.9 should be at or after 20:00");
  tickGoat(yard(goat, { clock: 4000, weather: "storm" }));
  tickGoat(yard(goat, { clock: 4001, time: 0.9 }));
  assert.deepEqual(takeBleats(), []);
  tickGoat(yard(goat, { clock: 4002, x: 30, y: 60 }));
  assert.equal(takeBleats().length, 1);
});

test("every bleat kind (penned and loose) is one of the four authored kinds", () => {
  takeBleats();
  const kinds = new Set(["single", "bleat", "stutter", "baby"]);
  for (let i = 0; i < 15; i++) tickGoat(yard(goat, { clock: 5000 + i * 100, x: 30, y: 60, goatPen: 1 }));
  for (let i = 0; i < 15; i++) tickGoat(yard(goat, { clock: 7000 + i * 100, x: 30, y: 60, goatPen: 2 }));
  const b = takeBleats();
  assert.equal(b.length, 30);
  for (const x of b) assert.ok(kinds.has(x.kind), x.kind);
});
