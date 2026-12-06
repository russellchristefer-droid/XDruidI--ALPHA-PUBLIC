import { SAVE_KEY, createGame, defaultFlowers, ensureAuto, ensureBirds, ensureFishing, ensureHealth, ensureFaint, ensureLife, ensureMagic, ensureReaper, ensureHand, ensureXiang64, ensureMaid, ensureStable, ensureGoatPen, ensureCourtHerd, ensureSow, ensureSkills, ensureWeather, ensureWing, lockBeds, placeCourtSpawn, placeHerd, ensureFarmRack, ensureCreatureMemory, loc, type GameState } from "./content.ts";
import { trackSave, trackLoad } from "./telemetry.ts";
import { logError } from "./errorLog.ts";

export const BAK1 = `${SAVE_KEY}.bak1`;
export const BAK2 = `${SAVE_KEY}.bak2`;
export const QUARANTINE = `${SAVE_KEY}-quarantine`;
/** The farmland as it was before a later experiment. Never rotated away. */
export const LANDMARK = `${SAVE_KEY}.farmland`;
/** Append-only list of quarantine copies. Old quarantine keys are never reused. */
export const QUARANTINE_INDEX = `${SAVE_KEY}-quarantine-index`;

/** Envelope and state stay on version 1. Migrations may only add fields. */
export const CURRENT_SAVE_VERSION = 1;

export type Migration = {
  from: number;
  to: number;
  up: (state: GameState) => void;
};

/** Empty on purpose. A future order appends { from, to, up } steps. */
export const MIGRATIONS: Migration[] = [];

export type SaveStore = {
  get(key: string): string | null;
  set(key: string, value: string): void;
  del(key: string): void;
  /** Read-only key list. The recovery guard reads only `${SAVE_KEY}-quarantine-` keys. */
  keys(): string[];
};

type Envelope = { version: 1; sum: string; state: GameState };

type IndexEntry = { key: string; hash: string; reason: string; at: string; copy?: string };

const ALL_BAD = "Every saved copy was unreadable. Copies were kept. Starting a new game.";
const FUTURE_SAVE = "This save is from a newer version of the game. Playing on, but nothing will be saved this session so it stays safe.";

let sessionLock = false;
let loadNotice = "";
/** Panel is up. Not saved. Blocks every storage writer and the sim. */
let recoverPending = false;
/** Set after a pick until the first successful main write. Not saved. */
let recoverHold = false;
/** The one allowed retry of a damaged main. Not saved. */
let mainRetryDone = false;
const cueShown = { storeFull: false, mainNotKept: false, indexUnreadable: false };

export function recoverIsPending(): boolean {
  return recoverPending;
}

function resetRecoverSession(): void {
  sessionLock = false;
  loadNotice = "";
  recoverPending = false;
  recoverHold = false;
  mainRetryDone = false;
  cueShown.storeFull = false;
  cueShown.mainNotKept = false;
  cueShown.indexUnreadable = false;
}

export function savesLocked(): boolean {
  return sessionLock;
}

export function takeLoadNotice(): string {
  const note = loadNotice;
  loadNotice = "";
  return note;
}

export function preferNotice(notice: string, message: string): string {
  return notice || message;
}

/** Enter must not activate a focused button while the yard is up. */
export function playEnterBlocked(key: string, typing: boolean): boolean {
  return key === "Enter" && !typing;
}

export function checksum(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function encodeState(s: GameState): string {
  const copy = structuredClone(s);
  delete copy.uiEvent;
  delete copy.faintShow;
  delete copy.faintNote;
  copy.message = "";
  const body = JSON.stringify(copy);
  const envelope: Envelope = { version: 1, sum: checksum(body), state: copy };
  return JSON.stringify(envelope);
}

export function decodeState(raw: string): { ok: true; state: GameState } | { ok: false; reason: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "unreadable" };
  }
  if (!parsed || typeof parsed !== "object") return { ok: false, reason: "not an object" };
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.sum === "string" && obj.state && typeof obj.state === "object") {
    const body = JSON.stringify(obj.state);
    if (checksum(body) !== obj.sum) return { ok: false, reason: "checksum" };
    return accept(obj.state as GameState);
  }
  return accept(parsed as GameState);
}

