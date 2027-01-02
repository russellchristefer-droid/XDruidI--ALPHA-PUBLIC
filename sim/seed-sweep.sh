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
# CLOCK-SEED-SWEEP-STATERNG-001 (2027-01-01): the sections above vary only Math.random. The game's own weather and event
# rolls use the state rng (unitRand, src/game/logic.ts:470-476; default s.rng = 0xa55a1, src/game/content.ts:2670), so the
# seed never reached them. This section reruns the probes with CTS_STATE_RNG=1, which also sets s.rng from the seed (sim-only;
# no game code changed), and checks that clock-driven tiers stay identical while weather is allowed to differ.
# Compared per seed: clock tiers (skyWash/birdPace/night/toll lines), wind-toll toll lines, birdsong invariants
# (stormSongs, nightNonDoveSongs, missingTiers), sky-wash sky lines. Storm seconds are printed to show the seed reached weather.
rref=""
for s in $SEEDS; do
  b="sim/out/sweep-$T-staterng-seed$s"
  CTS_STATE_RNG=1 node --experimental-strip-types sim/clock-tier-sim.ts "$s" 960 0.05 > "$b-clock.txt" 2>/dev/null || { echo "seed $s state-rng clock sim failed"; exit 2; }
  CTS_STATE_RNG=1 node --experimental-strip-types sim/wind-toll-tiers.ts "$s" 2880 0.05 > "$b-windtoll.txt" 2>/dev/null || { echo "seed $s state-rng wind-toll probe failed"; exit 2; }
  CTS_STATE_RNG=1 node --experimental-strip-types sim/birdsong-tiers.ts "$s" 2880 0.05 > "$b-birdsong.txt" 2>/dev/null || { echo "seed $s state-rng birdsong probe failed"; exit 2; }
  CTS_STATE_RNG=1 node --experimental-strip-types sim/sky-wash-tiers.ts "$s" 2880 0.05 > "$b-skywash.txt" 2>/dev/null || { echo "seed $s state-rng sky-wash probe failed"; exit 2; }
  {
    grep -E ' (skyWash|birdPace|night|toll): ' "$b-clock.txt" | sed -E 's/^t=[0-9.]+ //'
    grep -E ' toll: ' "$b-windtoll.txt" | sed -E 's/^t=[0-9.]+ //'
    grep -E '^summary: ' "$b-birdsong.txt" | sed -E 's/ nightAlarms=[0-9]+//'
    grep -E ' sky: ' "$b-skywash.txt" | sed -E 's/^t=[0-9.]+ //'
  } > "$b.tiers"
  storm=$(grep -E '^tier=storm' "$b-birdsong.txt" | sed -E 's/.*secs= *([0-9.]+).*/\1/')
  echo "seed $s state-rng: $(wc -l < "$b.tiers") compared lines, md5 $(md5sum < "$b.tiers" | cut -c1-8), storm secs $storm"
  if [ -z "$rref" ]; then rref="$b.tiers"; elif ! diff -q "$rref" "$b.tiers" > /dev/null; then echo "seed $s state-rng differs from first seed:"; diff "$rref" "$b.tiers" | head -20; rc=1; fi
done
# CLOCK-SEED-SWEEP-STATERNG-002 (2027-01-02): night-bed and rooster probes under CTS_STATE_RNG=1. Rollover times and rooster
# windows follow weather and errands, so only clock-driven invariants are compared: night onset clock label/hour, wake label,
# roll flags and the night-bed summary without maxTravelSec; for the rooster, crowsOutsideWindow and whether every crow and
# window-open label falls inside 6:00-9:00 AM (window = hour 6..9 and weather !== storm, src/game/roostersound.ts:24-26). Crow and window counts are printed, not compared.
nref=""
for s in $SEEDS; do
  b="sim/out/sweep-$T-staterng2-seed$s"
  CTS_STATE_RNG=1 node --experimental-strip-types sim/night-bed-tiers.ts "$s" 2880 0.05 > "$b-nightbed.txt" 2>/dev/null || { echo "seed $s state-rng night-bed probe failed"; exit 2; }
  CTS_STATE_RNG=1 node --experimental-strip-types sim/rooster-crows.ts "$s" 2880 0.05 > "$b-rooster.txt" 2>/dev/null || { echo "seed $s state-rng rooster probe failed"; exit 2; }
  {
    grep -E ' NIGHT_ONSET ' "$b-nightbed.txt" | sed -E 's/^t=[0-9.]+ //; s/ pos=.*//'
    grep -E ' DAY [0-9]+->[0-9]+ ' "$b-nightbed.txt" | sed -E 's/^t=[0-9.]+ //; s/ travel=[0-9.]+s//'
    grep -E '^summary: ' "$b-nightbed.txt" | sed -E 's/ maxTravelSec=[0-9.]+//'
    grep -E '^summary ' "$b-rooster.txt" | sed -E 's/.*(crowsOutsideWindow=[0-9]+).*/rooster \1/'
    grep -E ' (crow in window|window [0-9]+ opens) ' "$b-rooster.txt" | awk '{split($3,hm,":"); h=hm[1]%12; if($4=="PM")h+=12; m=h*60+hm[2]; if(m<360||m>540) bad++} END{print "rooster labelsOutside6:00-9:00=" (bad+0)}'
  } > "$b.tiers"
  rs=$(grep -E '^summary ' "$b-rooster.txt" | sed -E 's/^summary //; s/ crowsOutsideWindow=[0-9]+//')
  echo "seed $s state-rng night-bed+rooster: $(wc -l < "$b.tiers") compared lines, md5 $(md5sum < "$b.tiers" | cut -c1-8), rooster $rs"
  if [ -z "$nref" ]; then nref="$b.tiers"; elif ! diff -q "$nref" "$b.tiers" > /dev/null; then echo "seed $s state-rng night-bed+rooster differs from first seed:"; diff "$nref" "$b.tiers" | head -20; rc=1; fi
done
echo "seed-sweep result: $([ $rc -eq 0 ] && echo seed-independent || echo SEED-DEPENDENT)"
exit $rc
