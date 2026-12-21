import assert from "node:assert/strict";
import test from "node:test";
import {
  birdGlow,
  isHealTone,
  resetBirdsong,
  takeSongs,
  tickBirdsong,
  type Heard,
} from "./birdsong.ts";

function makeScene(overrides: Partial<Heard> = {}): Heard {
  return {
    clock: 0,
    time: 0.375, // hour 12.0 (midday, dawn = 1)
    weather: "clear",
    health: 100,
    mana: 100,
    x: 400,
    y: 400,
    cat: { x: 40, y: 40 },
    reaper: { x: 40, y: 40 },
    birds: [{ id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 }],
    ...overrides,
  };
}

/** Advance clock in fixed steps until the bird emits a song; returns the clock at which it sang. */
function nextSongAt(s: Heard, step = 0.05, maxSteps = 500): { at: number; notes: ReturnType<typeof takeSongs>[0]["notes"] } {
  for (let i = 0; i < maxSteps; i++) {
    tickBirdsong(s, step, false);
    const songs = takeSongs();
    if (songs.length > 0) {
      return { at: s.clock, notes: songs[0]!.notes };
    }
    s.clock = Number((s.clock + step).toFixed(4));
  }
  throw new Error("expected a song within maxSteps");
}

test("dawn (hour < 9) scales inter-song wait by 0.62 and dusk (17..20) by 0.8 vs midday 1.0", () => {
  // With seed = 0, robin (bird-1) has wait = 7 and seed % 5 = 0, so delta = 7 * dawn.
  const measureGap = (time: number): number => {
    resetBirdsong();
    const s = makeScene({
      time,
      birds: [{ id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 }],
    });
    const first = nextSongAt(s);
    // Reset seed to 0 after LCG step so seed % 5 === 0 is deterministic for the next gap measurement?
    // Wait: slot.next was computed BEFORE b.seed was mutated on the first song, using seed=0 -> seed % 5 = 0!
    s.clock = Number((s.clock + 0.05).toFixed(4));
    const second = nextSongAt(s);
    return Number((second.at - first.at).toFixed(2));
  };

  const dawnGap = measureGap(0.1); // hour 7.6 -> 7 * 0.62 = 4.34 s
  const duskGap = measureGap(0.75); // hour 18.0 -> 7 * 0.8 = 5.60 s
  const middayGap = measureGap(0.375); // hour 12.0 -> 7 * 1.0 = 7.00 s

  assert.ok(Math.abs(dawnGap - 4.35) <= 0.1, `expected dawn gap ~4.34 s, got ${dawnGap}`);
  assert.ok(Math.abs(duskGap - 5.6) <= 0.1, `expected dusk gap ~5.60 s, got ${duskGap}`);
  assert.ok(Math.abs(middayGap - 7.0) <= 0.1, `expected midday gap ~7.00 s, got ${middayGap}`);
  assert.ok(dawnGap < duskGap && duskGap < middayGap);
});

test("each species uses its authored base inter-song wait at midday clear (robin/thrush 7s, blackbird 8s, wren 9s, dove 11s)", () => {
  const cases: Array<{ id: string; expected: number }> = [
    { id: "bird-1", expected: 7 }, // robin
    { id: "bird-4", expected: 7 }, // thrush
    { id: "bird-2", expected: 8 }, // blackbird (seed=0 -> seed % 4 !== 1 so no heal tone)
    { id: "bird-3", expected: 9 }, // wren
    { id: "bird-5", expected: 11 }, // dove
  ];

  for (const c of cases) {
    resetBirdsong();
    const s = makeScene({
      time: 0.375, // midday, dawn = 1
      birds: [{ id: c.id, x: 200, y: 200, mode: "stand", seed: 0 }],
    });
    const first = nextSongAt(s);
    s.clock = Number((s.clock + 0.05).toFixed(4));
    const second = nextSongAt(s);
    const gap = Number((second.at - first.at).toFixed(2));
    assert.ok(
      Math.abs(gap - c.expected) <= 0.1,
      `${c.id}: expected base wait ~${c.expected} s, got ${gap} s`,
    );
  }
});

