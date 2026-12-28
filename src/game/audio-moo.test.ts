import assert from "node:assert/strict";
import test from "node:test";
import type { GameState } from "./content.ts";
import { takeMoos, tickCow } from "./cowsound.ts";
import { takeBleats, tickGoat } from "./goatsound.ts";

// AUDIO-MOO-001 (audio-lead, 2026-12-28): verify audio.ts moo() and bleat()
// playback as driven by playBirdsongs(): buffer choice by cry kind
// (cow/<kind>.wav, goat/<kind>.wav), stereo pan from the animal's world offset
// clamped to +/-0.75 (dx / 150), distance attenuation (cow: gain*(0.32+0.68*near)
// over 240 px; goat: gain*(0.34+0.66*near) over 220 px), routing through the
// animal (cat) bus, the one-voice-per-animal gate, onended release of source,
// gain and panner, and the mute drain. Test only; no playback or wiring change.
// The cow and goat are drawn in the yard, so no information is audio-only.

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
    const mod = (await import(`./audio.ts?moo=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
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


let clock = 1000;
const NOON = 0.5;
const realRandom = Math.random;

function yard(kind: "cow" | "goat", px: number, at: number) {
  return {
    x: px, y: 0, clock: at, time: NOON, weather: "clear", wing: 2, goatPen: 1,
    animals: [{ kind, x: 20, y: 0, fed: true, ready: false }],
  } as unknown as GameState;
}

/** Queue exactly one cry heard from player x = px (animal at x = 20) and play it. */
function cry(mod: typeof import("./audio.ts"), kind: "cow" | "goat", px: number) {
  takeMoos();
  takeBleats();
  clock += 500; // past any cooldown (max 104 s)
  Math.random = () => 0.1; // pick -> "single"
  try {
    if (kind === "cow") tickCow(yard("cow", px, clock));
    else tickGoat(yard("goat", px, clock));
  } finally {
    Math.random = realRandom;
  }
  mod.playBirdsongs();
}

const srcsOf = (ctx: FakeAudioContext, kind: "cow" | "goat") =>
  ctx.sources.filter((s) => new RegExp("/game/audio/" + kind + "/[a-z]+\\.wav$").test(s.buffer?.url ?? ""));

for (const spec of [
  { kind: "cow" as const, nearGain: 0.4, farGain: 0.3, range: 240, floor: 0.32 },
  { kind: "goat" as const, nearGain: 0.38, farGain: 0.28, range: 220, floor: 0.34 },
]) {
  const atten = (g: number, dist: number) => g * (spec.floor + (1 - spec.floor) * Math.max(0, 1 - dist / spec.range));

  test(spec.kind + ": near cry plays <kind>/single.wav centred at full gain through the animal bus", async () => {
    await withAudioEnv(spec.kind + "-near", async (mod, ctx) => {
      cry(mod, spec.kind, 20);
      const srcs = srcsOf(ctx, spec.kind);
      assert.equal(srcs.length, 1);
      const s = srcs[0]!;
      assert.ok(s.buffer!.url.endsWith("/game/audio/" + spec.kind + "/single.wav"));
      assert.ok(Math.abs(s.startedAt! - 10.02) < 1e-9);
      const gain = s.connectedTo[0] as FakeGainNode;
      assert.ok(Math.abs(gain.gain.values[0]!.value - spec.nearGain) < 1e-9);
      const panner = gain.connectedTo[0] as FakePannerNode;
      assert.ok(ctx.panners.includes(panner));
      assert.equal(panner.pan.values[0]!.value, 0);
      const bus = panner.connectedTo[0] as FakeGainNode;
      assert.ok(Math.abs(bus.gain.value - 0.8) < 1e-9, "animal bus at 0.8 * animals");
    });
  });

  test(spec.kind + ": pan follows the animal's side and clamps to +/-0.75; gain falls with distance", async () => {
    await withAudioEnv(spec.kind + "-pan", async (mod, ctx) => {
      const cases = [
        { px: 140, pan: -0.75, loud: atten(spec.farGain, 120) }, // dx -120 -> -0.8 clamped
        { px: -40, pan: 0.4, loud: atten(spec.nearGain, 60) }, // dx 60, inside near radius
        { px: -400, pan: 0.75, loud: spec.farGain * spec.floor }, // beyond range -> floor
      ];
      for (const c of cases) {
        const before = srcsOf(ctx, spec.kind).length;
        cry(mod, spec.kind, c.px);
        const srcs = srcsOf(ctx, spec.kind);
        assert.equal(srcs.length, before + 1, "px " + c.px);
        const s = srcs[srcs.length - 1]!;
        const gain = s.connectedTo[0] as FakeGainNode;
        const panner = gain.connectedTo[0] as FakePannerNode;
        assert.ok(Math.abs(panner.pan.values[0]!.value - c.pan) < 1e-9, "pan px " + c.px);
        assert.ok(Math.abs(gain.gain.values[0]!.value - c.loud) < 1e-9, "gain px " + c.px);
        s.onended?.();
      }
    });
  });

  test(spec.kind + ": one voice at a time; onended releases source, gain and panner", async () => {
    await withAudioEnv(spec.kind + "-gate", async (mod, ctx) => {
      cry(mod, spec.kind, 20);
      cry(mod, spec.kind, 20); // first still sounding -> dropped, queue drained
      assert.equal(srcsOf(ctx, spec.kind).length, 1);
      assert.deepEqual(spec.kind === "cow" ? takeMoos() : takeBleats(), []);
      const s = srcsOf(ctx, spec.kind)[0]!;
      const gain = s.connectedTo[0] as FakeGainNode;
      const panner = gain.connectedTo[0] as FakePannerNode;
      assert.equal(s.disconnected, false);
      s.onended?.();
      assert.equal(s.disconnected, true);
      assert.equal(gain.disconnected, true);
      assert.equal(panner.disconnected, true);
      cry(mod, spec.kind, 20);
      assert.equal(srcsOf(ctx, spec.kind).length, 2);
    });
  });

  test(spec.kind + ": muted playBirdsongs drains the queue and starts no voice", async () => {
    await withAudioEnv(spec.kind + "-mute", async (mod, ctx) => {
      mod.toggleMute();
      assert.equal(mod.soundState().muted, true);
      cry(mod, spec.kind, 20);
      assert.equal(srcsOf(ctx, spec.kind).length, 0);
      assert.deepEqual(spec.kind === "cow" ? takeMoos() : takeBleats(), []);
    });
  });
}
