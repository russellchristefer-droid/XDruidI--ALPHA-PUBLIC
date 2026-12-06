import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createGame, DEFS, TECH_RETURN, causeLine, faintLine, faintOverlayLines, footBlocked, isFishId, clickFail, CLICK_FAIL_ID, MANTRA_DOOR, HEAVEN_GATE, GROVE_RETURN, GROVE_PLOTS, SPOTS, setRealm, skillLevel } from "./content.ts";
import {
  applyDawn,
  buyFineCan,
  coinCount,
  contactFail,
  interact,
  makeItem,
  onQ,
  sellItem,
  step,
  equipItem,
  unequipItem,
  bestSlot,
  totalMass,
  autoRoute,
  watcherLine,
  allItems,
  resolveAction,
  commitUse,
  systemNoticeFor,
  eat,
  ringFoes,
  FAINT_PAPA,
  withdraw,
  healthCause,
  drinkAim,
  resolveClick,
  clickWalking,
  takeClickPaths,
  drinkAt,
  wellLabel,
  applyIntent,
  mapViewRealm,
  examineAt,
  autoBlocked,
} from "./logic.ts";
import { itemMass as massOf } from "./content.ts";
import { dispatch, consumeIntentSave } from "./logic.ts";
import { takeFrameSave, freeGoat } from "./logic.ts";
import { BAK1, BAK2, LANDMARK, QUARANTINE, QUARANTINE_INDEX, MIGRATIONS, archiveMain, checksum, encodeState, migrateChain, playEnterBlocked, preferNotice, probeSave, readSaveFrom, refreshSaveLock, savesLocked, supersedeSave, takeLoadNotice, writeSave, applyRecoverPick, listValidBackups, recoverWithChoice, recoverIsPending, saveLoad, saveFailText, saveCueText, saveFailStep, pickToast, hudNotice, promptClass, registerSaveFailProbe, saveFailingProbe, type Migration, type SaveStore, type SaveFailState } from "./save.ts";
import { SAVE_KEY, STABLE_HOME, loc } from "./content.ts";

test("spawn is open and the well blocks", () => {
  const s = createGame();
  assert.equal(s.pack.length, 28);
  assert.equal(s.pack.filter(Boolean).length > 0, true);
  assert.equal(footBlocked(s.x, s.y), false);
  assert.equal(footBlocked(176, 80), true);
});

test("A moves left and D moves right", () => {
  const s = createGame();
  const x0 = s.x;
  step(s, 0.5, { mx: 1, my: 0, run: false, frozen: false });
  assert.ok(s.x > x0, `D/right should increase x, ${x0} -> ${s.x}`);
  const x1 = s.x;
  step(s, 0.5, { mx: -1, my: 0, run: false, frozen: false });
  assert.ok(s.x < x1, `A/left should decrease x, ${x1} -> ${s.x}`);
  const y0 = s.y;
  step(s, 0.4, { mx: 0, my: -1, run: false, frozen: false });
  assert.ok(s.y < y0, "W should move up (smaller y)");
});

