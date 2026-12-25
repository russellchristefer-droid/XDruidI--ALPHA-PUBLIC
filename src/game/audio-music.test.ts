import assert from "node:assert/strict";
import test from "node:test";

// AUDIO-MUSIC-001 (audio-lead, 2026-12-25): verify audio.ts music track load,
// silence-trimming measureMusic span, two-pass crossfade loop and onended voice
// cleanup, load-failure safety, setMusicVolume [0, 1] clamp + musicBus gain
// targets, mute preservation, and visibilitychange resume. Test only; no
// playback or wiring change.

type TargetCall = { value: number; startTime: number; timeConstant: number };
type ValueCall = { value: number; time: number };
type StartCall = { when: number; offset?: number; duration?: number };

class FakeGainParam {
  value = 1;
  targets: TargetCall[] = [];
  values: ValueCall[] = [];
  ramps: ValueCall[] = [];
  setTargetAtTime(value: number, startTime: number, timeConstant: number) {
    this.value = value;
    this.targets.push({ value, startTime, timeConstant });
  }
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.values.push({ value, time });
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.value = value;
    this.ramps.push({ value, time });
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
  buffer: FakeAudioBuffer | null = null;
  loop = false;
  onended: (() => void) | null = null;
  connectedTo: unknown[] = [];
  disconnected = false;
  starts: StartCall[] = [];
  connect(dest: unknown) {
    this.connectedTo.push(dest);
  }
  disconnect() {
    this.disconnected = true;
  }
  start(when = 0, offset?: number, duration?: number) {
    this.starts.push({ when, offset, duration });
  }
  stop() {}
}

type FakeAudioBuffer = {
  tag: string;
  duration: number;
  sampleRate: number;
  getChannelData: () => Float32Array;
};

class FakeAudioContext {
  state: "running" | "suspended" = "running";
  currentTime = 20;
  destination = { kind: "destination" };
  gains: FakeGainNode[] = [];
  sources: FakeBufferSourceNode[] = [];
  resumeCalls = 0;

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
    this.resumeCalls++;
    this.state = "running";
  }
  async decodeAudioData(ab: ArrayBuffer): Promise<FakeAudioBuffer> {
    const tag = new TextDecoder().decode(new Uint8Array(ab));
    if (tag.includes("theme.mp3")) {
      // 12 seconds at 100 Hz: 1 s leading silence, 10 s signal, 1 s trailing silence
      const sr = 100;
      const samples = new Float32Array(12 * sr);
      for (let i = 100; i < 1100; i++) samples[i] = 0.5;
      return {
        tag,
        duration: 12,
        sampleRate: sr,
        getChannelData: () => samples,
      };
    }
    return {
      tag,
      duration: 2,
      sampleRate: 44100,
      getChannelData: () => new Float32Array([0.1, 0.2, 0.1]),
    };
  }
}

type EnvOptions = {
  failTheme?: boolean;
};

