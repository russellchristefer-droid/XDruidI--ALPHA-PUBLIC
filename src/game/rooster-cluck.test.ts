import assert from "node:assert/strict";
import test from "node:test";
import { hourOf, type GameState } from "./content.ts";
import { takeCrows, tickRooster } from "./roostersound.ts";

// AUDIO-ROOSTER-CLUCK-001 (audio-lead): the rooster's daytime cluck.
// A cluck only sounds when a rooster is drawn in the yard (its visual twin), comes from where
// the bird stands, is quieter than a crow, waits out its cooldown (at least 42 s), and a storm
// silences it without using up the wait. Test only; no behaviour change.

const AFTERNOON = 0.5; // not a dawn hour, so only clucks can sound

const yard = (animals: unknown, over: Record<string, unknown>) =>
  ({ x: 0, y: 0, clock: 100, time: AFTERNOON, weather: "clear", animals, ...over }) as unknown as GameState;

const rooster = [{ kind: "rooster", x: 20, y: 4 }];

test("test hour is outside the dawn crow window", () => {
  const h = hourOf(AFTERNOON);
  assert.ok(h >= 9 || h < 6, "hour " + h);
});

test("no rooster drawn, no cluck", () => {
  takeCrows();
  tickRooster(yard([], {}));
  tickRooster(yard(undefined, {}));
  tickRooster(yard([{ kind: "goat", x: 1, y: 1 }], {}));
  assert.deepEqual(takeCrows(), []);
});

test("cluck comes from where the bird stands and is quieter than a crow", () => {
  takeCrows();
  tickRooster(yard(rooster, { clock: 100 }));
  const c = takeCrows();
  assert.equal(c.length, 1);
  assert.equal(c[0].kind, "cluck");
  assert.equal(c[0].x, 20);
  assert.equal(c[0].y, 4);
  assert.equal(c[0].gain, 0.26);
  assert.ok(c[0].gain < 0.42); // crow gain
});

test("cluck waits at least 42 s, and comes again by 78 s", () => {
  takeCrows();
  tickRooster(yard(rooster, { clock: 141 }));
  assert.deepEqual(takeCrows(), []);
  tickRooster(yard(rooster, { clock: 179 }));
  assert.equal(takeCrows().length, 1);
});

test("storm silences the cluck without using up the wait", () => {
  takeCrows();
  tickRooster(yard(rooster, { clock: 1000, weather: "storm" }));
  assert.deepEqual(takeCrows(), []);
  tickRooster(yard(rooster, { clock: 1000 }));
  const c = takeCrows();
  assert.equal(c.length, 1);
  assert.equal(c[0].kind, "cluck");
});