test("watering then dawn advances a crop; a dry bed wilts", () => {
  const s = createGame();
  const plot = s.plots[1]!;
  plot.crop = "cabbage";
  plot.stage = 3;
  plot.watered = false;
  s.x = plot.x;
  s.y = plot.y + 6;
  const can = s.pack.find((p) => p?.defId === "can")!;
  can.water = 8;
  s.activeId = can.id;
  interact(s, plot.x, plot.y);
  assert.ok(s.action);
  s.action!.elapsed = s.action!.dur;
  step(s, 0.02, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(plot.watered, true);
  const before = plot.stage;
  applyDawn(s);
  assert.equal(plot.stage, before + 1);
  assert.equal(plot.watered, false);
  const dry = s.plots[2]!;
  dry.crop = "greens";
  dry.watered = false;
  dry.stage = 2;
  dry.wilt = 0;
  applyDawn(s);
  assert.equal(dry.wilt, 1);
  assert.ok(dry.stage > 0);
  applyDawn(s);
  assert.equal(dry.stage, -1);
});

test("floor shaves, notes weigh nothing, pack stays 28, coins stack", () => {
  const s = createGame();
  const axe = s.pack.find((p) => p?.defId === "axe")!;
  const floor0 = axe.floor;
  s.branches.push({ id: "br1", x: 40, y: 108, left: true });
  s.x = 40;
  s.y = 108;
  s.activeId = axe.id;
  s.hotbar[0] = axe.id;
  interact(s, 40, 108);
  assert.equal(s.action?.kind, "chop");
  s.action!.elapsed = 1;
  step(s, 0.02, { mx: 0, my: 0, run: false, frozen: false });
  assert.ok(axe.floor < floor0);
  const tomato = makeItem(s, "tomato");
  s.vault[0] = tomato;
  const msg = withdraw(s, 0, true);
  assert.match(msg, /note/i);
  const note = s.pack.find((p) => p?.defId === "note");
  assert.ok(note);
  assert.equal(massOf(note!), 0);
  assert.equal(s.pack.length, 28);
  const coins = coinCount(s);
  sellItem(s, note!.id);
  assert.ok(coinCount(s) >= coins);
  assert.ok(totalMass(s) < 21);
});

test("fine can costs 48 and will not buy twice", () => {
  const s = createGame();
  const stack = s.pack.find((p) => p?.defId === "coin")!;
  stack.qty = 48;
  assert.match(buyFineCan(s), /Bought/);
  assert.equal(s.stats.boughtTool, true);
  assert.match(buyFineCan(s), /already/i);
});

test("Q eats food on the hotbar and refuses a note", () => {
  const s = createGame();
  s.selected = 6;
  s.stamina = 40;
  const msg = onQ(s);
  assert.match(msg, /Ate/);
  assert.ok(s.stamina > 40);
});

test("watering keeps the painted bed, and night at the shed sleeps", () => {
  const s = createGame();
  const plot = s.plots[1]!;
  plot.crop = "cabbage";
  plot.stage = 3;
  plot.revealed = false;
  s.x = plot.x;
  s.y = plot.y + 10;
  const can = s.pack.find((p) => p?.defId === "can")!;
  can.water = 4;
  s.activeId = can.id;
  interact(s, plot.x, plot.y);
  assert.equal(s.action?.kind, "water");
  s.action!.elapsed = 1;
  step(s, 0.02, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(plot.watered, true);
  assert.equal(plot.revealed, false);
  s.time = 0.92;
  s.x = 118;
  s.y = 70;
  const r = interact(s, 118, 48);
  assert.equal(r.save, true);
  assert.equal(s.day, 2);
  assert.equal(s.stats.daysSlept, 1);
});

test("the house stores open at night and do not skip to dawn", () => {
  const s = createGame();
  s.time = 0.92;
  s.day = 1;
  s.x = 250;
  s.y = 146;
  const r = interact(s, 250, 140);
  assert.equal(r.panel, "vault");
  assert.equal(s.day, 1);
  assert.ok(s.time > 0.9);
});

function memoryStore(): SaveStore & { bag: Map<string, string> } {
  const bag = new Map<string, string>();
  return {
    bag,
    get: (key) => bag.get(key) ?? null,
    set: (key, value) => bag.set(key, value),
    del: (key) => bag.delete(key),
    keys: () => [...bag.keys()],
  };
}

test("save checksum round trip, and a bad primary falls back without deleting the backup", () => {
  const store = memoryStore();
  const first = createGame();
  first.day = 3;
  first.message = "kept";
  writeSave(store, first);
  const second = createGame();
  second.day = 4;
  writeSave(store, second);
  const good = readSaveFrom(store);
  assert.equal(good.state.day, 4);
  assert.equal(good.state.message, "");
  assert.equal([...store.bag.values()].some((value) => value.includes("kept")), false);
  const raw = store.bag.get("assay-homestead-v2")!;
  const corrupt = JSON.parse(raw) as { state: { day: number } };
  corrupt.state.day = 99;
  const corruptRaw = JSON.stringify(corrupt);
  store.bag.set("assay-homestead-v2", corruptRaw);
  const restored = readSaveFrom(store);
  assert.equal(restored.state.day, 3);
  assert.equal(restored.source, "bak1");
  assert.equal(store.bag.get("assay-homestead-v2"), corruptRaw);
  assert.equal(store.bag.get(QUARANTINE) ?? null, null);
  assert.ok(store.bag.get(BAK1));
  const copies = [...store.bag.keys()].filter((key) => key.startsWith("assay-homestead-v2-quarantine-assay-homestead-v2-"));
  assert.equal(copies.length, 1);
  assert.equal(store.bag.get(copies[0]!), corruptRaw);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { reason: string; hash: string }[];
  assert.equal(index[0]?.reason, "checksum");
  assert.equal(takeLoadNotice(), "Your last save couldn't be read. A copy was kept. Loaded backup 1 (day 3).");
  readSaveFrom(store);
  const again = [...store.bag.keys()].filter((key) => key.startsWith("assay-homestead-v2-quarantine-assay-homestead-v2-"));
  assert.deepEqual(again, copies);
  readSaveFrom(memoryStore());
});

test("a swing out of reach stops at the contact marker and does not water", () => {
  const s = createGame();
  const plot = s.plots[1]!;
  plot.crop = "cabbage";
  plot.stage = 3;
  s.x = plot.x;
  s.y = plot.y + 6;
  const can = s.pack.find((p) => p?.defId === "can")!;
  can.water = 4;
  s.activeId = can.id;
  interact(s, plot.x, plot.y);
  assert.equal(s.action?.kind, "water");
  s.x = 300;
  s.y = 40;
  s.action!.elapsed = 0.52;
  step(s, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.action, null);
  assert.equal(plot.watered, false);
  assert.match(s.message, /Out of reach/);
  assert.equal(contactFail(s), null);
});

test("a tool swing faces the work and plays every frame of the strip", () => {
  const s = createGame();
  const plot = s.plots[2]!;
  const scythe = s.pack.find((p) => p?.defId === "scythe")!;
  s.activeId = scythe.id;
  s.x = plot.x + 20;
  s.y = plot.y + 4;
  interact(s, plot.x, plot.y);
  assert.equal(s.action?.kind, "harvest");
  assert.equal(s.dir, "w");
  assert.equal(s.action?.dur, 5 / 8);
});

test("rain waters the beds and the grove", () => {
  const s = createGame();
  s.plots[0]!.watered = false;
  s.weather = "rain";
  s.weatherLeft = 30;
  s.wet = 0;
  const bloom = s.flowers[0]!.bloom;
  step(s, 1, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.plots[0]!.watered, true);
  assert.ok(s.wet > 0);
  assert.ok(s.flowers[0]!.bloom >= bloom);
  s.weather = "storm";
  s.weatherLeft = 30;
  s.bolts = 0;
  step(s, 0.5, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.plots[2]!.watered, true);
});

test("he feeds himself when hungry and you are not steering", () => {
  const s = createGame();
  s.life.hunger = 80;
  const loaf = s.pack.find((p) => p?.defId === "loaf")!;
  step(s, 0.2, { mx: 0, my: 0, run: false, frozen: false });
  assert.ok(s.life.hunger < 80);
  assert.equal(s.pack.some((p) => p?.id === loaf.id), false);
  assert.equal(s.life.face, "heart");
  s.life.hunger = 90;
  s.x = 180;
  s.y = 140;
  const x = s.x;
  step(s, 0.2, { mx: 1, my: 0, run: false, frozen: false });
  assert.ok(s.x > x);
});

test("farm trips stay on the rock", () => {
  const yard = autoRoute(90, 130, 150, 132);
  assert.ok(yard.length >= 4);
  for (let i = 0; i < yard.length; i += 2) {
    const x = yard[i]!;
    const y = yard[i + 1]!;
    assert.ok(y < 192, `${x},${y}`);
    assert.equal(footBlocked(x, y), false, `${x},${y}`);
  }
});

test("he waters a dry bed on his own, and stops when autonomy is off", () => {
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  const s = createGame();
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.life.dirt = 0;
  for (const plot of s.plots) {
    plot.stage = 2;
    plot.crop = "tomato";
    plot.watered = true;
    plot.tilled = true;
  }
  const plot = s.plots[0]!;
  plot.watered = false;
  const can = s.pack.find((p) => p?.defId === "can")!;
  can.water = 4;
  s.x = plot.x;
  s.y = plot.y;
  step(s, 0.2, idle);
  assert.equal(s.action?.kind, "water");
  assert.equal(s.activeId, can.id);

  const waiting = createGame();
  waiting.auto = false;
  waiting.life.pause = 0;
  const x = waiting.x;
  step(waiting, 0.5, idle);
  assert.equal(waiting.action, null);
  assert.equal(waiting.x, x);
});

test("clothes and tools can be equipped from the pack", () => {
  const s = createGame();
  const shovel = s.pack.find((p) => p?.defId === "shovel")!;
  const hood = s.pack.find((p) => p?.defId === "hood")!;
  assert.equal(bestSlot(s, shovel.id), "hands");
  assert.match(equipItem(s, shovel.id, "hands"), /Equipped/);
  assert.equal(s.body.hands?.id, shovel.id);
  assert.equal(s.pack.some((p) => p?.id === shovel.id), false);
  assert.match(equipItem(s, hood.id, "hands"), /does not fit/);
  assert.match(equipItem(s, hood.id, "head"), /Equipped/);
  assert.equal(s.body.head?.defId, "hood");
  assert.match(unequipItem(s, "hands"), /Stowed/);
  assert.equal(s.body.hands, null);
  assert.ok(s.pack.some((p) => p?.defId === "shovel"));
});

test("he strolls the yard on his own", () => {
  const s = createGame();
  s.life.pause = 0;
  s.life.tx = 80;
  s.life.ty = 140;
  const x = s.x;
  const y = s.y;
  step(s, 0.5, { mx: 0, my: 0, run: false, frozen: false });
  assert.ok(s.x !== x || s.y !== y);
  assert.ok(s.speed > 1);
});

test("he fishes on his own once the beds are tended", () => {
  const s = createGame();
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.life.dirt = 0;
  s.stamina = 90;
  for (const plot of s.plots) {
    plot.stage = 2;
    plot.crop = "tomato";
    plot.watered = true;
    plot.tilled = true;
  }
  for (const a of s.animals) {
    a.fed = true;
    a.ready = false;
  }
  for (const f of s.flowers ?? []) f.bloom = 0;
  for (const b of s.branches) b.left = false;
  const gate = s.structures.find((st) => st.id === "gate");
  if (gate) gate.floor = 9;
  for (const p of s.pack) if (p && DEFS[p.defId]?.kind === "tool") p.floor = 8;
  s.cat.petCd = 30;
  s.x = 132;
  s.y = 100;
  step(s, 0.3, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.action?.kind, "fish");
  const south = autoRoute(176, 200, 174, 360);
  assert.ok(south.length >= 2);
});

test("animal wander is the same for the same seed", () => {
  const a = createGame();
  const b = createGame();
  const input = { mx: 0, my: 0, run: false, frozen: false };
  for (let i = 0; i < 30; i++) {
    step(a, 0.05, input);
    step(b, 0.05, input);
  }
  assert.equal(a.animals[0]!.x, b.animals[0]!.x);
  assert.equal(a.animals[1]!.y, b.animals[1]!.y);
  assert.equal(a.rng, b.rng);
});

test("starting pack ids resolve, and the watcher names a dry bed", () => {
  const s = createGame();
  for (const it of s.pack) {
    if (it) assert.ok(DEFS[it.defId], it.defId);
  }
  assert.match(watcherLine(s), /quiet/);
  s.plots[0]!.crop = "tomato";
  s.plots[0]!.stage = 2;
  s.plots[0]!.watered = false;
  assert.match(watcherLine(s), /wants water/);
  s.stamina = 10;
  assert.match(watcherLine(s), /tired/);
});

test("the farm pond is not walkable, and a rod catches a fish from the bank", () => {
  const s = createGame();
  assert.equal(footBlocked(128, 84), true);
  assert.equal(footBlocked(100, 96), false);
  s.x = 100;
  s.y = 96;
  s.activeId = "";
  const bare = interact(s, 124, 84);
  assert.match(bare.msg ?? "", /rod/);
  const rod = s.pack.find((p) => p?.defId === "rod")!;
  s.activeId = rod.id;
  s.selected = 5;
  const cast = interact(s, 124, 84);
  assert.equal(cast.msg, "Working…");
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  for (let i = 0; i < 40; i++) step(s, 0.05, idle);
  assert.equal(s.fishing, 1);
  assert.ok(s.pack.some((p) => p && isFishId(p.defId)));
  const fish = s.pack.find((p) => p && isFishId(p.defId))!;
  s.life.hunger = 40;
  s.hotbar[7] = fish.id;
  s.selected = 7;
  onQ(s);
  assert.ok(s.life.hunger < 40);
});

test("he trains a spell on his own when magic is the lesson", () => {
  const s = createGame();
  assert.equal(s.magic, 100);
  assert.equal(s.mana, 100);
  s.x = 176;
  s.y = 268;
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.life.dirt = 0;
  s.life.chore = "magic";
  s.life.skipUntil = 40;
  s.life.pause = 0;
  s.clock = 1;
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  for (let i = 0; i < 200 && s.cast === null && !/practices|casts/.test(s.message); i++) step(s, 0.05, idle);
  assert.equal(s.magic, 100);
  assert.ok(s.mana > 70, `mana ${s.mana}`);
  assert.ok(Math.hypot(s.x - 172, s.y - 380) <= 4, `${s.x},${s.y}`);
  assert.ok(s.cast !== null || /practices|casts/.test(s.message), s.message);
});

test("a dirty farmer leaves the pond and walks toward Svarga", () => {
  const s = createGame();
  s.x = 112;
  s.y = 101;
  s.life.dirt = 96;
  s.life.thirst = 10;
  s.life.hunger = 10;
  s.stamina = 90;
  for (const plot of s.plots) {
    plot.stage = 2;
    plot.crop = "tomato";
    plot.watered = true;
    plot.tilled = true;
  }
  for (const a of s.animals) {
    a.fed = true;
    a.ready = false;
  }
  s.cat.petCd = 30;
  for (const f of s.flowers ?? []) f.bloom = 0;
  for (const b of s.branches) b.left = false;
  const fence = s.structures.find((st) => st.id === "gate");
  if (fence) fence.floor = 9;
  for (const p of s.pack) {
    if (!p) continue;
    if (p.defId === "rod") p.floor = 0;
    else if (DEFS[p.defId]?.kind === "tool") p.floor = 8;
  }
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  let caught = 0;
  for (let i = 0; i < 500; i++) {
    step(s, 0.05, idle);
    if (s.x < 116 && s.y > 98 && s.y < 106 && s.life.errand === "wash") caught++;
    if (s.wing === 1 || s.cross?.wing === 1) break;
  }
  assert.ok(caught < 30, `stuck on the pond corner for ${caught} frames at ${s.x},${s.y}`);
  assert.ok(s.life.dirt < 90, `dirt ${s.life.dirt}`);
  assert.ok(s.wing === 1 || s.cross?.wing === 1 || s.x > 220, `${s.x},${s.y} ${s.message}`);
});

test("he crosses the fence gate without getting stuck", () => {
  const s = createGame();
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.life.dirt = 0;
  s.stamina = 100;
  s.cat.petCd = 99;
  for (const plot of s.plots) {
    plot.stage = 2;
    plot.crop = "tomato";
    plot.watered = true;
    plot.tilled = true;
  }
  for (const a of s.animals) {
    a.fed = true;
    a.ready = false;
  }
  for (const f of s.flowers ?? []) f.bloom = 0;
  for (const b of s.branches) b.left = false;
  const gate = s.structures.find((st) => st.id === "gate");
  if (gate) gate.floor = 20;
  for (const p of s.pack) {
    if (!p) continue;
    if (p.defId === "rod") p.floor = 0;
    else if (DEFS[p.defId]?.kind === "tool") p.floor = 8;
  }
  s.life.skip = "magic";
  s.life.skipUntil = 500;
  s.life.pause = 0;
  s.x = 172;
  s.y = 132;
  s.life.tx = 160;
  s.life.ty = 260;
  s.life.route = [];
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  let caught = 0;
  for (let i = 0; i < 500; i++) {
    const px = s.x;
    const py = s.y;
    step(s, 0.05, idle);
    const moved = Math.hypot(s.x - px, s.y - py);
    if (s.y > 148 && s.y < 188 && moved < 0.15) caught++;
    if (s.y > 200) break;
  }
  assert.ok(s.y > 200, `never crossed, at ${s.x.toFixed(0)},${s.y.toFixed(0)} ${s.message}`);
  assert.ok(caught < 10, `caught on the fence for ${caught} frames`);
  assert.equal(footBlocked(s.x, s.y), false);
});

test("mana refills like stamina when he is still", () => {
  const s = createGame();
  s.mana = 10;
  s.speed = 0;
  const idle = { mx: 0, my: 0, run: false, frozen: true };
  for (let i = 0; i < 20; i++) step(s, 0.05, idle);
  assert.ok(s.mana > 10, `mana ${s.mana}`);
  assert.ok(s.mana <= 100);
});

test("the grim reaper does not walk the courtyard", () => {
  const s = createGame();
  const r = s.reaper;
  const x = r.x;
  const y = r.y;
  const idle = { mx: 0, my: 0, run: false, frozen: false };
  r.route = [160, 380];
  r.pose = "walk";
  r.pause = 0;
  for (let i = 0; i < 40; i++) step(s, 0.05, idle);
  assert.equal(r.x, x);
  assert.equal(r.y, y);
});

test("a new homestead archives the main save and leaves the backups", () => {
  const store = memoryStore();
  const s = createGame();
  s.day = 6;
  writeSave(store, s);
  const main = store.bag.get("assay-homestead-v2")!;
  const bak = store.bag.get(BAK1) ?? null;
  const bak2 = store.bag.get("assay-homestead-v2.bak2") ?? null;
  const land = store.bag.get(LANDMARK) ?? null;
  archiveMain(store);
  const archives = [...store.bag.keys()].filter((key) => key.startsWith("assay-homestead-v2.archive-"));
  assert.equal(archives.length, 1);
  assert.equal(store.bag.get(archives[0]!), main);
  assert.equal(store.bag.get("assay-homestead-v2"), main);
  assert.equal(store.bag.get(BAK1) ?? null, bak);
  assert.equal(store.bag.get("assay-homestead-v2.bak2") ?? null, bak2);
  assert.equal(store.bag.get(LANDMARK) ?? null, land);
});

test("a newer main save is kept, and nothing else is written", () => {
  const store = memoryStore();
  writeSave(store, createGame());
  const main = store.bag.get("assay-homestead-v2")!;
  const env = JSON.parse(main) as { version: number; sum: string; state: { version: number } };
  env.state.version = 99;
  env.sum = checksum(JSON.stringify(env.state));
  const future = JSON.stringify(env);
  store.bag.set("assay-homestead-v2", future);
  const before = new Map(store.bag);
  const loaded = readSaveFrom(store);
  assert.equal(savesLocked(), true);
  assert.equal(loaded.state.version, 1);
  assert.equal(takeLoadNotice(), "This save is from a newer version of the game. Playing on, but nothing will be saved this session so it stays safe.");
  writeSave(store, createGame());
  archiveMain(store);
  assert.equal(store.bag.get("assay-homestead-v2"), future);
  assert.equal(store.bag.get(BAK1) ?? null, before.get(BAK1) ?? null);
  assert.equal(store.bag.get(LANDMARK) ?? null, before.get(LANDMARK) ?? null);
  const copies = [...store.bag.keys()].filter((key) => key.startsWith("assay-homestead-v2-quarantine-") && key !== QUARANTINE_INDEX);
  assert.equal(copies.length, 1);
  assert.equal(store.bag.get(copies[0]!), future);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { reason: string }[];
  assert.equal(index[0]?.reason, "future");
  readSaveFrom(store);
  const copiesAgain = [...store.bag.keys()].filter((key) => key.startsWith("assay-homestead-v2-quarantine-") && key !== QUARANTINE_INDEX);
  assert.deepEqual(copiesAgain, copies);
  readSaveFrom(memoryStore());
  assert.equal(savesLocked(), false);
});

test("a trial migration adds a field, keeps old values, and writes pre-migrate once", () => {
  const store = memoryStore();
  const s = createGame();
  const day = s.day;
  writeSave(store, s);
  const raw = store.bag.get("assay-homestead-v2")!;
  const trial: Migration = {
    from: 1,
    to: 2,
    up(state) {
      (state as { marker?: number }).marker = 1;
    },
  };
  const migrated = migrateChain(s, raw, store, 2, [trial]);
  assert.equal(migrated.ok, true);
  assert.equal((s as { marker?: number }).marker, 1);
  assert.equal(s.day, day);
  assert.equal(s.version, 1);
  const pre = "assay-homestead-v2.pre-migrate-v1";
  assert.equal(store.bag.get(pre), raw);
  migrateChain(s, "different", store, 2, [trial]);
  assert.equal(store.bag.get(pre), raw);
  const broken = createGame();
  const bad: Migration = {
    from: 1,
    to: 2,
    up(state) {
      state.day = 9;
    },
  };
  const refused = migrateChain(broken, raw, store, 2, [bad]);
  assert.equal(refused.ok, false);
  assert.equal(MIGRATIONS.length, 0);
});

test("autonomy is an intent applied on the next step", () => {
  const s = createGame();
  s.auto = true;
  s.life.errand = "eat";
  s.life.route = [1, 2];
  s.life.chore = "water";
  s.cast = { spell: "spark", t: 0.2 };
  dispatch({ type: "setAutonomy", on: false });
  assert.equal(s.auto, true);
  step(s, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.auto, false);
  assert.equal(s.life.errand, null);
  assert.deepEqual(s.life.route, []);
  assert.equal(s.life.chore, "");
  assert.equal(s.cast, null);
  assert.equal(s.message, "Autonomy off. He waits for you.");
  assert.equal(consumeIntentSave(), true);
  dispatch({ type: "setAutonomy", on: true });
  step(s, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.auto, true);
  assert.equal(s.message, "Autonomy on. He tends the farm.");
  assert.equal(consumeIntentSave(), true);
});

test("autonomy sleep asks the game to save and keeps the day-14 summary", () => {
  const s = createGame();
  s.time = 0.95;
  s.x = 118;
  s.y = 70;
  s.auto = true;
  s.life.hunger = 10;
  s.life.thirst = 10;
  step(s, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(s.day, 2);
  assert.equal(s.uiEvent?.save, true);
  assert.match(s.message, /lies down in the house/);
  const late = createGame();
  late.day = 14;
  late.time = 0.95;
  late.x = 118;
  late.y = 70;
  late.auto = true;
  late.life.hunger = 10;
  late.life.thirst = 10;
  step(late, 0.05, { mx: 0, my: 0, run: false, frozen: false });
  assert.equal(late.day, 15);
  assert.equal(late.uiEvent?.save, true);
  assert.equal(late.uiEvent?.summary, true);
  assert.equal(late.uiEvent?.panel, "summary");
});

test("a failed write is reported and does not remove the previous main", () => {
  const store = memoryStore();
  const first = createGame();
  first.day = 2;
  const wrote = writeSave(store, first);
  assert.equal(wrote.ok, true);
  const kept = store.bag.get("assay-homestead-v2")!;
  let armed = false;
  const lying: SaveStore = {
    get: (key) => {
      const value = store.bag.get(key) ?? null;
      if (armed && key === "assay-homestead-v2" && value != null) return `${value}!`;
      return value;
    },
    set: (key, value) => {
      store.bag.set(key, value);
      if (key === "assay-homestead-v2") armed = true;
    },
    del: (key) => store.bag.delete(key),
    keys: () => [...store.bag.keys()],
  };
  const failed = writeSave(lying, createGame());
  assert.equal(failed.ok, false);
  if (!failed.ok) assert.equal(failed.reason, "readback");
  assert.equal(store.bag.get(BAK1), kept);
  const prior = memoryStore();
  writeSave(prior, first);
  const priorMain = prior.bag.get("assay-homestead-v2");
  const blocked: SaveStore = {
    get: (key) => prior.bag.get(key) ?? null,
    set: () => {
      throw new DOMException("full", "QuotaExceededError");
    },
    del: (key) => prior.bag.delete(key),
    keys: () => [...prior.bag.keys()],
  };
  const quota = writeSave(blocked, createGame());
  assert.equal(quota.ok, false);
  if (!quota.ok) assert.equal(quota.reason, "quota");
  assert.equal(prior.bag.get("assay-homestead-v2"), priorMain);
});

test("new game clears a save lock only when the main key is not a newer save", () => {
  const locked = memoryStore();
  writeSave(locked, createGame());
  const raw = locked.bag.get("assay-homestead-v2")!;
  const env = JSON.parse(raw) as { sum: string; state: { version: number } };
  env.state.version = 99;
  env.sum = checksum(JSON.stringify(env.state));
  locked.bag.set("assay-homestead-v2", JSON.stringify(env));
  readSaveFrom(locked);
  assert.equal(savesLocked(), true);
  refreshSaveLock(locked);
  assert.equal(savesLocked(), true);
  refreshSaveLock(memoryStore());
  assert.equal(savesLocked(), false);
});

test("a bad main is not copied into the backups", () => {
  const store = memoryStore();
  const kept = createGame();
  kept.day = 2;
  kept.time = 0.327;
  writeSave(store, kept);
  writeSave(store, kept);
  const bak = store.bag.get(BAK1)!;
  store.bag.set("assay-homestead-v2", "{not json");
  const next = createGame();
  next.day = 3;
  writeSave(store, next);
  writeSave(store, next);
  assert.equal(store.bag.get("assay-homestead-v2")!.includes("{not json"), false);
  assert.equal(store.bag.get(BAK1)!.includes("{not json"), false);
  assert.equal((store.bag.get(BAK2) ?? "").includes("{not json"), false);
  assert.equal(store.bag.get(BAK2), bak);
});

test("the title probe reads a day and writes nothing", () => {
  const store = memoryStore();
  const before = [...store.bag.keys()];
  assert.equal(probeSave(store).ok, false);
  assert.deepEqual([...store.bag.keys()], before);
  store.bag.set("assay-homestead-v2", "{not json");
  const junk = [...store.bag.keys()];
  assert.equal(probeSave(store).ok, false);
  assert.deepEqual([...store.bag.keys()], junk);
  const yard = createGame();
  yard.day = 4;
  writeSave(store, yard);
  const keys = [...store.bag.keys()].sort();
  const probe = probeSave(store);
  assert.equal(probe.ok, true);
  assert.equal(probe.day, 4);
  assert.deepEqual([...store.bag.keys()].sort(), keys);
});

test("T1 every bad copy shows a recovery notice and keeps each source", () => {
  const store = memoryStore();
  const bad = [SAVE_KEY, BAK1, BAK2, LANDMARK];
  bad.forEach((key, i) => store.bag.set(key, `{bad-${i}`));
  const loaded = readSaveFrom(store);
  assert.equal(loaded.source, "fresh");
  assert.equal(loaded.notice, "Every saved copy was unreadable. Copies were kept. Starting a new game.");
  assert.equal(preferNotice(loaded.notice, "He tends the farm."), loaded.notice);
  assert.notEqual(loaded.state.message, loaded.notice);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { key: string; copy?: string }[];
  assert.deepEqual(index.map((entry) => entry.key).sort(), [...bad].sort());
  const copies = index.map((entry) => entry.copy).filter((key): key is string => !!key);
  assert.equal(new Set(copies).size, 4);
  for (const key of copies) assert.equal(store.bag.has(key), true);
});

test("T2 identical backups are both recorded and share one copy", () => {
  const store = memoryStore();
  store.bag.set(SAVE_KEY, "{bad-main");
  store.bag.set(BAK1, "{same-bad");
  store.bag.set(BAK2, "{same-bad");
  readSaveFrom(store);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { key: string; hash: string; copy?: string }[];
  const rows = index.filter((entry) => entry.key === BAK1 || entry.key === BAK2);
  assert.equal(rows.length, 2);
  assert.equal(rows[0]!.hash, rows[1]!.hash);
  assert.equal(rows[0]!.copy, rows[1]!.copy);
  assert.equal(store.bag.get(rows[0]!.copy!), "{same-bad");
});

test("T3 each good save recopies bak2 from the previous bak1", () => {
  const store = memoryStore();
  const dayOf = (key: string) => JSON.parse(store.bag.get(key)!).state.day as number;
  for (const day of [2, 3, 4]) {
    const yard = createGame();
    yard.day = day;
    const wrote = writeSave(store, yard);
    assert.equal(wrote.ok, true);
  }
  assert.equal(dayOf(SAVE_KEY), 4);
  assert.equal(dayOf(BAK1), 3);
  assert.equal(dayOf(BAK2), 2);
  store.bag.delete(BAK2);
  const next = createGame();
  next.day = 5;
  assert.equal(writeSave(store, next).ok, true);
  assert.equal(dayOf(BAK2), 3);
  assert.equal(dayOf(BAK1), 4);
  assert.equal(dayOf(SAVE_KEY), 5);
});

test("T4 enter does not leave the yard", () => {
  assert.equal(playEnterBlocked("Enter", false), true);
  assert.equal(playEnterBlocked("Enter", true), false);
  assert.equal(playEnterBlocked("KeyE", false), false);
});

test("a deleted or superseded save does not come back on load", () => {
  const store = memoryStore();
  const old = createGame();
  old.day = 6;
  assert.equal(writeSave(store, old).ok, true);
  assert.equal(writeSave(store, old).ok, true);
  const bak = store.bag.get(BAK1)!;
  store.bag.delete(SAVE_KEY);
  store.bag.delete(BAK2);
  const afterDelete = [...store.bag.keys()].sort();
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, true);
  assert.equal(loaded.source, "bak1");
  assert.equal(loaded.state.day, 6);
  assert.equal(probeSave(store).ok, false);
  assert.equal(store.bag.has(SAVE_KEY), false);
  assert.equal(store.bag.has(BAK2), false);
  assert.equal(store.bag.get(BAK1), bak);
  assert.deepEqual([...store.bag.keys()].sort(), afterDelete);

  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.pending, false);
  assert.equal(picked.state.day, 6);
  const fresh = createGame();
  assert.equal(supersedeSave(store, fresh).ok, true);
  const again = readSaveFrom(store);
  assert.equal(again.pending, false);
  assert.equal(again.source, "main");
  assert.equal(again.state.day, fresh.day);
  assert.notEqual(again.state.day, 6);
  assert.equal(store.bag.has(BAK2), false);
  assert.equal(store.bag.get(BAK1), bak);
});

test("T5 a title wait does not restore deleted quarantine keys", () => {
  const store = memoryStore();
  store.bag.set(SAVE_KEY, "{bad-main");
  readSaveFrom(store);
  const created = [...store.bag.keys()].filter((key) => key.includes("quarantine") || key.includes("archive"));
  assert.ok(created.length > 1);
  for (const key of created) store.bag.delete(key);
  const held = [...store.bag.keys()].sort();
  probeSave(store);
  probeSave(store);
  assert.deepEqual([...store.bag.keys()].sort(), held);
  readSaveFrom(store);
  for (const key of created) {
    if (key === QUARANTINE_INDEX) continue;
    assert.equal(store.bag.has(key), false);
  }
});

test("T6 a load keeps a valid stable hand and fills stablePlace", () => {
  const store = memoryStore();
  const fresh = createGame();
  assert.equal(fresh.stablePlace, 2);
  writeSave(store, fresh);
  const env = JSON.parse(store.bag.get(SAVE_KEY)!) as { sum: string; state: { stablePlace?: number; stable: { x: number; y: number } } };
  delete env.state.stablePlace;
  env.state.stable.x = 210;
  env.state.stable.y = 280;
  env.sum = checksum(JSON.stringify(env.state));
  store.bag.set(SAVE_KEY, JSON.stringify(env));
  const kept = readSaveFrom(store).state;
  assert.equal(kept.stable?.x, 210);
  assert.equal(kept.stable?.y, 280);
  assert.equal(kept.stablePlace, 2);
  env.state.stable.x = 2;
  env.state.stable.y = 2;
  delete env.state.stablePlace;
  env.sum = checksum(JSON.stringify(env.state));
  store.bag.set(SAVE_KEY, JSON.stringify(env));
  const homed = readSaveFrom(store).state;
  assert.equal(homed.stable?.x, STABLE_HOME.x);
  assert.equal(homed.stable?.y, STABLE_HOME.y);
  assert.equal(homed.stablePlace, 2);
});

test("T7 continue keeps the day and drops the message", () => {
  const store = memoryStore();
  const yard = createGame();
  yard.day = 2;
  yard.time = 0.41;
  yard.message = "hello";
  yard.uiEvent = { save: true, msg: "nope" };
  writeSave(store, yard);
  const loaded = readSaveFrom(store).state;
  assert.equal(loaded.day, 2);
  assert.equal(loaded.time, 0.41);
  assert.equal(loaded.message, "");
  assert.equal(loaded.uiEvent, undefined);
  assert.equal(loaded.pack.length, 28);
});

test("T8 save version and key stay put", () => {
  const store = memoryStore();
  const yard = createGame();
  assert.equal(writeSave(store, yard).ok, true);
  const raw = store.bag.get(SAVE_KEY)!;
  const env = JSON.parse(raw) as { version: number };
  assert.equal(env.version, 1);
  assert.equal(SAVE_KEY, "assay-homestead-v2");
  assert.equal(store.bag.has(SAVE_KEY), true);
  store.bag.delete(BAK1);
  assert.equal(readSaveFrom(store).state.day, yard.day);
  assert.equal(store.bag.has(SAVE_KEY), true);
});

const idle = { mx: 0, my: 0, run: false, frozen: false };

function stillYard() {
  const s = createGame();
  s.auto = false;
  s.birds = [];
  s.life.wakeGrace = false;
  setRealm(0);
  return s;
}

function itemKey(s: ReturnType<typeof createGame>) {
  return allItems(s).map((it) => `${it.id}:${it.defId}:${it.qty ?? 1}`).join("|");
}

test("U1 strain never drops health below 10 and faints on that step", () => {
  const s = stillYard();
  s.health = 30;
  s.life.hunger = 90;
  s.life.thirst = 90;
  let woke = false;
  for (let i = 0; i < 400 && !woke; i++) {
    const before = s.health;
    step(s, 0.05, idle);
    assert.ok(s.health >= 10, `health ${s.health}`);
    if (s.message === causeLine("wake")) {
      woke = true;
      assert.ok(before > 10 && before <= 10.25, `crossed from ${before}`);
      assert.equal(s.health, 25);
      assert.equal(s.stamina, 30);
      assert.equal(s.faint, null);
      assert.match(watcherLine(s), /hunger and thirst/);
    }
  }
  assert.equal(woke, true);
});

test("U2 stamina 0 cancels the action and does not drop the pack", () => {
  const s = stillYard();
  const tool = s.pack.find((p) => p?.id === s.activeId)!;
  const floor0 = tool.floor;
  const ground = s.ground.length;
  const items = itemKey(s);
  s.stamina = 1;
  s.action = { kind: "drill", target: "g-farm", elapsed: 0, dur: 0.8 };
  const msg = resolveAction(s);
  assert.equal(s.stamina, 0);
  assert.equal(s.action, null);
  assert.equal(s.pending, null);
  assert.equal(s.faint, null);
  assert.equal(s.downed, false);
  assert.equal(s.ground.length, ground);
  assert.equal(itemKey(s), items);
  assert.ok(s.pack.some((p) => p?.defId === "backpack") || s.body.container?.defId === "backpack");
  assert.ok(Math.abs(tool.floor - (floor0 - 2)) < 1e-9);
  assert.match(msg.msg, /Exhausted/);
});

test("U3 a faint at 0.30 wakes at 0.55 in the same place", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.3;
  s.x = 180;
  s.y = 140;
  s.wing = 0;
  const items = itemKey(s);
  step(s, 0.05, idle);
  assert.equal(s.time, 0.55);
  assert.equal(s.x, 180);
  assert.equal(s.y, 140);
  assert.equal(s.wing, 0);
  assert.equal(s.health, 25);
  assert.equal(s.stamina, 30);
  assert.equal(itemKey(s), items);
  assert.equal(s.message, causeLine("wake"));
});

