import assert from "node:assert/strict";
import test from "node:test";

// AUDIO-ROTATE-001 (audio-lead, 2026-12-26): verify audio.ts preload ogg/mp3
// negotiation & retry, initial ambient loop startup (light/heavy/rain/storm),
// 50 s rotate()/swap() crossfade, <2-buffer skip guard, and 1600 ms delayed
// stop/disconnect voice-release (including stop() throw resilience). Test only;
// no playback or wiring change.

type TargetCall = { value: number; startTime: number; timeConstant: number };
type ValueCall = { value: number; time: number };
type StartCall = { when: number; offset?: number; duration?: number };

class FakeGainParam {
  value = 1;
  targets: TargetCall[] = [];
  values: ValueCall[] = [];
  setTargetAtTime(value: number, startTime: number, timeConstant: number) {
    this.value = value;
    this.targets.push({ value, startTime, timeConstant });
  }
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.values.push({ value, time });
  }
  linearRampToValueAtTime(value: number) {
    this.value = value;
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
  stopped = false;
  throwOnStop = false;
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
  stop() {
    this.stopped = true;
    if (this.throwOnStop) throw new Error("InvalidStateError: already stopped");
  }
}

type FakeAudioBuffer = {
  tag: string;
  duration: number;
  sampleRate: number;
  getChannelData: () => Float32Array;
};

class FakeAudioContext {
  state: "running" | "suspended" = "running";
  currentTime = 12;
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
  async decodeAudioData(ab: ArrayBuffer): Promise<FakeAudioBuffer> {
    const tag = new TextDecoder().decode(new Uint8Array(ab));
    return {
      tag,
      duration: 4,
      sampleRate: 44100,
      getChannelData: () => new Float32Array([0.1, 0.2, 0.1]),
    };
  }
}

type ScheduledTimer = { fn: () => void; ms: number };

type EnvOptions = {
  canPlayOgg?: boolean;
  allowUrl?: (url: string) => boolean;
};

async function flushMicrotasks(rounds = 200) {
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve();
  }
}

async function withAudioEnv(
  opts: EnvOptions,
  fn: (env: {
    mod: typeof import("./audio.ts");
    contexts: FakeAudioContext[];
    fetched: string[];
    intervals: ScheduledTimer[];
    timeouts: ScheduledTimer[];
    setAllowUrl: (pred: (url: string) => boolean) => void;
  }) => Promise<void>,
) {
  const g = globalThis as Record<string, unknown>;
  const saved = {
    window: g.window,
    document: g.document,
    localStorage: g.localStorage,
    fetch: g.fetch,
    Audio: g.Audio,
  };

  const contexts: FakeAudioContext[] = [];
  const fetched: string[] = [];
  const intervals: ScheduledTimer[] = [];
  const timeouts: ScheduledTimer[] = [];
  let allowUrl = opts.allowUrl ?? ((url: string) => !url.includes("theme.mp3"));

  class TrackedAC extends FakeAudioContext {
    constructor() {
      super();
      contexts.push(this);
    }
  }

  const storage = new Map<string, string>();
  g.localStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => {
      storage.set(k, v);
    },
    removeItem: (k: string) => {
      storage.delete(k);
    },
  };
  g.document = {
    visibilityState: "visible",
    addEventListener: () => {},
  };
  g.Audio = class FakeAudio {
    canPlayType(mime: string) {
      if (mime.includes("ogg")) return opts.canPlayOgg === false ? "" : "probably";
      return "";
    }
  };
  g.window = {
    AudioContext: TrackedAC,
    setInterval: (cb: () => void, ms: number) => {
      intervals.push({ fn: cb, ms });
      return intervals.length;
    },
    setTimeout: (cb: () => void, ms: number) => {
      timeouts.push({ fn: cb, ms });
      return timeouts.length;
    },
  };
  g.fetch = async (url: string) => {
    fetched.push(url);
    if (!allowUrl(url)) {
      return { ok: false, status: 404, arrayBuffer: async () => new ArrayBuffer(0) };
    }
    const bytes = new TextEncoder().encode(url);
    return { ok: true, status: 200, arrayBuffer: async () => bytes.buffer };
  };

  const cacheBust = `?rotate=${Date.now()}-${Math.random().toString(36).slice(2)}`;
  try {
    const mod = (await import(`./audio.ts${cacheBust}`)) as typeof import("./audio.ts");
    await fn({
      mod,
      contexts,
      fetched,
      intervals,
      timeouts,
      setAllowUrl: (pred) => {
        allowUrl = pred;
      },
    });
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete g[k];
      else g[k] = v;
    }
  }
}