function accept(state: GameState): { ok: true; state: GameState } | { ok: false; reason: string } {
  const version = (state as { version?: unknown } | null)?.version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    return { ok: false, reason: "shape" };
  }
  if (version > CURRENT_SAVE_VERSION) return { ok: false, reason: "future" };
  if (!state || !Array.isArray(state.pack) || state.pack.length !== 28) {
    return { ok: false, reason: "shape" };
  }
  if (typeof state.rng !== "number") state.rng = 1;
  if (!state.flowers || !state.flowers.length) state.flowers = defaultFlowers();
  return { ok: true, state };
}

function readIndex(store: SaveStore): IndexEntry[] | null {
  const raw = store.get(QUARANTINE_INDEX);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed as IndexEntry[];
  } catch {
    return null;
  }
}

function hex4(): string {
  return Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
}

/** Copy a bad payload. Never deletes the source and never overwrites an existing key. */
export function quarantineKeep(store: SaveStore, sourceKey: string, raw: string, reason: string): boolean {
  const hash = checksum(raw);
  const index = readIndex(store);
  if (index) {
    const prior = index.find((entry) => entry.hash === hash);
    if (prior) {
      const copyKey = prior.copy ?? prior.key;
      if (!index.some((entry) => entry.hash === hash && entry.key === sourceKey)) {
        index.push({ key: sourceKey, hash, reason, at: new Date().toISOString(), copy: copyKey });
        store.set(QUARANTINE_INDEX, JSON.stringify(index));
      }
      return true;
    }
  }
  let qkey = "";
  for (let n = 0; n < 8; n++) {
    const stamp = new Date().toISOString();
    qkey = `${SAVE_KEY}-quarantine-${sourceKey}-${stamp}-${hex4()}`;
    if (store.get(qkey) == null) break;
    qkey = "";
  }
  if (!qkey) return false;
  store.set(qkey, raw);
  if (store.get(qkey) !== raw) return false;
  if (index) {
    index.push({ key: sourceKey, hash, reason, at: new Date().toISOString(), copy: qkey });
    store.set(QUARANTINE_INDEX, JSON.stringify(index));
  }
  return true;
}

function keptValues(before: unknown, after: unknown): boolean {
  if (before === after) return true;
  if (typeof before !== "object" || before === null) return false;
  if (typeof after !== "object" || after === null) return false;
  if (Array.isArray(before)) {
    if (!Array.isArray(after) || after.length < before.length) return false;
    return before.every((value, i) => keptValues(value, after[i]));
  }
  for (const key of Object.keys(before as Record<string, unknown>)) {
    if (!keptValues((before as Record<string, unknown>)[key], (after as Record<string, unknown>)[key])) return false;
  }
  return true;
}

/**
 * Ordered additive migrations. Shipped MIGRATIONS is empty.
 * up() may only add fields. A changed or missing value aborts.
 */
export function migrateChain(
  state: GameState,
  raw: string,
  store: SaveStore,
  target: number,
  migrations: Migration[],
): { ok: true } | { ok: false; reason: string } {
  let version = state.version as number;
  while (version < target) {
    const step = migrations.find((m) => m.from === version && m.to === version + 1);
    if (!step) return { ok: false, reason: "shape" };
    const pre = `${SAVE_KEY}.pre-migrate-v${version}`;
    if (!sessionLock && store.get(pre) == null) {
      store.set(pre, raw);
      if (store.get(pre) !== raw) return { ok: false, reason: "copy" };
    }
    const before = structuredClone(state);
    step.up(state);
    if (!keptValues(before, state)) return { ok: false, reason: "mutate" };
    version = step.to;
  }
  return { ok: true };
}

function normalize(state: GameState): GameState {
  lockBeds(state);
  placeCourtSpawn(state);
  placeHerd(state);
  ensureBirds(state);
  ensureReaper(state);
  ensureHand(state);
  ensureXiang64(state);
  ensureMaid(state);
  ensureStable(state);
  ensureGoatPen(state);
  ensureCourtHerd(state);
  ensureSow(state);
  ensureCreatureMemory(state);
  ensureWeather(state);
  ensureLife(state);
  ensureFishing(state);
  ensureMagic(state);
  ensureSkills(state);
  ensureHealth(state);
  ensureAuto(state);
  ensureWing(state);
  ensureFaint(state);
  return state;
}

