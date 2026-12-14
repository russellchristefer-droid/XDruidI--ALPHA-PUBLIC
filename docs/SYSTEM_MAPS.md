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

## 2026-12-10 — Dream and vision layer ownership reaffirmation (DREAM-002)

Ownership of the dream/vision layer locked after full four-location read (knowledge base: DRUIDI_BOT_CONTRACT.md, AGENTS.project.md vision pillars on occult depth/portal cycles/ritual focus, SYSTEM_MAPS, CONTENT_REGISTRY PORTAL-CYCLE-001; implementation: src/game/dreams.ts exact DREAM_DEFS and selectDream, logic.ts sleepNow/useTub/exhaust, mods/ ritual and realm defs; live https://xdruidi.grok.me ONE YARD runnable with no dream surface yet; Farm Life pack 16x16 PNG commercial-ok, no dream assets — use code particles/overlays). Dreams remain deterministic per GameState.rng, sourced only from existing ritual/realm defs (no invention). Wiring of selectDream into sleepNow, post-ritual grant, and exhaust() remains the next slice; traces must mutate life.spiritual or journal and CreatureMemory.bond on wake. Hyper-realism check: yes — impressions are personal symbolic sequences a person would dream, not quest markers; each leaves a waking trace (symbol, balance, bond echo).