function ambientLoops(ctx: FakeAudioContext) {
  return ctx.sources.filter((s) => s.loop);
}

test("preload negotiates .ogg when Vorbis is supported and falls back to .mp3 otherwise", async () => {
  await withAudioEnv({ canPlayOgg: true }, async ({ mod, fetched }) => {
    mod.armWind();
    await flushMicrotasks();
    assert.ok(fetched.includes("/game/audio/wind/light-5.ogg"));
    assert.ok(fetched.includes("/game/audio/wind/heavy-2.ogg"));
    assert.ok(fetched.includes("/game/audio/rain/light-2.ogg"));
    assert.ok(fetched.includes("/game/audio/rain/heavy-1.ogg"));
    assert.ok(fetched.includes("/game/audio/thunder/thunder-1.ogg"));
    assert.equal(fetched.some((u) => u.startsWith("/game/audio/wind/") && u.endsWith(".mp3")), false);
  });

  await withAudioEnv({ canPlayOgg: false }, async ({ mod, fetched }) => {
    mod.armWind();
    await flushMicrotasks();
    assert.ok(fetched.includes("/game/audio/wind/light-5.mp3"));
    assert.ok(fetched.includes("/game/audio/wind/heavy-2.mp3"));
    assert.ok(fetched.includes("/game/audio/rain/light-2.mp3"));
    assert.ok(fetched.includes("/game/audio/rain/heavy-1.mp3"));
    assert.ok(fetched.includes("/game/audio/thunder/thunder-1.mp3"));
    assert.equal(fetched.some((u) => u.startsWith("/game/audio/wind/") && u.endsWith(".ogg")), false);
  });
});

test("preload failure on initial wind pair resets loading guard and does not start loops", async () => {
  await withAudioEnv(
    {
      canPlayOgg: true,
      allowUrl: (url) => !url.includes("theme.mp3") && !url.includes("light-5.ogg"),
    },
    async ({ mod, contexts, intervals }) => {
      mod.armWind();
      await flushMicrotasks();
      const ctx = contexts[0]!;
      assert.equal(ambientLoops(ctx).length, 0);
      assert.equal(intervals.length, 0);
    },
  );
});

test("startLoops creates 4 ambient loop voices with 0->1 ramp (0.35s) and one 50000 ms rotate interval", async () => {
  await withAudioEnv({ canPlayOgg: true }, async ({ mod, contexts, intervals }) => {
    mod.armWind();
    await flushMicrotasks();
    const ctx = contexts[0]!;
    const loops = ambientLoops(ctx);
    assert.equal(loops.length, 4);

    // armContext creates: [0]=master, [1]=lightBus, [2]=heavyBus, [3]=rainBus, [4]=stormBus, [5]=bellBus
    const expectedBuses = [ctx.gains[1], ctx.gains[2], ctx.gains[3], ctx.gains[4]];
    const expectedPrefixes = [
      "/game/audio/wind/light-5.ogg",
      "/game/audio/wind/heavy-2.ogg",
      "/game/audio/rain/light-2.ogg",
      "/game/audio/rain/heavy-1.ogg",
    ];

    for (let i = 0; i < 4; i++) {
      const src = loops[i]!;
      assert.equal(src.buffer?.tag, expectedPrefixes[i]);
      assert.equal(src.starts.length, 1);
      const gain = src.connectedTo[0] as FakeGainNode;
      assert.ok(gain instanceof FakeGainNode);
      assert.deepEqual(gain.connectedTo, [expectedBuses[i]]);
      assert.equal(gain.gain.values[0]?.value, 0);
      assert.equal(gain.gain.targets[0]?.value, 1);
      assert.equal(gain.gain.targets[0]?.timeConstant, 0.35);
    }

    assert.equal(intervals.length, 1);
    assert.equal(intervals[0]!.ms, 50000);
  });
});

