#!/usr/bin/env bash
# Clock Tier Simulator standing daily pass (CLOCK-DAILY-PASS-001, CLOCK-ROOSTER-PASS-001, CLOCK-BIRDSONG-PASS-001, CLOCK-NIGHTBED-PASS-001, CLOCK-LIVESTOCK-PASS-001, CLOCK-WIND-TOLL-PASS-001, CLOCK-SKYWASH-PASS-001). Read-only against game code.
# Runs the seed-7151 one-day, three-day, rooster-crows, birdsong-tiers, night-bed-tiers, livestock-night, wind-toll-tiers, and sky-wash-tiers simulations, diffs them against a previous baseline date,
# and runs the live-bundle clock-constant check on a downloaded routes bundle if one is given.
# Usage: bash sim/daily-pass.sh <today YYYYMMDD> <baseline YYYYMMDD> [live routes bundle path]
# Exit 0 = no drift and live constants match; exit 1 = drift or mismatch; exit 2 = a sim run failed;
# exit 3 = a baseline file is missing (CLOCK-BASELINE-GUARD-001: "out" folders can be wiped by a box
# replacement; restore tracked baselines with "git checkout -- sim/out" before rerunning).
set -u
cd "$(dirname "$0")/.."
T="$1"; B="$2"; L="${3:-}"; rc=0
mkdir -p sim/out
for k in day multiday rooster-crows night-bed-tiers livestock-night wind-toll-tiers sky-wash-tiers; do
  [ -f "sim/out/$k-$B.txt" ] || { echo "$k: BASELINE MISSING sim/out/$k-$B.txt (not drift; restore with git checkout -- sim/out)"; exit 3; }
done
BIRDSONG_BASE="sim/out/birdsong-tiers-$B.txt"
if [ ! -f "$BIRDSONG_BASE" ] && [ -f "sim/out/birdsong-tiers-$B-seed7151.txt" ]; then
  BIRDSONG_BASE="sim/out/birdsong-tiers-$B-seed7151.txt"
fi
[ -f "$BIRDSONG_BASE" ] || { echo "birdsong-tiers: BASELINE MISSING sim/out/birdsong-tiers-$B.txt (not drift; restore with git checkout -- sim/out)"; exit 3; }
node --experimental-strip-types sim/clock-tier-sim.ts 7151 960 0.05 > "sim/out/day-$T.txt" 2> "sim/out/day-$T.err" || { echo "day sim failed"; exit 2; }
node --experimental-strip-types sim/clock-tier-sim.ts 7151 2880 0.05 > "sim/out/multiday-$T.txt" 2> "sim/out/multiday-$T.err" || { echo "multiday sim failed"; exit 2; }
node --experimental-strip-types sim/rooster-crows.ts 7151 2880 0.05 > "sim/out/rooster-crows-$T.txt" 2> "sim/out/rooster-crows-$T.err" || { echo "rooster-crows sim failed"; exit 2; }
node --experimental-strip-types sim/birdsong-tiers.ts 7151 2880 0.05 > "sim/out/birdsong-tiers-$T.txt" 2> "sim/out/birdsong-tiers-$T.err" || { echo "birdsong-tiers sim failed"; exit 2; }
node --experimental-strip-types sim/night-bed-tiers.ts 7151 2880 0.05 > "sim/out/night-bed-tiers-$T.txt" 2> "sim/out/night-bed-tiers-$T.err" || { echo "night-bed-tiers sim failed"; exit 2; }
node --experimental-strip-types sim/livestock-night.ts 7151 2880 0.05 > "sim/out/livestock-night-$T.txt" 2> "sim/out/livestock-night-$T.err" || { echo "livestock-night sim failed"; exit 2; }
node --experimental-strip-types sim/wind-toll-tiers.ts 7151 2880 0.05 > "sim/out/wind-toll-tiers-$T.txt" 2> "sim/out/wind-toll-tiers-$T.err" || { echo "wind-toll-tiers sim failed"; exit 2; }
node --experimental-strip-types sim/sky-wash-tiers.ts 7151 2880 0.05 > "sim/out/sky-wash-tiers-$T.txt" 2> "sim/out/sky-wash-tiers-$T.err" || { echo "sky-wash-tiers sim failed"; exit 2; }
for k in day multiday rooster-crows night-bed-tiers livestock-night wind-toll-tiers sky-wash-tiers; do
  if diff -q "sim/out/$k-$B.txt" "sim/out/$k-$T.txt" > /dev/null; then echo "$k: no drift vs $B"; else echo "$k: DRIFT vs $B"; rc=1; fi
  md5sum "sim/out/$k-$T.txt"
done
if diff -q "$BIRDSONG_BASE" "sim/out/birdsong-tiers-$T.txt" > /dev/null; then echo "birdsong-tiers: no drift vs $B"; else echo "birdsong-tiers: DRIFT vs $B"; rc=1; fi
md5sum "sim/out/birdsong-tiers-$T.txt"
if [ -n "$L" ]; then node sim/live-clock-check.mjs "$L" || rc=1; fi
echo "daily-pass result: $([ $rc -eq 0 ] && echo clean || echo DRIFT-OR-MISMATCH)"
exit $rc