async function withAudioEnv(
  caseName: string,
  opts: EnvOptions,
  fn: (env: {
    mod: typeof import("./audio.ts");
    ctx: FakeAudioContext;
    fetchedUrls: string[];
    doc: { visibilityState: string };
    fireVisibility: () => void;
    flush: () => Promise<void>;
  }) => Promise<void> | void,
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

  const visibilityListeners: Array<() => void> = [];
  const fakeWin = {
    AudioContext: TrackedAudioContext,
    setInterval: () => 1,
    setTimeout: () => 1,
  };
  const fakeDoc = {
    visibilityState: "visible",
    addEventListener(type: string, cb: () => void) {
      if (type === "visibilitychange") visibilityListeners.push(cb);
    },
  };
  class FakeAudio {
    canPlayType() {
      return "probably";
    }
  }
  const fetchedUrls: string[] = [];
  const fakeFetch = async (url: string) => {
    fetchedUrls.push(url);
    if (opts.failTheme && url.includes("theme.mp3")) {
      return { ok: false, arrayBuffer: async () => new ArrayBuffer(0) };
    }
    return {
      ok: true,
      arrayBuffer: async () => new TextEncoder().encode(url).buffer,
    };
  };

  Object.defineProperty(globalThis, "window", { value: fakeWin, configurable: true, writable: true });
  Object.defineProperty(globalThis, "document", { value: fakeDoc, configurable: true, writable: true });
  Object.defineProperty(globalThis, "Audio", { value: FakeAudio, configurable: true, writable: true });
  Object.defineProperty(globalThis, "fetch", { value: fakeFetch, configurable: true, writable: true });
  delete (globalThis as Record<string, unknown>).localStorage;

  const flush = async () => {
    for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r));
  };

  try {
    const mod = (await import(`./audio.ts?music=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
    mod.armWind();
    await flush();
    assert.ok(createdCtx, "AudioContext should be created after armWind");
    await fn({
      mod,
      ctx: createdCtx,
      fetchedUrls,
      doc: fakeDoc,
      fireVisibility: () => {
        for (const cb of visibilityListeners) cb();
      },
      flush,
    });
  } finally {
    if (prevWin) Object.defineProperty(globalThis, "window", prevWin);
    else delete (globalThis as Record<string, unknown>).window;
    if (prevDoc) Object.defineProperty(globalThis, "document", prevDoc);
    else delete (globalThis as Record<string, unknown>).document;
    if (prevAudio) Object.defineProperty(globalThis, "Audio", prevAudio);
    else delete (globalThis as Record<string, unknown>).Audio;
    if (prevFetch) Object.defineProperty(globalThis, "fetch", prevFetch);
    else delete (globalThis as Record<string, unknown>).fetch;
    if (prevLS) Object.defineProperty(globalThis, "localStorage", prevLS);
    else delete (globalThis as Record<string, unknown>).localStorage;
  }
}

function approx(actual: number, expected: number, eps = 1e-6) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `expected ${actual} to be within ${eps} of ${expected}`,
  );
}

function musicSources(ctx: FakeAudioContext) {
  return ctx.sources.filter((s) => s.buffer?.tag.includes("theme.mp3"));
}

test("loadMusic fetches theme.mp3, trims silence, and schedules two crossfaded passes", async () => {
  await withAudioEnv("load-and-span", {}, async ({ mod, ctx, fetchedUrls, flush }) => {
    assert.ok(fetchedUrls.includes("/game/audio/theme.mp3"), "theme.mp3 should be requested");

    const passes = musicSources(ctx);
    assert.equal(passes.length, 2, "startMusic should queue exactly two overlapping passes");

    // 100 Hz, active samples at indices 100..1099:
    // start = max(0, 100/100 - 0.03) = 0.97
    // end = min(12, 1099/100 + 0.06) = 11.05
    // len = 10.08, fade = min(3.2, 10.08 / 5) = 2.016
    const expectedStart = 0.97;
    const expectedLen = 11.05 - 0.97;
    const expectedFade = expectedLen / 5;
    const t0 = ctx.currentTime + 0.05;

    assert.equal(passes[0]!.starts.length, 1);
    approx(passes[0]!.starts[0]!.when, t0);
    approx(passes[0]!.starts[0]!.offset!, expectedStart);
    approx(passes[0]!.starts[0]!.duration!, expectedLen);

    assert.equal(passes[1]!.starts.length, 1);
    approx(passes[1]!.starts[0]!.when, t0 + (expectedLen - expectedFade));
    approx(passes[1]!.starts[0]!.offset!, expectedStart);
    approx(passes[1]!.starts[0]!.duration!, expectedLen);

    // First pass starts at gain 1 (no fade-in); second pass starts at 0 and ramps to 1.
    const gain0 = passes[0]!.connectedTo[0] as FakeGainNode;
    const gain1 = passes[1]!.connectedTo[0] as FakeGainNode;
    assert.equal(gain0.gain.values[0]!.value, 1);
    assert.equal(gain1.gain.values[0]!.value, 0);
    assert.equal(gain1.gain.ramps[0]!.value, 1);
    approx(gain1.gain.ramps[0]!.time, t0 + (expectedLen - expectedFade) + expectedFade);

    // Both pass gains connect into musicBus, which connects to master (gains[0]).
    const musicBus = gain0.connectedTo[0] as FakeGainNode;
    assert.equal(gain1.connectedTo[0], musicBus);
    assert.equal(musicBus.connectedTo[0], ctx.gains[0]);
    approx(musicBus.gain.value, 0.85 * 0.85);

    // Re-arming must not duplicate active music passes.
    mod.armWind();
    await flush();
    assert.equal(musicSources(ctx).length, 2);
  });
});

test("music pass onended disconnects finished voice and queues next overlapping pass", async () => {
  await withAudioEnv("onended-loop", {}, ({ ctx }) => {
    const passes = musicSources(ctx);
    assert.equal(passes.length, 2);
    const pass0 = passes[0]!;
    const gain0 = pass0.connectedTo[0] as FakeGainNode;
    assert.ok(pass0.onended, "music pass should attach onended handler");

    pass0.onended!();

    assert.equal(pass0.disconnected, true, "ended source should disconnect");
    assert.equal(gain0.disconnected, true, "ended gain should disconnect");

    const after = musicSources(ctx);
    assert.equal(after.length, 3, "onended should queue the 3rd pass");
    const pass2 = after[2]!;
    const expectedLen = 11.05 - 0.97;
    const expectedFade = expectedLen / 5;
    const t0 = ctx.currentTime + 0.05;
    approx(pass2.starts[0]!.when, t0 + 2 * (expectedLen - expectedFade));
    const gain2 = pass2.connectedTo[0] as FakeGainNode;
    assert.equal(gain2.gain.values[0]!.value, 0, "subsequent passes fade in from 0");
  });
});

test("loadMusic failure does not throw and leaves zero music voices active", async () => {
  await withAudioEnv("load-failure", { failTheme: true }, ({ mod, ctx, fetchedUrls }) => {
    assert.ok(fetchedUrls.includes("/game/audio/theme.mp3"));
    assert.equal(musicSources(ctx).length, 0, "no music pass should start when theme.mp3 fails");
    // Volume controls remain usable without throwing.
    mod.setMusicVolume(0.4);
    approx(mod.soundState().music, 0.4);
  });
});

test("setMusicVolume clamps to [0, 1] and drives musicBus gain target to 0.85 * music", async () => {
  await withAudioEnv("set-music-volume", {}, ({ mod, ctx }) => {
    const pass0 = musicSources(ctx)[0]!;
    const passGain = pass0.connectedTo[0] as FakeGainNode;
    const musicBus = passGain.connectedTo[0] as FakeGainNode;

    mod.setMusicVolume(-0.4);
    assert.equal(mod.soundState().music, 0);
    approx(musicBus.gain.targets.at(-1)!.value, 0);

    mod.setMusicVolume(1.5);
    assert.equal(mod.soundState().music, 1);
    approx(musicBus.gain.targets.at(-1)!.value, 0.85);

    mod.setMusicVolume(0.5);
    assert.equal(mod.soundState().music, 0.5);
    approx(musicBus.gain.targets.at(-1)!.value, 0.85 * 0.5);
  });
});

test("toggleMute silences master bus while preserving music volume setting", async () => {
  await withAudioEnv("mute-music", {}, ({ mod, ctx }) => {
    const master = ctx.gains[0]!;
    const pass0 = musicSources(ctx)[0]!;
    const musicBus = (pass0.connectedTo[0] as FakeGainNode).connectedTo[0] as FakeGainNode;

    mod.setMusicVolume(0.6);
    mod.toggleMute();
    assert.equal(mod.soundState().muted, true);
    approx(mod.soundState().music, 0.6);
    assert.equal(master.gain.targets.at(-1)!.value, 0);

    mod.toggleMute();
    assert.equal(mod.soundState().muted, false);
    approx(mod.soundState().music, 0.6);
    approx(master.gain.targets.at(-1)!.value, 0.7 * 0.7);
    approx(musicBus.gain.targets.at(-1)!.value, 0.85 * 0.6);
  });
});

test("visibilitychange resumes suspended AudioContext when visible and ignores hidden/running", async () => {
  await withAudioEnv("visibility-resume", {}, ({ ctx, doc, fireVisibility }) => {
    ctx.state = "suspended";
    doc.visibilityState = "hidden";
    fireVisibility();
    assert.equal(ctx.resumeCalls, 0, "hidden tab must not resume context");
    assert.equal(ctx.state, "suspended");

    doc.visibilityState = "visible";
    fireVisibility();
    assert.equal(ctx.resumeCalls, 1, "visible tab must resume suspended context");
    assert.equal(ctx.state, "running");

    fireVisibility();
    assert.equal(ctx.resumeCalls, 1, "already-running context must not call resume again");
  });
});
