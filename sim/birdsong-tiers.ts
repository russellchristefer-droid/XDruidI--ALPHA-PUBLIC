// Clock Tier Simulator: headless birdsong clock-tier probe (CLOCK-BIRDSONG-TIERS-001).
// Read-only against src/game/. Drains takeSongs() (birdsong.ts:165) after every step() (logic.ts:2405)
// and verifies dawn/day/dusk/night/storm clock-tier behavior against birdsong.ts:210-214, 230-231.
// Usage: node --experimental-strip-types sim/birdsong-tiers.ts [seed=7151] [realSeconds=2880] [dt=0.05]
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

const { createGame, hourOf } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { takeSongs, resetBirdsong, voiceOf, isHealTone } = await import("../src/game/birdsong.ts");

resetBirdsong();
const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-001: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };

const roster = (s.birds ?? []).map((b: any) => `${b.id}:${voiceOf(b.id)}`);

type TierKey = "dawn" | "day" | "dusk" | "night" | "storm";
const stats: Record<TierKey, { secs: number; songs: number; full: number; single: number; heal: number }> = {
  dawn: { secs: 0, songs: 0, full: 0, single: 0, heal: 0 },
  day: { secs: 0, songs: 0, full: 0, single: 0, heal: 0 },
  dusk: { secs: 0, songs: 0, full: 0, single: 0, heal: 0 },
  night: { secs: 0, songs: 0, full: 0, single: 0, heal: 0 },
  storm: { secs: 0, songs: 0, full: 0, single: 0, heal: 0 },
};

function tierOf(time: number, weather: string): TierKey {
  if (weather === "storm") return "storm";
  const h = hourOf(time);
  if (h < 9) return "dawn";
  if (h < 17) return "day";
  if (h < 20) return "dusk";
  return "night";
}

function isDoveOrAlarm(notes: Array<{ p: string; rate?: number; gain?: number }>): { dove: boolean; alarm: boolean } {
  const alarm = notes.length === 5 && notes[0]?.p === "h" && notes[1]?.p === "vh" && notes[0]?.rate === 1.12;
  const dove = notes.every((n) => n.p === "l" || n.p === "vl");
  return { dove, alarm };
}

let stormSongs = 0;
let nightNonDoveSongs = 0;
let nightAlarms = 0;
const n = Math.round(total / dt);

for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const weather = s.weather ?? "clear";
  const k = tierOf(s.time, weather);
  stats[k].secs += dt;
  const emitted = takeSongs();
  for (const sung of emitted) {
    stats[k].songs += 1;
    if (sung.notes.length > 1) stats[k].full += 1;
    else stats[k].single += 1;
    if (isHealTone(sung.notes)) stats[k].heal += 1;
    if (k === "storm") stormSongs += 1;
    if (k === "night") {
      const cls = isDoveOrAlarm(sung.notes);
      if (cls.alarm) nightAlarms += 1;
      else if (!cls.dove) nightNonDoveSongs += 1;
    }
  }
}

console.log(`seed=${seed} total=${total}s dt=${dt}s birds=${roster.length} [${roster.join(",")}]`);
for (const k of ["dawn", "day", "dusk", "night", "storm"] as TierKey[]) {
  const st = stats[k];
  const rate = st.secs > 0 ? ((st.songs / st.secs) * 60).toFixed(2) : "0.00";
  console.log(`tier=${k.padEnd(5)} secs=${st.secs.toFixed(1).padStart(6)} songs=${String(st.songs).padStart(4)} full=${String(st.full).padStart(4)} single=${String(st.single).padStart(4)} heal=${st.heal} rate=${rate}/min`);
}
const missing = (["dawn", "day", "dusk", "night"] as TierKey[]).filter((k) => stats[k].secs > 0 && stats[k].songs === 0);
console.log(`summary: stormSongs=${stormSongs} nightNonDoveSongs=${nightNonDoveSongs} nightAlarms=${nightAlarms} missingTiers=${missing.length === 0 ? "none" : missing.join(",")}`);
if (stormSongs > 0 || nightNonDoveSongs > 0 || missing.length > 0) process.exit(1);
