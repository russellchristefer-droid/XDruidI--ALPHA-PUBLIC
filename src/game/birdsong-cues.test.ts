import assert from "node:assert/strict";
import test from "node:test";
import { birdGlow, resetBirdsong, takeSongs, tickBirdsong, type Heard } from "./birdsong.ts";

function scene(overrides: Partial<Heard> = {}): Heard {
  return {
    clock: 0,
    time: 0.25,
    weather: "clear",
    health: 100,
    mana: 100,
    x: 400,
    y: 400,
    cat: { x: 40, y: 40 },
    reaper: { x: 40, y: 40 },
    birds: [
      { id: "bird-1", x: 200, y: 200, mode: "stand", seed: 10 },
      { id: "bird-2", x: 260, y: 200, mode: "stand", seed: 12 },
      { id: "bird-3", x: 320, y: 200, mode: "stand", seed: 14 },
      { id: "bird-4", x: 380, y: 200, mode: "stand", seed: 16 },
    ],
    ...overrides,
  };
}

test("non-positive dt or missing birds returns null and queues nothing", () => {
  resetBirdsong();
  assert.equal(tickBirdsong(scene({ birds: undefined }), 0.05, false), null);
  assert.equal(tickBirdsong(scene(), 0, false), null);
  assert.equal(tickBirdsong(scene(), -0.1, false), null);
  assert.equal(takeSongs().length, 0);
});

test("takeoff emits 5-note alarm at 0.9 gain when threatened by player, cat, or reaper, and calm contact note at 0.45 otherwise", () => {
  // Threatened by player (< 22 px)
  resetBirdsong();
  const sPlayer = scene({
    x: 210,
    y: 200,
    birds: [{ id: "bird-1", x: 200, y: 200, mode: "stand", seed: 10 }],
  });
  tickBirdsong(sPlayer, 0.05, false);
  sPlayer.clock = 0.2;
  sPlayer.birds![0]!.mode = "takeoff";
  tickBirdsong(sPlayer, 0.05, false);
  const playerSongs = takeSongs();
  assert.equal(playerSongs.length, 1);
  assert.equal(playerSongs[0]!.gain, 0.9);
  assert.deepEqual(
    playerSongs[0]!.notes.map((n) => n.p),
    ["h", "vh", "h", "vh", "h"],
  );

  // Threatened by cat (< 28 px)
  resetBirdsong();
  const sCat = scene({
    cat: { x: 225, y: 200 },
    birds: [{ id: "bird-2", x: 200, y: 200, mode: "stand", seed: 10 }],
  });
  tickBirdsong(sCat, 0.05, false);
  sCat.clock = 0.2;
  sCat.birds![0]!.mode = "takeoff";
  tickBirdsong(sCat, 0.05, false);
  const catSongs = takeSongs();
  assert.equal(catSongs.length, 1);
  assert.equal(catSongs[0]!.gain, 0.9);
  assert.equal(catSongs[0]!.notes.length, 5);

  // Threatened by reaper (< 22 px)
  resetBirdsong();
  const sReaper = scene({
    reaper: { x: 200, y: 220 },
    birds: [{ id: "bird-3", x: 200, y: 200, mode: "stand", seed: 10 }],
  });
  tickBirdsong(sReaper, 0.05, false);
  sReaper.clock = 0.2;
  sReaper.birds![0]!.mode = "takeoff";
  tickBirdsong(sReaper, 0.05, false);
  const reaperSongs = takeSongs();
  assert.equal(reaperSongs.length, 1);
  assert.equal(reaperSongs[0]!.gain, 0.9);
  assert.equal(reaperSongs[0]!.notes.length, 5);

  // Calm takeoff (all threats far)
  resetBirdsong();
  const sCalm = scene({
    birds: [{ id: "bird-1", x: 200, y: 200, mode: "stand", seed: 10 }],
  });
  tickBirdsong(sCalm, 0.05, false);
  sCalm.clock = 0.2;
  sCalm.birds![0]!.mode = "takeoff";
  tickBirdsong(sCalm, 0.05, false);
  const calmSongs = takeSongs();
  assert.equal(calmSongs.length, 1);
  assert.equal(calmSongs[0]!.gain, 0.45);
  assert.deepEqual(calmSongs[0]!.notes, [{ p: "h", at: 0, gain: 0.55 }]);
});

test("landing emits low note for non-dove and very-low note for dove at 0.4 gain, silent in storm", () => {
  resetBirdsong();
  const s = scene({
    birds: [
      { id: "bird-1", x: 200, y: 200, mode: "takeoff", seed: 10 },
      { id: "bird-5", x: 260, y: 200, mode: "takeoff", seed: 10 },
    ],
  });
  tickBirdsong(s, 0.05, false);
  takeSongs();

  s.clock = 0.3;
  s.birds![0]!.mode = "land";
  s.birds![1]!.mode = "land";
  tickBirdsong(s, 0.05, false);
  const landed = takeSongs();
  assert.equal(landed.length, 2);
  assert.equal(landed[0]!.gain, 0.4);
  assert.equal(landed[0]!.notes[0]!.p, "l");
  assert.equal(landed[0]!.notes[0]!.rate, 0.94);
  assert.equal(landed[1]!.gain, 0.4);
  assert.equal(landed[1]!.notes[0]!.p, "vl");
  assert.equal(landed[1]!.notes[0]!.rate, 0.94);

  // Storm suppresses landing cue
  s.clock = 0.6;
  s.weather = "storm";
  s.birds![0]!.mode = "takeoff";
  tickBirdsong(s, 0.05, false);
  s.clock = 0.9;
  s.birds![0]!.mode = "land";
  tickBirdsong(s, 0.05, false);
  assert.equal(takeSongs().length, 0);
});

