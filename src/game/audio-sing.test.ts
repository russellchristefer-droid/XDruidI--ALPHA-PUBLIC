import assert from "node:assert/strict";
import test from "node:test";
import { resetBirdsong, takeSongs, tickBirdsong, type Heard } from "./birdsong.ts";

// AUDIO-SING-001 (audio-lead, 2026-12-31): verify audio.ts sing() playback as
// driven by playBirdsongs() for a real birdsong event (a calm takeoff contact
// note queued by tickBirdsong): one clip voice per clip, routed through a
// stereo panner into the bird bus (0.9 * animals), released on onended
// (source and gain disconnect), and the mute drain (no voices, queue emptied).
// Also records current behaviour: sing() has no voice cap of its own (one voice
// set per queued song; tickBirdsong's perch slots are the only limiter) and the
// per-song panner was not disconnected when its clips end; AUDIO-SING-002
// (2027-01-01) now releases it after the last voice ends. Birds are drawn, and the heal tone has the glow as
// its readable equivalent (AUDIO-MUTE-006), so no information is audio-only.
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
  playbackRate = new FakeGainParam();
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
  miss?: RegExp,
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
  const fakeFetch = async (url: string) => {
    if (miss && miss.test(url)) throw new Error(`missing ${url}`);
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

  try {
    const mod = (await import(`./audio.ts?sing=${caseName}-${Date.now()}-${Math.random()}`)) as typeof import("./audio.ts");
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



const birdSrcs = (ctx: FakeAudioContext) =>
  ctx.sources.filter((s) => /\/game\/audio\/birds\/[a-zA-Z0-9]+\.wav$/.test(s.buffer?.url ?? ""));

/** Queue one calm takeoff contact note per bird (player far away, no cat or reaper near). */
function takeoff(ids: string[]) {
  resetBirdsong();
  takeSongs();
  const s: Heard = {
    clock: 0, time: 0.25, weather: "clear", health: 100, mana: 100, x: 400, y: 400,
    cat: { x: 40, y: 40 }, reaper: { x: 40, y: 40 },
    birds: ids.map((id, i) => ({ id, x: 200 + i * 60, y: 200, mode: "stand", seed: 10 + i })),
  };
  tickBirdsong(s, 0.05, false);
  s.clock = 0.2;
  for (const b of s.birds!) b.mode = "takeoff";
  tickBirdsong(s, 0.05, false);
}

test("sing: a calm takeoff note plays bird clip voices through a panner into the bird bus", async () => {
  await withAudioEnv("sing-one", async (mod, ctx) => {
    takeoff(["bird-1"]);
    const before = birdSrcs(ctx).length;
    mod.playBirdsongs();
    const srcs = birdSrcs(ctx).slice(before);
    assert.ok(srcs.length >= 1, "at least one clip voice");
    for (const s of srcs) {
      assert.match(s.buffer!.url, /\/game\/audio\/birds\/(whistle|chirp|call|tropic|melody|forest)\.wav$/);
      assert.ok(s.startedAt! >= 10.03 - 1e-9, "starts at or after now + 0.03");
      assert.ok(s.stoppedAt === undefined || s.stoppedAt > s.startedAt!);
      const gain = s.connectedTo[0] as FakeGainNode;
      const panner = gain.connectedTo[0] as FakePannerNode;
      assert.ok(ctx.panners.includes(panner), "routed through a stereo panner");
      const bus = panner.connectedTo[0] as FakeGainNode;
      assert.ok(Math.abs(bus.gain.value - 0.9) < 1e-9, "bird bus at 0.9 * animals");
    }
    assert.equal(takeSongs().length, 0, "queue drained by playBirdsongs");
  });
});

test("sing: clip voices release source and gain on onended; panner released after the last voice (AUDIO-SING-002)", async () => {
  await withAudioEnv("sing-release", async (mod, ctx) => {
    takeoff(["bird-1"]);
    const before = birdSrcs(ctx).length;
    mod.playBirdsongs();
    const srcs = birdSrcs(ctx).slice(before);
    assert.ok(srcs.length >= 1);
    const panner = (srcs[0]!.connectedTo[0] as FakeGainNode).connectedTo[0] as FakePannerNode;
    srcs.forEach((s, i) => {
      assert.equal(typeof s.onended, "function");
      assert.equal(panner.disconnected, false, "panner held while a voice is still live");
      s.onended!();
      assert.equal(s.disconnected, true, "source released");
      assert.equal((s.connectedTo[0] as FakeGainNode).disconnected, true, "gain released");
      if (i < srcs.length - 1) assert.equal(panner.disconnected, false, "panner held until the last voice ends");
    });
    assert.equal(panner.disconnected, true, "per-song panner released after its last voice");
  });
});

test("sing: no voice cap in sing(); each queued song gets its own panner", async () => {
  await withAudioEnv("sing-many", async (mod, ctx) => {
    takeoff(["bird-1", "bird-2", "bird-3"]);
    const queued = takeSongs();
    assert.ok(queued.length >= 2, "several birds queued songs");
    const pannersBefore = ctx.panners.length;
    const before = birdSrcs(ctx).length;
    takeoff(["bird-1", "bird-2", "bird-3"]);
    mod.playBirdsongs();
    assert.equal(ctx.panners.length - pannersBefore, queued.length, "one panner per song");
    assert.ok(birdSrcs(ctx).length - before >= queued.length, "at least one voice per song");
  });
});

test("sing: muted playBirdsongs drains the song queue and starts no voices", async () => {
  await withAudioEnv("sing-mute", async (mod, ctx) => {
    mod.toggleMute();
    assert.equal(mod.soundState().muted, true);
    takeoff(["bird-1", "bird-2"]);
    const before = birdSrcs(ctx).length;
    const pannersBefore = ctx.panners.length;
    mod.playBirdsongs();
    assert.equal(birdSrcs(ctx).length, before);
    assert.equal(ctx.panners.length, pannersBefore);
    assert.equal(takeSongs().length, 0, "queue drained while muted");
  });
});

// AUDIO-SING-003 (audio-lead, 2027-01-02): exercise the per-note fallback path of
// sing(). With the six newer clip files missing, sing() plays the old syllable
// buffers (vl0..vhL) one voice per note. The per-song panner must stay attached
// while any note voice is live and be released after the last one ends, the same
// as the clip path (AUDIO-SING-002). Birds are drawn, so nothing is audio-only.
const CLIP_MISS = /\/game\/audio\/birds\/(whistle|chirp|call|tropic|melody|forest)\.wav$/;

test("sing: fallback note path plays syllable voices and releases the panner after the last", async () => {
  await withAudioEnv(
    "sing-fallback",
    async (mod, ctx) => {
      takeoff(["bird-1"]);
      const before = birdSrcs(ctx).length;
      const pannersBefore = ctx.panners.length;
      mod.playBirdsongs();
      assert.equal(ctx.panners.length - pannersBefore, 1, "one panner for the song");
      const srcs = birdSrcs(ctx).slice(before);
      assert.ok(srcs.length >= 1, "at least one note voice");
      for (const s of srcs) {
        assert.match(s.buffer!.url, /\/game\/audio\/birds\/(vl|l|m|h|vh)(0|1|L)\.wav$/, "syllable buffer, not a clip");
        assert.equal(s.playbackRate.values.length, 1, "playback rate set once per note");
      }
      const panner = ctx.panners[pannersBefore]!;
      srcs.forEach((s, i) => {
        assert.equal(typeof s.onended, "function");
        assert.equal(panner.disconnected, false, "panner held while a note voice is live");
        s.onended!();
        assert.equal(s.disconnected, true, "source released");
        assert.equal((s.connectedTo[0] as FakeGainNode).disconnected, true, "gain released");
        if (i < srcs.length - 1) assert.equal(panner.disconnected, false, "panner held until the last note ends");
      });
      assert.equal(panner.disconnected, true, "panner released after the last note voice");
    },
    CLIP_MISS,
  );
});

test("sing: with no bird buffers for a song's notes or clips, no voice starts and no panner is made", async () => {
  await withAudioEnv(
    "sing-none",
    async (mod, ctx) => {
      takeoff(["bird-1"]);
      const before = birdSrcs(ctx).length;
      const pannersBefore = ctx.panners.length;
      mod.playBirdsongs();
      assert.equal(birdSrcs(ctx).length, before, "no voices without buffers");
      // sing() returns early when no bird buffer loaded at all, so no panner is made.
      assert.equal(ctx.panners.length, pannersBefore);
    },
    /\/game\/audio\/birds\//,
  );
});
