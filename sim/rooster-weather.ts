// Clock Tier Simulator: weather-aware rooster probe (CLOCK-ROOSTER-WEATHER-001). Read-only against game code.
// Runs the same fixed-seed step() loop as sim/clock-tier-sim.ts and logs every weather change and every
// rooster-window transition with the weather at that moment, so a rooster window cut short is explained
// from the sim itself (roostersound.ts:25-26: morning = hour 6..9 and weather !== "storm").
// Usage: node --experimental-strip-types sim/rooster-weather.ts <seed> <realSeconds> <dt>
const seed = Number(process.argv[2] ?? 7151);
const total = Number(process.argv[3] ?? 2880);
const dt = Number(process.argv[4] ?? 0.05);
let a = seed >>> 0;
Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { createGame, hourOf, clockLabel } = await import("../src/game/content.ts");
const { step } = await import("../src/game/logic.ts");
const s = createGame();
const input = { mx: 0, my: 0, run: false, frozen: false };
const w = () => String(s.weather ?? "clear");
const morning = () => { const h = hourOf(s.time); return h >= 6 && h < 9 && w() !== "storm"; };
const inWindow = () => { const h = hourOf(s.time); return h >= 6 && h < 9; };
let pw = w(), pm = morning();
let cutByStorm = 0, cutByClock = 0, startsAfterStorm = 0, starts = pm ? 1 : 0;
console.log("seed=" + seed + " realSeconds=" + total + " dt=" + dt);
console.log("t=0.00 day=" + s.day + " " + clockLabel(s.time) + " weather=" + pw + " rooster=" + (pm ? "morning" : "off"));
const n = Math.round(total / dt);
for (let i = 0; i < n; i++) {
  step(s, dt, input);
  const cw = w(), cm = morning(), t = ((i + 1) * dt).toFixed(2);
  if (cw !== pw) console.log("t=" + t + " day=" + s.day + " " + clockLabel(s.time) + " weather: " + pw + " -> " + cw);
  if (cm !== pm) {
    let why = "";
    if (!cm) { if (inWindow() && cw === "storm") { why = "storm"; cutByStorm++; } else { why = "clock"; cutByClock++; } }
    else { starts++; if (pw === "storm" && cw !== "storm") { why = "storm ended"; startsAfterStorm++; } else why = "clock"; }
    console.log("t=" + t + " day=" + s.day + " " + clockLabel(s.time) + " hour=" + hourOf(s.time).toFixed(3) + " rooster: " + (pm ? "morning" : "off") + " -> " + (cm ? "morning" : "off") + " (" + why + ", weather=" + cw + ")");
  }
  pw = cw; pm = cm;
}
console.log("summary windowStarts=" + starts + " startsAfterStorm=" + startsAfterStorm + " endsByClock=" + cutByClock + " endsByStorm=" + cutByStorm);