export type SaveCue = "storeFull" | "mainNotKept" | "indexUnreadable";

export type SaveWrite =
  | { ok: true; cue?: SaveCue }
  | { ok: false; reason: "quota" | "blocked" | "readback" | "locked" | "index"; cue?: SaveCue };

function writeFailure(err: unknown): "quota" | "blocked" {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") return "quota";
  return "blocked";
}

function rawOk(raw: string | null): raw is string {
  return raw != null && decodeState(raw).ok;
}

function onceCue(id: SaveCue | undefined): SaveCue | undefined {
  if (!id || cueShown[id]) return undefined;
  cueShown[id] = true;
  return id;
}

function withCue(result: SaveWrite, cue: SaveCue | undefined): SaveWrite {
  if (!cue) return result;
  return { ...result, cue };
}

/** The live failure line. Locked, and an unreadable index, do not use it. */
export function saveFailText(wrote: SaveWrite): string {
  if (wrote.ok || wrote.reason === "locked" || wrote.reason === "index") return "";
  if (wrote.cue === "indexUnreadable") return "";
  if (wrote.cue === "mainNotKept" && wrote.reason !== "quota") return "";
  return `Saving failed: ${wrote.reason}. Progress this session may not be kept.`;
}

export function saveCueText(wrote: SaveWrite): string {
  if (wrote.cue === "storeFull") return loc.save.recover.storeFull;
  if (wrote.cue === "mainNotKept") return loc.save.recover.mainNotKept;
  if (wrote.cue === "indexUnreadable") return loc.save.recover.indexUnreadable;
  return "";
}

const BLOCKED_SAVE = "Saving failed: blocked. Progress this session may not be kept.";

export type SaveFailState = { fail: string; cue: string };

export type SaveFailOutcome = SaveWrite | { thrown: true };

/** Pure. The only description of how a save result becomes the sticky failure. */
export function saveFailStep(
  prev: SaveFailState,
  outcome: SaveFailOutcome,
  path: "persist" | "newGame",
): { next: SaveFailState; line: string; message: string | null } {
  if ("thrown" in outcome) {
    const fail = prev.fail || BLOCKED_SAVE;
    return { next: { fail, cue: prev.cue }, line: fail, message: null };
  }
  if (!outcome.ok && outcome.reason === "locked") return { next: prev, line: "", message: null };
  const cueText = saveCueText(outcome);
  if (outcome.ok) {
    if (!cueText) return { next: { fail: "", cue: "" }, line: "", message: null };
    return { next: prev, line: [prev.fail, cueText].filter(Boolean).join(" "), message: cueText };
  }
  if (path === "newGame") {
    const text = `Saving failed: ${outcome.reason}. Progress this session may not be kept.`;
    const fail = prev.fail || text;
    return { next: { fail, cue: prev.cue }, line: fail, message: null };
  }
  const text = saveFailText(outcome);
  if (!text) return { next: prev, line: [prev.fail, cueText].filter(Boolean).join(" "), message: cueText || null };
  const fail = prev.fail || text;
  const cue = cueText || prev.cue;
  return { next: { fail, cue }, line: [fail, cue].filter(Boolean).join(" "), message: null };
}

export function pickToast(notice: string, line: string): string {
  return line ? [notice, line].join(" ") : notice;
}

export type NoticeKind = "loader" | "saveFail" | "system" | "prompt";

function wingLine(message: string, wing: number): string {
  if (!message.startsWith("Tomato, cauliflower")) return message;
  if (wing === 1) return "Amarāvatī. The light here is leased.";
  if (wing === -1) return "The river is the Vaitaraṇī. The sentence is not eternal.";
  return message;
}

