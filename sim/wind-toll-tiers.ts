// Clock Tier Simulator: headless heavyWind & tollHour clock-tier probe (CLOCK-WIND-TOLL-001).
// Read-only against src/game/. Runs a deterministic seed-7151 3-day span (2880s, dt 0.05) via step(),
// calling the real heavyWind(s.time, s.day) (audio.ts:108-112) and tollHour(s.time) (audio.ts:968-982).
// Usage: node --experimental-strip-types sim/wind-toll-tiers.ts [seed=7151] [realSeconds=2880] [dt=0.05]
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

const { createGame, DAY_LEN, hourOf, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { heavyWind, tollHour } = await import("../src/game/audio.ts");

function tollMark(time: number): number {
  const h = Math.floor(6 + time * 16);
  return Math.floor(h / 6);
}

function markName(mark: number): string {
  if (mark === 1) return "morning";
  if (mark === 2) return "noon";
  if (mark === 3) return "evening";
  return "other";
}

const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-001: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };
const n = Math.round(total / dt);

// Initial silent reading matches AssayGame.tsx first-frame tollHour(s.time)
let tollThrows = 0;
try {
  tollHour(s.time);
} catch {
  tollThrows += 1;
}
let prevMark = tollMark(s.time);

let w0 = heavyWind(s.time, s.day);
let inGust = w0 > 0;
let gustWindows = inGust ? 1 : 0;
let gustSteps = 0;
let maxWind = w0;
let rangeViolations = w0 < 0 || w0 > 1 || Number.isNaN(w0) ? 1 : 0;

const tollEvents: string[] = [];
const windEvents: string[] = [];
if (inGust) {
  windEvents.push(`t=0.00 day=${s.day} ${clockLabel(s.time)} hour=${hourOf(s.time).toFixed(3)} wind: start-gust (${w0.toFixed(4)})`);
}

const strikesByDay: Record<number, number> = {};

for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const t = (i + 1) * dt;
  const h = hourOf(s.time);

  try {
    tollHour(s.time);
  } catch {
    tollThrows += 1;
  }
  const m = tollMark(s.time);
  if (m !== prevMark) {
    strikesByDay[s.day] = (strikesByDay[s.day] ?? 0) + 1;
    tollEvents.push(`t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${h.toFixed(3)} toll: ${prevMark} -> ${m} (${markName(m)})`);
    prevMark = m;
  }

  const w = heavyWind(s.time, s.day);
  if (w < 0 || w > 1 || Number.isNaN(w)) rangeViolations += 1;
  if (w > maxWind) maxWind = w;
  const nowGust = w > 0;
  if (nowGust) gustSteps += 1;
  if (nowGust !== inGust) {
    if (nowGust) gustWindows += 1;
    windEvents.push(`t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${h.toFixed(3)} wind: ${inGust ? "gust" : "calm"} -> ${nowGust ? "gust" : "calm"}`);
    inGust = nowGust;
  }
}

console.log(`seed=${seed} realSeconds=${total} dt=${dt} DAY_LEN=${DAY_LEN}`);
console.log(`toll: strikes=${tollEvents.length} throws=${tollThrows} byDay=${JSON.stringify(strikesByDay)}`);
for (const e of tollEvents) console.log(e);
console.log(`wind: gustWindows=${gustWindows} gustSeconds=${(gustSteps * dt).toFixed(2)} maxWind=${maxWind.toFixed(4)} rangeViolations=${rangeViolations}`);
for (const e of windEvents) console.log(e);