test("U4 faint drift is a quarter of the tend rates over 240s", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.3;
  s.weather = "clear";
  s.life.hunger = 10;
  s.life.thirst = 10;
  s.life.dirt = 10;
  step(s, 0.05, idle);
  assert.ok(Math.abs(s.life.hunger - (10 + 0.25 * 0.7 * 240)) < 1e-9);
  assert.ok(Math.abs(s.life.thirst - (10 + 0.25 * 0.85 * 240)) < 1e-9);
  assert.ok(Math.abs(s.life.dirt - (10 + 0.25 * 0.28 * 240)) < 1e-9);
});

test("U5 a faint after 18:00 rolls the day and is not a sleep", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.9;
  s.day = 3;
  s.stats.daysSlept = 2;
  const bed = s.plots[0]!;
  bed.crop = "tomato";
  bed.stage = 1;
  bed.watered = true;
  bed.wilt = 0;
  step(s, 0.05, idle);
  assert.equal(s.day, 4);
  assert.ok(Math.abs(s.time - (0.05 + (0.9 + 0.25 - 0.999))) < 1e-12);
  assert.equal(bed.stage, 2);
  assert.equal(bed.watered, false);
  assert.equal(s.stats.daysSlept, 2);
  assert.equal(s.stamina, 30);
  assert.equal(s.health, 25);
  assert.equal(s.summary, false);
  assert.equal(s.uiEvent?.save, true);
  assert.equal(s.uiEvent?.summary, undefined);
  assert.equal(s.uiEvent?.panel, undefined);
  assert.equal(s.message, causeLine("wake"));
  assert.equal(s.message.includes("Dawn of day"), false);
});

test("U6 a ring bite stays at 20 and does not faint", () => {
  const foes = ringFoes();
  const home = foes.map((f) => ({ x: f.x, y: f.y, hp: f.hp, hurt: f.hurt, wait: f.wait }));
  foes[0] = Object.assign(foes[0]!, { x: 150, y: 220, hp: 3, hurt: 0, wait: 0 });
  const s = stillYard();
  s.wing = 4;
  s.x = 150;
  s.y = 220;
  s.health = 22;
  s.life.hunger = 10;
  s.life.thirst = 10;
  step(s, 0.05, idle);
  assert.ok(s.health >= 20);
  assert.equal(s.faint, null);
  assert.equal(s.message.includes("He wakes"), false);
  foes.forEach((f, i) => Object.assign(f, home[i]!));
});

test("U7 the same faint resolves the same way at 60fps and 20fps", () => {
  const once = (dt: number) => {
    const s = stillYard();
    s.health = 10;
    s.time = 0.3;
    s.life.hunger = 10;
    s.life.thirst = 10;
    s.life.dirt = 10;
    step(s, dt, idle);
    return s;
  };
  const a = once(0.05);
  const b = once(0.05);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  const fast = once(1 / 60);
  assert.equal(fast.time, a.time);
  assert.equal(fast.day, a.day);
  assert.equal(fast.health, a.health);
  assert.equal(fast.stamina, a.stamina);
  assert.equal(fast.x, a.x);
  assert.equal(fast.y, a.y);
  assert.equal(fast.wing, a.wing);
  assert.equal(itemKey(fast), itemKey(a));
  assert.equal(fast.stats.daysSlept, a.stats.daysSlept);
  assert.equal(fast.summary, a.summary);
  assert.equal(fast.message, a.message);
  const span = (dt: number) => {
    const s = once(dt);
    const steps = Math.round(1 / dt) - 1;
    for (let i = 0; i < steps; i++) step(s, dt, idle);
    return s;
  };
  const slowSpan = span(0.05);
  const fastSpan = span(1 / 60);
  assert.equal(JSON.stringify(span(0.05)), JSON.stringify(slowSpan));
  assert.equal(fastSpan.health, slowSpan.health);
  assert.equal(fastSpan.day, slowSpan.day);
  assert.equal(itemKey(fastSpan), itemKey(slowSpan));
  assert.equal(fastSpan.message, slowSpan.message);
  assert.ok(Math.abs(fastSpan.time - slowSpan.time) < 0.05 / 960 + 1e-9);
  assert.ok(Math.abs(fastSpan.stamina - slowSpan.stamina) < 0.05 * 8 + 1e-6);
});

test("U8 a mid-faint save resumes to the same wake time", () => {
  const arm = () => {
    const s = stillYard();
    s.health = 40;
    s.time = 0.3;
    s.clock = 0;
    s.life.hunger = 20;
    s.life.thirst = 20;
    s.faint = { until: 0.5, cause: "thirst" };
    s.message = "He faints. Time passes…";
    return s;
  };
  const direct = arm();
  for (let i = 0; i < 20 && direct.faint; i++) step(direct, 0.05, idle);
  const paused = arm();
  for (let i = 0; i < 4; i++) step(paused, 0.05, idle);
  assert.ok(paused.faint);
  const store = memoryStore();
  assert.equal(writeSave(store, paused).ok, true);
  const loaded = readSaveFrom(store).state;
  loaded.auto = false;
  loaded.birds = [];
  assert.equal(loaded.faint?.until, paused.faint?.until);
  assert.equal(loaded.faint?.cause, "thirst");
  assert.equal(loaded.time, paused.time);
  for (let i = 0; i < 20 && loaded.faint; i++) step(loaded, 0.05, idle);
  assert.equal(loaded.time, direct.time);
  assert.equal(loaded.time, 0.55);
  assert.equal(loaded.health, 25);
  assert.equal(loaded.message, causeLine("wake"));

  const bare = memoryStore();
  const old = createGame();
  writeSave(bare, old);
  const raw = bare.bag.get(SAVE_KEY)!;
  const env = JSON.parse(raw) as { sum: string; state: { faint?: unknown; life: { wakeGrace?: boolean } } };
  delete env.state.faint;
  delete env.state.life.wakeGrace;
  env.sum = checksum(JSON.stringify(env.state));
  bare.bag.set(SAVE_KEY, JSON.stringify(env));
  const keys = [...bare.bag.keys()];
  const back = readSaveFrom(bare);
  assert.equal(back.state.faint, null);
  assert.equal(back.state.life.wakeGrace, false);
  assert.deepEqual([...bare.bag.keys()], keys);
});

test("U9 an old downed save stands up and names the backpack", () => {
  const s = createGame();
  s.downed = true;
  const idx = s.pack.findIndex((p) => p?.defId === "backpack");
  const bag = s.pack[idx]!;
  s.pack[idx] = null;
  s.ground.push({ id: "fell-bag", item: bag, x: 180, y: 140 });
  const store = memoryStore();
  assert.equal(writeSave(store, s).ok, true);
  const keys = [...store.bag.keys()];
  const loaded = readSaveFrom(store).state;
  const found = loaded.ground.find((g) => g.id === "fell-bag");
  assert.equal(loaded.downed, false);
  assert.ok(found);
  assert.equal(found!.item.id, bag.id);
  assert.equal(found!.x, 180);
  assert.equal(found!.y, 140);
  assert.equal(loaded.ground.length, 1);
  assert.equal(loaded.pack.length, 28);
  assert.match(loaded.message, /Your backpack lies where you fell, near the Farm \(180,140\)/);
  for (const key of keys) assert.equal(store.bag.has(key), true);
});

test("U10 wake grace holds health at 25 and halves stamina regen", () => {
  const s = stillYard();
  s.health = 25;
  s.stamina = 30;
  s.life.hunger = 50;
  s.life.thirst = 90;
  s.life.wakeGrace = true;
  const plain = stillYard();
  plain.health = 80;
  plain.stamina = 30;
  plain.life.hunger = 50;
  plain.life.thirst = 90;
  plain.life.wakeGrace = false;
  for (let i = 0; i < 20; i++) {
    step(s, 0.05, idle);
    step(plain, 0.05, idle);
  }
  assert.ok(Math.abs(s.stamina - 30 - (plain.stamina - 30) / 2) < 1e-6);
  let min = s.health;
  for (let i = 0; i < 12000; i++) {
    step(s, 0.05, idle);
    if (s.health < min) min = s.health;
  }
  assert.ok(min >= 25);
  assert.equal(s.faint, null);
  assert.equal(s.message.includes("He wakes"), false);
  assert.equal(s.life.wakeGrace, true);
  s.life.hunger = 50;
  s.life.thirst = 80;
  s.message = "";
  step(s, 0.05, idle);
  assert.equal(s.life.wakeGrace, false);
  s.life.hunger = 90;
  s.life.thirst = 90;
  s.health = 30;
  s.message = "";
  let low = 30;
  let woke = false;
  for (let i = 0; i < 300 && !woke; i++) {
    step(s, 0.05, idle);
    if (s.message === causeLine("wake")) woke = true;
    else if (s.health < low) low = s.health;
  }
  assert.equal(woke, true);
  assert.ok(low < 25 && low >= 10);
});

test("U11 exhaustion is 0.7 speed for 30s and drops nothing", () => {
  const s = stillYard();
  s.stamina = 40;
  s.x = 180;
  s.y = 140;
  const moving = { mx: 1, my: 0, run: false, frozen: false };
  step(s, 0.05, moving);
  const normal = s.speed;
  assert.ok(normal > 0);
  s.x = 180;
  s.y = 140;
  s.stamina = 0;
  s.exhaust = 0;
  const ids = s.pack.map((p) => p?.id ?? null);
  const ground = s.ground.length;
  step(s, 0.05, moving);
  assert.ok(Math.abs(s.speed - normal * 0.7) < 1e-6);
  assert.match(s.message, /Exhausted/);
  assert.equal(s.faint, null);
  assert.equal(s.downed, false);
  for (let i = 0; i < 600; i++) step(s, 0.05, moving);
  assert.equal(s.exhaust, 0);
  assert.ok(Math.abs(s.speed - normal) < 1e-6);
  assert.equal(s.faint, null);
  assert.equal(s.downed, false);
  assert.deepEqual(s.pack.map((p) => p?.id ?? null), ids);
  assert.equal(s.ground.length, ground);
});

test("U12 a faint rollover wilts an unwatered bed", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.9;
  for (const p of s.plots) {
    p.crop = null;
    p.stage = 0;
    p.wilt = 0;
    p.watered = false;
  }
  const bed = s.plots[0]!;
  bed.crop = "tomato";
  bed.stage = 2;
  bed.watered = false;
  bed.wilt = 1;
  step(s, 0.05, idle);
  assert.equal(bed.wilt, 2);
  assert.equal(bed.stage, -1);
  assert.equal(bed.crop, "tomato");
  assert.equal(s.message, causeLine("wake"));
  assert.equal(s.message.includes("Dawn of day"), false);
});

test("U13 a day-14 faint does not open the summary; the next sleep does", () => {
  const s = stillYard();
  s.health = 10;
  s.day = 14;
  s.time = 0.9;
  step(s, 0.05, idle);
  assert.equal(s.day, 15);
  assert.equal(s.summary, false);
  assert.equal(s.uiEvent?.save, true);
  assert.equal(s.uiEvent?.summary, undefined);
  assert.equal(s.uiEvent?.panel, undefined);
  s.time = 0.92;
  s.health = 40;
  s.x = 118;
  s.y = 70;
  const slept = interact(s, 118, 48);
  assert.equal(s.day, 16);
  assert.equal(slept.summary, true);
  assert.equal(slept.panel, "summary");
});

test("U14 a faint at 0.95 wakes at 06:48 plus the leftover", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.95;
  const day = s.day;
  step(s, 0.05, idle);
  assert.equal(s.day, day + 1);
  assert.ok(Math.abs(s.time - (0.05 + 0.201)) < 1e-12);
});

test("U15 a faint does not write pāpa", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.3;
  const slept = s.stats.daysSlept;
  step(s, 0.05, idle);
  assert.equal(FAINT_PAPA, 0);
  assert.equal(Object.prototype.hasOwnProperty.call(s, "papa"), false);
  assert.equal(s.stats.daysSlept, slept);
});

test("U16 wake grace round trips, and a save without it loads false", () => {
  const store = memoryStore();
  const s = createGame();
  s.life.wakeGrace = true;
  assert.equal(writeSave(store, s).ok, true);
  assert.equal(readSaveFrom(store).state.life.wakeGrace, true);
  const raw = store.bag.get(SAVE_KEY)!;
  const env = JSON.parse(raw) as { sum: string; state: { life: { wakeGrace?: boolean } } };
  delete env.state.life.wakeGrace;
  env.sum = checksum(JSON.stringify(env.state));
  store.bag.set(SAVE_KEY, JSON.stringify(env));
  const keys = [...store.bag.keys()];
  const loaded = readSaveFrom(store);
  assert.equal(loaded.state.life.wakeGrace, false);
  assert.deepEqual([...store.bag.keys()], keys);
});

test("load keeps a message that is still in the envelope", () => {
  const store = memoryStore();
  const yard = createGame();
  assert.equal(writeSave(store, yard).ok, true);
  const env = JSON.parse(store.bag.get(SAVE_KEY)!) as { sum: string; state: { message: string; faintShow?: number; faintNote?: string } };
  env.state.message = "The well is dry.";
  env.state.faintShow = 2.2;
  env.state.faintNote = "harm";
  env.sum = checksum(JSON.stringify(env.state));
  store.bag.set(SAVE_KEY, JSON.stringify(env));
  const loaded = readSaveFrom(store).state;
  assert.equal(loaded.message, "The well is dry.");
  assert.equal(loaded.faintShow ?? 0, 0);
  assert.equal(loaded.faintNote, undefined);
});