/** What prompt divs (i) and (ii) render. Div (iii) does not call this. */
export function hudNotice(input: {
  notice: string;
  carriesSaveFail: boolean;
  saveFailText: string;
  message: string;
  wing?: number;
  system: boolean;
}): { text: string; kind: NoticeKind } {
  const message = input.wing == null ? input.message : wingLine(input.message, input.wing);
  if (input.notice && input.carriesSaveFail) return { text: input.notice, kind: "loader" };
  if (input.saveFailText) return { text: input.saveFailText, kind: "saveFail" };
  if (input.notice) return { text: input.notice, kind: "loader" };
  if (input.system && message && message === input.message) return { text: message, kind: "system" };
  return { text: message, kind: "prompt" };
}

export function promptClass(kind: NoticeKind): string {
  return kind === "prompt" ? "prompt" : "prompt notice";
}

let saveFailProbe: () => boolean = () => false;

export function registerSaveFailProbe(fn: () => boolean): void {
  saveFailProbe = fn;
}

export function saveFailingProbe(): boolean {
  return saveFailProbe();
}

const QUARANTINE_PREFIX = `${SAVE_KEY}-quarantine-`;

/** yes: a quarantine copy already holds this payload. unreadable: the index cannot be trusted. */
function mainCopyKept(store: SaveStore, raw: string): "yes" | "no" | "unreadable" {
  const index = readIndex(store);
  if (index === null) return "unreadable";
  const hash = checksum(raw);
  if (index.some((entry) => entry.hash === hash)) return "yes";
  for (const key of store.keys()) {
    if (!key.startsWith(QUARANTINE_PREFIX)) continue;
    if (store.get(key) === raw) return "yes";
  }
  return "no";
}

type MainCopyStatus = "absent" | "valid" | "kept" | "notKept";

/** Read-only. Kept means the damaged main's bytes are already in storage. */
function mainCopyStatus(store: SaveStore, mainRaw: string | null): MainCopyStatus {
  if (mainRaw == null) return "absent";
  const decoded = decodeState(mainRaw);
  if (decoded.ok || decoded.reason === "future") return "valid";
  return mainCopyKept(store, mainRaw) === "yes" ? "kept" : "notKept";
}

/**
 * First save after a pick. A damaged main is not overwritten unless a quarantine
 * copy already holds those bytes. An unreadable index is not retried.
 */
function holdGuard(store: SaveStore): { blocked: false } | { blocked: true; reason: "quota" | "index"; cue: SaveCue } {
  const raw = store.get(SAVE_KEY);
  if (raw == null) return { blocked: false };
  const decoded = decodeState(raw);
  if (decoded.ok || decoded.reason === "future") return { blocked: false };
  const kept = mainCopyKept(store, raw);
  if (kept === "unreadable") return { blocked: true, reason: "index", cue: "indexUnreadable" };
  if (kept === "yes") return { blocked: false };
  if (!mainRetryDone) {
    mainRetryDone = true;
    let wrote = false;
    try {
      wrote = quarantineKeep(store, SAVE_KEY, raw, "pre-overwrite");
    } catch {
      wrote = false;
    }
    if (wrote || mainCopyKept(store, raw) === "yes") return { blocked: false };
  }
  return { blocked: true, reason: "quota", cue: "mainNotKept" };
}

/** Main-line ANALYTICS-001 / ERR-001 hooks kept on the live save path (reconcile): a local telemetry event per
 * save, and a local error-log record when a save fails. A locked save is not a failure. */
export function writeSave(store: SaveStore, s: GameState): SaveWrite {
  const wrote = writeSaveCore(store, s);
  if (wrote.ok) trackSave(true);
  else if (wrote.reason !== "locked") {
    trackSave(false, wrote.reason);
    logError(new Error(`save ${wrote.reason}`), "writeSave");
  }
  return wrote;
}

