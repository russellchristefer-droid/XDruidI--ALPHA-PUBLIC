// Clock Tier Simulator: fixed-seed headless sim of the real step() loop.
// Usage: node --experimental-strip-types sim/clock-tier-sim.ts <seed> <realSeconds> <dt>
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 960);
const dt = Number(process.argv[4] ?? 0.05);
let a = seed >>> 0;
Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { createGame, hourOf, isNight, clockLabel, DAY_LEN } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const save = await import("../src/game/save.ts") as any;
// Tier predicates, each copied from a cited source line (see record).
function tiers(time: number, weather: string) {
  const h = hourOf(time);
  return {
    skyWash: h < 8 ? "dawn-amber" : h >= 17 && h < 20 ? "dusk-violet" : h >= 20 ? "night-blue" : "none", // draw.ts skyWash
    birdPace: h < 9 ? "dawn" : h >= 17 && h < 20 ? "dusk" : "day", // birdsong.ts:231
    rooster: h >= 6 && h < 9 && weather !== "storm" ? "morning" : "off", // roostersound.ts:24-26
    night: isNight(time) ? "night" : "day", // content.ts:2409
    toll: String(Math.floor(Math.floor(h) / 6)), // audio.ts tollHour mark
  };
}
const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-001: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };
let prev = tiers(s.time, s.weather ?? "clear");
let prevDay = s.day;
const events: string[] = [];
const seen: Record<string, Set<string>> = {};
for (const k of Object.keys(prev)) seen[k] = new Set([(prev as any)[k]]);
events.push(`t=0.00 day=${s.day} ${clockLabel(s.time)} start ${JSON.stringify(prev)}`);
let maxTime = s.time, stuckAtCap = 0;
const n = Math.round(total / dt);
for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const cur = tiers(s.time, s.weather ?? "clear");
  if (s.time >= 0.999) stuckAtCap += dt;
  maxTime = Math.max(maxTime, s.time);
  for (const k of Object.keys(cur)) {
    const v = (cur as any)[k], p = (prev as any)[k];
    seen[k].add(v);
    if (v !== p) events.push(`t=${((i + 1) * dt).toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${hourOf(s.time).toFixed(3)} ${k}: ${p} -> ${v}`);
  }
  if (s.day !== prevDay) { events.push(`t=${((i + 1) * dt).toFixed(2)} DAY ${prevDay} -> ${s.day} at ${clockLabel(s.time)}`); prevDay = s.day; }
  prev = cur;
}
const bag = new Map<string, string>();
const store = { get: (k: string) => bag.get(k) ?? null, set: (k: string, v: string) => void bag.set(k, v), del: (k: string) => void bag.delete(k), keys: () => [...bag.keys()] };
const wrote = save.writeSave(store, s);
// API: origin/main 10d2d32 save.ts has writeSave (l.423) + readSaveFrom (l.730); 12-05 lineage had loadSave.
const r = save.loadSave ? save.loadSave(store) : save.readSaveFrom(store);
console.log(`writeSave=${JSON.stringify(wrote)?.slice(0,120)}`);
const rt = r.state ? { time: r.state.time === s.time, clock: r.state.clock === s.clock, day: r.state.day === s.day } : null;
console.log(`seed=${seed} realSeconds=${total} dt=${dt} DAY_LEN=${DAY_LEN}`);
for (const e of events) console.log(e);
console.log(`end day=${s.day} time=${s.time.toFixed(5)} ${clockLabel(s.time)} clock=${s.clock.toFixed(2)} maxTime=${maxTime.toFixed(5)} secondsAtTimeCap=${stuckAtCap.toFixed(2)}`);
console.log(`tierValuesSeen=${JSON.stringify(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [...v]])))}`);
console.log(`saveRoundTrip=${JSON.stringify(rt)} loadStatus=${JSON.stringify(Object.keys(r))}`);
