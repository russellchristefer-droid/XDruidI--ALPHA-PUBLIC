import assert from "node:assert/strict";
import test from "node:test";

// AUDIO-TOLL-001 (audio-lead, 2026-12-23): verify audio.ts tollHour
// (first-reading silence, morning/noon/evening mark transitions, overlap/mute/
// bell-level gates, 6 s envelope cap) and syncSky (sky bus targets,
// same-sky deduplication, and thunder bolt deduplication). Test only; no
// playback or wiring change.

type TargetCall = { value: number; startTime: number; timeConstant: number };
type ValueCall = { value: number; time: number };
type RampCall = { value: number; endTime: number };

class FakeGainParam {
  value = 1;
  targets: TargetCall[] = [];
  values: ValueCall[] = [];
  ramps: RampCall[] = [];
  setTargetAtTime(value: number, startTime: number, timeConstant: number) {
    this.value = value;
    this.targets.push({ value, startTime, timeConstant });
  }
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.values.push({ value, time });
  }
  linearRampToValueAtTime(value: number, endTime: number) {
    this.value = value;
    this.ramps.push({ value, endTime });
  }
}

class FakeGainNode {
  gain = new FakeGainParam();
  connectedTo: unknown[] = [];
  disconnected = false;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
  }
  disconnect() {
    this.disconnected = true;
  }
}

class FakeBufferSourceNode {
  buffer: { url: string; duration: number } | null = null;
  loop = false;
  startedAt: number | undefined;
  stoppedAt: number | undefined;
  connectedTo: unknown[] = [];
  disconnected = false;
  onended: (() => void) | null = null;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
  }
  disconnect() {
    this.disconnected = true;
  }
  start(when?: number) {
    this.startedAt = when ?? 0;
  }
  stop(when?: number) {
    this.stoppedAt = when ?? 0;
  }
}

class FakeAudioContext {
  state: "running" | "suspended" = "running";
  currentTime = 10;
  destination = { kind: "destination" };
  gains: FakeGainNode[] = [];
  sources: FakeBufferSourceNode[] = [];
  createGain() {
    const g = new FakeGainNode();
    this.gains.push(g);
    return g;
  }
  createBufferSource() {
    const s = new FakeBufferSourceNode();
    this.sources.push(s);
    return s;
  }
  async resume() {
    this.state = "running";
  }
  async decodeAudioData(arr: ArrayBuffer) {
    const url = new TextDecoder().decode(new Uint8Array(arr));
    const duration = url.includes("bell.mp3") ? 10 : 2;
    return {
      url,
      duration,
      sampleRate: 44100,
      getChannelData: () => new Float32Array([0.1, 0.2, 0.1]),
    };
  }
}