function writeSaveCore(store: SaveStore, s: GameState): SaveWrite {
  if (sessionLock || recoverPending) return { ok: false, reason: "locked" };
  let cue: SaveCue | undefined;
  try {
    const rack = ensureFarmRack(s);
    let skipBak2 = false;
    if (recoverHold) {
      const guard = holdGuard(store);
      if (guard.blocked) return withCue({ ok: false, reason: guard.reason }, onceCue(guard.cue));
      const bak1 = store.get(BAK1);
      const bak2 = store.get(BAK2);
      if (rawOk(bak2) && bak2 !== bak1) {
        let kept = false;
        try {
          kept = quarantineKeep(store, BAK2, bak2, "pre-rotate");
        } catch {
          kept = false;
        }
        if (!kept) {
          skipBak2 = true;
          cue = onceCue("storeFull");
        }
      }
    }
    const cur = store.get(SAVE_KEY);
    const bak1 = store.get(BAK1);
    if (!skipBak2 && rawOk(bak1)) {
      store.set(BAK2, bak1);
      if (store.get(BAK2) !== bak1) return withCue({ ok: false, reason: "readback" }, cue);
    }
    if (rawOk(cur)) {
      store.set(BAK1, cur);
      if (store.get(BAK1) !== cur) return withCue({ ok: false, reason: "readback" }, cue);
    }
    const raw = encodeState(s);
    store.set(SAVE_KEY, raw);
    if (store.get(SAVE_KEY) !== raw) return withCue({ ok: false, reason: "readback" }, cue);
    if ((rack.seeds[rack.at] ?? 0) === 0 && !store.get(LANDMARK)) {
      try {
        store.set(LANDMARK, raw);
      } catch {
        /* The main copy is already verified. */
      }
    }
    if (recoverHold) recoverHold = false;
    return withCue({ ok: true }, cue);
  } catch (err) {
    return withCue({ ok: false, reason: writeFailure(err) }, cue);
  }
}

/** New game replaces the main key in place. Missing backups are not recreated and nothing is deleted. */
export function supersedeSave(store: SaveStore, s: GameState): SaveWrite {
  if (sessionLock || recoverPending) return { ok: false, reason: "locked" };
  try {
    const raw = encodeState(s);
    store.set(SAVE_KEY, raw);
    if (store.get(SAVE_KEY) !== raw) return { ok: false, reason: "readback" };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: writeFailure(err) };
  }
}

/** New game keeps a future-version lock only while that newer main key is still there. */
export function refreshSaveLock(store: SaveStore): void {
  sessionLock = false;
  const raw = store.get(SAVE_KEY);
  if (!raw) return;
  const decoded = decodeState(raw);
  if (!decoded.ok && decoded.reason === "future") sessionLock = true;
}

/** Keep the current main string under a new archive key. Does not rotate or delete. */
export function archiveMain(store: SaveStore): SaveWrite {
  if (sessionLock || recoverPending) return { ok: false, reason: "locked" };
  const raw = store.get(SAVE_KEY);
  if (raw == null) return { ok: true };
  let qkey = "";
  for (let n = 0; n < 6; n++) {
    const extra = n === 0 ? "" : `-${hex4()}`;
    qkey = `${SAVE_KEY}.archive-${new Date().toISOString()}${extra}`;
    if (store.get(qkey) == null) break;
    qkey = "";
  }
  if (!qkey) return { ok: false, reason: "quota" };
  store.set(qkey, raw);
  if (store.get(qkey) !== raw) return { ok: false, reason: "readback" };
  return { ok: true };
}

export type SaveSource = "main" | "bak1" | "bak2" | "farmland" | "fresh";

export type BackupRow = {
  key: string;
  source: Exclude<SaveSource, "fresh">;
  status: "valid" | "damaged";
  day: number | null;
  hh: string;
  mm: string;
  reason: string;
  label: string;
  line: string;
  selectable: boolean;
};

export type LoadResult = {
  state: GameState;
  source: SaveSource;
  notice: string;
  list: BackupRow[];
  recovered: boolean;
  pending: boolean;
};

export type SaveProbe = { ok: boolean; day: number | null; future: boolean };

const SOURCE_OF: Record<string, SaveSource> = {
  [SAVE_KEY]: "main",
  [BAK1]: "bak1",
  [BAK2]: "bak2",
  [LANDMARK]: "farmland",
};

const COPY_ORDER = [SAVE_KEY, BAK1, BAK2, LANDMARK] as const;

function sourceLabel(source: Exclude<SaveSource, "fresh">): string {
  if (source === "bak1") return loc.save.recover.optBak1;
  if (source === "bak2") return loc.save.recover.optBak2;
  if (source === "farmland") return loc.save.recover.optLandmark;
  return loc.save.recover.optMain;
}

