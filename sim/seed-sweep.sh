#!/usr/bin/env bash
# Clock Tier Simulator multi-seed tier-transition sweep (CLOCK-SEED-SWEEP-001). Read-only against game code.
# Runs the one-day sim for several fixed seeds and checks that every tier transition fires at the same
# clock label and hour for each seed (the clock itself should not depend on random rolls; only events,
# weather and the day-roll hook may). Lines that differ are printed so a seed-dependent tier is visible.
# Usage: bash sim/seed-sweep.sh <today YYYYMMDD> [seeds...]   (default seeds: 7151 1 42 99991)
# Exit 0 = tier transition clock labels identical across seeds; 1 = they differ; 2 = a sim run failed.
set -u
cd "$(dirname "$0")/.."
T="$1"; shift; SEEDS="${*:-7151 1 42 99991}"; rc=0; ref=""
mkdir -p sim/out
for s in $SEEDS; do
  o="sim/out/sweep-$T-seed$s.txt"
  node --experimental-strip-types sim/clock-tier-sim.ts "$s" 960 0.05 > "$o" 2>/dev/null || { echo "seed $s sim failed"; exit 2; }
  # keep only clock-driven tier transitions (label, hour, tier, values); drop the real-time stamp column
  grep -E ' (skyWash|birdPace|night|toll): ' "$o" | sed -E 's/^t=[0-9.]+ //' > "$o.tiers"
  n=$(wc -l < "$o.tiers"); echo "seed $s: $n clock-tier transitions, md5 $(md5sum < "$o.tiers" | cut -c1-8)"
  if [ -z "$ref" ]; then ref="$o.tiers"; elif ! diff -q "$ref" "$o.tiers" > /dev/null; then echo "seed $s differs from first seed:"; diff "$ref" "$o.tiers" | head -20; rc=1; fi
done
echo "seed-sweep result: $([ $rc -eq 0 ] && echo seed-independent || echo SEED-DEPENDENT)"
exit $rc
