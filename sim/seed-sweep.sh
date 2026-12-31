#!/usr/bin/env bash
# Clock Tier Simulator multi-seed tier-transition sweep (CLOCK-SEED-SWEEP-001, CLOCK-SEED-SWEEP-SKYWASH-001). Read-only against game code.
# Runs the one-day sim for several fixed seeds and checks that every tier transition fires at the same
# clock label and hour for each seed (the clock itself should not depend on random rolls; only events,
# weather and the day-roll hook may). Lines that differ are printed so a seed-dependent tier is visible.
# Usage: bash sim/seed-sweep.sh <today YYYYMMDD> [seeds...]   (default seeds: 7151 1 42 99991)
# Since CLOCK-SEED-SWEEP-SKYWASH-001 it also runs the three-day sky-wash sky-tint probe (sim/sky-wash-tiers.ts) per seed
# and compares its tier transitions (day, clock label, hour, tier, alpha) and the boundary/night-cap summary lines.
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
sref=""
for s in $SEEDS; do
  o="sim/out/sweep-$T-skywash-seed$s.txt"
  node --experimental-strip-types sim/sky-wash-tiers.ts "$s" 2880 0.05 > "$o" 2>/dev/null || { echo "seed $s sky-wash probe failed"; exit 2; }
  # keep sky tier transitions and the analytic boundary / night-cap lines; drop the real-time stamp column
  grep -E '( sky: |^boundaries: |^nightCap: )' "$o" | sed -E 's/^t=[0-9.]+ //' > "$o.tiers"
  n=$(grep -c ' sky: ' "$o.tiers"); echo "seed $s sky-wash: $n sky-tint transitions, md5 $(md5sum < "$o.tiers" | cut -c1-8)"
  if [ -z "$sref" ]; then sref="$o.tiers"; elif ! diff -q "$sref" "$o.tiers" > /dev/null; then echo "seed $s sky-wash differs from first seed:"; diff "$sref" "$o.tiers" | head -20; rc=1; fi
done
echo "seed-sweep result: $([ $rc -eq 0 ] && echo seed-independent || echo SEED-DEPENDENT)"
exit $rc
