import assert from "node:assert/strict";
import test from "node:test";

// AUDIO-WIND-001 (audio-lead, 2026-12-24): verify audio.ts heavyWind gust
// curve/threshold, setWind pre-arm safety, 0.03-delta deadband, [0, 1] clamp,
// and lightBus/heavyBus gain balance with weather volume and mute. Test only;
// no playback or wiring change.

type TargetCall = { value: number; startTime: number; timeConstant: number };

class FakeGainParam {
  value = 1;
  targets: TargetCall[] = [];
  setTargetAtTime(value: number, startTime: number, timeConstant: number) {
    this.value = value;
    this.targets.push({ value, startTime, timeConstant });
  }
  setValueAtTime(value: number) {
    this.value = value;
  }
  linearRampToValueAtTime(value: number) {
    this.value = value;
  }
}

class FakeGainNode {
  gain = new FakeGainParam();
  connectedTo: unknown[] = [];
  connect(dest: unknown) {
    this.connectedTo.push(dest);
  }
  disconnect() {}
}

class FakeBufferSourceNode {
  buffer: unknown = null;
  loop = false;
  onended: (() => void) | null = null;
  connect() {}
  disconnect() {}
  start() {}
  stop() {}
}

class FakeAudioContext {
  state: "running" | "suspended" = "running";
  currentTime = 12;
  destination = { kind: "destination" };
  gains: FakeGainNode[] = [];
  createGain() {
    const g = new FakeGainNode();
    this.gains.push(g);
    return g;
  }
  createBufferSource() {
    return new FakeBufferSourceNode();
  }
  async resume() {
    this.state = "running";
  }
  async decodeAudioData() {
    return {
      duration: 2,
      sampleRate: 44100,
      getChannelData: () => new Float32Array([0.1, 0.2, 0.1]),
    };
  }
}

