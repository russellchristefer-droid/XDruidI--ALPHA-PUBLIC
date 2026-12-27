import assert from "node:assert/strict";
import test from "node:test";
import type { GameState } from "./content.ts";
import { takeCrows, tickRooster } from "./roostersound.ts";

// AUDIO-CROW-001 (audio-lead, 2026-12-27): verify audio.ts crow() playback as
// driven by playBirdsongs(): rooster.wav vs cluck.wav buffer choice, stereo pan
// from the bird's world offset (clamped to +/-0.75), distance attenuation
// gain * (0.28 + 0.72 * near) over 240 px, routing through the animal (cat) bus,
// the one-rooster-voice concurrency gate, onended voice release (source, gain,
// panner), and the mute drain. Test only; no playback or wiring change. The
// rooster is drawn in the yard and the cue is ambient (no information in audio
// alone).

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
    const mod = (await import(`./audio.ts?crow=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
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


let clock = 1000;
const AFTERNOON = 0.5;
const DAWN = 0.05;
const yard = (px: number, time: number, at: number) =>
  ({ x: px, y: 0, clock: at, time, weather: "clear", animals: [{ kind: "rooster", x: 20, y: 0 }] }) as unknown as GameState;

/** Queue one cluck heard from player x = px (bird stands at x = 20, y = 0). */
function queueCluck(px: number) {
  takeCrows();
  clock += 500; // past any cluck cooldown (max 78 s)
  tickRooster(yard(px, AFTERNOON, clock));
  const q = takeCrows();
  assert.equal(q.length, 1);
  assert.equal(q[0]!.kind, "cluck");
  // put it back through the real queue path
  tickRooster(yard(px, AFTERNOON, clock)); // cooldown holds -> nothing new
  assert.deepEqual(takeCrows(), []);
  return q[0]!;
}

function roosterSources(ctx: FakeAudioContext) {
  return ctx.sources.filter((s) => /\/(rooster|cluck)\.wav$/.test(s.buffer?.url ?? ""));
}

async function playCluck(mod: typeof import("./audio.ts"), px: number) {
  takeCrows();
  clock += 500;
  tickRooster(yard(px, AFTERNOON, clock));
  mod.playBirdsongs();
}

test("near cluck plays cluck.wav centred at full cluck gain through the animal bus", async () => {
  assert.equal(queueCluck(20).gain, 0.26);
  await withAudioEnv("near", async (mod, ctx) => {
    await playCluck(mod, 20);
    const srcs = roosterSources(ctx);
    assert.equal(srcs.length, 1);
    const s = srcs[0]!;
    assert.ok(s.buffer!.url.endsWith("/game/audio/cluck.wav"));
    assert.ok(Math.abs(s.startedAt! - 10.02) < 1e-9);
    const gain = s.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(gain.gain.values[0]!.value - 0.26) < 1e-9);
    const panner = gain.connectedTo[0] as FakePannerNode;
    assert.ok(ctx.panners.includes(panner));
    assert.equal(panner.pan.values[0]!.value, 0);
    const bus = panner.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(bus.gain.value - 0.8) < 1e-9, "animal bus at 0.8 * animals");
  });
});

test("pan follows the bird's side and clamps to +/-0.75; gain falls with distance", async () => {
  await withAudioEnv("pan", async (mod, ctx) => {
    const cases = [
      { px: 140, pan: -0.75, loud: 0.26 * (0.28 + 0.72 * 0.5) }, // dx -120 (-0.8 clamped), 120 px away
      { px: -40, pan: 0.4, loud: 0.26 * (0.28 + 0.72 * 0.75) }, // dx 60, 60 px away
      { px: -400, pan: 0.75, loud: 0.26 * 0.28 }, // dx 420, beyond 240 px -> floor
    ];
    for (const c of cases) {
      const before = roosterSources(ctx).length;
      await playCluck(mod, c.px);
      const srcs = roosterSources(ctx);
      assert.equal(srcs.length, before + 1, "px " + c.px);
      const s = srcs[srcs.length - 1]!;
      const gain = s.connectedTo[0] as FakeGainNode;
      const panner = gain.connectedTo[0] as FakePannerNode;
      assert.ok(Math.abs(panner.pan.values[0]!.value - c.pan) < 1e-9, "pan px " + c.px);
      assert.ok(Math.abs(gain.gain.values[0]!.value - c.loud) < 1e-9, "gain px " + c.px);
      s.onended?.(); // release so the next case is not gated
    }
  });
});

test("one rooster voice at a time; onended releases source, gain and panner", async () => {
  await withAudioEnv("gate", async (mod, ctx) => {
    await playCluck(mod, 20);
    await playCluck(mod, 20); // first still sounding -> dropped, queue still drained
    assert.equal(roosterSources(ctx).length, 1);
    assert.deepEqual(takeCrows(), []);
    const s = roosterSources(ctx)[0]!;
    const gain = s.connectedTo[0] as FakeGainNode;
    const panner = gain.connectedTo[0] as FakePannerNode;
    assert.equal(s.disconnected, false);
    s.onended?.();
    assert.equal(s.disconnected, true);
    assert.equal(gain.disconnected, true);
    assert.equal(panner.disconnected, true);
    await playCluck(mod, 20);
    assert.equal(roosterSources(ctx).length, 2);
  });
});

test("dawn crow plays rooster.wav at crow gain", async () => {
  await withAudioEnv("crow", async (mod, ctx) => {
    takeCrows();
    clock += 500;
    tickRooster(yard(20, AFTERNOON, clock)); // leave the morning window
    takeCrows();
    clock += 500;
    tickRooster(yard(20, DAWN, clock)); // morning starts, crow due in 2.4 s
    takeCrows();
    clock += 3;
    tickRooster(yard(20, DAWN, clock));
    mod.playBirdsongs();
    const srcs = roosterSources(ctx);
    assert.equal(srcs.length, 1);
    assert.ok(srcs[0]!.buffer!.url.endsWith("/game/audio/rooster.wav"));
    const gain = srcs[0]!.connectedTo[0] as FakeGainNode;
    assert.ok(Math.abs(gain.gain.values[0]!.value - 0.42) < 1e-9);
  });
});

test("muted: playBirdsongs drains the crow queue and starts no rooster voice", async () => {
  await withAudioEnv("mute", async (mod, ctx) => {
    mod.toggleMute();
    assert.equal(mod.soundState().muted, true);
    await playCluck(mod, 20);
    assert.equal(roosterSources(ctx).length, 0);
    assert.deepEqual(takeCrows(), []);
  });
});
