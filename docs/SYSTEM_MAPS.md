# System Maps

**Dated:** 2026-10-26

## World

- Homestead yard (upper farmland + sidewalk + courtyard) is the starting place.
- Meadow south of y=528.
- Portals / arches / DNA ladders lead to: Svarga, Naraka, Skill Grove, Combat Yard/Ring, Armour/Weapon Yard, Quarry, Sanctum, Market, Enchanting, Wilds, Floor 332, Tech Market, Medical, Biology, Library, Jyotisha, Mantra, Mansion.
- Visit Other Courtyard is marked offline.
- Spatial authority: pixel coordinates + TILE=8 grid for placement. Collision via tiles.ts / realmFeet.ts.

## Needs & Autonomy

Implemented in logic.ts. Needs drive behavior (cold → seek warmth, exhaustion → rest, etc.). Autonomy is a pipeline (scheduler → utility → plan → execute → interrupt + plain-language reason). Watcher can inspect. Exact starting values and full pipeline live in the vision docs; current alpha implements a subset.

## Farming

Three beds (west/center/east). Crops: tomato, cabbage, greens. Stages, watering, wilt, tilling. Scythe harvests, shovel tills, watering can pours (spends Floor).

## Animals

Cow, rooster, goat (pen), sow (trainable), black cat, plus NPCs (milkmaid, field hand, Xiang Su, reaper). Fed → ready products (milk, egg).

## Inventory & Equipment

28-slot pack with mass. Tools have Floor (durability). Wear slots. Nested containers. Coins, notes, repair kits.

## Magic

Nine casts only inside MAGIC_PLOT (courtyard). Hands-up animation.

## Time & Weather

DAY_SECONDS = 90. Clear more often than rain. Hour bell. Volume buses.

## Drawing

draw.ts paints the entire scene from state. Paint modules generate specific elements (gates, mosaic, etc.).

## Audio

Event-driven, not timer-driven. Mute must leave the game fully playable.

## Freshness

Any system change requires an update here in the same slice.


## 2026-11-11 — Creature memory and bonding (MEMORY-001)

Individual animals (cow, rooster, goat, sow) and the black cat carry persistent `CreatureMemory`. Bond rises only from repeated positive interactions (feed, train, pet). Visible effects: closer approach distance, remembered feeding hour, optional guard spot, tool reaction, mood echo. Birds remain transient for this slice; individual crow memory is the next candidate. Bonding is earned, never toggled. Hyper-realism check: yes — a specific animal behaves differently from its kind after consistent care.

## 2026-11-23 — Dream and vision layer (DREAM-001)

During sleep (night tub), ritual completion, or exhaustion, non-physical sequences occur. Deterministic per seed via selectDream. Content sourced strictly from portal cycle (loka return), occult sanctum (bees, chant, offerings), ritual focus staff, and creature memory. Impressions are symbolic (portal circle, milk pour, smoke path, staff roots, cat watch). Traces persist: spiritualDelta, rememberedSymbol, optional creatureEcho bond, waking message. Hyper-realism check: sequences feel like actual dream impressions, not UI markers; leave a readable waking consequence (remembered symbol or bond echo). Integration points in sleepNow and ritual effects pending full wiring.

## 2026-12-09 — Clock tier table (CLOCK-TIER-TABLE-001, Proposed, clock-tier-simulator)

Documents the clock as the code runs it on origin/main 63305bf. Docs only; no tuning changed. Note: the "DAY_SECONDS = 90" line under Time & Weather above names a constant (src/game/content.ts:44) that no source file reads; the live day pace is DAY_LEN (see DEF-CTS-DAYSECONDS-DOC-001).

- Day length: DAY_LEN = 960 real seconds for 6am to 10pm (src/game/content.ts:2507). hour = 6 + time * 16 (content.ts:2509). New game starts at time 0.08, 7:16 AM (content.ts:2639).
- Time advance: time += stepDt / DAY_LEN, capped at 0.999 (src/game/logic.ts:2396). Sleep or 4-hour skip rolls the day through rollDay (logic.ts:1862, rollDay at logic.ts:1880).
- Night: hour >= 20 (content.ts:2513-2514).

| Tier | Values and hour bounds | Source |
|---|---|---|
| Sky wash | dawn-amber hour < 8; dusk-violet 17 <= hour < 20; night-blue hour >= 20; none otherwise | src/game/draw.ts:2972-2978 |
| Bird pace | dawn hour < 9 (0.62); dusk 17 <= hour < 20 (0.8); day otherwise (1) | src/game/birdsong.ts:231 |
| Rooster | morning 6 <= hour < 9 and weather not storm; off otherwise | src/game/roostersound.ts:24-26 |
| Hour toll | mark = floor(floor(hour) / 6): 1 (6-11), 2 (12-17), 3 (18-22) | src/game/audio.ts:968-970 |
| Night flag | night hour >= 20; day otherwise | src/game/content.ts:2513-2514 |

Seed-7151 headless sim (sim/clock-tier-sim.ts, 2880 s): night onset at 763.25 / 1560.75 / 2358.25 s, wake at 6:48 AM after each roll; every tier value above was seen. Intended bedtime: UNKNOWN (DEF-CTS-NIGHTBED-DRIFT-001).
## 2026-12-10 — Dream and vision layer ownership reaffirmation (DREAM-002)

Ownership of the dream/vision layer locked after full four-location read (knowledge base: DRUIDI_BOT_CONTRACT.md, AGENTS.project.md vision pillars on occult depth/portal cycles/ritual focus, SYSTEM_MAPS, CONTENT_REGISTRY PORTAL-CYCLE-001; implementation: src/game/dreams.ts exact DREAM_DEFS and selectDream, logic.ts sleepNow/useTub/exhaust, mods/ ritual and realm defs; live https://xdruidi.grok.me ONE YARD runnable with no dream surface yet; Farm Life pack 16x16 PNG commercial-ok, no dream assets — use code particles/overlays). Dreams remain deterministic per GameState.rng, sourced only from existing ritual/realm defs (no invention). Wiring of selectDream into sleepNow, post-ritual grant, and exhaust() remains the next slice; traces must mutate life.spiritual or journal and CreatureMemory.bond on wake. Hyper-realism check: yes — impressions are personal symbolic sequences a person would dream, not quest markers; each leaves a waking trace (symbol, balance, bond echo).