function clock24(time: number): { hh: string; mm: string } {
  const mins = Math.floor(6 * 60 + time * 16 * 60);
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return { hh: String(h).padStart(2, "0"), mm: String(m).padStart(2, "0") };
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function noticeFor(source: SaveSource, day: number, status: MainCopyStatus): string {
  const dayText = String(day);
  if (source === "main") return loc.save.recover.fromMain;
  const pack =
    status === "kept" ? loc.save.recover
    : status === "absent" ? loc.save.recover.noMain
    : status === "notKept" ? loc.save.recover.notKept
    : null;
  if (!pack) return "";
  if (source === "bak1") return fill(pack.fromBak1, { day: dayText });
  if (source === "bak2") return fill(pack.fromBak2, { day: dayText });
  if (source === "farmland") return fill(pack.fromLandmark, { day: dayText });
  return "";
}

function keepBad(store: SaveStore, key: string, raw: string, reason: string): boolean {
  try {
    return quarantineKeep(store, key, raw, reason);
  } catch {
    return false;
  }
}

/**
 * Shared load. Auto pick and the panel pick both go through here:
 * decode (checksum, shape) → migrate only when version < 1 (unreachable: shape rejects it) → normalize.
 */
export const saveLoad = {
  migrate: migrateChain,
  copy(store: SaveStore, key: string): { ok: true; state: GameState } | { ok: false; reason: string } {
    const raw = store.get(key);
    if (raw == null) return { ok: false, reason: "unreadable" };
    const decoded = decodeState(raw);
    if (!decoded.ok) return decoded;
    if ((decoded.state.version as number) < 1) {
      const clone = structuredClone(decoded.state);
      const migrated = saveLoad.migrate(clone, raw, store, CURRENT_SAVE_VERSION, MIGRATIONS);
      if (!migrated.ok) return migrated;
      return { ok: true, state: normalize(clone) };
    }
    if ((decoded.state.version as number) < CURRENT_SAVE_VERSION) {
      const migrated = saveLoad.migrate(decoded.state, raw, store, CURRENT_SAVE_VERSION, MIGRATIONS);
      if (!migrated.ok) return migrated;
    }
    return { ok: true, state: normalize(decoded.state) };
  },
};

/** Read-only list of copies that exist. Absent keys are omitted. Does not quarantine or migrate. */
export function listValidBackups(store: SaveStore): BackupRow[] {
  const rows: BackupRow[] = [];
  for (const key of COPY_ORDER) {
    const raw = store.get(key);
    if (raw == null) continue;
    const source = (SOURCE_OF[key] ?? "main") as Exclude<SaveSource, "fresh">;
    const label = sourceLabel(source);
    const decoded = decodeState(raw);
    if (decoded.ok && (decoded.state.version as number) < 1) {
      const clone = structuredClone(decoded.state);
      const migrated = saveLoad.migrate(clone, raw, store, CURRENT_SAVE_VERSION, MIGRATIONS);
      if (!migrated.ok) {
        rows.push({
          key,
          source,
          status: "damaged",
          day: null,
          hh: "",
          mm: "",
          reason: migrated.reason,
          label,
          line: `${label} — ${loc.save.recover.damagedKept}`,
          selectable: false,
        });
        continue;
      }
    }
    if (!decoded.ok) {
      rows.push({
        key,
        source,
        status: "damaged",
        day: null,
        hh: "",
        mm: "",
        reason: decoded.reason,
        label,
        line: `${label} — ${loc.save.recover.damagedKept}`,
        selectable: false,
      });
      continue;
    }
    const clock = clock24(decoded.state.time);
    rows.push({
      key,
      source,
      status: "valid",
      day: decoded.state.day,
      hh: clock.hh,
      mm: clock.mm,
      reason: "",
      label,
      line: fill(loc.save.recover.row, { label, day: String(decoded.state.day), hh: clock.hh, mm: clock.mm }),
      selectable: true,
    });
  }
  return rows;
}

export type RecoverPanel = {
  title: string;
  rows: BackupRow[];
  preselect: string | null;
  keep: string;
};

/** Presentation only. Null unless this load is waiting on a choice. */
export function recoverWithChoice(list: BackupRow[]): RecoverPanel | null {
  if (!recoverPending) return null;
  const first = list.find((row) => row.selectable);
  return {
    title: loc.save.recover.title,
    rows: list,
    preselect: first?.key ?? null,
    keep: loc.save.recover.keep,
  };
}

/** Read-only. Does not quarantine, migrate, rotate, or write. A missing main key is not filled from backups. */
export function probeSave(store: SaveStore): SaveProbe {
  if (store.get(SAVE_KEY) == null) return { ok: false, day: null, future: false };
  let ok = false;
  let day: number | null = null;
  let future = false;
  for (const key of COPY_ORDER) {
    const raw = store.get(key);
    if (!raw) continue;
    const decoded = decodeState(raw);
    if (decoded.ok) {
      if (day == null) day = decoded.state.day;
      ok = true;
    } else if (decoded.reason === "future") {
      future = true;
      ok = true;
    }
  }
  return { ok, day, future };
}

function finishLoad(picked: GameState | null, source: SaveSource, list: BackupRow[], recovered: boolean, pending: boolean): LoadResult {
  if (!picked) return { state: createGame(), source: "fresh", notice: loadNotice, list, recovered, pending };
  return { state: picked, source, notice: loadNotice, list, recovered, pending };
}

export function readSaveFrom(store: SaveStore): LoadResult {
  resetRecoverSession();
  let picked: GameState | null = null;
  let source: SaveSource = "fresh";
  let keptForNotice = false;
  const mainRaw = store.get(SAVE_KEY);
  const mainMissing = mainRaw == null;
  const list = listValidBackups(store);
  for (const key of COPY_ORDER) {
    const raw = store.get(key);
    if (!raw) continue;
    const loaded = saveLoad.copy(store, key);
    if (loaded.ok) {
      if (!picked) {
        picked = loaded.state;
        source = SOURCE_OF[key] ?? "main";
      }
      continue;
    }
    trackLoad(false, loaded.reason);
    logError(new Error(loaded.reason), `readSave:${key}`);
    if (keepBad(store, key, raw, loaded.reason) && !picked) keptForNotice = true;
    if (key === SAVE_KEY && loaded.reason === "future") sessionLock = true;
  }
  // Main-line telemetry (ANALYTICS-001): one load event; a failed copy is also recorded above.
  if (picked) trackLoad(true);
  else trackLoad(false, "no valid save");
  const backupValid = list.some((row) => row.selectable && row.source !== "main");
  const mainDamaged = mainMissing || list.some((row) => row.source === "main" && !row.selectable);
  const pending = !sessionLock && mainDamaged && backupValid;
  const recovered = keptForNotice || (mainMissing && backupValid);
  recoverPending = pending;
  const mainStatus = mainCopyStatus(store, store.get(SAVE_KEY));
  if (sessionLock) loadNotice = FUTURE_SAVE;
  else if (keptForNotice && !picked) loadNotice = ALL_BAD;
  else if (pending && picked) loadNotice = noticeFor(source, picked.day, mainStatus);
  else if (keptForNotice && picked) loadNotice = noticeFor(source, picked.day, mainStatus);
  else loadNotice = "";
  return finishLoad(picked, source, list, recovered, pending);
}

/** Panel pick. Same load function as the auto pick. Clears the panel lock and holds the next save. */
export function applyRecoverPick(store: SaveStore, intent: { recoverPick: string }): LoadResult {
  const list = listValidBackups(store);
  const row = list.find((item) => item.key === intent.recoverPick);
  if (!recoverPending || !row?.selectable) {
    return finishLoad(null, "fresh", list, false, recoverPending);
  }
  const loaded = saveLoad.copy(store, row.key);
  if (!loaded.ok) {
    if (keepBad(store, row.key, store.get(row.key) ?? "", loaded.reason)) {
      /* The copy went bad between the list and the pick. */
    }
    return finishLoad(null, "fresh", listValidBackups(store), false, true);
  }
  recoverPending = false;
  recoverHold = true;
  loadNotice = noticeFor(row.source, loaded.state.day, mainCopyStatus(store, store.get(SAVE_KEY)));
  return {
    state: loaded.state,
    source: row.source,
    notice: loadNotice,
    list,
    recovered: true,
    pending: false,
  };
}