async function withAudioEnv(
  caseName: string,
  fn: (
    mod: typeof import("./audio.ts"),
    ctx: FakeAudioContext,
  ) => Promise<void> | void,
) {
  const prevWin = Object.getOwnPropertyDescriptor(globalThis, "window");
  const prevDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
  const prevAudio = Object.getOwnPropertyDescriptor(globalThis, "Audio");
  const prevFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");
  const prevLS = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

  let createdCtx: FakeAudioContext | null = null;
  class TrackedAudioContext extends FakeAudioContext {
    constructor() {
      super();
      createdCtx = this;
    }
  }

  const fakeWin = {
    AudioContext: TrackedAudioContext,
    setInterval: () => 1,
    setTimeout: () => 1,
  };
  const fakeDoc = {
    visibilityState: "visible",
    addEventListener: () => {},
  };
  class FakeAudio {
    canPlayType() {
      return "probably";
    }
  }
  const fakeFetch = async (url: string) => ({
    ok: true,
    arrayBuffer: async () => new TextEncoder().encode(url).buffer,
  });

  Object.defineProperty(globalThis, "window", { value: fakeWin, configurable: true, writable: true });
  Object.defineProperty(globalThis, "document", { value: fakeDoc, configurable: true, writable: true });
  Object.defineProperty(globalThis, "Audio", { value: FakeAudio, configurable: true, writable: true });
  Object.defineProperty(globalThis, "fetch", { value: fakeFetch, configurable: true, writable: true });
  delete (globalThis as Record<string, unknown>).localStorage;

  try {
    const mod = (await import(`./audio.ts?toll-sky=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
    mod.armWind();
    // Flush async preload() and loadBell() microtasks so bellBuf and thunderBufs are ready.
    await new Promise((r) => setImmediate(r));
    assert.ok(createdCtx, "AudioContext should be constructed by armWind()");
    await fn(mod, createdCtx);
  } finally {
    const restore = (key: string, desc: PropertyDescriptor | undefined) => {
      if (desc) Object.defineProperty(globalThis, key, desc);
      else delete (globalThis as Record<string, unknown>)[key];
    };
    restore("window", prevWin);
    restore("document", prevDoc);
    restore("Audio", prevAudio);
    restore("fetch", prevFetch);
    restore("localStorage", prevLS);
  }
}

function bellSources(ctx: FakeAudioContext) {
  return ctx.sources.filter((s) => s.buffer?.url.includes("bell.mp3"));
}

function thunderSources(ctx: FakeAudioContext) {
  return ctx.sources.filter((s) => s.buffer?.url.includes("/thunder/"));
}

test("tollHour first reading is silent and same-mark readings do not strike", async () => {
  await withAudioEnv("first-silent", (mod, ctx) => {
    // Morning mark: h = floor(6 + time * 16) in [6, 11] => mark = 1
    mod.tollHour(0);
    mod.tollHour(0.15);
    mod.tollHour(0.37); // floor(6 + 5.92) = 11 => mark 1
    assert.equal(bellSources(ctx).length, 0);
  });
});

test("tollHour strikes on morning -> noon -> evening -> next morning mark transitions", async () => {
  await withAudioEnv("mark-transitions", (mod, ctx) => {
    // Initial reading in morning (mark 1): silent
    mod.tollHour(0.05);
    assert.equal(bellSources(ctx).length, 0);

    // Cross into noon (time = 0.375 => h = 12 => mark = 2)
    mod.tollHour(0.375);
    assert.equal(bellSources(ctx).length, 1);
    const first = bellSources(ctx)[0]!;
    assert.equal(first.startedAt, 10);
    // 10 s bell buffer is capped to span = 6 s, stopped at end + 0.02
    assert.ok(Math.abs((first.stoppedAt ?? 0) - 16.02) < 1e-6);

    // Same noon mark does not re-strike
    first.onended?.();
    mod.tollHour(0.6); // h = 15 => mark 2
    assert.equal(bellSources(ctx).length, 1);

    // Cross into evening (time = 0.75 => h = 18 => mark = 3)
    mod.tollHour(0.75);
    assert.equal(bellSources(ctx).length, 2);
    bellSources(ctx)[1]!.onended?.();

    // Wrap into next morning (time = 0 => h = 6 => mark = 1)
    mod.tollHour(0);
    assert.equal(bellSources(ctx).length, 3);
  });
});

test("tollHour prevents overlapping bell strikes until onended releases bellSrc", async () => {
  await withAudioEnv("no-overlap", (mod, ctx) => {
    mod.tollHour(0); // mark 1 (silent)
    mod.tollHour(0.375); // mark 2 -> strike 1
    assert.equal(bellSources(ctx).length, 1);

    // Cross to mark 3 while strike 1 has not ended: suppressed by bellSrc guard
    mod.tollHour(0.75);
    assert.equal(bellSources(ctx).length, 1);

    // After onended clears bellSrc, next mark transition strikes normally
    bellSources(ctx)[0]!.onended?.();
    mod.tollHour(0); // mark 1 -> strike 2
    assert.equal(bellSources(ctx).length, 2);
  });
});

test("tollHour respects mute gate and bellLevel <= 0.01 gate", async () => {
  await withAudioEnv("mute-and-level", (mod, ctx) => {
    mod.tollHour(0); // mark 1
    mod.toggleMute();
    mod.tollHour(0.375); // mark 2 while muted -> silent
    assert.equal(bellSources(ctx).length, 0);

    mod.toggleMute(); // unmuted
    mod.setBellVolume(0.01);
    mod.tollHour(0.75); // mark 3 at bellLevel <= 0.01 -> silent
    assert.equal(bellSources(ctx).length, 0);

    mod.setBellVolume(0.5);
    mod.tollHour(0); // mark 1 with bell audible -> strikes
    assert.equal(bellSources(ctx).length, 1);
  });
});

test("syncSky deduplicates thunder bolts and fires once per higher bolt count", async () => {
  await withAudioEnv("thunder-dedup", (mod, ctx) => {
    // 0 bolts -> no thunder
    mod.syncSky("clear", 0);
    assert.equal(thunderSources(ctx).length, 0);

    // Bolt 1 -> fires once
    mod.syncSky("storm", 1);
    assert.equal(thunderSources(ctx).length, 1);

    // Repeated bolt 1 or lower count -> deduplicated (no new thunder)
    mod.syncSky("storm", 1);
    mod.syncSky("rain", 0);
    assert.equal(thunderSources(ctx).length, 1);

    // Higher bolt count (jump 1 -> 4) -> fires once, then deduplicates at 4
    mod.syncSky("storm", 4);
    assert.equal(thunderSources(ctx).length, 2);
    mod.syncSky("storm", 4);
    assert.equal(thunderSources(ctx).length, 2);

    // Thunder gain scales with weather volume (0.95 * weather) and connects to master
    mod.setWeatherVolume(0.5);
    mod.syncSky("storm", 5);
    assert.equal(thunderSources(ctx).length, 3);
    const thunderSrc = thunderSources(ctx)[2]!;
    const thunderGain = thunderSrc.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(thunderGain.gain.values[0]!.value - 0.95 * 0.5) < 1e-6);
    assert.equal(thunderGain.connectedTo[0], ctx.gains[0]); // gains[0] is master
  });
});

test("syncSky updates rain/storm/bell bus gains on sky change and skips redundant same-sky calls", async () => {
  await withAudioEnv("sky-buses", (mod, ctx) => {
    // In armContext(): gains[0]=master, [1]=lightBus, [2]=heavyBus, [3]=rainBus, [4]=stormBus, [5]=bellBus
    const rainBus = ctx.gains[3]!;
    const stormBus = ctx.gains[4]!;
    const bellBus = ctx.gains[5]!;
    const baseTargets = rainBus.gain.targets.length;

    // Redundant "clear" is a no-op
    mod.syncSky("clear", 0);
    assert.equal(rainBus.gain.targets.length, baseTargets);

    // Transition to "rain": rain=0.8*weather, storm=0.12*weather, bell sky factor=0.7
    mod.syncSky("rain", 0);
    assert.equal(rainBus.gain.targets.length, baseTargets + 1);
    assert.ok(Math.abs(rainBus.gain.targets.at(-1)!.value - 0.8) < 1e-6);
    assert.ok(Math.abs(stormBus.gain.targets.at(-1)!.value - 0.12) < 1e-6);
    assert.ok(Math.abs(bellBus.gain.targets.at(-1)!.value - 0.22 * 0.35 * 0.7) < 1e-6);

    // Redundant "rain" does not re-apply
    mod.syncSky("rain", 0);
    assert.equal(rainBus.gain.targets.length, baseTargets + 1);

    // Transition to "storm": rain=0.35*weather, storm=0.9*weather, bell sky factor=0.45
    mod.syncSky("storm", 0);
    assert.equal(rainBus.gain.targets.length, baseTargets + 2);
    assert.ok(Math.abs(rainBus.gain.targets.at(-1)!.value - 0.35) < 1e-6);
    assert.ok(Math.abs(stormBus.gain.targets.at(-1)!.value - 0.9) < 1e-6);
    assert.ok(Math.abs(bellBus.gain.targets.at(-1)!.value - 0.22 * 0.35 * 0.45) < 1e-6);
  });
});
