// Clock Tier Simulator: probe whether a single morning (6-9 AM) can exceed 3 crows after a mid-morning storm (CLOCK-ROOSTER-OVER3-001).
// Read-only against game code. Uses unmodified createGame(), step(), and takeCrows() with fixed Math.random seed.
// Usage: node --experimental-strip-types sim/rooster-over3.ts [seed=7151] [realSeconds=14400] [dt=0.05]
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 14400);
const dt = Number(process.argv[4] ?? 0.05);
let a = seed >>> 0;
Math.random = () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const { createGame, hourOf, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { takeCrows } = await import("../src/game/roostersound.ts");

const s = createGame();
const input = { mx: 0, my: 0, run: false, frozen: false };
const w = () => String(s.weather ?? "clear");
const morning = () => { const h = hourOf(s.time); return h >= 6 && h < 9 && w() !== "storm"; };

takeCrows();

type DayLog = {
  day: number;
  windows: number;
  crows: number;
  crowTimes: string[];
  events: string[];
};

const byDay = new Map<number, DayLog>();
const getDay = (d: number): DayLog => {
  let entry = byDay.get(d);
  if (!entry) {
    entry = { day: d, windows: 0, crows: 0, crowTimes: [], events: [] };
    byDay.set(d, entry);
  }
  return entry;
};

let pm = morning();
if (pm) {
  const dl = getDay(s.day);
  dl.windows++;
  dl.events.push(`open(start)@${clockLabel(s.time)}[${w()}]`);
}

const n = Math.round(total / dt);
for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const t = ((i + 1) * dt).toFixed(2);
  const cm = morning();
  const dl = getDay(s.day);
  if (cm && !pm) {
    dl.windows++;
    dl.events.push(`open@${clockLabel(s.time)}(t=${t},w=${w()})`);
  }
  for (const c of takeCrows()) {
    if (c.kind === "crow") {
      dl.crows++;
      dl.crowTimes.push(`${clockLabel(s.time)}(t=${t},win=${dl.windows})`);
    }
  }
  if (!cm && pm) {
    dl.events.push(`close@${clockLabel(s.time)}(t=${t},w=${w()})`);
  }
  pm = cm;
}

console.log(`seed=${seed} realSeconds=${total} dt=${dt} daysSeen=${byDay.size}`);
let over3Days = 0;
let maxCrows = 0;
for (const dl of byDay.values()) {
  if (dl.crows > maxCrows) maxCrows = dl.crows;
  if (dl.crows > 3) over3Days++;
  const flag = dl.crows > 3 ? " EXCEEDS_3" : "";
  console.log(`day=${dl.day} windows=${dl.windows} crows=${dl.crows}${flag} events=[${dl.events.join("; ")}] crowsAt=[${dl.crowTimes.join(", ")}]`);
}
console.log(`summary days=${byDay.size} over3Days=${over3Days} maxCrowsInMorning=${maxCrows}`);