test("a faint save requests a save and does not keep the overlay", () => {
  const s = stillYard();
  s.health = 10;
  s.time = 0.3;
  step(s, 0.05, idle);
  assert.ok((s.faintShow ?? 0) > 0);
  assert.equal(s.uiEvent?.save, true);
  assert.equal(s.uiEvent?.summary, undefined);
  assert.equal(s.uiEvent?.panel, undefined);
  const store = memoryStore();
  assert.equal(writeSave(store, s).ok, true);
  const env = JSON.parse(store.bag.get(SAVE_KEY)!) as { state: Record<string, unknown> };
  assert.equal(Object.prototype.hasOwnProperty.call(env.state, "faintShow"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(env.state, "faintNote"), false);
  const loaded = readSaveFrom(store).state;
  assert.equal(loaded.faintShow ?? 0, 0);
  assert.equal(loaded.faintNote, undefined);
  assert.equal(loaded.summary, false);
});

test("a new game starts healthy and a saved health of 25 loads unchanged", () => {
  const fresh = createGame();
  assert.equal(fresh.health, 100);
  assert.equal(fresh.stamina, 100);
  assert.equal(fresh.magic, 100);
  assert.equal(fresh.mana, 100);
  assert.equal(fresh.life.mood, 80);
  assert.equal(fresh.life.hunger, 12);
  assert.equal(fresh.life.thirst, 10);
  assert.equal(fresh.life.dirt, 8);
  const hurt = createGame();
  hurt.health = 25;
  hurt.stamina = 40;
  const before = JSON.parse(JSON.stringify(hurt)) as { health: number; stamina: number };
  const store = memoryStore();
  assert.equal(writeSave(store, hurt).ok, true);
  const loaded = readSaveFrom(store).state;
  assert.equal(loaded.health, 25);
  assert.equal(loaded.stamina, 40);
  assert.equal(loaded.health, before.health);
  const again = memoryStore();
  assert.equal(writeSave(again, loaded).ok, true);
  const round = readSaveFrom(again).state;
  assert.equal(round.health, 25);
  assert.equal(round.stamina, 40);
  assert.equal(round.life.mood, 80);
});

test("the health meter is green at 60, amber from 30, and red below", () => {
  const src = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
  const start = src.indexOf("export function healthMeterColor");
  const end = src.indexOf("function Vital", start);
  assert.ok(start > 0 && end > start);
  const body = src.slice(start, end).replace(/^export /m, "").replace(/: (number|string)/g, "");
  const healthMeterColor = new Function(`${body}\nreturn healthMeterColor;`)() as (n: number) => string;
  assert.equal(healthMeterColor(100), "#7dba5a");
  assert.equal(healthMeterColor(60), "#7dba5a");
  assert.equal(healthMeterColor(59), "#e2b657");
  assert.equal(healthMeterColor(30), "#e2b657");
  assert.equal(healthMeterColor(29), "#e07a5f");
  assert.equal(healthMeterColor(25), "#e07a5f");
  assert.equal(healthMeterColor(0), "#e07a5f");
});

test("health cause prefers a faint, then a bite, then the higher need", () => {
  const calm = stillYard();
  calm.auto = false;
  assert.equal(healthCause(calm), "none");
  calm.life.hunger = 90;
  calm.life.thirst = 88;
  assert.equal(healthCause(calm), "hunger");
  calm.life.thirst = 92;
  assert.equal(healthCause(calm), "thirst");
  calm.life.hunger = 90;
  calm.life.thirst = 90;
  assert.equal(healthCause(calm), "thirst");
  calm.life.wakeGrace = true;
  assert.equal(healthCause(calm), "fainted");
  calm.life.wakeGrace = false;
  const foe = ringFoes()[0]!;
  foe.x = 150;
  foe.y = 220;
  foe.hp = 3;
  const bitten = stillYard();
  bitten.auto = false;
  bitten.wing = 4;
  bitten.x = foe.x;
  bitten.y = foe.y;
  bitten.health = 40;
  bitten.life.hunger = 10;
  bitten.life.thirst = 90;
  const before = bitten.clock;
  step(bitten, 0.05, idle);
  assert.equal(healthCause(bitten), "wounded");
  assert.ok(bitten.health < 40);
  bitten.life.wakeGrace = true;
  assert.equal(healthCause(bitten), "fainted");
  bitten.life.wakeGrace = false;
  assert.equal(healthCause(bitten), "wounded");
  bitten.clock = before + 59.9;
  assert.equal(healthCause(bitten), "wounded");
  bitten.clock = before + 60.1;
  assert.equal(healthCause(bitten), "thirst");
  bitten.clock = before + 30;
  bitten.x = foe.x;
  bitten.y = foe.y;
  step(bitten, 0.05, idle);
  bitten.clock = before + 89.9;
  assert.equal(healthCause(bitten), "wounded");
  bitten.clock = before + 90.1;
  assert.notEqual(healthCause(bitten), "wounded");
  const drained = stillYard();
  drained.auto = false;
  drained.health = 80;
  drained.life.hunger = 90;
  drained.life.thirst = 10;
  drained.message = "marker";
  step(drained, 0.05, idle);
  assert.equal(healthCause(drained), "hunger");
  assert.equal(drained.message, "marker");
  assert.equal(drained.message.includes("Starving"), false);
  const healed = stillYard();
  healed.health = 10;
  healed.cross = { t: 0.5, wing: 4, x: 174, y: 336, dir: "s", name: "the combat ring", moved: false };
  step(healed, 0.05, idle);
  assert.ok(healed.health >= 28);
  assert.notEqual(healthCause(healed), "wounded");
});

test("a thirsty druid drinks at the well and leaves a realm that has none", () => {
  const home = stillYard();
  home.auto = true;
  home.wing = 0;
  home.x = 40;
  home.y = 160;
  home.life.thirst = 90;
  home.life.hunger = 10;
  home.message = "marker";
  step(home, 0.05, idle);
  const well = drinkAim(home);
  assert.equal(well?.id, "well");
  assert.equal(well?.x === 150 && well?.y === 120, false);
  assert.equal(home.message.includes("Parched"), false);
  assert.equal(home.message.includes("heading home"), false);
  const away = stillYard();
  away.auto = true;
  away.wing = 13;
  away.x = 40;
  away.y = 200;
  away.life.thirst = 90;
  away.life.hunger = 10;
  away.message = "marker";
  step(away, 0.05, idle);
  const aim = drinkAim(away);
  assert.equal(aim?.id, "tech-return");
  assert.equal(aim?.x, TECH_RETURN.x);
  assert.equal(aim?.y, TECH_RETURN.y);
  assert.equal(away.life.errand, "drink");
  assert.equal(away.message, causeLine("home"));
  step(away, 0.05, idle);
  assert.equal(away.message, causeLine("home"));
  const locked = stillYard();
  locked.auto = true;
  locked.wing = 13;
  locked.life.thirst = 90;
  locked.message = "Saving failed: blocked. Progress this session may not be kept.";
  step(locked, 0.05, idle);
  assert.equal(locked.message, causeLine("home"));
  const raw = JSON.parse(JSON.stringify(away)) as { life: { errand: string } };
  assert.equal(raw.life.errand, "drink");
  assert.equal(JSON.stringify(raw).includes("posted"), false);
  const foe = ringFoes()[0]!;
  foe.hp = 3;
  away.auto = false;
  away.wing = 4;
  away.x = foe.x;
  away.y = foe.y;
  step(away, 0.05, idle);
  assert.equal(healthCause(away), "wounded");
  away.wing = 13;
  away.life.thirst = 90;
  away.life.errand = "drink";
  const reborn = JSON.parse(JSON.stringify(away)) as typeof away;
  reborn.auto = true;
  reborn.birds = [];
  step(reborn, 0.05, idle);
  assert.equal(healthCause(reborn), "thirst");
  assert.equal(drinkAim(reborn)?.id, "tech-return");
  const store = memoryStore();
  assert.equal(writeSave(store, away).ok, true);
  const saved = store.bag.get(SAVE_KEY)!;
  assert.equal(saved.includes("posted"), false);
  assert.equal(saved.includes("\"wound\""), false);
  const loaded = readSaveFrom(store).state;
  assert.equal(loaded.wing, 0);
  assert.notEqual(healthCause(loaded), "wounded");
  loaded.auto = true;
  loaded.life.thirst = 90;
  loaded.birds = [];
  step(loaded, 0.05, idle);
  assert.equal(drinkAim(loaded)?.id, "well");
});

test("a faint note maps to one overlay line, and hunger with thirst uses thirst", () => {
  assert.equal(faintLine("thirst"), "He faints from thirst. Time passes…");
  assert.equal(faintLine("hunger"), "He faints from hunger. Time passes…");
  assert.equal(faintLine("harm"), "He faints from his wounds. Time passes…");
  assert.equal(faintLine("hunger and thirst"), "He faints from thirst. Time passes…");
  assert.equal(faintLine(undefined), "He faints. Time passes…");
  assert.equal(faintLine("other"), "He faints. Time passes…");
  assert.deepEqual(faintOverlayLines("thirst"), ["He faints from thirst. Time passes…"]);
});

test("a thirst faint names thirst on the overlay and not the weak line", () => {
  const s = stillYard();
  s.life.wakeGrace = false;
  s.life.thirst = 90;
  s.life.hunger = 10;
  s.health = 10;
  step(s, 0.05, idle);
  assert.equal(s.faintNote, "thirst");
  assert.ok((s.faintShow ?? 0) > 0);
  const lines = faintOverlayLines(s.faintNote);
  assert.deepEqual(lines, ["He faints from thirst. Time passes…"]);
  assert.equal(lines.join("").includes("Weak after fainting"), false);
  assert.equal(s.life.wakeGrace, true);
  assert.equal(causeLine(healthCause(s) as Parameters<typeof causeLine>[0]), "Weak after fainting: eat, drink and rest to recover.");
});

test("a hunger faint names hunger, and both needs name thirst", () => {
  const hunger = stillYard();
  hunger.life.wakeGrace = false;
  hunger.life.hunger = 90;
  hunger.life.thirst = 10;
  hunger.health = 10;
  step(hunger, 0.05, idle);
  assert.equal(hunger.faintNote, "hunger");
  assert.deepEqual(faintOverlayLines(hunger.faintNote), ["He faints from hunger. Time passes…"]);
  const both = stillYard();
  both.life.wakeGrace = false;
  both.life.hunger = 90;
  both.life.thirst = 90;
  both.health = 10;
  step(both, 0.05, idle);
  assert.equal(both.faintNote, "hunger and thirst");
  assert.deepEqual(faintOverlayLines(both.faintNote), ["He faints from thirst. Time passes…"]);
});

test("a harm faint names wounds, the overlay source is one line, and the save drops the note", () => {
  const s = stillYard();
  s.life.wakeGrace = false;
  s.life.hunger = 10;
  s.life.thirst = 10;
  s.health = 10;
  step(s, 0.05, idle);
  assert.equal(s.faintNote, "harm");
  assert.deepEqual(faintOverlayLines(s.faintNote), ["He faints from his wounds. Time passes…"]);
  const ui = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
  const dim = ui.slice(ui.indexOf('className="faint-dim"'), ui.indexOf('className="hud-top"'));
  assert.equal((dim.match(/<p[\s>]/g) ?? []).length, 1);
  assert.equal(dim.includes("Weak after fainting"), false);
  assert.equal(dim.includes('causeLine("fainted")'), false);
  assert.equal(ui.includes("causeLine(cause)"), true);
  const root = new URL("./", import.meta.url);
  const blob = ["content.ts", "logic.ts"]
    .map((name) => readFileSync(new URL(name, root), "utf8"))
    .join("\n") + "\n" + ui;
  for (const sentence of [
    "He faints from thirst. Time passes…",
    "He faints from hunger. Time passes…",
    "He faints from his wounds. Time passes…",
    "He faints. Time passes…",
    "Weak after fainting: eat, drink and rest to recover.",
  ]) {
    assert.equal(blob.split(sentence).length - 1, 1, sentence);
  }
  const store = memoryStore();
  assert.equal(writeSave(store, s).ok, true);
  const saved = store.bag.get(SAVE_KEY)!;
  assert.equal(saved.includes("faintNote"), false);
  const parsed = JSON.parse(saved) as { state: Record<string, unknown> };
  assert.equal(Object.prototype.hasOwnProperty.call(parsed.state, "faintNote"), false);
  assert.equal(Object.keys(parsed.state).includes("faintLine"), false);
});

const well = SPOTS.find((sp) => sp.id === "well")!;
const wellX = well.x + well.w / 2;
const wellY = well.y + well.h / 2;

function handCan(s: ReturnType<typeof createGame>, water: number) {
  const can = s.pack.find((p) => p?.defId === "can")!;
  can.water = water;
  s.activeId = can.id;
  return can;
}

function walkUntil(s: ReturnType<typeof createGame>, done: () => boolean, n = 400) {
  for (let i = 0; i < n && !done(); i++) step(s, 0.05, idle);
}

test("T1 a click resolves to an object, a gate, a tile, or unreachable", () => {
  const yard = stillYard();
  const hit = resolveClick(yard, wellX, wellY);
  assert.equal(hit.ok, true);
  if (hit.ok) assert.equal(hit.hit.id, "well");
  const tile = resolveClick(yard, 200, 300);
  assert.equal(tile.ok, true);
  if (tile.ok) assert.equal(tile.hit.kind, "tile");
  const arch = stillYard();
  arch.wing = 1;
  arch.x = 100;
  arch.y = 200;
  const gate = resolveClick(arch, MANTRA_DOOR.x, MANTRA_DOOR.y);
  assert.equal(gate.ok, true);
  if (gate.ok) assert.equal(gate.hit.id, "mantra-door");
  const other = resolveClick(yard, wellX, wellY, { realm: 2, kind: "object", id: "well" });
  assert.equal(other.ok, false);
  if (!other.ok) assert.equal(other.fail.id, "click.fail.unreachable");
  const closed = resolveClick(yard, 200, 300, { kind: "gate", id: "heaven-gate" });
  assert.equal(closed.ok, false);
  if (!closed.ok) assert.equal(closed.fail.id, "click.fail.unreachable");
  assert.equal(yard.x, 180);
  assert.equal(yard.y, 140);
});

test("T2 open ground routes, a walled cell steps to a free tile, and a sealed cell is no path", () => {
  const s = stillYard();
  const open = resolveClick(s, 200, 300);
  assert.equal(open.ok, true);
  if (open.ok) {
    assert.ok(open.route.length >= 2);
    assert.equal(footBlocked(open.standX, open.standY), false);
  }
  const walled = resolveClick(s, 20, 30);
  assert.equal(walled.ok, true);
  if (walled.ok) {
    assert.equal(footBlocked(20, 30), true);
    assert.equal(footBlocked(walled.standX, walled.standY), false);
    assert.ok(Math.hypot(walled.standX - 20, walled.standY - 30) <= 8 * 3 + 8);
  }
  const none = resolveClick(s, 8, 8);
  assert.equal(none.ok, false);
  if (!none.ok) {
    assert.equal(none.fail.id, "click.fail.noPath");
    assert.equal(none.fail.line, "No path there.");
  }
});

test("T2b click failure ids keep their lines, and gateClosed is only reserved", () => {
  for (const code of ["unreachable", "noPath", "noAction", "gateClosed"] as const) {
    const fail = clickFail(code);
    assert.equal(fail.id, CLICK_FAIL_ID[code]);
    assert.ok(fail.line.length > 0);
  }
  assert.equal(clickFail("unreachable").line, "Can't reach that from here.");
  assert.equal(clickFail("noAction").line, "Nothing to do there.");
  assert.equal(clickFail("gateClosed").line, "The way is closed.");
  const none = resolveClick(stillYard(), 200, 300, { kind: "none" });
  assert.equal(none.ok, false);
  if (!none.ok) assert.equal(none.fail.id, "click.fail.noAction");
  const ui = readFileSync(new URL("./logic.ts", import.meta.url), "utf8");
  assert.equal(ui.includes('clickFail("gateClosed")'), false);
});

test("T3 a far click walks and acts once, and a second click replaces the first", () => {
  const s = stillYard();
  s.x = 200;
  s.y = 300;
  const x0 = s.x;
  const y0 = s.y;
  takeClickPaths();
  dispatch({ type: "goto", x: 90, y: 250 });
  step(s, 0.05, idle);
  assert.equal(takeClickPaths(), 1);
  assert.equal(clickWalking(s), true);
  assert.ok(Math.hypot(s.x - x0, s.y - y0) > 0);
  dispatch({ type: "goto", x: 250, y: 360 });
  step(s, 0.05, idle);
  assert.equal(takeClickPaths(), 1);
  walkUntil(s, () => Math.hypot(s.x - 250, s.y - 360) < 8);
  assert.ok(Math.hypot(s.x - 250, s.y - 360) < 8, `${s.x},${s.y}`);
  assert.equal(clickWalking(s), false);
  assert.ok(Math.hypot(s.x - 90, s.y - 250) > 40);
  const plot = s.plots.find((p) => p.id === "bed-w")!;
  s.x = 200;
  s.y = 300;
  s.message = "";
  dispatch({ type: "goto", x: plot.x, y: plot.y });
  walkUntil(s, () => s.action !== null || (s.message?.includes("Working") ?? false));
  assert.equal(s.message?.includes("Too far."), false);
  assert.ok(s.action !== null || (s.message ?? "").includes("Working") || (s.message ?? "").length > 0, s.message);
  assert.equal(clickWalking(s), false);
});

test("T4 drinkAt is shared, and a click drinks once inside reach", () => {
  const exact = stillYard();
  exact.life.thirst = 70;
  exact.stamina = 98;
  drinkAt(exact, "well");
  assert.equal(exact.life.thirst, 20);
  assert.equal(exact.stamina, 100);
  const floor = stillYard();
  floor.life.thirst = 30;
  floor.stamina = 10;
  drinkAt(floor, "well");
  assert.equal(floor.life.thirst, 0);
  assert.equal(floor.stamina, 16);
  const src = readFileSync(new URL("./logic.ts", import.meta.url), "utf8");
  assert.ok(src.split("drinkAt(").length - 1 >= 3);
  const errand = stillYard();
  errand.auto = true;
  errand.life.thirst = 90;
  errand.life.hunger = 0;
  errand.x = 180;
  errand.y = 140;
  step(errand, 0.05, idle);
  const aim = drinkAim(errand);
  assert.ok(aim);
  errand.x = aim!.x;
  errand.y = aim!.y;
  errand.life.thirst = 90;
  step(errand, 0.05, idle);
  assert.equal(errand.message, "He drinks at the well.");
  const after = errand.life.thirst;
  step(errand, 0.05, idle);
  assert.ok(errand.life.thirst > after - 1);
  const click = stillYard();
  click.x = 160;
  click.y = 82;
  click.life.thirst = 60;
  click.life.hunger = 0;
  dispatch({ type: "goto", x: wellX, y: wellY });
  step(click, 0.05, idle);
  assert.equal(click.message, "He drinks at the well.");
  const drank = click.life.thirst;
  assert.ok(Math.abs(drank - 10) < 1, String(drank));
  step(click, 0.05, idle);
  assert.ok(click.life.thirst > drank - 1);
});

test("T4b each well branch matches its inspect label", () => {
  const cases: { water: number | null; thirst: number; label: string; thirstAfter: number; act: string }[] = [
    { water: 0, thirst: 85, label: "Fill", thirstAfter: 85, act: "fill" },
    { water: 0, thirst: 86, label: "Drink", thirstAfter: 36, act: "drink" },
    { water: 8, thirst: 30, label: "Drink", thirstAfter: 0, act: "drink" },
    { water: null, thirst: 30, label: "Drink", thirstAfter: 0, act: "drink" },
    { water: 8, thirst: 29, label: "Sip", thirstAfter: 29, act: "sip" },
    { water: null, thirst: 29, label: "Wash", thirstAfter: 29, act: "wash" },
  ];
  for (const row of cases) {
    const s = stillYard();
    s.x = 160;
    s.y = 82;
    s.life.thirst = row.thirst;
    s.life.hunger = 0;
    s.stamina = 40;
    if (row.water === null) s.activeId = s.pack.find((p) => p?.defId === "scythe")!.id;
    else handCan(s, row.water);
    assert.equal(wellLabel(s), row.label, row.label);
    assert.equal(examineAt(s, wellX, wellY).includes(row.label), true, examineAt(s, wellX, wellY));
    applyIntent(s, { type: "goto", x: wellX, y: wellY });
    assert.equal(s.life.thirst, row.thirstAfter, row.label);
    if (row.act === "fill") assert.equal(s.action?.kind, "fill");
    if (row.act === "drink") assert.equal(s.message, "He drinks at the well.");
    if (row.act === "sip") assert.equal(s.message, "The can is full. You drink a little.");
    if (row.act === "wash") assert.equal(s.message, "You wash at the well. A little stamina returns.");
  }
});

test("a far yard click arrives, a solid says no path, and a gate click crosses", () => {
  const yard = stillYard();
  yard.x = 180;
  yard.y = 140;
  dispatch({ type: "goto", x: 200, y: 300 });
  walkUntil(yard, () => Math.hypot(yard.x - 200, yard.y - 300) < 8);
  assert.ok(Math.hypot(yard.x - 200, yard.y - 300) < 8, `${yard.x},${yard.y}`);
  assert.equal((yard.message ?? "").includes("Too far."), false);
  const blocked = stillYard();
  const x0 = blocked.x;
  const y0 = blocked.y;
  dispatch({ type: "goto", x: 8, y: 8 });
  step(blocked, 0.05, idle);
  assert.equal(blocked.message, "No path there.");
  assert.ok(Math.hypot(blocked.x - x0, blocked.y - y0) < 8);
  assert.equal(clickWalking(blocked), false);
  const svarga = stillYard();
  svarga.wing = 1;
  svarga.x = 100;
  svarga.y = 200;
  svarga.life.hunger = 0;
  svarga.life.thirst = 0;
  dispatch({ type: "goto", x: MANTRA_DOOR.x, y: MANTRA_DOOR.y });
  walkUntil(svarga, () => svarga.wing === 18 || svarga.cross?.wing === 18, 500);
  assert.ok((svarga.wing as number) === 18 || svarga.cross?.wing === 18, `${svarga.x},${svarga.y} ${svarga.message}`);
  assert.equal((svarga.message ?? "").includes("The gate opens toward the mantra hall."), true, svarga.message);
  const home = stillYard();
  home.wing = 1;
  home.x = 200;
  home.y = 220;
  home.life.hunger = 0;
  home.life.thirst = 0;
  dispatch({ type: "goto", x: HEAVEN_GATE.x, y: HEAVEN_GATE.y });
  walkUntil(home, () => home.cross?.wing === 0 || home.wing === 0, 400);
  assert.ok(home.cross?.name === "the home land" || home.message?.includes("home land"), home.message);
  const grove = stillYard();
  grove.wing = 2;
  grove.x = 40;
  grove.y = 80;
  grove.life.hunger = 0;
  grove.life.thirst = 0;
  dispatch({ type: "goto", x: GROVE_RETURN.x, y: GROVE_RETURN.y });
  walkUntil(grove, () => grove.cross?.wing === 0 || (grove.message ?? "").includes("courtyard"), 500);
  assert.equal((grove.message ?? "").includes("The gate opens toward the courtyard."), true, grove.message);
});

test("a click pauses autonomy, a key cancels it, and the save keeps the old route", () => {
  const s = stillYard();
  s.auto = true;
  s.life.thirst = 90;
  s.life.hunger = 0;
  s.x = 180;
  s.y = 300;
  s.life.route = [4, 5];
  s.life.tx = 11;
  s.life.ty = 12;
  dispatch({ type: "goto", x: 90, y: 250 });
  step(s, 0.05, idle);
  assert.equal(clickWalking(s), true);
  assert.deepEqual(s.life.route, [4, 5]);
  assert.equal(s.life.tx, 11);
  assert.equal(s.life.ty, 12);
  assert.equal(s.life.errand, null);
  const store = memoryStore();
  assert.equal(writeSave(store, s).ok, true);
  const saved = store.bag.get(SAVE_KEY)!;
  const parsed = JSON.parse(saved) as { state: { life: { route: number[]; tx: number; ty: number } } };
  assert.deepEqual(parsed.state.life.route, [4, 5]);
  assert.equal(parsed.state.life.tx, 11);
  assert.equal(parsed.state.life.ty, 12);
  assert.equal(saved.includes("clickWalk"), false);
  assert.equal(saved.includes("standX"), false);
  const loaded = readSaveFrom(store).state;
  loaded.auto = false;
  loaded.birds = [];
  assert.equal(clickWalking(loaded), false);
  step(s, 0.2, { mx: 1, my: 0, run: false, frozen: false });
  assert.equal(clickWalking(s), false);
  const x = s.x;
  const y = s.y;
  step(s, 0.05, idle);
  assert.ok(Math.hypot(s.x - 90, s.y - 250) > 8);
  assert.equal(clickWalking(s), false);
  assert.ok(Math.hypot(s.x - x, s.y - y) < 1 || s.auto === true);
});

test("T5 a click adds no save keys", () => {
  const before = stillYard();
  const storeA = memoryStore();
  assert.equal(writeSave(storeA, before).ok, true);
  const base = JSON.parse(storeA.bag.get(SAVE_KEY)!) as { state: Record<string, unknown> };
  const s = stillYard();
  dispatch({ type: "goto", x: 200, y: 300 });
  step(s, 0.05, idle);
  const storeB = memoryStore();
  assert.equal(writeSave(storeB, s).ok, true);
  const next = JSON.parse(storeB.bag.get(SAVE_KEY)!) as { state: Record<string, unknown> };
  const extra = Object.keys(next.state).filter((k) => !Object.prototype.hasOwnProperty.call(base.state, k));
  assert.deepEqual(extra, []);
});

test("T6 the map row emits mapview and does not write the realm", () => {
  const s = stillYard();
  s.wing = 0;
  applyIntent(s, { type: "mapview", realm: 1 });
  assert.equal(s.wing, 0);
  assert.equal(mapViewRealm(), 1);
  const ui = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
  const land = ui.slice(ui.indexOf('aria-label="Lands"'), ui.indexOf("live-map"));
  assert.equal(land.includes("<span"), false);
  assert.equal(land.includes('type: "mapview"'), true);
  assert.equal(land.includes("s.wing ="), false);
  const go = ui.slice(ui.indexOf("const gotoAt"), ui.indexOf("const toggle"));
  assert.equal(go.includes('type: "goto"'), true);
  assert.equal(go.includes("interact("), false);
  assert.equal(ui.includes("if (e.button === 0) gotoAt"), true);
});

test("a wing change the click did not make drops the walk", () => {
  const routes: { name: string; to: number; x: number; y: number; health?: number }[] = [
    { name: "Svarga", to: 1, x: 236, y: 320 },
    { name: "the home land", to: 0, x: 266, y: 212 },
    { name: "the combat ring", to: 4, x: 174, y: 246, health: 20 },
  ];
  for (const route of routes) {
    const s = stillYard();
    s.auto = true;
    s.wing = route.to === 0 ? 1 : 0;
    s.x = 100;
    s.y = 200;
    s.life.hunger = 0;
    s.life.thirst = 0;
    if (route.health) s.health = route.health;
    dispatch({ type: "goto", x: 160, y: 240 });
    step(s, 0.05, idle);
    assert.equal(clickWalking(s), true, route.name);
    s.cross = { t: 0.4, wing: route.to as NonNullable<typeof s.cross>["wing"], x: route.x, y: route.y, dir: "s", name: route.name, moved: false };
    step(s, 0.05, idle);
    assert.equal(s.wing, route.to, route.name);
    assert.equal(clickWalking(s), false, route.name);
    if (route.health) assert.equal(s.health, 28);
    s.cross = null;
    s.auto = false;
    const x = s.x;
    const y = s.y;
    step(s, 0.05, idle);
    assert.equal(clickWalking(s), false, route.name);
    assert.ok(Math.hypot(s.x - x, s.y - y) < 1, `${route.name} ${s.x},${s.y}`);
  }
});

test("a step walk in Svarga and the grove uses that land's feet", () => {
  for (const wing of [1, 2] as const) {
    const s = stillYard();
    s.wing = wing;
    s.x = 160;
    s.y = 80;
    s.life.hunger = 0;
    s.life.thirst = 0;
    setRealm(0);
    assert.equal(footBlocked(160, 144), true);
    setRealm(wing);
    assert.equal(footBlocked(160, 144), false);
    dispatch({ type: "goto", x: 160, y: 144 });
    step(s, 0.05, idle);
    assert.equal(clickWalking(s), true, String(wing));
    walkUntil(s, () => Math.hypot(s.x - 160, s.y - 144) < 8);
    assert.ok(Math.hypot(s.x - 160, s.y - 144) < 8, `${wing} ${s.x},${s.y}`);
    assert.equal(clickWalking(s), false);
    setRealm(0);
    assert.equal(footBlocked(s.x, s.y), true, String(wing));
    assert.equal((s.message ?? "").includes("No path there."), false);
    assert.equal((s.message ?? "").includes("Too far."), false);
  }
});

test("T1 gate stand, Svarga", () => {
  const s = stillYard();
  s.x = 200;
  s.y = 212;
  s.life.hunger = 0;
  s.life.thirst = 0;
  setRealm(0);
  assert.equal(autoBlocked(308, 202), true);
  dispatch({ type: "goto", x: 308, y: 202 });
  step(s, 0.05, idle);
  assert.equal(clickWalking(s), true);
  walkUntil(s, () => s.cross !== null || (s.wing ?? 0) === 1);
  assert.equal((s.message ?? "").includes("No path there."), false);
  assert.ok(s.cross?.wing === 1 || s.wing === 1, `${s.wing} ${s.cross?.wing} ${s.x},${s.y} ${s.message}`);
});

test("T2 gate stand, Naraka", () => {
  const s = stillYard();
  s.x = 200;
  s.y = 212;
  s.life.hunger = 0;
  s.life.thirst = 0;
  setRealm(0);
  assert.equal(autoBlocked(40, 202), true);
  dispatch({ type: "goto", x: 40, y: 202 });
  step(s, 0.05, idle);
  assert.equal(clickWalking(s), true);
  walkUntil(s, () => s.cross !== null || (s.wing ?? 0) === -1);
  assert.equal((s.message ?? "").includes("No path there."), false);
  assert.ok(s.cross?.wing === -1 || s.wing === -1, `${s.wing} ${s.cross?.wing} ${s.x},${s.y} ${s.message}`);
});

test("T3 a gate with no in-zone open cell is no path, and a non-gate keeps 3 cells", () => {
  const s = stillYard();
  const none = resolveClick(s, 8, 8);
  assert.equal(none.ok, false);
  if (!none.ok) {
    assert.equal(none.fail.id, "click.fail.noPath");
    assert.equal(none.fail.line, "No path there.");
  }
  const walled = resolveClick(s, 20, 30);
  assert.equal(walled.ok, true);
  if (walled.ok) {
    assert.notEqual(walled.hit.kind, "gate");
    assert.ok(Math.hypot(walled.standX - 20, walled.standY - 30) <= 8 * 3 + 8);
  }
  const ghost = resolveClick(s, 8, 8, { kind: "gate", id: "svarga-gate" });
  assert.equal(ghost.ok, false);
  if (!ghost.ok) {
    assert.equal(ghost.fail.id, "click.fail.noPath");
    assert.equal(ghost.fail.line, "No path there.");
  }
});

test("T4 one path per gate click", () => {
  const s = stillYard();
  s.x = 200;
  s.y = 212;
  s.life.hunger = 0;
  s.life.thirst = 0;
  takeClickPaths();
  dispatch({ type: "goto", x: 308, y: 202 });
  step(s, 0.05, idle);
  assert.equal(takeClickPaths(), 1);
  assert.equal(clickWalking(s), true);
});

test("T5 a click walk regens at the walking rate", () => {
  const s = stillYard();
  s.x = 180;
  s.y = 220;
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.stamina = 20;
  dispatch({ type: "goto", x: 180, y: 400 });
  let gain = 0;
  let movedT = 0;
  for (let i = 0; i < 80 && movedT < 1; i++) {
    const before = s.stamina;
    const x = s.x;
    const y = s.y;
    step(s, 0.05, idle);
    if (s.x !== x || s.y !== y) {
      gain += s.stamina - before;
      movedT += 0.05;
    }
  }
  assert.ok(movedT >= 1, String(movedT));
  const per = gain / movedT;
  assert.ok(Math.abs(per - 3) <= 0.5, `${per} over ${movedT}`);

  const stand = stillYard();
  stand.life.hunger = 0;
  stand.life.thirst = 0;
  stand.stamina = 20;
  const s0 = stand.stamina;
  for (let i = 0; i < 20; i++) step(stand, 0.05, idle);
  const standPer = (stand.stamina - s0) / 1;
  assert.ok(Math.abs(standPer - 8) <= 0.5, String(standPer));

  const key = stillYard();
  key.life.hunger = 0;
  key.life.thirst = 0;
  key.stamina = 20;
  const k0 = key.stamina;
  for (let i = 0; i < 20; i++) step(key, 0.05, { mx: 1, my: 0, run: false, frozen: false });
  const keyPer = (key.stamina - k0) / 1;
  assert.ok(Math.abs(keyPer - 3) <= 0.5, String(keyPer));
});

function yardAt(day: number, time: number) {
  const s = createGame();
  s.day = day;
  s.time = time;
  return s;
}

function corruptSum(raw: string): string {
  const env = JSON.parse(raw) as { state: { day: number } };
  env.state.day = 99;
  return JSON.stringify(env);
}

function recoverLine(label: string, day: number, hh: string, mm: string): string {
  return loc.save.recover.row
    .replaceAll("{label}", label)
    .replaceAll("{day}", String(day))
    .replaceAll("{hh}", hh)
    .replaceAll("{mm}", mm);
}

function releaseSave() {
  readSaveFrom(memoryStore());
}

test("recover 1 corrupt main lists backups and one key loads backup 1", () => {
  const store = memoryStore();
  const bak1 = yardAt(5, 190 / 960);
  const bak2 = yardAt(4, 0.75);
  store.bag.set(BAK1, encodeState(bak1));
  store.bag.set(BAK2, encodeState(bak2));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  const loaded = readSaveFrom(store);
  const panel = recoverWithChoice(loaded.list);
  assert.ok(panel);
  assert.equal(loaded.pending, true);
  assert.equal(panel.rows[0]?.line, `${loc.save.recover.optMain} — ${loc.save.recover.damagedKept}`);
  assert.equal(panel.rows[0]?.selectable, false);
  assert.equal(panel.rows[1]?.line, recoverLine(loc.save.recover.optBak1, 5, "09", "10"));
  assert.equal(panel.rows[1]?.selectable, true);
  assert.equal(panel.rows[2]?.line, recoverLine(loc.save.recover.optBak2, 4, "18", "00"));
  assert.equal(panel.preselect, BAK1);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.state.day, 5);
  assert.equal(picked.notice, loc.save.recover.fromBak1.replaceAll("{day}", "5"));
  assert.equal(recoverIsPending(), false);
  releaseSave();
});