test("night boundary at hour 20 (time 0.875) silences non-dove voices including takeoff/land while dove still sings", () => {
  // Just before 20:00 (time 0.874 -> hour 19.984): robin takeoff produces a cue
  resetBirdsong();
  const sBefore = makeScene({
    time: 0.874,
    birds: [{ id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 }],
  });
  tickBirdsong(sBefore, 0.05, false);
  takeSongs();
  sBefore.clock = 0.2;
  sBefore.birds![0]!.mode = "takeoff";
  tickBirdsong(sBefore, 0.05, false);
  assert.equal(takeSongs().length, 1, "robin should still cue at hour 19.98");

  // At 20:00 (time 0.875 -> hour 20.0): robin/blackbird/wren/thrush silent on takeoff, land, and stand; dove cues
  resetBirdsong();
  const sNight = makeScene({
    time: 0.875,
    birds: [
      { id: "bird-1", x: 200, y: 200, mode: "stand", seed: 0 },
      { id: "bird-2", x: 220, y: 200, mode: "stand", seed: 0 },
      { id: "bird-3", x: 240, y: 200, mode: "stand", seed: 0 },
      { id: "bird-4", x: 260, y: 200, mode: "stand", seed: 0 },
    ],
  });
  tickBirdsong(sNight, 0.05, false);
  for (const b of sNight.birds!) b.mode = "takeoff";
  sNight.clock = 0.2;
  tickBirdsong(sNight, 0.05, false);
  for (const b of sNight.birds!) b.mode = "land";
  sNight.clock = 0.4;
  tickBirdsong(sNight, 0.05, false);
  for (const b of sNight.birds!) b.mode = "stand";
  for (let i = 0; i < 200; i++) {
    sNight.clock = Number((sNight.clock + 0.1).toFixed(2));
    tickBirdsong(sNight, 0.1, false);
  }
  assert.equal(takeSongs().length, 0, "non-dove voices stay silent at hour >= 20");

  // Dove (bird-5) at time 0.875 still cues on takeoff and full song
  resetBirdsong();
  const sDove = makeScene({
    time: 0.875,
    birds: [{ id: "bird-5", x: 200, y: 200, mode: "stand", seed: 0 }],
  });
  tickBirdsong(sDove, 0.05, false);
  takeSongs();
  sDove.clock = 0.2;
  sDove.birds![0]!.mode = "takeoff";
  tickBirdsong(sDove, 0.05, false);
  assert.equal(takeSongs().length, 1, "dove still cues on takeoff at hour 20");
});

test("blackbird heal tone requires clock >= 12 and distance < 92 px", () => {
  // Before clock = 12 (initial healAt = 12), even near + hurt + seed%4===1 sings normal blackbird song
  resetBirdsong();
  const sEarly = makeScene({
    clock: 0,
    health: 50,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 210, y: 200, mode: "stand", seed: 1 }], // seed % 4 === 1
  });
  const earlySong = nextSongAt(sEarly);
  assert.ok(earlySong.at < 12, `expected early song before clock 12, got ${earlySong.at}`);
  assert.equal(isHealTone(earlySong.notes), false, "no heal tone before clock 12");

  // At distance === 92 px (>= 92), clock >= 12, hurt, seed % 4 === 1 -> NOT heal tone
  resetBirdsong();
  const sFar = makeScene({
    clock: 15,
    health: 50,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 292, y: 200, mode: "stand", seed: 1 }],
  });
  const farSong = nextSongAt(sFar);
  assert.equal(isHealTone(farSong.notes), false, "no heal tone at distance 92 px");

  // At distance === 91 px (< 92), clock >= 12, hurt, seed % 4 === 1 -> emits HEAL_TONE
  resetBirdsong();
  const sNear = makeScene({
    clock: 15,
    health: 50,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 291, y: 200, mode: "stand", seed: 1 }],
  });
  const nearSong = nextSongAt(sNear);
  assert.equal(isHealTone(nearSong.notes), true, "emits HEAL_TONE at distance 91 px and clock >= 12");
});