async function withAudioEnv(
  caseName: string,
  arm: boolean,
  fn: (
    mod: typeof import("./audio.ts"),
    ctx: FakeAudioContext | null,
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
    const mod = (await import(`./audio.ts?wind=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
    if (arm) {
      mod.armWind();
      await new Promise((r) => setImmediate(r));
      assert.ok(createdCtx, "AudioContext should be constructed by armWind()");
    }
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

test("heavyWind enforces 0.62 gust threshold, linear ramp to 1, and [0, 1] bounds across days", async () => {
  await withAudioEnv("gust-curve", false, (mod) => {
    // At day=0, time=0: sin(0) = 0 -> gust = 0.5 < 0.62 -> 0
    assert.equal(mod.heavyWind(0, 0), 0);
    // At day=0, time=0.375: sin(1.5*PI) = -1 -> gust = 0 -> 0
    assert.equal(mod.heavyWind(0.375, 0), 0);
    // Just below threshold: sin(theta) = 0.23 -> gust = 0.615 < 0.62 -> 0
    const tBelow = Math.asin(0.23) / (Math.PI * 4);
    assert.equal(mod.heavyWind(tBelow, 0), 0);
    // Mid-ramp: sin(theta) = 0.62 -> gust = 0.81 -> (0.81 - 0.62) / 0.38 = 0.5
    const tMid = Math.asin(0.62) / (Math.PI * 4);
    assert.ok(Math.abs(mod.heavyWind(tMid, 0) - 0.5) < 1e-12);
    // Peak: day=0, time=0.125 -> sin(PI/2) = 1 -> gust = 1 -> 1
    assert.equal(mod.heavyWind(0.125, 0), 1);

    // Phase shifts by day and stays within [0, 1] everywhere
    let sawZero = false;
    let sawPositive = false;
    for (let day = 0; day < 7; day++) {
      for (let i = 0; i <= 40; i++) {
        const w = mod.heavyWind(i / 40, day);
        assert.ok(w >= 0 && w <= 1, `heavyWind out of [0,1]: ${w}`);
        if (w === 0) sawZero = true;
        if (w > 0) sawPositive = true;
      }
    }
    assert.ok(sawZero && sawPositive);
    assert.notEqual(mod.heavyWind(0.125, 0), mod.heavyWind(0.125, 1));
  });
});

test("setWind before armWind is a safe no-op and does not construct AudioContext", async () => {
  await withAudioEnv("pre-arm-noop", false, (mod, ctx) => {
    assert.equal(ctx, null);
    assert.doesNotThrow(() => mod.setWind(0.75));
    assert.doesNotThrow(() => mod.setWind(0));
  });
});

test("setWind suppresses deltas strictly below 0.03 and applies at or above 0.03", async () => {
  await withAudioEnv("deadband", true, (mod, ctx) => {
    assert.ok(ctx);
    // Gains created in armWind(): [0]=master, [1]=lightBus, [2]=heavyBus
    const lightBus = ctx.gains[1]!;
    const heavyBus = ctx.gains[2]!;
    const baseLightCalls = lightBus.gain.targets.length;
    const baseHeavyCalls = heavyBus.gain.targets.length;

    // |0.029 - 0| < 0.03 -> suppressed
    mod.setWind(0.029);
    assert.equal(lightBus.gain.targets.length, baseLightCalls);
    assert.equal(heavyBus.gain.targets.length, baseHeavyCalls);

    // |0.03 - 0| >= 0.03 -> applied
    mod.setWind(0.03);
    assert.equal(lightBus.gain.targets.length, baseLightCalls + 1);
    assert.equal(heavyBus.gain.targets.length, baseHeavyCalls + 1);
    const lTarget = lightBus.gain.targets.at(-1)!;
    const hTarget = heavyBus.gain.targets.at(-1)!;
    const weather = mod.soundState().weather;
    assert.ok(Math.abs(lTarget.value - (0.35 + (1 - 0.03) * 0.65) * weather) < 1e-9);
    assert.equal(lTarget.timeConstant, 0.4);
    assert.ok(Math.abs(hTarget.value - 0.03 * 0.9 * weather) < 1e-9);
    assert.equal(hTarget.timeConstant, 0.45);

    // |0.059 - 0.03| = 0.029 < 0.03 -> suppressed again
    mod.setWind(0.059);
    assert.equal(lightBus.gain.targets.length, baseLightCalls + 1);
    assert.equal(heavyBus.gain.targets.length, baseHeavyCalls + 1);

    // |0.06 - 0.03| = 0.03 -> applied
    mod.setWind(0.06);
    assert.equal(lightBus.gain.targets.length, baseLightCalls + 2);
    assert.equal(heavyBus.gain.targets.length, baseHeavyCalls + 2);
  });
});

test("setWind clamps amount to [0, 1] and crossfades lightBus and heavyBus inversely", async () => {
  await withAudioEnv("clamp-and-crossfade", true, (mod, ctx) => {
    assert.ok(ctx);
    const master = ctx.gains[0]!;
    const lightBus = ctx.gains[1]!;
    const heavyBus = ctx.gains[2]!;
    const weather = mod.soundState().weather;

    // Above 1 clamps to 1
    mod.setWind(2.4);
    assert.equal(master.gain.targets.at(-1)!.timeConstant, 0.5);
    assert.ok(Math.abs(lightBus.gain.targets.at(-1)!.value - 0.35 * weather) < 1e-9);
    assert.ok(Math.abs(heavyBus.gain.targets.at(-1)!.value - 0.9 * weather) < 1e-9);

    // Below 0 clamps to 0
    mod.setWind(-1.5);
    assert.ok(Math.abs(lightBus.gain.targets.at(-1)!.value - 1.0 * weather) < 1e-9);
    assert.ok(Math.abs(heavyBus.gain.targets.at(-1)!.value - 0) < 1e-9);
  });
});

test("setWeatherVolume scales both wind buses and zeroes them at weather = 0", async () => {
  await withAudioEnv("weather-scaling", true, (mod, ctx) => {
    assert.ok(ctx);
    const lightBus = ctx.gains[1]!;
    const heavyBus = ctx.gains[2]!;

    mod.setWind(0.5);
    mod.setWeatherVolume(0.5);
    // light = (0.35 + 0.5 * 0.65) * 0.5 = 0.675 * 0.5 = 0.3375
    // heavy = 0.5 * 0.9 * 0.5 = 0.225
    assert.ok(Math.abs(lightBus.gain.targets.at(-1)!.value - 0.3375) < 1e-9);
    assert.ok(Math.abs(heavyBus.gain.targets.at(-1)!.value - 0.225) < 1e-9);

    mod.setWeatherVolume(0);
    assert.equal(lightBus.gain.targets.at(-1)!.value, 0);
    assert.equal(heavyBus.gain.targets.at(-1)!.value, 0);
  });
});

test("setWind while muted keeps master gain at 0 and preserves wind level across unmute", async () => {
  await withAudioEnv("mute-safety", true, (mod, ctx) => {
    assert.ok(ctx);
    const master = ctx.gains[0]!;
    const lightBus = ctx.gains[1]!;
    const heavyBus = ctx.gains[2]!;
    const weather = mod.soundState().weather;
    const vol = mod.soundState().volume;

    mod.toggleMute();
    assert.equal(master.gain.targets.at(-1)!.value, 0);

    mod.setWind(0.8);
    assert.equal(master.gain.targets.at(-1)!.value, 0);

    mod.toggleMute();
    assert.ok(Math.abs(master.gain.targets.at(-1)!.value - vol * vol) < 1e-9);
    assert.ok(Math.abs(lightBus.gain.targets.at(-1)!.value - (0.35 + 0.2 * 0.65) * weather) < 1e-9);
    assert.ok(Math.abs(heavyBus.gain.targets.at(-1)!.value - 0.8 * 0.9 * weather) < 1e-9);
  });
});