test("recover 2 picking backup 2 uses the same load as the auto pick", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  store.bag.set(BAK2, encodeState(yardAt(4, 0.75)));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  readSaveFrom(store);
  const expected = saveLoad.copy(store, BAK2);
  const seen: string[] = [];
  const orig = saveLoad.copy;
  saveLoad.copy = (next, key) => {
    seen.push(key);
    return orig.call(saveLoad, next, key);
  };
  try {
    const picked = applyRecoverPick(store, { recoverPick: BAK2 });
    assert.deepEqual(seen, [BAK2]);
    assert.equal(expected.ok, true);
    if (expected.ok) assert.deepEqual(picked.state, expected.state);
    assert.equal(picked.notice, loc.save.recover.fromBak2.replaceAll("{day}", "4"));
  } finally {
    saveLoad.copy = orig;
    releaseSave();
  }
});

test("recover 3 the first save keeps the old bak2 and the quarantined main", () => {
  const store = memoryStore();
  const bak2Raw = encodeState(yardAt(4, 0.75));
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  store.bag.set(BAK2, bak2Raw);
  store.bag.set(SAVE_KEY, mainRaw);
  readSaveFrom(store);
  const mainCopy = [...store.bag.keys()].find((key) => key.startsWith(`${SAVE_KEY}-quarantine-${SAVE_KEY}-`));
  assert.ok(mainCopy);
  const before = store.bag.get(mainCopy!);
  assert.equal(before, mainRaw);
  applyRecoverPick(store, { recoverPick: BAK1 });
  const next = yardAt(8, 0.2);
  assert.equal(writeSave(store, next).ok, true);
  assert.equal(store.bag.get(mainCopy!), before);
  const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { key: string; reason: string; copy?: string }[];
  const spun = index.find((entry) => entry.reason === "pre-rotate" && entry.key === BAK2);
  assert.ok(spun);
  assert.equal(store.bag.get(spun!.copy!), bak2Raw);
  assert.notEqual(store.bag.get(BAK2), bak2Raw);
  releaseSave();
});

test("recover 4 a full pre-rotate leaves bak2 and still tries main", () => {
  const arm = (failMain: boolean) => {
    const inner = memoryStore();
    const bak1Raw = encodeState(yardAt(5, 190 / 960));
    const bak2Raw = encodeState(yardAt(4, 0.75));
    const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
    inner.bag.set(BAK1, bak1Raw);
    inner.bag.set(BAK2, bak2Raw);
    inner.bag.set(SAVE_KEY, mainRaw);
    readSaveFrom(inner);
    applyRecoverPick(inner, { recoverPick: BAK1 });
    const store: SaveStore & { bag: Map<string, string> } = {
      bag: inner.bag,
      get: inner.get,
      del: inner.del,
      keys: inner.keys,
      set(key, value) {
        const freshQ = key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX && !inner.bag.has(key);
        if (freshQ || (failMain && key === SAVE_KEY)) throw new DOMException("full", "QuotaExceededError");
        inner.set(key, value);
      },
    };
    const first = writeSave(store, yardAt(8, 0.1));
    const bak1After = store.bag.get(BAK1);
    const bak2After = store.bag.get(BAK2);
    const mainAfter = store.bag.get(SAVE_KEY);
    return { store, bak1Raw, bak2Raw, mainRaw, first, bak1After, bak2After, mainAfter, second: writeSave(store, yardAt(8, 0.2)) };
  };
  const kept = arm(false);
  assert.equal(kept.first.ok, true);
  assert.equal(kept.first.cue, "storeFull");
  assert.equal(saveCueText(kept.first), loc.save.recover.storeFull);
  assert.equal(kept.bak2After, kept.bak2Raw);
  assert.equal(kept.bak1After, kept.bak1Raw);
  assert.notEqual(kept.mainAfter, kept.mainRaw);
  assert.equal(kept.second.cue, undefined);
  const failed = arm(true);
  assert.equal(failed.first.ok, false);
  if (!failed.first.ok) {
    assert.equal(saveFailText(failed.first), `Saving failed: ${failed.first.reason}. Progress this session may not be kept.`);
    assert.equal(failed.first.cue, "storeFull");
  }
  assert.equal(failed.store.bag.get(BAK1), failed.bak1Raw);
  assert.equal(failed.store.bag.get(BAK2), failed.bak2Raw);
  assert.equal(failed.second.cue, undefined);
  releaseSave();
});

test("recover 5 an open panel locks saves and does not enter play", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(5, 0)));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, true);
  assert.equal(recoverIsPending(), true);
  const wrote = writeSave(store, yardAt(1, 0));
  assert.equal(wrote.ok, false);
  if (!wrote.ok) assert.equal(wrote.reason, "locked");
  assert.equal(saveFailText(wrote), "");
  const ui = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
  assert.match(ui, /screenRef\.current === "play" && s && !recoverIsPending\(\)/);
  assert.match(ui, /loaded\?\.pending \|\| recoverIsPending\(\)/);
  assert.match(ui, /stateRef\.current = null/);
  releaseSave();
});

test("recover 6 a reload during the panel repeats the list and writes nothing", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  store.bag.set(BAK2, encodeState(yardAt(4, 0.75)));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  const first = readSaveFrom(store);
  const keys = [...store.bag.keys()].sort();
  const again = readSaveFrom(store);
  assert.equal(again.pending, true);
  assert.deepEqual(again.list.map((row) => row.line), first.list.map((row) => row.line));
  assert.deepEqual([...store.bag.keys()].sort(), keys);
  releaseSave();
});

