// Clock Tier Simulator: crows actually queued per rooster window (CLOCK-ROOSTER-CROWS-001). Read-only against game code.
// Same fixed-seed step() loop as sim/rooster-weather.ts. step() calls tickRooster(s) (logic.ts:2412), which pushes to the
// queue drained by takeCrows() (roostersound.ts:18-20). This drains the queue after every step and counts crows and clucks
// per rooster window (window = hour 6..9 and weather !== "storm", roostersound.ts:24-26), so the post-storm re-crow
// question from run 12 is answered by counts, not inferred. Usage: node --experimental-strip-types sim/rooster-crows.ts <seed> <realSeconds> <dt>
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 2880);
const dt = Number(process.argv[4] ?? 0.05);
let a = seed >>> 0;
Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { createGame, hourOf, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const { takeCrows } = await import("../src/game/roostersound.ts");
const s = createGame();
if (process.env.CTS_STATE_RNG === "1") s.rng = (seed >>> 0) || 1; // CLOCK-SEED-SWEEP-STATERNG-002: opt-in, also seed the state rng (content.ts:2670 default 0xa55a1; logic.ts:470-476 unitRand)
const input = { mx: 0, my: 0, run: false, frozen: false };
const w = () => String(s.weather ?? "clear");
const morning = () => { const h = hourOf(s.time); return h >= 6 && h < 9 && w() !== "storm"; };
takeCrows();
let pm = morning(), win = pm ? 1 : 0, crows = 0, clucks = 0, totalCrows = 0, totalClucks = 0, outsideCrows = 0;
const roosters = (s.animals ?? []).filter((x: { kind: string }) => x.kind === "rooster").length;
console.log("seed=" + seed + " realSeconds=" + total + " dt=" + dt + " roosters=" + roosters);
const n = Math.round(total / dt);
for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const t = ((i + 1) * dt).toFixed(2), cm = morning();
  if (cm && !pm) { win++; crows = 0; clucks = 0; console.log("t=" + t + " day=" + s.day + " " + clockLabel(s.time) + " window " + win + " opens (weather=" + w() + ")"); }
  for (const c of takeCrows()) {
    if (c.kind === "crow") { totalCrows++; if (cm) crows++; else outsideCrows++; console.log("t=" + t + " day=" + s.day + " " + clockLabel(s.time) + " crow" + (cm ? " in window " + win : " OUTSIDE window") + " gain=" + c.gain); }
    else { totalClucks++; if (cm) clucks++; }
  }
  if (!cm && pm) console.log("t=" + t + " day=" + s.day + " " + clockLabel(s.time) + " window " + win + " closes (weather=" + w() + ") crows=" + crows + " clucks=" + clucks);
  pm = cm;
}
if (pm) console.log("end: window " + win + " still open crows=" + crows + " clucks=" + clucks);
console.log("summary windows=" + win + " crows=" + totalCrows + " clucks=" + totalClucks + " crowsOutsideWindow=" + outsideCrows);