test("walking emits species contact note attenuated and slowed in rain", () => {
  // Clear walk
  resetBirdsong();
  const clearScene = scene({
    weather: "clear",
    birds: [{ id: "bird-3", x: 200, y: 200, mode: "walk", seed: 0 }],
  });
  tickBirdsong(clearScene, 0.05, false); // stagger = 2.4
  clearScene.clock = 2.5;
  tickBirdsong(clearScene, 0.05, false);
  const clearWalk = takeSongs();
  assert.equal(clearWalk.length, 1);
  assert.equal(clearWalk[0]!.gain, 0.55);
  assert.deepEqual(clearWalk[0]!.notes, [{ p: "vh", at: 0, gain: 0.45 }]);
  // Next clear wait is 2.8 s -> silent at 5.2, fires at 5.35
  clearScene.clock = 5.2;
  tickBirdsong(clearScene, 0.05, false);
  assert.equal(takeSongs().length, 0);
  clearScene.clock = 5.35;
  tickBirdsong(clearScene, 0.05, false);
  assert.equal(takeSongs().length, 1);

  // Rain walk
  resetBirdsong();
  const rainScene = scene({
    weather: "rain",
    birds: [{ id: "bird-3", x: 200, y: 200, mode: "walk", seed: 0 }],
  });
  tickBirdsong(rainScene, 0.05, false); // stagger = 2.4
  rainScene.clock = 2.5;
  tickBirdsong(rainScene, 0.05, false);
  const rainWalk = takeSongs();
  assert.equal(rainWalk.length, 1);
  assert.equal(rainWalk[0]!.gain, 0.35);
  // Next rain wait is 2.8 * 1.7 = 4.76 s -> silent at 7.1, fires at 7.3
  rainScene.clock = 7.1;
  tickBirdsong(rainScene, 0.05, false);
  assert.equal(takeSongs().length, 0);
  rainScene.clock = 7.3;
  tickBirdsong(rainScene, 0.05, false);
  assert.equal(takeSongs().length, 1);
});

test("concurrency caps simultaneous full songs at two and scales wren and rain gain", () => {
  resetBirdsong();
  const s = scene({
    weather: "clear",
    birds: [
      { id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 },
      { id: "bird-3", x: 260, y: 200, mode: "stand", seed: 0 },
      { id: "bird-4", x: 320, y: 200, mode: "stand", seed: 0 },
      { id: "bird-5", x: 380, y: 200, mode: "stand", seed: 0 },
    ],
  });
  tickBirdsong(s, 0.05, false); // all stagger = 2.4
  s.clock = 2.5;
  tickBirdsong(s, 0.05, false);
  const chorus = takeSongs();
  assert.equal(chorus.length, 2, "at most two birds sing full songs simultaneously");
  assert.equal(chorus[0]!.gain, 0.9); // robin clear
  assert.ok(Math.abs(chorus[1]!.gain - 0.675) < 1e-9); // wren clear = 0.9 * 0.75

  // Rain scales both robin and wren full-song gains
  resetBirdsong();
  const r = scene({
    weather: "rain",
    birds: [
      { id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 },
      { id: "bird-3", x: 260, y: 200, mode: "stand", seed: 0 },
    ],
  });
  tickBirdsong(r, 0.05, false);
  r.clock = 2.5;
  tickBirdsong(r, 0.05, false);
  const rainChorus = takeSongs();
  assert.equal(rainChorus.length, 2);
  assert.equal(rainChorus[0]!.gain, 0.55);
  assert.ok(Math.abs(rainChorus[1]!.gain - 0.55 * 0.75) < 1e-9);
});

test("birdGlow decays linearly from 1 to 0 over 1.4 s after the heal lands", () => {
  resetBirdsong();
  assert.equal(birdGlow(0), 0);
  const s = scene({
    clock: 40,
    health: 60,
    mana: 50,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 220, y: 200, mode: "stand", seed: 29 }], // blackbird, seed % 4 === 1
  });
  let healClock: number | null = null;
  for (let i = 0; i < 200 && healClock === null; i++) {
    const healed = tickBirdsong(s, 0.05, true);
    if (healed) healClock = s.clock;
    s.clock += 0.05;
  }
  assert.notEqual(healClock, null);
  assert.ok(Math.abs(birdGlow(healClock!) - 1) < 1e-9);
  assert.ok(Math.abs(birdGlow(healClock! + 0.7) - 0.5) < 1e-9);
  assert.equal(birdGlow(healClock! + 1.4), 0);
  assert.equal(birdGlow(healClock! + 2.0), 0);
});
