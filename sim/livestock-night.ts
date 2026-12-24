// Clock Tier Simulator: headless cow & goat night-silence boundary probe (CLOCK-LIVESTOCK-NIGHT-001).
// Read-only against src/game/. Runs three deterministic passes:
//   Pass A (homestead-3d, wing=0, auto=true, 2880s via step()): autonomous 3-day span verifying goat bleats & night silence.
//   Pass B (homestead-fullday, wing=0, auto=false, 960s via step()): full 6:00 AM..10:00 PM sweep with ~120s inside night
//     (hourOf >= 20) verifying goatsound.ts:34 night-silence gate under real step() (hunger/thirst held at 0 to avoid faint).
//   Pass C (cow-direct-fullday, wing=2, 960s via direct tickCow()): verifies cowsound.ts:33 night-silence gate across
//     6:00 AM..10:00 PM including 120s inside night (direct call needed because logic.ts:2404 gates tickCow to wing===0
//     while cowsound.ts:35 returns unless wing===2 — filed as DEF-CTS-COW-UNREACHABLE-001).
// Usage: node --experimental-strip-types sim/livestock-night.ts [seed=7151] [realSeconds=2880] [dt=0.05]
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 2880);
const dt = Number(process.argv[4] ?? 0.05);

function makeRng(s: number): () => number {
  let a = s >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

Math.random = makeRng(seed);

const { createGame, DAY_LEN, hourOf, isNight, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { takeMoos, tickCow } = await import("../src/game/cowsound.ts");
const { takeBleats } = await import("../src/game/goatsound.ts");

const input = { mx: 0, my: 0, run: false, frozen: false };

function runStepPass(label: string, auto: boolean, durationSec: number, clockOffset: number) {
  const s = createGame();
  s.wing = 0;
  s.auto = auto;
  s.clock = clockOffset;
  if (!auto) s.time = 0;
  takeMoos();
  takeBleats();

  const n = Math.round(durationSec / dt);
  let moos = 0;
  let bleats = 0;
  let nightMoos = 0;
  let nightBleats = 0;
  let stormMoos = 0;
  let stormBleats = 0;
  let nightSteps = 0;
  let maxBleatHour = -1;

  for (let i = 0; i < n; i++) {
    if (!auto) {
      s.life.hunger = 0;
      s.life.thirst = 0;
      s.health = 100;
    }
    step(s, dt, input);
    const t = (i + 1) * dt;
    const h = hourOf(s.time);
    const night = isNight(s.time);
    const storm = (s.weather ?? "clear") === "storm";
    if (night) nightSteps += 1;

    for (const moo of takeMoos()) {
      moos += 1;
      if (night) nightMoos += 1;
      if (storm) stormMoos += 1;
      if (night || storm) {
        console.log(`[${label}] VIOLATION MOO t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${h.toFixed(3)} weather=${s.weather} kind=${moo.kind}`);
      }
    }

    for (const bleat of takeBleats()) {
      bleats += 1;
      if (h > maxBleatHour) maxBleatHour = h;
      if (night) nightBleats += 1;
      if (storm) stormBleats += 1;
      if (night || storm) {
        console.log(`[${label}] VIOLATION BLEAT t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${h.toFixed(3)} weather=${s.weather} kind=${bleat.kind}`);
      }
    }
  }

  const nightSec = nightSteps * dt;
  console.log(
    `pass=${label} wing=0 auto=${auto} dur=${durationSec}s nightSec=${nightSec.toFixed(2)} moos=${moos} bleats=${bleats} maxBleatHour=${maxBleatHour >= 0 ? maxBleatHour.toFixed(3) : "none"} nightMoos=${nightMoos} nightBleats=${nightBleats} stormMoos=${stormMoos} stormBleats=${stormBleats}`,
  );
  return { moos, bleats, nightMoos, nightBleats, stormMoos, stormBleats, nightSec };
}

function runDirectCowPass(label: string, durationSec: number, clockOffset: number) {
  const s = createGame();
  s.wing = 2;
  s.weather = "clear";
  s.time = 0;
  s.clock = clockOffset;
  takeMoos();

  const n = Math.round(durationSec / dt);
  let moos = 0;
  let nightMoos = 0;
  let nightSteps = 0;
  let maxMooHour = -1;

  for (let i = 0; i < n; i++) {
    s.clock += dt;
    s.time = Math.min(0.999, s.time + dt / DAY_LEN);
    const h = hourOf(s.time);
    const night = isNight(s.time);
    if (night) nightSteps += 1;

    tickCow(s);
    for (const moo of takeMoos()) {
      moos += 1;
      if (h > maxMooHour) maxMooHour = h;
      if (night) {
        nightMoos += 1;
        console.log(`[${label}] VIOLATION MOO ${clockLabel(s.time)} hour=${h.toFixed(3)} kind=${moo.kind}`);
      }
    }
  }

  const nightSec = nightSteps * dt;
  console.log(
    `pass=${label} wing=2 direct=true dur=${durationSec}s nightSec=${nightSec.toFixed(2)} moos=${moos} maxMooHour=${maxMooHour >= 0 ? maxMooHour.toFixed(3) : "none"} nightMoos=${nightMoos}`,
  );
  return { moos, nightMoos, nightSec };
}

console.log(`seed=${seed} total=${total}s dt=${dt}s`);
const passA = runStepPass("homestead-3d", true, total, 0);
const passB = runStepPass("homestead-fullday", false, DAY_LEN, total + 100);
const passC = runDirectCowPass("cow-direct-fullday", DAY_LEN, total + DAY_LEN + 200);

const ok =
  passA.bleats > 0 &&
  passA.nightMoos === 0 &&
  passA.nightBleats === 0 &&
  passA.stormMoos === 0 &&
  passA.stormBleats === 0 &&
  passB.bleats > 0 &&
  passB.nightSec >= 119 &&
  passB.nightMoos === 0 &&
  passB.nightBleats === 0 &&
  passB.stormMoos === 0 &&
  passB.stormBleats === 0 &&
  passC.moos > 0 &&
  passC.nightSec >= 119 &&
  passC.nightMoos === 0;

console.log(
  `summary: result=${ok ? "ok" : "FAIL"} passA_bleats=${passA.bleats} passB_bleats=${passB.bleats} passC_moos=${passC.moos} stepMoos=${passA.moos + passB.moos} nightViolations=${passA.nightMoos + passA.nightBleats + passB.nightMoos + passB.nightBleats + passC.nightMoos} stormViolations=${passA.stormMoos + passA.stormBleats + passB.stormMoos + passB.stormBleats}`,
);
if (!ok) process.exit(1);