test("blackbird heal resolves after 3.2 s only when health < 97 or mana < 90", () => {
  // Boundary: health === 97 and mana === 90 -> hurt is false (HEAL_TONE sings, no mend or glow)
  resetBirdsong();
  const sWell = makeScene({
    clock: 15,
    health: 97,
    mana: 90,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 220, y: 200, mode: "stand", seed: 1 }],
  });
  const wellSong = nextSongAt(sWell);
  assert.equal(isHealTone(wellSong.notes), true);
  let gotMend = false;
  for (let i = 0; i < 80; i++) {
    sWell.clock = Number((sWell.clock + 0.05).toFixed(4));
    if (tickBirdsong(sWell, 0.05, false)) gotMend = true;
    takeSongs();
  }
  assert.equal(gotMend, false, "no mend when health === 97 and mana === 90");
  assert.equal(birdGlow(sWell.clock), 0);

  // Low mana only (health === 97, mana === 89) -> mends at tSing + 3.2 s (not before)
  resetBirdsong();
  const sLowMana = makeScene({
    clock: 15,
    health: 97,
    mana: 89,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 220, y: 200, mode: "stand", seed: 1 }],
  });
  const manaSong = nextSongAt(sLowMana);
  assert.equal(isHealTone(manaSong.notes), true);

  sLowMana.clock = Number((manaSong.at + 3.15).toFixed(4));
  assert.equal(tickBirdsong(sLowMana, 0.05, false), null, "does not mend before 3.2 s");
  takeSongs();

  sLowMana.clock = manaSong.at + 3.2;
  const mend = tickBirdsong(sLowMana, 0.05, false);
  assert.deepEqual(mend, { health: 6, mana: 8 });
  assert.ok(Math.abs(birdGlow(sLowMana.clock) - 1) < 1e-9, `expected glow ~1, got ${birdGlow(sLowMana.clock)}`);
});

test("blackbird heal tone enforces a 58 s cooldown before it can trigger again", () => {
  resetBirdsong();
  const s = makeScene({
    clock: 20,
    health: 50,
    mana: 50,
    x: 200,
    y: 200,
    birds: [{ id: "bird-2", x: 220, y: 200, mode: "stand", seed: 1 }],
  });
  const first = nextSongAt(s);
  assert.equal(isHealTone(first.notes), true);

  // Resolve the first mend
  s.clock = first.at + 3.2;
  assert.deepEqual(tickBirdsong(s, 0.05, false), { health: 6, mana: 8 });
  takeSongs();

  // Force seed % 4 === 1 and advance to just before cooldown expires (first.at + 57.5)
  s.birds![0]!.seed = 1;
  s.clock = Number((first.at + 50).toFixed(4));
  const mid = nextSongAt(s);
  assert.ok(mid.at < first.at + 58, `expected song before cooldown end, got ${mid.at}`);
  assert.equal(isHealTone(mid.notes), false, "no heal tone during 58 s cooldown");

  // Once clock >= first.at + 58 with seed % 4 === 1, HEAL_TONE triggers again
  s.birds![0]!.seed = 1;
  s.clock = Number((first.at + 60).toFixed(4));
  const after = nextSongAt(s);
  assert.ok(after.at >= first.at + 58);
  assert.equal(isHealTone(after.notes), true, "HEAL_TONE triggers again after 58 s cooldown");

  s.clock = after.at + 3.2;
  assert.deepEqual(tickBirdsong(s, 0.05, false), { health: 6, mana: 8 });
});
