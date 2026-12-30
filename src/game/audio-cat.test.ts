import assert from "node:assert/strict";
import test from "node:test";
import type { GameState } from "./content.ts";
import { mewNow, takeCatCries, type CatKind } from "./catsound.ts";

// AUDIO-CAT-001 (audio-lead, 2026-12-29): verify audio.ts cat() playback as
// driven by playBirdsongs(): buffer choice restricted to the cry kind
// (cat/<kind>-NN.wav), authored gains (0.58, long 0.72), stereo pan from the
// cat's world offset clamped to +/-0.8 (dx / 140), distance attenuation
// gain*(0.22+0.78*near) over 220 px, routing through the animal (cat) bus at
// 0.8, onended release of source, gain and panner, and the mute drain. Also
// AUDIO-CAT-002 (2026-12-30) adds a one-voice gate to cat(), tested below. Test only; no
// playback or wiring change. The cat is drawn in the yard, so no information
// is audio-only.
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

class FakePannerNode {
  pan = new FakeGainParam();
  connectedTo: unknown[] = [];
  disconnected = false;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
  }
  disconnect() {
    this.disconnected = true;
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
  panners: FakePannerNode[] = [];
  createStereoPanner() {
    const p = new FakePannerNode();
    this.panners.push(p);
    return p;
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
    const mod = (await import(`./audio.ts?cat=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
    mod.armWind();
    // Flush async preload() and loadBell() microtasks so bellBuf and thunderBufs are ready.
    for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r));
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


const realRandom = Math.random;

// --- AUDIO-CAT-001 cases ---
function yardCat(px: number) {
  return { x: px, y: 0, cat: { x: 20, y: 0, mew: 0 } } as unknown as GameState;
}

/** Queue one cat cry of kind heard from player x = px (cat at x = 20) and play it. */
function mew(mod: typeof import("./audio.ts"), kind: CatKind, px: number) {
  takeCatCries();
  mewNow(yardCat(px), kind);
  mod.playBirdsongs();
}

const catSrcs = (ctx: FakeAudioContext) =>
  ctx.sources.filter((s) => /\/game\/audio\/cat\/[a-z]+-\d\d\.wav$/.test(s.buffer?.url ?? ""));
const atten = (g: number, dist: number) => g * (0.22 + 0.78 * Math.max(0, 1 - dist / 220));

test("cat: near short cry plays a cat/short-NN.wav centred at authored gain through the animal bus", async () => {
  await withAudioEnv("cat-near", async (mod, ctx) => {
    mew(mod, "short", 20);
    const srcs = catSrcs(ctx);
    assert.equal(srcs.length, 1);
    const s = srcs[0]!;
    assert.match(s.buffer!.url, /\/game\/audio\/cat\/short-0[1-6]\.wav$/);
    assert.ok(Math.abs(s.startedAt! - 10.02) < 1e-9);
    const gain = s.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(gain.gain.values[0]!.value - 0.58) < 1e-9);
    const panner = gain.connectedTo[0] as FakePannerNode;
    assert.ok(ctx.panners.includes(panner));
    assert.equal(panner.pan.values[0]!.value, 0);
    const bus = panner.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(bus.gain.value - 0.8) < 1e-9, "animal bus at 0.8 * animals");
  });
});

test("cat: each cry kind picks only buffers of that kind", async () => {
  await withAudioEnv("cat-kinds", async (mod, ctx) => {
    const pattern: Record<CatKind, RegExp> = {
      short: /\/cat\/short-0[1-6]\.wav$/,
      long: /\/cat\/long-0[1-4]\.wav$/,
      trill: /\/cat\/trill-0[1-4]\.wav$/,
      lick: /\/cat\/lick-0[1-3]\.wav$/,
      groan: /\/cat\/groan-0[1-3]\.wav$/,
    };
    for (const kind of Object.keys(pattern) as CatKind[]) {
      for (const r of [0, 0.5, 0.999]) {
        Math.random = () => r;
        try {
          mew(mod, kind, 20);
        } finally {
          Math.random = realRandom;
        }
        const srcs = catSrcs(ctx);
        assert.match(srcs[srcs.length - 1]!.buffer!.url, pattern[kind], kind + " r " + r);
        srcs[srcs.length - 1]!.onended?.(); // end the voice so the one-voice gate (AUDIO-CAT-002) admits the next
      }
    }
    assert.equal(catSrcs(ctx).length, 15);
  });
});

test("cat: long cry uses authored 0.72 gain", async () => {
  await withAudioEnv("cat-long", async (mod, ctx) => {
    mew(mod, "long", 20);
    const g = catSrcs(ctx)[0]!.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(g.gain.values[0]!.value - 0.72) < 1e-9);
  });
});

test("cat: pan follows the cat's side and clamps to +/-0.8; gain falls with distance to a 0.22 floor", async () => {
  await withAudioEnv("cat-pan", async (mod, ctx) => {
    const cases = [
      { px: 160, pan: -0.8, loud: atten(0.58, 140) }, // dx -140 -> -1 clamped
      { px: -50, pan: 0.5, loud: atten(0.58, 70) }, // dx 70 / 140
      { px: -400, pan: 0.8, loud: 0.58 * 0.22 }, // beyond 220 px -> floor
    ];
    for (const c of cases) {
      mew(mod, "short", c.px);
      const srcs = catSrcs(ctx);
      const s = srcs[srcs.length - 1]!;
      const gain = s.connectedTo[0] as FakeGainNode;
      const panner = gain.connectedTo[0] as FakePannerNode;
      assert.ok(Math.abs(panner.pan.values[0]!.value - c.pan) < 1e-9, "pan px " + c.px);
      assert.ok(Math.abs(gain.gain.values[0]!.value - c.loud) < 1e-9, "gain px " + c.px);
      s.onended?.(); // release the voice before the next case (AUDIO-CAT-002 gate)
    }
  });
});

test("cat: one voice at a time (AUDIO-CAT-002); a second cry while one plays is dropped, onended releases the voice and the gate", async () => {
  await withAudioEnv("cat-release", async (mod, ctx) => {
    mew(mod, "short", 20);
    mew(mod, "trill", 20);
    let srcs = catSrcs(ctx);
    assert.equal(srcs.length, 1, "one-voice gate: overlapping cry dropped");
    assert.deepEqual(takeCatCries(), []);
    const s = srcs[0]!;
    const gain = s.connectedTo[0] as FakeGainNode;
    const panner = gain.connectedTo[0] as FakePannerNode;
    assert.equal(s.disconnected, false);
    s.onended?.();
    assert.equal(s.disconnected, true);
    assert.equal(gain.disconnected, true);
    assert.equal(panner.disconnected, true);
    mew(mod, "trill", 20);
    srcs = catSrcs(ctx);
    assert.equal(srcs.length, 2, "gate released after onended: next cry starts");
    assert.match(srcs[1]!.buffer!.url, /\/cat\/trill-0[1-4]\.wav$/);
  });
});

test("cat: muted playBirdsongs drains the queue and starts no voice", async () => {
  await withAudioEnv("cat-mute", async (mod, ctx) => {
    mod.toggleMute();
    assert.equal(mod.soundState().muted, true);
    mew(mod, "long", 20);
    assert.equal(catSrcs(ctx).length, 0);
    assert.deepEqual(takeCatCries(), []);
  });
});
