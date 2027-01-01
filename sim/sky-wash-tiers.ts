// Clock Tier Simulator: headless skyWash sky-tint tier probe (CLOCK-SKYWASH-001).
// Read-only against src/game/. Runs the deterministic seed-7151 span via step() and samples the real
// skyWash(s.time) (draw.ts, extracted from source text) each step: tier transitions, alpha range,
// continuity at tier boundaries, night alpha cap, and the wake jump after rollDay.
// Usage: node --experimental-strip-types sim/sky-wash-tiers.ts [seed=7151] [realSeconds=2880] [dt=0.05]
import { loadSkyWash } from "./skywash-extract.ts";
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
const { createGame, DAY_LEN, hourOf, clockLabel, isNight } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { fn: skyWash, line } = await loadSkyWash(new URL("../src/game/draw.ts", import.meta.url).pathname);

const TONES: Record<string, string> = { "255, 168, 80": "dawn", "92, 54, 92": "dusk", "8, 14, 36": "night" };
const tierOf = (time: number) => { const w = skyWash(time); return w ? (TONES[w.tone] ?? "UNKNOWN-TONE") : "none"; };

// Analytic boundary continuity (independent of the run): left/right limits at 8, 17, 20.
const at = (h: number) => (h - 6) / 16;
const eps = 1e-9;
const a = (time: number) => skyWash(time)?.alpha ?? 0;
const bounds = [8, 17, 20].map((h) => `${h}:00 left=${a(at(h) - eps).toFixed(4)} right=${a(at(h)).toFixed(4)} jump=${Math.abs(a(at(h)) - a(at(h) - eps)).toFixed(4)}`);
let capHour = "never";
for (let i = 0; i <= 16000; i++) { const h = 20 + i / 4000; if (a(at(h)) >= 0.62) { capHour = h.toFixed(4); break; } }

const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-001: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };
const n = Math.round(total / dt);
let prev = tierOf(s.time);
let prevA = a(s.time);
const seen: Record<string, number> = { [prev]: 1 };
const events: string[] = [`t=0.00 day=${s.day} ${clockLabel(s.time)} hour=${hourOf(s.time).toFixed(3)} start tier=${prev} alpha=${prevA.toFixed(4)}`];
let rangeViol = 0, unknownTone = 0, nightMismatch = 0, maxA = prevA, maxStepJump = 0, maxStepJumpAt = "";
const wakeJumps: string[] = [];
let prevDay = s.day;
for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const t = (i + 1) * dt;
  const tier = tierOf(s.time);
  const al = a(s.time);
  if (!(al >= 0 && al <= 1)) rangeViol++;
  if (tier === "UNKNOWN-TONE") unknownTone++;
  if ((tier === "night") !== isNight(s.time)) nightMismatch++;
  if (al > maxA) maxA = al;
  if (s.day !== prevDay) {
    wakeJumps.push(`t=${t.toFixed(2)} day ${prevDay}->${s.day} ${clockLabel(s.time)} alpha ${prevA.toFixed(4)}(${prev}) -> ${al.toFixed(4)}(${tier})`);
    prevDay = s.day;
  } else {
    const j = Math.abs(al - prevA);
    if (j > maxStepJump) { maxStepJump = j; maxStepJumpAt = `t=${t.toFixed(2)} ${clockLabel(s.time)}`; }
  }
  if (tier !== prev) {
    seen[tier] = (seen[tier] ?? 0) + 1;
    events.push(`t=${t.toFixed(2)} day=${s.day} ${clockLabel(s.time)} hour=${hourOf(s.time).toFixed(3)} sky: ${prev} -> ${tier} alpha=${al.toFixed(4)}`);
    prev = tier;
  }
  prevA = al;
}
const missing = ["dawn", "none", "dusk", "night"].filter((k) => !seen[k]);
console.log(`seed=${seed} realSeconds=${total} dt=${dt} DAY_LEN=${DAY_LEN} skyWash=draw.ts:${line}`);
console.log(`boundaries: ${bounds.join("; ")}`);
console.log(`nightCap: alpha 0.62 first reached at hour ${capHour} (time cap 0.999 = hour ${hourOf(0.999).toFixed(3)})`);
console.log(`run: transitions=${events.length - 1} missingTiers=${missing.length ? missing.join(",") : "none"} rangeViolations=${rangeViol} unknownTone=${unknownTone} nightVsIsNightMismatch=${nightMismatch} maxAlpha=${maxA.toFixed(4)} maxSameDayStepJump=${maxStepJump.toFixed(5)} at ${maxStepJumpAt}`);
for (const e of events) console.log(e);
console.log(`wake jumps (rollDay): ${wakeJumps.length}`);
for (const w of wakeJumps) console.log(w);
