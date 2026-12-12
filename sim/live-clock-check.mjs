// Live bundle clock-constant check (CLOCK-LIVE-CONST-001). Read-only: scans a downloaded live JS bundle
// for the clock rules cited from src/game (content.ts DAY_LEN/hourOf/isNight, logic.ts time advance cap).
// Usage: node sim/live-clock-check.mjs <bundle.js>
import { readFileSync } from "node:fs";
const src = readFileSync(process.argv[2], "utf8");
const checks = [
  ["time advance cap + DAY_LEN 960 (logic.ts:2396)", /\.time=Math\.min\(\.999,\w+\.time\+\w+\/960\)/g],
  ["hourOf 6+time*16 (content.ts:2509)", /6\+\w+\*16\b/g],
  ["isNight hour>=20 (content.ts:2513)", />=20\b/g],
  ["clockLabel 6*60+time*16*60 (content.ts:2517)", /(?:6\*60|360)\+\w+\*16\*60/g],
  ["foreign day length 1440 near time advance", /\.time\+\w+\/1440/g],
];
let fail = 0;
for (const [name, re] of checks) {
  const n = (src.match(re) || []).length;
  console.log(name + ": " + n);
  if (name.startsWith("foreign") ? n > 0 : n === 0) fail++;
}
console.log("result: " + (fail ? "MISMATCH " + fail : "match"));
process.exit(fail ? 1 : 0);