test("rotate() swaps all 4 ambient layers, fades previous gains to 0 (0.4s), and stops/disconnects after 1600 ms", async () => {
  await withAudioEnv({ canPlayOgg: true }, async ({ mod, contexts, intervals, timeouts }) => {
    mod.armWind();
    await flushMicrotasks();
    const ctx = contexts[0]!;
    const gen1 = ambientLoops(ctx);
    const gen1Gains = gen1.map((s) => s.connectedTo[0] as FakeGainNode);
    assert.equal(gen1.length, 4);
    assert.equal(timeouts.length, 0);

    ctx.currentTime = 62;
    intervals[0]!.fn();

    const allLoops = ambientLoops(ctx);
    assert.equal(allLoops.length, 8);
    const gen2 = allLoops.slice(4);
    assert.equal(timeouts.length, 4);

    for (let i = 0; i < 4; i++) {
      // Previous gain faded toward 0 with 0.4s time constant
      const lastTarget = gen1Gains[i]!.gain.targets.at(-1);
      assert.deepEqual(lastTarget, { value: 0, startTime: 62, timeConstant: 0.4 });
      // Delayed release scheduled at 1600 ms; not stopped yet before timer fires
      assert.equal(timeouts[i]!.ms, 1600);
      assert.equal(gen1[i]!.stopped, false);
      assert.equal(gen1[i]!.disconnected, false);
      assert.equal(gen1Gains[i]!.disconnected, false);
      // Replacement voice started on the same bus
      const newGain = gen2[i]!.connectedTo[0] as FakeGainNode;
      assert.deepEqual(newGain.connectedTo, gen1Gains[i]!.connectedTo);
    }

    for (const t of timeouts) t.fn();

    for (let i = 0; i < 4; i++) {
      assert.equal(gen1[i]!.stopped, true);
      assert.equal(gen1[i]!.disconnected, true);
      assert.equal(gen1Gains[i]!.disconnected, true);
      // Replacement voices remain live
      assert.equal(gen2[i]!.stopped, false);
      assert.equal(gen2[i]!.disconnected, false);
    }
  });
});

test("swap() skips pools with fewer than 2 loaded buffers and keeps existing loops intact", async () => {
  const singleTakeUrls = new Set([
    "/game/audio/wind/light-5.ogg",
    "/game/audio/wind/heavy-2.ogg",
    "/game/audio/rain/light-2.ogg",
    "/game/audio/rain/heavy-1.ogg",
  ]);
  await withAudioEnv(
    {
      canPlayOgg: true,
      allowUrl: (url) => singleTakeUrls.has(url),
    },
    async ({ mod, contexts, intervals, timeouts }) => {
      mod.armWind();
      await flushMicrotasks();
      const ctx = contexts[0]!;
      const initial = ambientLoops(ctx);
      assert.equal(initial.length, 4);
      assert.equal(intervals.length, 1);

      intervals[0]!.fn();

      assert.equal(ambientLoops(ctx).length, 4);
      assert.equal(timeouts.length, 0);
      for (const s of initial) {
        assert.equal(s.stopped, false);
        assert.equal(s.disconnected, false);
      }
    },
  );
});

test("second rotate() releases second-generation voices cleanly even if prev.stop() throws", async () => {
  await withAudioEnv({ canPlayOgg: true }, async ({ mod, contexts, intervals, timeouts }) => {
    mod.armWind();
    await flushMicrotasks();
    const ctx = contexts[0]!;

    // First rotation: gen-1 -> gen-2
    intervals[0]!.fn();
    const gen2 = ambientLoops(ctx).slice(4, 8);
    const gen2Gains = gen2.map((s) => s.connectedTo[0] as FakeGainNode);
    for (const t of timeouts.splice(0)) t.fn();

    // Force stop() to throw on all gen-2 voices to verify disconnect still runs
    for (const s of gen2) s.throwOnStop = true;

    // Second rotation: gen-2 -> gen-3
    ctx.currentTime = 112;
    intervals[0]!.fn();
    const gen3 = ambientLoops(ctx).slice(8, 12);
    assert.equal(gen3.length, 4);
    assert.equal(timeouts.length, 4);

    for (const t of timeouts.splice(0)) t.fn();

    for (let i = 0; i < 4; i++) {
      assert.equal(gen2[i]!.stopped, true);
      assert.equal(gen2[i]!.disconnected, true);
      assert.equal(gen2Gains[i]!.disconnected, true);
      assert.equal(gen3[i]!.stopped, false);
      assert.equal(gen3[i]!.disconnected, false);
    }
  });
});
