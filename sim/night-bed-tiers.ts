// Clock Tier Simulator: headless night-bed & dawn-rollover clock-tier probe (CLOCK-NIGHTBED-TIERS-001).
// Read-only against src/game/. Runs the real step() loop and tracks night onset (content.ts:2513),
// autonomous bed-walk & sleep rollover (logic.ts:2641-2671, 1354-1365, 1880-1884), wake time (0.05 = 6:48 AM),
// uiEvent.save flag, and time-cap (0.999) avoidance.
// Usage: node --experimental-strip-types sim/night-bed-tiers.ts [seed=7151] [realSeconds=2880] [dt=0.05]
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 2880);
const dt = Number(process.argv[4] ?? 0.05);
let a = seed >>> 0;
Math.random = () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const { createGame, hourOf, isNight, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");

const BED_X = 118;
const BED_Y = 70;
const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-002: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };

let prevNight = isNight(s.time);
let prevDay = s.day;
let nightStartT: number | null = null;
let nightOnsets = 0;
let sleepRolls = 0;
let nonNightRolls = 0;
let badWakeTimes = 0;
let missingSaveEvents = 0;
let timeCapHits = 0;
let maxTravelSec = 0;
const n = Math.round(total / dt);

console.log(`seed=${seed} total=${total}s dt=${dt}s bed=(${BED_X},${BED_Y})`);

for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const t = (i + 1) * dt;
  const night = isNight(s.time);
  if (s.time >= 0.999) timeCapHits += 1;

  if (!prevNight && night) {
    nightOnsets += 1;
    nightStartT = t;
    const dist = Math.hypot(BED_X - s.x, BED_Y - s.y);
    console.log(
      `t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${hourOf(s.time).toFixed(3)} NIGHT_ONSET pos=(${s.x.toFixed(1)},${s.y.toFixed(1)}) dist=${dist.toFixed(1)} errand=${s.life.errand ?? "none"} face=${s.life.face} stamina=${s.stamina.toFixed(1)}`,
    );
  }

  if (s.day !== prevDay) {
    const travelSec = nightStartT !== null ? t - nightStartT : -1;
    const isSleepMsg = (s.message ?? "").startsWith("He lies down in the house.");
    const saveFlag = s.uiEvent?.save === true;
    const wakeOk = Math.abs(s.time - 0.05) < 1e-9;
    if (!prevNight) nonNightRolls += 1;
    if (!wakeOk) badWakeTimes += 1;
    if (isSleepMsg && !saveFlag) missingSaveEvents += 1;
    if (isSleepMsg) sleepRolls += 1;
    if (travelSec > maxTravelSec) maxTravelSec = travelSec;
    console.log(
      `t=${t.toFixed(2)} DAY ${prevDay}->${s.day} wake=${s.time.toFixed(5)} (${clockLabel(s.time)}) travel=${travelSec >= 0 ? travelSec.toFixed(2) + "s" : "n/a"} sleepMsg=${isSleepMsg} saveEvent=${saveFlag}`,
    );
    nightStartT = null;
    prevDay = s.day;
  }

  prevNight = night;
}

console.log(
  `summary: nightOnsets=${nightOnsets} sleepRolls=${sleepRolls} maxTravelSec=${maxTravelSec.toFixed(2)} timeCapHits=${timeCapHits} nonNightRolls=${nonNightRolls} badWakeTimes=${badWakeTimes} missingSaveEvents=${missingSaveEvents}`,
);
if (sleepRolls === 0 || nonNightRolls > 0 || badWakeTimes > 0 || missingSaveEvents > 0 || timeCapHits > 0) {
  process.exit(1);
}