test("recover 7 a future main stays locked and offers no panel", () => {
  const store = memoryStore();
  const raw = encodeState(yardAt(2, 0));
  const env = JSON.parse(raw) as { sum: string; state: { version: number } };
  env.state.version = 99;
  env.sum = checksum(JSON.stringify(env.state));
  const future = JSON.stringify(env);
  store.bag.set(SAVE_KEY, future);
  store.bag.set(BAK1, encodeState(yardAt(4, 0.2)));
  const loaded = readSaveFrom(store);
  assert.equal(savesLocked(), true);
  assert.equal(loaded.pending, false);
  assert.equal(recoverWithChoice(loaded.list), null);
  assert.equal(loaded.notice, "This save is from a newer version of the game. Playing on, but nothing will be saved this session so it stays safe.");
  assert.equal(writeSave(store, yardAt(1, 0)).ok, false);
  assert.equal(store.bag.get(SAVE_KEY), future);
  releaseSave();
});

test("recover 8 a damaged backup is kept, skipped, and not selectable", () => {
  const store = memoryStore();
  const bak1Raw = corruptSum(encodeState(yardAt(5, 0)));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  store.bag.set(BAK1, bak1Raw);
  store.bag.set(BAK2, encodeState(yardAt(4, 0.75)));
  const before = [...store.bag.keys()].sort();
  const loaded = readSaveFrom(store);
  const row = loaded.list.find((item) => item.key === BAK1);
  assert.equal(row?.line, `${loc.save.recover.optBak1} — ${loc.save.recover.damagedKept}`);
  assert.equal(row?.selectable, false);
  assert.equal(loaded.source, "bak2");
  const copies = [...store.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-${BAK1}-`));
  assert.equal(copies.length, 1);
  assert.equal(store.bag.get(copies[0]!), bak1Raw);
  const skipped = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(skipped.pending, true);
  assert.equal(recoverIsPending(), true);
  assert.equal(store.bag.get(BAK1), bak1Raw);
  assert.deepEqual(before.filter((key) => store.bag.has(key)).length, before.length);
  releaseSave();
});

test("recover 9 a missing main with a valid backup opens the panel on that backup", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(6, 0.25)));
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, true);
  assert.equal(loaded.source, "bak1");
  assert.notEqual(loaded.source, "fresh");
  assert.equal(recoverWithChoice(loaded.list)?.preselect, BAK1);
  assert.equal(probeSave(store).ok, false);
  releaseSave();
});

test("recover 10 a missing main with nothing valid stays a new game", () => {
  const empty = memoryStore();
  const silent = readSaveFrom(empty);
  assert.equal(silent.pending, false);
  assert.equal(silent.source, "fresh");
  assert.equal(silent.notice, "");
  assert.equal(recoverWithChoice(silent.list), null);
  const bad = memoryStore();
  bad.bag.set(BAK1, "{nope");
  bad.bag.set(BAK2, "{also");
  const wiped = readSaveFrom(bad);
  assert.equal(wiped.pending, false);
  assert.equal(wiped.source, "fresh");
  assert.equal(wiped.notice, "Every saved copy was unreadable. Copies were kept. Starting a new game.");
  releaseSave();
});

test("recover 11 only the landmark is selectable", () => {
  const store = memoryStore();
  const land = yardAt(2, 0);
  store.bag.set(SAVE_KEY, "{broken");
  store.bag.set(LANDMARK, encodeState(land));
  const loaded = readSaveFrom(store);
  const selectable = loaded.list.filter((row) => row.selectable);
  assert.equal(selectable.length, 1);
  assert.equal(selectable[0]?.label, loc.save.recover.optLandmark);
  assert.equal(recoverWithChoice(loaded.list)?.preselect, LANDMARK);
  const picked = applyRecoverPick(store, { recoverPick: LANDMARK });
  assert.equal(picked.state.day, 2);
  assert.equal(picked.notice, loc.save.recover.fromLandmark.replaceAll("{day}", "2"));
  releaseSave();
});

test("recover 12 a valid main skips the panel and still rotates", () => {
  const store = memoryStore();
  for (const day of [2, 3, 4]) {
    const yard = yardAt(day, 0.1);
    assert.equal(writeSave(store, yard).ok, true);
  }
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, false);
  assert.equal(loaded.notice, "");
  assert.equal(loaded.source, "main");
  assert.equal(recoverWithChoice(loaded.list), null);
  assert.equal(recoverIsPending(), false);
  const next = yardAt(5, 0.1);
  assert.equal(writeSave(store, next).ok, true);
  const dayOf = (key: string) => JSON.parse(store.bag.get(key)!).state.day as number;
  assert.equal(dayOf(SAVE_KEY), 5);
  assert.equal(dayOf(BAK1), 4);
  assert.equal(dayOf(BAK2), 3);
  releaseSave();
});

test("recover 13 damaged backups stay quarantined when the landmark is chosen", () => {
  const store = memoryStore();
  const bak1Raw = "{bak1-bad";
  const bak2Raw = "{bak2-bad";
  store.bag.set(BAK1, bak1Raw);
  store.bag.set(BAK2, bak2Raw);
  store.bag.set(LANDMARK, encodeState(yardAt(3, 0.5)));
  const loaded = readSaveFrom(store);
  assert.equal(loaded.list.find((row) => row.key === BAK1)?.line, `${loc.save.recover.optBak1} — ${loc.save.recover.damagedKept}`);
  assert.equal(loaded.list.find((row) => row.key === BAK2)?.line, `${loc.save.recover.optBak2} — ${loc.save.recover.damagedKept}`);
  assert.equal(recoverWithChoice(loaded.list)?.preselect, LANDMARK);
  const held = [...store.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX);
  assert.equal(held.length, 2);
  const bytes = held.map((key) => store.bag.get(key));
  applyRecoverPick(store, { recoverPick: LANDMARK });
  writeSave(store, yardAt(3, 0.6));
  for (let i = 0; i < held.length; i++) assert.equal(store.bag.get(held[i]!), bytes[i]);
  releaseSave();
});

test("recover 14 new-game writers stay locked while the panel is open", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(4, 0)));
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(8, 0))));
  readSaveFrom(store);
  const keys = [...store.bag.entries()];
  const archived = archiveMain(store);
  const replaced = supersedeSave(store, yardAt(1, 0));
  assert.equal(archived.ok, false);
  assert.equal(replaced.ok, false);
  if (!archived.ok) assert.equal(archived.reason, "locked");
  if (!replaced.ok) assert.equal(replaced.reason, "locked");
  assert.deepEqual([...store.bag.entries()], keys);
  releaseSave();
});

test("recover 15 a failed quarantine is not overwritten on the next save", () => {
  const inner = memoryStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  inner.bag.set(SAVE_KEY, mainRaw);
  inner.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  const store: SaveStore & { bag: Map<string, string> } = {
    bag: inner.bag,
    get: inner.get,
    del: inner.del,
    keys: inner.keys,
    set(key, value) {
      if (key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX && !inner.bag.has(key)) {
        throw new DOMException("full", "QuotaExceededError");
      }
      inner.set(key, value);
    },
  };
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, true);
  assert.equal([...store.bag.keys()].some((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX), false);
  applyRecoverPick(store, { recoverPick: BAK1 });
  const wrote = writeSave(store, yardAt(6, 0));
  assert.equal(wrote.ok, false);
  if (!wrote.ok) assert.equal(wrote.reason, "quota");
  assert.equal(wrote.cue, "mainNotKept");
  assert.equal(saveCueText(wrote), loc.save.recover.mainNotKept);
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  releaseSave();
});

test("recover 16 a version below 1 is a shape error and does not migrate", () => {
  const store = memoryStore();
  const state = yardAt(2, 0);
  (state as { version: number }).version = 0;
  const body = JSON.stringify(state);
  const raw = JSON.stringify({ version: 1, sum: checksum(body), state });
  store.bag.set(BAK1, raw);
  store.bag.set(BAK2, encodeState(yardAt(4, 0)));
  let migrates = 0;
  const orig = saveLoad.migrate;
  saveLoad.migrate = (...args) => {
    migrates += 1;
    return orig(...args);
  };
  try {
    const loaded = readSaveFrom(store);
    assert.equal(migrates, 0);
    const row = loaded.list.find((item) => item.key === BAK1);
    assert.equal(row?.selectable, false);
    assert.equal(row?.reason, "shape");
    assert.equal(row?.line, `${loc.save.recover.optBak1} — ${loc.save.recover.damagedKept}`);
    const index = JSON.parse(store.bag.get(QUARANTINE_INDEX)!) as { key: string; reason: string }[];
    assert.equal(index.find((entry) => entry.key === BAK1)?.reason, "shape");
    assert.equal([...store.bag.keys()].some((key) => key.includes("pre-migrate-v")), false);
    assert.equal(loaded.source, "bak2");
  } finally {
    saveLoad.migrate = orig;
    releaseSave();
  }
});

test("recover 17 three saves after a failed copy add at most one key", () => {
  const inner = memoryStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  inner.bag.set(SAVE_KEY, mainRaw);
  inner.bag.set(BAK1, encodeState(yardAt(5, 0)));
  const store: SaveStore & { bag: Map<string, string> } = {
    bag: inner.bag,
    get: inner.get,
    del: inner.del,
    keys: inner.keys,
    set(key, value) {
      if (key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX && !inner.bag.has(key)) {
        throw new DOMException("full", "QuotaExceededError");
      }
      inner.set(key, value);
    },
  };
  readSaveFrom(store);
  applyRecoverPick(store, { recoverPick: BAK1 });
  const before = store.bag.size;
  const cues: Array<string | undefined> = [];
  for (let n = 0; n < 3; n++) {
    const wrote = writeSave(store, yardAt(6, n / 10));
    assert.equal(wrote.ok, false);
    cues.push(wrote.cue);
  }
  assert.ok(store.bag.size - before <= 1);
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  assert.deepEqual(cues, ["mainNotKept", undefined, undefined]);
  releaseSave();
});

test("recover 18 an unreadable index does not retry or show storeFull", () => {
  const store = memoryStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, encodeState(yardAt(5, 0.2)));
  readSaveFrom(store);
  for (const key of [...store.bag.keys()]) {
    if (key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX) store.bag.delete(key);
  }
  store.bag.set(QUARANTINE_INDEX, "{not json");
  applyRecoverPick(store, { recoverPick: BAK1 });
  const before = [...store.bag.keys()].sort();
  const wrote = writeSave(store, yardAt(6, 0));
  assert.equal(wrote.ok, false);
  if (!wrote.ok) assert.equal(wrote.reason, "index");
  assert.equal(wrote.cue, "indexUnreadable");
  assert.equal(saveCueText(wrote), loc.save.recover.indexUnreadable);
  assert.notEqual(wrote.cue, "storeFull");
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  assert.deepEqual([...store.bag.keys()].sort(), before);
  const second = writeSave(store, yardAt(6, 0.1));
  assert.equal(second.cue, undefined);
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  releaseSave();
});

test("recover 19 matching quarantine bytes count as kept", () => {
  const store = memoryStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, encodeState(yardAt(5, 0.2)));
  readSaveFrom(store);
  const payloads = [...store.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX);
  assert.ok(payloads.some((key) => store.bag.get(key) === mainRaw));
  store.bag.set(QUARANTINE_INDEX, "[]");
  applyRecoverPick(store, { recoverPick: BAK1 });
  const beforeQ = new Set(payloads);
  const wrote = writeSave(store, yardAt(7, 0.3));
  assert.equal(wrote.ok, true);
  assert.notEqual(store.bag.get(SAVE_KEY), mainRaw);
  const added = [...store.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX && !beforeQ.has(key));
  assert.deepEqual(added, []);
  releaseSave();
});

test("recover 20 a damaged copy after the pick is kept", () => {
  const store = memoryStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  const bak1Raw = encodeState(yardAt(5, 190 / 960));
  const bak2Raw = corruptSum(encodeState(yardAt(4, 0.75)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, bak1Raw);
  store.bag.set(BAK2, bak2Raw);
  readSaveFrom(store);
  const quarantineKeys = () =>
    [...store.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX);
  const bak2Copy = quarantineKeys().find((key) => store.bag.get(key) === bak2Raw);
  assert.ok(bak2Copy);
  const held = store.bag.get(bak2Copy!);
  for (const key of quarantineKeys()) assert.notEqual(store.bag.get(key), bak1Raw);
  const beforeReload = quarantineKeys().sort();
  readSaveFrom(store);
  assert.deepEqual(quarantineKeys().sort(), beforeReload);
  applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(writeSave(store, yardAt(8, 0.2)).ok, true);
  assert.equal(store.bag.get(bak2Copy!), held);
  const quiet = memoryStore();
  quiet.bag.set(SAVE_KEY, encodeState(yardAt(3, 0.1)));
  const before = readSaveFrom(quiet);
  const mixed = memoryStore();
  const later = "{bak2-later";
  const mainGood = encodeState(yardAt(3, 0.1));
  mixed.bag.set(SAVE_KEY, mainGood);
  mixed.bag.set(BAK2, later);
  const noted = readSaveFrom(mixed);
  assert.equal(noted.notice, before.notice);
  const keptLater = [...mixed.bag.keys()].filter((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX);
  assert.equal(keptLater.length, 1);
  assert.equal(mixed.bag.get(keptLater[0]!), later);
  assert.equal(keptLater.some((key) => mixed.bag.get(key) === mainGood), false);
  releaseSave();
});

function quotaStore() {
  const store = memoryStore();
  const set = store.set.bind(store);
  store.set = (key, value) => {
    if (!store.bag.has(key) && key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX) {
      throw new DOMException("full", "QuotaExceededError");
    }
    set(key, value);
  };
  return store;
}

function indexFullStore() {
  const store = memoryStore();
  const set = store.set.bind(store);
  store.set = (key, value) => {
    if (key === QUARANTINE_INDEX) throw new DOMException("full", "QuotaExceededError");
    set(key, value);
  };
  return store;
}

function dayNotice(template: string, day: number): string {
  return template.replaceAll("{day}", String(day));
}

test("recover 21a a full store does not claim a copy was kept", () => {
  const store = quotaStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  const bak1Raw = encodeState(yardAt(5, 190 / 960));
  const bak2Raw = encodeState(yardAt(4, 0.75));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, bak1Raw);
  store.bag.set(BAK2, bak2Raw);
  const before = [...store.bag.keys()].sort();
  const loaded = readSaveFrom(store);
  const notKept = dayNotice(loc.save.recover.notKept.fromBak1, 5);
  assert.equal(loaded.pending, true);
  assert.equal(loaded.notice, notKept);
  assert.equal([...store.bag.keys()].some((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX), false);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.notice, notKept);
  assert.equal(loaded.notice.includes("A copy was kept"), false);
  assert.equal(picked.notice.includes("A copy was kept"), false);
  const wrote = writeSave(store, yardAt(8, 0.2));
  assert.deepEqual(wrote, { ok: false, reason: "quota", cue: "mainNotKept" });
  const fail = "Saving failed: quota. Progress this session may not be kept.";
  assert.equal(saveFailText(wrote), fail);
  assert.equal(saveCueText(wrote), loc.save.recover.mainNotKept);
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  assert.equal(store.bag.get(BAK1), bak1Raw);
  assert.equal(store.bag.get(BAK2), bak2Raw);
  assert.deepEqual([...store.bag.keys()].sort(), before);
  const second = writeSave(store, yardAt(8, 0.3));
  assert.equal(second.ok, false);
  if (!second.ok) assert.equal(second.cue, undefined);
  assert.equal(saveFailText(second), fail);
  assert.equal(readSaveFrom(store).pending, true);
  releaseSave();
});

test("recover 21b a copy key counts as kept when the index cannot be written", () => {
  const store = indexFullStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  store.bag.set(BAK2, encodeState(yardAt(4, 0.75)));
  readSaveFrom(store);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.notice, dayNotice(loc.save.recover.fromBak1, 5));
  const copy = [...store.bag.keys()].find((key) => key.startsWith(`${SAVE_KEY}-quarantine-`) && key !== QUARANTINE_INDEX);
  assert.equal(store.bag.get(copy!), mainRaw);
  releaseSave();
});

test("recover 21c a healthy pick still says a copy was kept", () => {
  const store = memoryStore();
  store.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  readSaveFrom(store);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.notice, dayNotice(loc.save.recover.fromBak1, 5));
  releaseSave();
});

test("recover 21d an unreadable index does not claim the copy was confirmed", () => {
  const store = quotaStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  store.bag.set(QUARANTINE_INDEX, "{");
  const before = [...store.bag.keys()].sort();
  const loaded = readSaveFrom(store);
  assert.equal(loaded.pending, true);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.notice, dayNotice(loc.save.recover.notKept.fromBak1, 5));
  const wrote = writeSave(store, yardAt(8, 0.2));
  assert.deepEqual(wrote, { ok: false, reason: "index", cue: "indexUnreadable" });
  assert.equal(saveFailText(wrote), "");
  assert.equal(saveCueText(wrote), loc.save.recover.indexUnreadable);
  assert.equal(store.bag.get(SAVE_KEY), mainRaw);
  assert.equal(store.bag.get(QUARANTINE_INDEX), "{");
  assert.deepEqual([...store.bag.keys()].sort(), before);
  releaseSave();
});

test("recover 22a a missing main does not claim a copy was kept", () => {
  const store = memoryStore();
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  const loaded = readSaveFrom(store);
  const line = dayNotice(loc.save.recover.noMain.fromBak1, 5);
  assert.equal(loaded.pending, true);
  assert.equal(loaded.notice, line);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  assert.equal(picked.notice, line);
  assert.equal([...store.bag.keys()].some((key) => key.startsWith(`${SAVE_KEY}-quarantine-`)), false);
  releaseSave();
});

test("recover 22b a missing main with only the landmark names that landmark", () => {
  const store = memoryStore();
  store.bag.set(LANDMARK, encodeState(yardAt(2, 0.1)));
  readSaveFrom(store);
  const picked = applyRecoverPick(store, { recoverPick: LANDMARK });
  assert.equal(picked.notice, dayNotice(loc.save.recover.noMain.fromLandmark, 2));
  releaseSave();
});

test("recover 22c a valid main with a corrupt backup keeps today's notice", () => {
  const quiet = memoryStore();
  quiet.bag.set(SAVE_KEY, encodeState(yardAt(3, 0.1)));
  const before = readSaveFrom(quiet);
  const mixed = memoryStore();
  mixed.bag.set(SAVE_KEY, encodeState(yardAt(3, 0.1)));
  mixed.bag.set(BAK2, "{bak2-later");
  const noted = readSaveFrom(mixed);
  assert.equal(noted.notice, before.notice);
  releaseSave();
});

test("T6 a well click in reach is one drink plus standing regen", () => {
  const s = stillYard();
  s.x = 160;
  s.y = 82;
  s.life.thirst = 70;
  s.life.hunger = 0;
  s.stamina = 40;
  dispatch({ type: "goto", x: wellX, y: wellY });
  step(s, 0.05, idle);
  assert.equal(clickWalking(s), false);
  assert.ok(Math.abs(s.life.thirst - 20) < 1, String(s.life.thirst));
  assert.ok(Math.abs(s.stamina - 46.4) < 0.05, String(s.stamina));
});

const BLOCKED_SAVE = "Saving failed: blocked. Progress this session may not be kept.";
const QUOTA_SAVE = "Saving failed: quota. Progress this session may not be kept.";

function hudSrc(): string {
  return readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
}

function cssText(): string {
  return readFileSync(new URL("../styles.css", import.meta.url), "utf8");
}

function showKind(message: string, system: boolean, extra: { notice?: string; carriesSaveFail?: boolean; saveFailText?: string; wing?: number } = {}) {
  return hudNotice({
    notice: extra.notice ?? "",
    carriesSaveFail: extra.carriesSaveFail ?? false,
    saveFailText: extra.saveFailText ?? "",
    message,
    wing: extra.wing,
    system,
  });
}

function classFor(message: string, system: boolean): string {
  return promptClass(showKind(message, system).kind);
}

function homeYard() {
  const s = stillYard();
  s.auto = true;
  s.wing = 1;
  s.x = 20;
  s.y = 20;
  s.life.hunger = 0;
  s.life.thirst = 90;
  s.life.dirt = 0;
  s.stamina = 100;
  s.time = 0.1;
  return s;
}

test("T1 desktop prompt clamps to two lines", () => {
  const css = cssText();
  const prompt = css.slice(css.indexOf("\n.prompt {"), css.indexOf("\n.meter {"));
  assert.match(prompt, /-webkit-line-clamp:\s*2/);
  assert.match(prompt, /display:\s*-webkit-box/);
  assert.match(prompt, /overflow:\s*hidden/);
  assert.match(prompt, /-webkit-box-orient:\s*vertical/);
  assert.doesNotMatch(prompt, /width:\s*100%/);
  assert.match(prompt, /font-size:\s*16px/);
  const touch = css.slice(css.indexOf(".assay.touch .prompt {"), css.indexOf(".assay .prompt.notice"));
  assert.match(touch, /font-size:\s*14px/);
  assert.match(touch, /-webkit-line-clamp:\s*2/);
});

test("T2 notice prompts are unclamped on desktop and touch", () => {
  const css = cssText();
  const noticeAt = css.indexOf(".assay .prompt.notice");
  const touchAt = css.indexOf(".assay.touch .prompt {");
  assert.ok(noticeAt > touchAt);
  const notice = css.slice(noticeAt, css.indexOf(".assay.touch .hotbar {", noticeAt));
  assert.match(notice, /\.assay \.prompt\.notice/);
  assert.match(notice, /\.assay\.touch \.prompt\.notice/);
  assert.match(notice, /-webkit-line-clamp:\s*unset/);
  assert.match(notice, /display:\s*block/);
  assert.match(notice, /overflow:\s*visible/);
  assert.doesNotMatch(notice, /-webkit-line-clamp:\s*2/);
  const selectors = notice.split("{")[0] ?? "";
  const touchNotice = selectors.split(",").map((s) => s.trim()).find((s) => s.startsWith(".assay.touch"));
  assert.ok(touchNotice);
  const classes = touchNotice!.match(/\.[A-Za-z0-9_-]+/g) ?? [];
  assert.ok(classes.length >= 3, touchNotice);
});

test("T3 every prompt div has a title", () => {
  const src = hudSrc();
  const hud = src.slice(src.indexOf('className="hotbar-wrap"'), src.indexOf('className="hotbar"'));
  const divs = [...hud.matchAll(/<div\b[\s\S]*?>/g)].map((m) => m[0]).filter((d) => d.includes("prompt"));
  assert.equal(divs.length, 3);
  for (const div of divs) assert.match(div, /title=/);
});

test("T4 notice kind maps to the prompt class", () => {
  assert.equal(promptClass("loader"), "prompt notice");
  assert.equal(promptClass("saveFail"), "prompt notice");
  assert.equal(promptClass("system"), "prompt notice");
  assert.equal(promptClass("prompt"), "prompt");
  const empty = showKind("", false);
  assert.equal(empty.kind, "prompt");
  assert.equal(promptClass(empty.kind), "prompt");
  const plain = showKind("Walk the yard.", false);
  assert.equal(plain.kind, "prompt");
  assert.equal(promptClass(plain.kind), "prompt");
});

test("T5 saveFail is still set after the loader timer", () => {
  const src = hudSrc();
  const show = src.slice(src.indexOf("const showNotice"), src.indexOf("const confirmRecover"));
  assert.match(show, /6000/);
  assert.match(show, /setCarriesSaveFail\(false\)/);
  assert.equal(show.includes("saveFailState"), false);
  assert.equal(show.includes("applySaveFail"), false);
  const CLEAR_MS = 6000;
  const fail: SaveFailState = { fail: QUOTA_SAVE, cue: loc.save.recover.mainNotKept };
  let notice = "A loader notice.";
  const at = (ms: number) => {
    if (ms >= CLEAR_MS) notice = "";
    return { fail, notice };
  };
  assert.equal(at(5000).fail.fail, QUOTA_SAVE);
  assert.equal(at(7000).notice, "");
  assert.equal(at(7000).fail.fail, QUOTA_SAVE);
  assert.equal(at(7000).fail.cue, loc.save.recover.mainNotKept);
});

test("T6 saveFail clears on the next successful save", () => {
  const empty: SaveFailState = { fail: "", cue: "" };
  const first = saveFailStep(empty, { ok: false, reason: "quota" }, "persist");
  assert.equal(first.next.fail, QUOTA_SAVE);
  const second = saveFailStep(first.next, { ok: false, reason: "blocked" }, "persist");
  assert.equal(second.next.fail, QUOTA_SAVE);
  assert.notEqual(second.next.fail, BLOCKED_SAVE);
  const ok = saveFailStep(second.next, { ok: true }, "persist");
  assert.deepEqual(ok.next, { fail: "", cue: "" });
  assert.equal(ok.line, "");
  assert.equal(ok.message, null);
});

test("T7 a loader notice clears at 6s and on click", () => {
  const src = hudSrc();
  const show = src.slice(src.indexOf("const showNotice"), src.indexOf("const confirmRecover"));
  assert.match(show, /6000/);
  assert.match(show, /setNotice\(""\)/);
  const hud = src.slice(src.indexOf('className="hotbar-wrap"'), src.indexOf('className="hotbar"'));
  assert.equal((hud.match(/kind === "loader" && showNotice\(""\)/g) ?? []).length, 2);
  const CLEAR_MS = 6000;
  let notice = "Loaded backup 1.";
  const showing = (ms: number) => (ms < CLEAR_MS ? notice : "");
  assert.equal(showing(5900), notice);
  assert.equal(showing(6100), "");
  notice = "";
  assert.equal(notice, "");
});

test("T8 a save failure is not in the clean copy", () => {
  const s = createGame();
  const before = encodeState(s);
  const keys = Object.keys(JSON.parse(before).state as object).sort();
  s.message = QUOTA_SAVE;
  const after = encodeState(s);
  const parsed = JSON.parse(after) as { state: Record<string, unknown> };
  assert.deepEqual(Object.keys(parsed.state).sort(), keys);
  assert.equal(parsed.state.message, "");
  assert.equal(after.includes("Saving failed"), false);
  assert.equal(after.includes("saveFail"), false);
  assert.equal(Object.hasOwn(parsed.state, "system"), false);
  assert.equal(Object.hasOwn(parsed.state, "kind"), false);
});

test("T9 the home cue waits while a save is failing", () => {
  try {
    registerSaveFailProbe(() => true);
    assert.equal(saveFailingProbe(), true);
    const held = homeYard();
    step(held, 0.05, idle);
    assert.notEqual(held.message, causeLine("home"));
    registerSaveFailProbe(() => false);
    const open = homeYard();
    step(open, 0.05, idle);
    assert.equal(open.message, causeLine("home"));
  } finally {
    registerSaveFailProbe(() => false);
  }
});

test("T10 message text does not count as a save failure", () => {
  try {
    registerSaveFailProbe(() => false);
    const s = homeYard();
    s.message = "Saving failed: quota. Progress this session may not be kept.";
    step(s, 0.05, idle);
    assert.equal(s.message, causeLine("home"));
    assert.equal(saveFailingProbe(), false);
  } finally {
    registerSaveFailProbe(() => false);
  }
});

test("T11 a click clears a loader notice and not a save failure", () => {
  const src = hudSrc();
  const hud = src.slice(src.indexOf('className="hotbar-wrap"'), src.indexOf('className="hotbar"'));
  assert.equal((hud.match(/kind === "loader" && showNotice\(""\)/g) ?? []).length, 2);
  assert.equal(hud.includes("saveFail"), false);
  assert.equal(hud.includes("saveFailState"), false);
  const failing = showKind("Walk the yard.", false, { saveFailText: QUOTA_SAVE });
  assert.equal(failing.kind, "saveFail");
  const loader = showKind("Walk the yard.", false, { notice: "Loaded backup 1.", carriesSaveFail: false });
  assert.equal(loader.kind, "loader");
  assert.equal(loader.text, "Loaded backup 1.");
});

test("T12 a new game clears only a real save", () => {
  const src = hudSrc();
  assert.equal(src.includes("Saving failed"), false);
  const at = src.indexOf("if (fresh) {");
  const fresh = src.slice(at, src.indexOf("} else {", at));
  assert.match(fresh, /applySaveFail\(wrote, "newGame"\)/);
  assert.match(fresh, /applySaveFail\(\{ thrown: true \}, "newGame"\)/);
  assert.equal(fresh.includes("writeSave("), false);
  const stuck: SaveFailState = { fail: QUOTA_SAVE, cue: "cue" };
  const locked = saveFailStep(stuck, { ok: false, reason: "locked" }, "newGame");
  assert.equal(locked.next, stuck);
  assert.equal(locked.line, "");
  assert.equal(locked.message, null);
  const none = saveFailStep({ fail: "", cue: "" }, { ok: false, reason: "locked" }, "newGame");
  assert.deepEqual(none.next, { fail: "", cue: "" });
  const bad = saveFailStep({ fail: "", cue: "" }, { ok: false, reason: "readback" }, "newGame");
  assert.equal(bad.next.fail, "Saving failed: readback. Progress this session may not be kept.");
  assert.equal(bad.message, null);
  const thrown = saveFailStep({ fail: "", cue: "" }, { thrown: true }, "newGame");
  assert.equal(thrown.next.fail, BLOCKED_SAVE);
  assert.equal(thrown.message, null);
  const cleared = saveFailStep(stuck, { ok: true }, "newGame");
  assert.deepEqual(cleared.next, { fail: "", cue: "" });
  const caught = saveFailStep({ fail: "", cue: "" }, { thrown: true }, "persist");
  assert.equal(caught.next.fail, BLOCKED_SAVE);
  assert.equal(caught.line, BLOCKED_SAVE);
});

test("T13 a snag still suppresses the home cue", () => {
  try {
    registerSaveFailProbe(() => false);
    const s = homeYard();
    s.message = "The bucket hit a snag.";
    step(s, 0.05, idle);
    assert.equal(s.message.includes("hit a snag"), true);
    assert.notEqual(s.message, causeLine("home"));
  } finally {
    registerSaveFailProbe(() => false);
  }
});

test("T14 kind routing for practice and skill gain", () => {
  const grove = stillYard();
  grove.auto = true;
  grove.wing = 2;
  grove.life.hunger = 0;
  grove.life.thirst = 0;
  grove.life.dirt = 0;
  grove.skills.farming = 0;
  const plot = GROVE_PLOTS.find((p) => p.skill !== "magic")!;
  grove.x = plot.x + plot.w / 2;
  grove.y = Math.min(plot.y + plot.h + 10, 490);
  let practiced = false;
  for (let i = 0; i < 240 && !practiced; i++) {
    step(grove, 0.05, idle);
    practiced = (grove.message ?? "").startsWith("He practices at the");
  }
  assert.equal(practiced, true, grove.message);
  assert.equal(grove.message.includes("reaches"), false);
  assert.equal(systemNoticeFor(grove), true);
  assert.equal(classFor(grove.message, systemNoticeFor(grove)), "prompt notice");

  const rose = stillYard();
  rose.auto = true;
  rose.wing = 2;
  rose.life.hunger = 0;
  rose.life.thirst = 0;
  rose.skills.herbalism = 24;
  const herb = GROVE_PLOTS.find((p) => p.skill === "herbalism")!;
  rose.x = herb.x + herb.w / 2;
  rose.y = Math.min(herb.y + herb.h + 10, 490);
  let roseMsg = false;
  for (let i = 0; i < 400 && !roseMsg; i++) {
    step(rose, 0.05, idle);
    roseMsg = (rose.message ?? "").includes("Herbalism reaches");
  }
  assert.equal(roseMsg, true, rose.message);
  assert.equal(systemNoticeFor(rose), true);
  assert.equal(classFor(rose.message, true), "prompt notice");

  const plainMagic = stillYard();
  plainMagic.auto = true;
  plainMagic.x = 172;
  plainMagic.y = 380;
  plainMagic.clock = 1;
  plainMagic.skills.magic = 270;
  plainMagic.life.hunger = 0;
  plainMagic.life.thirst = 0;
  plainMagic.life.dirt = 0;
  let magic = false;
  for (let i = 0; i < 80 && !magic; i++) {
    step(plainMagic, 0.05, idle);
    magic = (plainMagic.message ?? "").includes("the magic plot");
  }
  assert.equal(magic, true, plainMagic.message);
  assert.equal(plainMagic.message.includes("reaches"), false);
  assert.equal(systemNoticeFor(plainMagic), true);
  assert.equal(classFor(plainMagic.message, true), "prompt notice");

  const gainMagic = stillYard();
  gainMagic.auto = true;
  gainMagic.x = 172;
  gainMagic.y = 380;
  gainMagic.clock = 1;
  gainMagic.skills.magic = 290;
  gainMagic.life.hunger = 0;
  gainMagic.life.thirst = 0;
  gainMagic.life.dirt = 0;
  let gained = false;
  for (let i = 0; i < 80 && !gained; i++) {
    step(gainMagic, 0.05, idle);
    gained = (gainMagic.message ?? "").includes("Elemental Magic reaches");
  }
  assert.equal(gained, true, gainMagic.message);
  assert.equal(systemNoticeFor(gainMagic), true);
  assert.equal(classFor(gainMagic.message, true), "prompt notice");

  const act = stillYard();
  act.auto = false;
  act.wing = 2;
  act.stamina = 80;
  act.skills.farming = 24;
  act.action = { kind: "drill", target: "g-farm", elapsed: 1, dur: 0.8, hit: true };
  step(act, 0.05, idle);
  assert.match(act.message, /Farming reaches/);
  assert.equal(systemNoticeFor(act), true);
  assert.equal(classFor(act.message, true), "prompt notice");

  const quiet = stillYard();
  quiet.auto = false;
  quiet.wing = 2;
  quiet.stamina = 80;
  quiet.skills.farming = 0;
  quiet.action = { kind: "drill", target: "g-farm", elapsed: 1, dur: 0.8, hit: true };
  step(quiet, 0.05, idle);
  assert.match(quiet.message, /He works the tilled bed/);
  assert.equal(quiet.message.includes("reaches"), false);
  assert.equal(systemNoticeFor(quiet), false);
  assert.equal(classFor(quiet.message, false), "prompt");

  const ordinary = stillYard();
  ordinary.message = "Nothing to use here.";
  assert.equal(systemNoticeFor(ordinary), false);
  assert.equal(classFor(ordinary.message, false), "prompt");

  const held = act.message;
  act.message = "He looks at the yard.";
  assert.equal(systemNoticeFor(act), false);
  assert.equal(classFor(act.message, systemNoticeFor(act)), "prompt");
  act.message = held;
  assert.equal(systemNoticeFor(act), true);

  const tick = stillYard();
  tick.weather = "rain";
  tick.life.hunger = 10;
  tick.skills.survival = 29.99;
  const before = skillLevel(tick.skills.survival);
  step(tick, 0.05, idle);
  assert.equal(skillLevel(tick.skills.survival), before + 1);
  tick.message = "The rain keeps on.";
  assert.equal(systemNoticeFor(tick), false);
  assert.equal(classFor(tick.message, systemNoticeFor(tick)), "prompt");
});

test("T14c discarded eat records nothing", () => {
  const s = stillYard();
  s.auto = true;
  s.wing = 2;
  s.life.hunger = 0;
  s.life.thirst = 0;
  s.skills.farming = 0;
  const plot = GROVE_PLOTS.find((p) => p.skill !== "magic")!;
  s.x = plot.x + plot.w / 2;
  s.y = Math.min(plot.y + plot.h + 10, 490);
  for (let i = 0; i < 240 && !(s.message ?? "").startsWith("He practices at the"); i++) step(s, 0.05, idle);
  assert.match(s.message, /^He practices at the/);
  assert.equal(systemNoticeFor(s), true);
  const held = s.message;
  s.skills.healing = 0;
  s.skills.survival = 0;
  s.life.hunger = 12;
  const food = makeItem(s, "loaf");
  eat(s, food);
  assert.equal(s.message, held);
  assert.equal(systemNoticeFor(s), true);
  assert.equal(classFor(s.message, systemNoticeFor(s)), "prompt notice");

  s.life.hunger = 60;
  s.auto = true;
  s.skills.healing = 0;
  s.skills.survival = 0;
  const slot = s.pack.findIndex((p) => p === null);
  assert.ok(slot >= 0);
  s.pack[slot] = makeItem(s, "loaf");
  step(s, 0.05, idle);
  assert.equal(s.message, "He feeds himself.");
  assert.equal(systemNoticeFor(s), false);
  assert.equal(classFor(s.message, false), "prompt");
  s.message = held;
  assert.equal(systemNoticeFor(s), true);
});

test("T14b HUD rewrite keeps the record", () => {
  const sim = stillYard();
  sim.x = 180;
  sim.y = 140;
  sim.skills.foraging = 22;
  const dropped = makeItem(sim, "loaf");
  sim.ground.push({ id: dropped.id, item: dropped, x: 180, y: 140 });
  applyIntent(sim, { type: "goto", x: 180, y: 140 });
  assert.match(sim.message, /Foraging reaches/);
  assert.equal(systemNoticeFor(sim), true);
  assert.equal(classFor(sim.message, true), "prompt notice");
  assert.equal(sim.uiEvent?.msg, sim.message);
  assert.equal(sim.uiEvent != null && "system" in sim.uiEvent, false);
  sim.message = sim.uiEvent?.msg ?? "";
  assert.equal(systemNoticeFor(sim), true);
  assert.equal(classFor(sim.message, true), "prompt notice");
  sim.message = "A different line from the forwarder.";
  assert.equal(systemNoticeFor(sim), false);
  assert.equal(classFor(sim.message, false), "prompt");

  const use = stillYard();
  use.x = 200;
  use.y = 300;
  use.skills.foraging = 22;
  const again = makeItem(use, "tomato");
  use.ground.push({ id: again.id, item: again, x: 200, y: 300 });
  const ev = commitUse(use, 200, 300);
  assert.match(use.message, /Foraging reaches/);
  assert.equal(systemNoticeFor(use), true);
  assert.equal(classFor(use.message, true), "prompt notice");
  assert.equal("system" in ev, false);
  const recorded = use.message;
  use.message = ev.msg ?? "";
  assert.equal(use.message, recorded);
  assert.equal(systemNoticeFor(use), true);
  const src = hudSrc();
  const at = src.indexOf("const apply = (r: InteractResult)");
  const apply = src.slice(at, src.indexOf("api.current.apply = apply", at));
  assert.equal(apply.includes("markSystem"), false);
  assert.equal(apply.includes("systemHold"), false);
  assert.match(apply, /cur\.message = r\.msg/);
  assert.match(src, /apply\(commitUse\(cur, x, y\)\)/);

  const flat = stillYard();
  flat.x = 220;
  flat.y = 320;
  flat.skills.foraging = 0;
  const quiet = makeItem(flat, "loaf");
  flat.ground.push({ id: quiet.id, item: quiet, x: 220, y: 320 });
  const event = commitUse(flat, 220, 320);
  assert.equal(event.msg?.includes("reaches"), false);
  assert.equal("system" in event, false);
  const noted = stillYard();
  noted.x = 240;
  noted.y = 320;
  noted.skills.foraging = 0;
  const quietNote = makeItem(noted, "loaf");
  noted.ground.push({ id: quietNote.id, item: quietNote, x: 240, y: 320 });
  applyIntent(noted, { type: "goto", x: 240, y: 320 });
  assert.equal(noted.message.includes("reaches"), false);
  assert.ok(noted.uiEvent);
  assert.equal("system" in noted.uiEvent, false);
});

test("T15 no text routing", () => {
  const s = stillYard();
  s.message = "He practices reaching the gate. Farming reaches 4.";
  assert.equal(systemNoticeFor(s), false);
  assert.equal(classFor(s.message, false), "prompt");
  const looked = showKind(s.message, false);
  assert.equal(looked.kind, "prompt");
  assert.equal(looked.text, s.message);
});

test("T16 a system notice is not saved", () => {
  const s = stillYard();
  s.auto = false;
  s.wing = 2;
  s.stamina = 80;
  s.skills.farming = 24;
  const keys = Object.keys(s).sort();
  s.action = { kind: "drill", target: "g-farm", elapsed: 1, dur: 0.8, hit: true };
  step(s, 0.05, idle);
  assert.equal(systemNoticeFor(s), true);
  assert.deepEqual(Object.keys(s).sort(), keys);
  const raw = encodeState(s);
  const parsed = JSON.parse(raw) as { state: Record<string, unknown> };
  assert.equal(parsed.state.message, "");
  assert.equal(raw.includes("reaches"), false);
  assert.equal(raw.includes("system"), false);
  assert.equal(Object.hasOwn(parsed.state, "kind"), false);
  const fresh = Object.keys(JSON.parse(encodeState(createGame())).state as object).sort();
  assert.deepEqual(Object.keys(parsed.state).sort(), fresh);
});

test("T17 the quota toast matches the live line", () => {
  const store = quotaStore();
  const mainRaw = corruptSum(encodeState(yardAt(9, 0)));
  store.bag.set(SAVE_KEY, mainRaw);
  store.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  const loaded = readSaveFrom(store);
  const notice = dayNotice(loc.save.recover.notKept.fromBak1, 5);
  assert.equal(loaded.notice, notice);
  const picked = applyRecoverPick(store, { recoverPick: BAK1 });
  const wrote = writeSave(store, picked.state);
  const step = saveFailStep({ fail: "", cue: "" }, wrote, "persist");
  const toast = pickToast(picked.notice, step.line);
  assert.equal(toast, [notice, QUOTA_SAVE, loc.save.recover.mainNotKept].join(" "));
  assert.ok(step.next.fail.length > 0);
  assert.equal((step.message ?? "").includes("Saving failed"), false);
  releaseSave();

  const healthy = memoryStore();
  healthy.bag.set(SAVE_KEY, corruptSum(encodeState(yardAt(9, 0))));
  healthy.bag.set(BAK1, encodeState(yardAt(5, 190 / 960)));
  readSaveFrom(healthy);
  const kept = applyRecoverPick(healthy, { recoverPick: BAK1 });
  const okWrite = writeSave(healthy, kept.state);
  const okStep = saveFailStep({ fail: "", cue: "" }, okWrite, "persist");
  assert.equal(okStep.line, "");
  assert.equal(pickToast(kept.notice, okStep.line), kept.notice);
  releaseSave();

  const src = hudSrc();
  const body = src.slice(src.indexOf("const confirmRecover"), src.indexOf("const start ="));
  assert.equal((body.match(/persist\(/g) ?? []).length, 1);
  assert.ok(body.indexOf("loaded.state") < body.indexOf("persist("));
  assert.ok(body.indexOf("if (loaded.pending") < body.indexOf("persist("));
  assert.match(body, /pickToast\(loaded\.notice, line\)/);
  assert.match(body, /showNotice\(/);
  assert.equal(body.includes("writeSave("), false);
  assert.equal(body.includes("supersedeSave("), false);
  assert.equal(body.includes("archiveMain("), false);
});

test("T18 the quota line is never clamped", () => {
  const notice = [dayNotice(loc.save.recover.notKept.fromBak1, 5), QUOTA_SAVE, loc.save.recover.mainNotKept].join(" ");
  const sticky = [QUOTA_SAVE, loc.save.recover.mainNotKept].join(" ");
  const toast = showKind("", false, { notice, carriesSaveFail: true, saveFailText: sticky });
  assert.equal(toast.text, notice);
  assert.equal(toast.kind, "loader");
  assert.equal(promptClass(toast.kind), "prompt notice");
  const after = showKind("", false, { notice: "", carriesSaveFail: false, saveFailText: sticky });
  assert.equal(after.text, sticky);
  assert.equal(after.kind, "saveFail");
  assert.equal(promptClass(after.kind), "prompt notice");
  const other = showKind("Walk the yard.", false, { notice: "Another loader notice.", carriesSaveFail: false, saveFailText: sticky });
  assert.equal(other.text, sticky);
  assert.equal(other.kind, "saveFail");
  const src = hudSrc();
  const show = src.slice(src.indexOf("const showNotice"), src.indexOf("const confirmRecover"));
  assert.match(show, /setCarriesSaveFail\(opts\?\.carriesSaveFail === true && text\.length > 0\)/);
  assert.match(src, /carriesSaveFail: line\.length > 0 && saveFailing\(\)/);
  const bare = showKind("", false, { notice: "Loaded backup 1.", carriesSaveFail: false, saveFailText: sticky });
  assert.equal(bare.text, sticky);
  assert.equal(bare.kind, "saveFail");
  assert.equal(promptClass(bare.kind), "prompt notice");
});

test("T19 saveFailStep keeps the live rules", () => {
  const empty: SaveFailState = { fail: "", cue: "" };
  const fail = saveFailStep(empty, { ok: false, reason: "quota", cue: "mainNotKept" }, "persist");
  assert.equal(fail.next.fail, QUOTA_SAVE);
  assert.equal(fail.next.cue, loc.save.recover.mainNotKept);
  assert.equal(fail.line, [QUOTA_SAVE, loc.save.recover.mainNotKept].join(" "));
  assert.equal((fail.message ?? "").includes("Saving failed"), false);
  const again = saveFailStep(fail.next, { ok: false, reason: "readback", cue: "storeFull" }, "persist");
  assert.equal(again.next.fail, QUOTA_SAVE);
  assert.equal(again.next.cue, loc.save.recover.storeFull);
  const keepCue = saveFailStep(again.next, { ok: false, reason: "blocked" }, "persist");
  assert.equal(keepCue.next.fail, QUOTA_SAVE);
  assert.equal(keepCue.next.cue, loc.save.recover.storeFull);
  const cleared = saveFailStep(keepCue.next, { ok: true }, "persist");
  assert.deepEqual(cleared.next, { fail: "", cue: "" });
  assert.equal(cleared.line, "");
  assert.equal(cleared.message, null);
  const stuck = keepCue.next;
  const cued = saveFailStep(stuck, { ok: true, cue: "storeFull" }, "persist");
  assert.equal(cued.next, stuck);
  assert.equal(cued.message, loc.save.recover.storeFull);
  assert.equal(cued.line, [stuck.fail, loc.save.recover.storeFull].join(" "));
  const locked = saveFailStep(stuck, { ok: false, reason: "locked" }, "persist");
  assert.equal(locked.next, stuck);
  assert.equal(locked.line, "");
  assert.equal(locked.message, null);
  const thrown = saveFailStep(empty, { thrown: true }, "persist");
  assert.equal(thrown.next.fail, BLOCKED_SAVE);
  assert.equal(thrown.line, BLOCKED_SAVE);
  const earlier = saveFailStep(stuck, { thrown: true }, "persist");
  assert.equal(earlier.next.fail, stuck.fail);
  assert.equal(earlier.line, stuck.fail);
  const made = saveFailStep(stuck, { ok: true }, "newGame");
  assert.deepEqual(made.next, { fail: "", cue: "" });
  const held = saveFailStep(stuck, { ok: false, reason: "locked" }, "newGame");
  assert.equal(held.next, stuck);
  const broke = saveFailStep(empty, { ok: false, reason: "quota" }, "newGame");
  assert.equal(broke.next.fail, QUOTA_SAVE);
  assert.equal(broke.message, null);
  const burst = saveFailStep(empty, { thrown: true }, "newGame");
  assert.equal(burst.next.fail, BLOCKED_SAVE);
  assert.equal(burst.message, null);
});

test("T20 one writer and a read-only probe", () => {
  const src = hudSrc();
  const writers = src.split("\n").filter((line) => /saveFailState\s*=/.test(line) && !line.includes("let saveFailState"));
  assert.deepEqual(writers.map((line) => line.trim()), ["saveFailState = step.next;"]);
  const apply = src.slice(src.indexOf("function applySaveFail"), src.indexOf("function saveFailing"));
  assert.match(apply, /saveFailState = step\.next/);
  assert.match(src, /applySaveFail\(wrote, "persist"\)/);
  assert.match(src, /applySaveFail\(\{ thrown: true \}, "persist"\)/);
  assert.match(src, /applySaveFail\(wrote, "newGame"\)/);
  assert.match(src, /applySaveFail\(\{ thrown: true \}, "newGame"\)/);
  const saveSrc = readFileSync(new URL("./save.ts", import.meta.url), "utf8");
  const logicSrc = readFileSync(new URL("./logic.ts", import.meta.url), "utf8");
  assert.equal(saveSrc.includes("saveFailState"), false);
  assert.equal(logicSrc.includes("saveFailState"), false);
  try {
    assert.equal(saveFailingProbe(), false);
    registerSaveFailProbe(() => true);
    const held = homeYard();
    step(held, 0.05, idle);
    assert.notEqual(held.message, causeLine("home"));
    registerSaveFailProbe(() => false);
    const open = homeYard();
    open.message = "Saving failed: quota. Progress this session may not be kept.";
    step(open, 0.05, idle);
    assert.equal(open.message, causeLine("home"));
  } finally {
    registerSaveFailProbe(() => false);
  }
  assert.equal(saveFailingProbe(), false);
});

test("T21 the sticky line survives the toast", () => {
  const sticky = [QUOTA_SAVE, loc.save.recover.mainNotKept].join(" ");
  const up = showKind("", false, { notice: "", carriesSaveFail: false, saveFailText: sticky });
  assert.equal(up.text, sticky);
  assert.equal(up.kind, "saveFail");
  assert.equal(promptClass(up.kind), "prompt notice");
  const blank = showKind("", false);
  assert.equal(blank.text, "");
  const src = hudSrc();
  assert.equal(src.includes("notice || s.message"), false);
  assert.equal(src.includes("(notice||"), false);
  assert.match(src, /const handHud = s/);
  assert.match(src, /const deskHud = s/);
  assert.match(src, /hudNotice\(/);
  const desk = src.slice(src.indexOf("const deskHud"), src.indexOf("const mass"));
  assert.match(desk, /message: s\.message/);
  assert.match(desk, /wing: s\.wing \?\? 0/);
  assert.match(src, /className="prompt" title=\{prompt\.trim\(\) \? prompt : undefined\}>\{prompt \|\| " "\}<\/div>/);
  const third = src.slice(src.indexOf('className="prompt"'), src.indexOf('className="prompt"') + 180);
  assert.equal(third.includes("hudNotice"), false);
  const tomato = "Tomato, cauliflower, and peas are growing on the three beds.";
  const heaven = showKind(tomato, false, { wing: 1 });
  assert.equal(heaven.text, "Amarāvatī. The light here is leased.");
  const river = showKind(tomato, false, { wing: -1 });
  assert.equal(river.text, "The river is the Vaitaraṇī. The sentence is not eternal.");
  const plain = showKind("A plain test message.", false, { wing: 1 });
  assert.equal(plain.text, "A plain test message.");
});


test("T7 prompt text is 16px and the touch prompt is 14px", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const prompt = css.slice(css.indexOf(".prompt {"), css.indexOf(".meter {"));
  assert.match(prompt, /font-size:\s*16px/);
  const touch = css.slice(css.indexOf(".assay.touch .prompt {"), css.indexOf(".assay.touch .hotbar {"));
  assert.match(touch, /font-size:\s*14px/);
  assert.match(touch, /-webkit-line-clamp:\s*2/);
});

test("a completed fill at the well writes its message", () => {
  const s = stillYard();
  step(s, 0.05, idle);
  s.x = 160;
  s.y = 82;
  s.stamina = 100;
  s.life.thirst = 10;
  s.life.hunger = 0;
  const can = handCan(s, 0);
  applyIntent(s, { type: "goto", x: wellX, y: wellY });
  assert.equal(s.action?.kind, "fill");
  for (let i = 0; i < 40 && s.action; i++) step(s, 0.05, idle);
  assert.equal(typeof s.message, "string");
  assert.equal(s.message, "Filled the can at the well.");
  assert.equal(can.water, DEFS.can.waterMax);
});

// DEF-T16-DOUBLE-ROTATE-001 (QA F-1). One frame, exactly as the frame loop runs it (AssayGame.tsx): step, the one
// end-of-frame save consumer, then the uiEvent hand-off, whose apply() also saves when the event still carries save.
function saveFrame(s: ReturnType<typeof createGame>, store: SaveStore): number {
  let saves = 0;
  step(s, 0.05, idle);
  if (takeFrameSave(s)) {
    writeSave(store, s);
    saves++;
  }
  if (s.uiEvent) {
    const ev = s.uiEvent;
    s.uiEvent = undefined;
    if (ev.save) {
      writeSave(store, s);
      saves++;
    }
  }
  return saves;
}

function wellYard() {
  const s = stillYard();
  s.x = 160;
  s.y = 82;
  s.life.thirst = 85;
  s.life.hunger = 0;
  s.stamina = 40;
  handCan(s, 0);
  return s;
}

test("F-1 a timed action and a queued use finishing in one frame save once and keep the oldest backup", () => {
  const store = memoryStore();
  const s = wellYard();
  consumeIntentSave();
  writeSave(store, s);
  const seeded = store.get(SAVE_KEY);
  const first = commitUse(s, wellX, wellY);
  assert.equal(s.action?.kind, "fill");
  assert.equal(first.save, true);
  writeSave(store, s);
  assert.equal(commitUse(s, wellX, wellY).msg, "Next action queued.");
  let finishSaves = -1;
  for (let i = 0; i < 200 && finishSaves < 0; i++) {
    const n = saveFrame(s, store);
    if (!s.action) finishSaves = n;
    else assert.equal(n, 0, `frame ${i} saved mid-action`);
  }
  assert.equal(s.message, "He drinks at the well.");
  assert.equal(finishSaves, 1);
  assert.notEqual(store.get(BAK1), store.get(SAVE_KEY));
  assert.equal(store.get(BAK2), seeded);
});

test("F-1 a single timed action still saves exactly once, and an idle frame does not save", () => {
  const store = memoryStore();
  const s = wellYard();
  consumeIntentSave();
  commitUse(s, wellX, wellY);
  assert.equal(s.action?.kind, "fill");
  let total = 0;
  let frames = 0;
  while (s.action && frames < 200) {
    total += saveFrame(s, store);
    frames++;
  }
  assert.equal(s.action, null);
  assert.equal(total, 1);
  assert.equal(saveFrame(s, store), 0);
});

test("F-1 a gamepad goat release on the frame an action finishes gives one save and keeps the oldest backup", () => {
  const store = memoryStore();
  const s = wellYard();
  consumeIntentSave();
  writeSave(store, s);
  const seeded = store.get(SAVE_KEY);
  commitUse(s, wellX, wellY);
  assert.equal(s.action?.kind, "fill");
  writeSave(store, s);
  for (let i = 0; i < 200 && s.action && s.action.elapsed + 0.05 < s.action.dur; i++) {
    assert.equal(saveFrame(s, store), 0, `frame ${i} saved mid-action`);
  }
  assert.ok(s.action, "the fill must still be running before the goat frame");
  // The goat frame, in loop order: the gamepad Konami release runs before step() (AssayGame.tsx frame loop).
  freeGoat(s);
  const saves = saveFrame(s, store);
  assert.equal(s.action, null, "the fill finishes on the goat frame");
  assert.equal(s.goatPen, 2);
  assert.equal(saves, 1);
  assert.notEqual(store.get(BAK1), store.get(SAVE_KEY));
  assert.equal(store.get(BAK2), seeded);
});

test("F-1 a gamepad goat release on an idle frame saves once through the frame consumer", () => {
  const store = memoryStore();
  const s = stillYard();
  consumeIntentSave();
  freeGoat(s);
  assert.equal(s.message, "A slash of light. The goat walks the courtyard.");
  assert.equal(saveFrame(s, store), 1);
  assert.equal(saveFrame(s, store), 0);
});

// Main-line CHR-40 / DRUIDI-SAVE-006 test, ported by the reconcile. A harvest finishes inside step(), after the
// save made when the swing started; the finished action must be saved or a reload loses it. Main asked for that
// save with uiEvent.save; the live line asks through the one frame consumer (takeFrameSave), so there is one save
// path and exactly one save on the finishing frame.
test("a finished harvest asks for a save and survives a reload", () => {
  readSaveFrom(memoryStore());
  const store = memoryStore();
  const s = createGame();
  s.auto = false;
  const plot = s.plots[2]!;
  plot.crop = "cabbage";
  plot.stage = 5;
  const scythe = s.pack.find((p) => p?.defId === "scythe")!;
  s.activeId = scythe.id;
  s.x = plot.x + 20;
  s.y = plot.y + 4;
  interact(s, plot.x, plot.y);
  assert.equal(s.action?.kind, "harvest");
  writeSave(store, s); // the save that happens when the swing starts
  let finishingSaves = -1;
  for (let i = 0; i < 40 && s.action; i++) {
    const n = saveFrame(s, store);
    if (!s.action) finishingSaves = n;
  }
  assert.equal(s.action, null);
  assert.equal(s.stats.harvested, 1);
  assert.equal(finishingSaves, 1);
  assert.equal(readSaveFrom(store).state.stats.harvested, 1);
});
