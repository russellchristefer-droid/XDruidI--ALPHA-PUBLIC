import assert from "node:assert/strict";
import test from "node:test";
import {
  onSound,
  setAnimalVolume,
  setBellVolume,
  setMusicVolume,
  setVolume,
  setWeatherVolume,
  soundState,
  toggleMute,
  type SoundState,
} from "./audio.ts";

// AUDIO-BUS-001 (audio-lead, 2026-12-22): verify audio.ts bus volume clamping,
// mute toggle independence, listener subscriptions, and localStorage persistence
// + malformed-storage recovery across reloads. Test only; no playback or wiring change.

const KEY = "xdruid-audio-v2";
const FRESH: SoundState = { volume: 0.7, weather: 1, music: 0.85, animals: 1, bell: 0.35, muted: false };

function restore(saved: SoundState) {
  setVolume(saved.volume);
  setWeatherVolume(saved.weather);
  setMusicVolume(saved.music);
  setAnimalVolume(saved.animals);
  setBellVolume(saved.bell);
  if (soundState().muted !== saved.muted) toggleMute();
}

function makeStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
    removeItem(k: string) {
      map.delete(k);
    },
    clear() {
      map.clear();
    },
    key(i: number) {
      return [...map.keys()][i] ?? null;
    },
    get length() {
      return map.size;
    },
  };
}

function withLocalStorage<T>(storage: Storage, fn: () => Promise<T> | T): Promise<T> | T {
  const prev = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true, writable: true });
  const cleanup = () => {
    if (prev) Object.defineProperty(globalThis, "localStorage", prev);
    else delete (globalThis as Record<string, unknown>).localStorage;
  };
  try {
    const res = fn();
    if (res instanceof Promise) return res.finally(cleanup);
    cleanup();
    return res;
  } catch (err) {
    cleanup();
    throw err;
  }
}

test("default soundState matches FRESH and returns a defensive copy", () => {
  const snap = soundState();
  assert.deepEqual(snap, FRESH);
  snap.volume = 0;
  snap.muted = true;
  assert.deepEqual(soundState(), FRESH);
});

test("all five bus volume setters clamp to [0, 1] and preserve in-range values", () => {
  const saved = soundState();
  try {
    setVolume(-0.5);
    assert.equal(soundState().volume, 0);
    setVolume(1.8);
    assert.equal(soundState().volume, 1);
    setVolume(0.42);
    assert.equal(soundState().volume, 0.42);

    setWeatherVolume(-2);
    assert.equal(soundState().weather, 0);
    setWeatherVolume(3);
    assert.equal(soundState().weather, 1);
    setWeatherVolume(0.6);
    assert.equal(soundState().weather, 0.6);

    setMusicVolume(-0.01);
    assert.equal(soundState().music, 0);
    setMusicVolume(1.01);
    assert.equal(soundState().music, 1);
    setMusicVolume(0.25);
    assert.equal(soundState().music, 0.25);

    setAnimalVolume(-10);
    assert.equal(soundState().animals, 0);
    setAnimalVolume(10);
    assert.equal(soundState().animals, 1);
    setAnimalVolume(0.8);
    assert.equal(soundState().animals, 0.8);

    setBellVolume(-0.1);
    assert.equal(soundState().bell, 0);
    setBellVolume(2.2);
    assert.equal(soundState().bell, 1);
    setBellVolume(0.5);
    assert.equal(soundState().bell, 0.5);
  } finally {
    restore(saved);
  }
});

test("toggleMute flips muted without altering any bus volume level", () => {
  const saved = soundState();
  try {
    setVolume(0.55);
    setWeatherVolume(0.4);
    setMusicVolume(0.3);
    setAnimalVolume(0.9);
    setBellVolume(0.2);
    const before = soundState();
    assert.equal(before.muted, false);

    toggleMute();
    assert.deepEqual(soundState(), { ...before, muted: true });

    toggleMute();
    assert.deepEqual(soundState(), before);
  } finally {
    restore(saved);
  }
});

test("onSound notifies on every bus change and mute toggle, and unsubscribes cleanly", () => {
  const saved = soundState();
  let calls = 0;
  const off = onSound(() => {
    calls += 1;
  });
  try {
    setVolume(0.5);
    setWeatherVolume(0.5);
    setMusicVolume(0.5);
    setAnimalVolume(0.5);
    setBellVolume(0.5);
    toggleMute();
    assert.equal(calls, 6);

    off();
    toggleMute();
    setVolume(0.7);
    assert.equal(calls, 6);
  } finally {
    off();
    restore(saved);
  }
});

test("setters and toggleMute persist full SoundState to localStorage under xdruid-audio-v2", () => {
  const saved = soundState();
  const storage = makeStorage();
  withLocalStorage(storage, () => {
    try {
      setVolume(0.33);
      setWeatherVolume(0.44);
      setMusicVolume(0.55);
      setAnimalVolume(0.66);
      setBellVolume(0.77);
      toggleMute();
      const raw = storage.getItem(KEY);
      assert.ok(raw, "persisted JSON present");
      assert.deepEqual(JSON.parse(raw), {
        volume: 0.33,
        weather: 0.44,
        music: 0.55,
        animals: 0.66,
        bell: 0.77,
        muted: true,
      });
    } finally {
      restore(saved);
    }
  });
});

test("reload reads persisted SoundState, clamps out-of-range fields, and recovers from corrupt JSON", async () => {
  const valid: SoundState = { volume: 0.25, weather: 0.5, music: 0.4, animals: 0.75, bell: 0.1, muted: true };
  await withLocalStorage(makeStorage({ [KEY]: JSON.stringify(valid) }), async () => {
    const mod = (await import("./audio.ts?case=valid-reload")) as typeof import("./audio.ts");
    assert.deepEqual(mod.soundState(), valid);
  });

  const dirty = { volume: 2.5, weather: -0.4, music: "loud", animals: null, bell: 0.5, muted: "true" };
  await withLocalStorage(makeStorage({ [KEY]: JSON.stringify(dirty) }), async () => {
    const mod = (await import("./audio.ts?case=dirty-reload")) as typeof import("./audio.ts");
    assert.deepEqual(mod.soundState(), {
      volume: 1,
      weather: 0,
      music: FRESH.music,
      animals: FRESH.animals,
      bell: 0.5,
      muted: false,
    });
  });

  await withLocalStorage(makeStorage({ [KEY]: "{not-valid-json" }), async () => {
    const mod = (await import("./audio.ts?case=corrupt-reload")) as typeof import("./audio.ts");
    assert.deepEqual(mod.soundState(), FRESH);
  });
});
