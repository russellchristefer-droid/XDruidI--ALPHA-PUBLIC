import assert from "node:assert/strict";
import { test } from "node:test";
import type { MarkerEvent } from "./anim-markers.ts";
import { createClipSession, syncClipSession } from "./clip-session.ts";
import type { AnimInput } from "./player-anim.ts";
import {
  DISPATCH_CHANNELS,
  MAX_DISPATCH_LOG,
  createMarkerDispatcher,
  describeDispatch,
  describeDispatcher,
  dispatchMarkerEvents,
  dispatchSessionStep,
  formatMarkerKey,
  type DispatchChannel,
} from "./marker-dispatch.ts";

function input(over: Partial<AnimInput> = {}): AnimInput {
  return {
    dir: "s",
    speed: 0,
    downed: false,
    hands: false,
    action: null,
    cast: false,
    tool: null,
    ...over,
  };
}

test("ANIM-MARKER-007: dispatches in fixed gameplay -> sfx -> watcher order", () => {
  const order: string[] = [];
  const ev: MarkerEvent = { clipId: "act:chop", kind: "tool_contact", frame: 3, loop: 0 };

  const res = dispatchMarkerEvents(createMarkerDispatcher(), [ev], {
    watcher: { any: (e, ch) => order.push(`${ch}:${e.kind}@${e.frame}`) },
    sfx: { tool_contact: (e, ch) => order.push(`${ch}:${e.kind}@${e.frame}`) },
    gameplay: { tool_contact: (e, ch) => order.push(`${ch}:${e.kind}@${e.frame}`) },
  });

  assert.deepEqual(DISPATCH_CHANNELS, ["gameplay", "sfx", "watcher"]);
  assert.deepEqual(order, [
    "gameplay:tool_contact@3",
    "sfx:tool_contact@3",
    "watcher:tool_contact@3",
  ]);
  assert.equal(res.dispatched.length, 1);
  assert.deepEqual(res.dispatched[0].channelsFired, ["gameplay", "sfx", "watcher"]);
  assert.equal(res.deduped.length, 0);
  assert.equal(res.errors.length, 0);
  assert.equal(
    describeDispatch(res),
    "dispatched 1 (act:chop#0@f3:tool_contact -> gameplay,sfx,watcher)",
  );
});

test("ANIM-MARKER-007: deduplicates identical marker keys within the same clip run", () => {
  const hits: number[] = [];
  const ev: MarkerEvent = { clipId: "act:chop", kind: "tool_contact", frame: 3, loop: 0 };

  const first = dispatchMarkerEvents(createMarkerDispatcher(), [ev], {
    gameplay: { tool_contact: (e) => hits.push(e.frame) },
  });
  const second = dispatchMarkerEvents(first.dispatcher, [ev], {
    gameplay: { tool_contact: (e) => hits.push(e.frame) },
  });

  assert.deepEqual(hits, [3]);
  assert.equal(second.dispatched.length, 0);
  assert.equal(second.deduped.length, 1);
  assert.equal(second.dispatcher.dispatchedCount, 1);
  assert.equal(second.dispatcher.dedupedCount, 1);
  assert.equal(describeDispatch(second), "1 deduped");
  assert.equal(
    describeDispatcher(second.dispatcher),
    "markers: 1 dispatched, 1 deduped, 0 errors; last: act:chop#0@f3:tool_contact",
  );
});

test("ANIM-MARKER-007: isolates handler errors so later channels still run", () => {
  const seen: DispatchChannel[] = [];
  const ev: MarkerEvent = { clipId: "walk:s", kind: "foot_land", frame: 1, loop: 0 };

  const res = dispatchMarkerEvents(createMarkerDispatcher(), [ev], {
    gameplay: {
      foot_land: () => {
        seen.push("gameplay");
      },
    },
    sfx: {
      foot_land: () => {
        seen.push("sfx");
        throw new Error("audio bus muted");
      },
    },
    watcher: {
      any: () => {
        seen.push("watcher");
      },
    },
  });

  assert.deepEqual(seen, ["gameplay", "sfx", "watcher"]);
  assert.equal(res.errors.length, 1);
  assert.equal(res.errors[0].channel, "sfx");
  assert.equal(res.errors[0].key, formatMarkerKey(ev));
  assert.equal(res.errors[0].message, "audio bus muted");
  assert.equal(res.dispatcher.errorCount, 1);
  assert.match(describeDispatch(res), /1 error$/);
});

test("ANIM-MARKER-007: bridges clip-session steps and resets dedupe on clip switch", () => {
  const fired: string[] = [];
  const handlers = {
    gameplay: {
      tool_contact: (e: MarkerEvent) => fired.push(`hit:${e.clipId}@${e.frame}`),
    },
    sfx: {
      foot_land: (e: MarkerEvent) => fired.push(`step:${e.clipId}@${e.frame}`),
    },
  };

  const chopInput = input({ dir: "e", action: { kind: "chop", elapsed: 0, dur: 0.75 }, tool: "axe" });
  const walkInput = input({ dir: "s", speed: 64 });

  // First chop reaches frame 3 (3 * 125ms = 375ms -> tool_contact)
  const s0 = createClipSession(chopInput);
  let d = dispatchSessionStep(createMarkerDispatcher(), s0, handlers);
  assert.equal(d.resetDedupe, true);
  assert.equal(d.watcherLine, "no markers fired");

  const s1 = syncClipSession(s0.session, chopInput, 375);
  d = dispatchSessionStep(d.dispatcher, s1, handlers);
  assert.equal(d.resetDedupe, false);
  assert.deepEqual(fired, ["hit:act:chop@3"]);

  // Switch to walk:s and step 100ms to frame 1 (foot_land)
  const s2 = syncClipSession(s1.session, walkInput, 16);
  d = dispatchSessionStep(d.dispatcher, s2, handlers);
  assert.equal(d.resetDedupe, true);
  const s3 = syncClipSession(s2.session, walkInput, 100);
  d = dispatchSessionStep(d.dispatcher, s3, handlers);
  assert.ok(fired.includes("step:walk:s@1"));

  // Switch back to a fresh chop — dedupe was cleared so act:chop#0@f3 fires again
  const s4 = syncClipSession(s3.session, chopInput, 16);
  d = dispatchSessionStep(d.dispatcher, s4, handlers);
  assert.equal(d.resetDedupe, true);
  const s5 = syncClipSession(s4.session, chopInput, 375);
  d = dispatchSessionStep(d.dispatcher, s5, handlers);
  assert.equal(fired.filter((x) => x === "hit:act:chop@3").length, 2);
});

test("ANIM-MARKER-007: bounds recentLog ring buffer to MAX_DISPATCH_LOG", () => {
  const batch: MarkerEvent[] = [];
  for (let i = 0; i < MAX_DISPATCH_LOG + 5; i++) {
    batch.push({ clipId: "walk:s", kind: "foot_land", frame: 1, loop: i });
  }
  const res = dispatchMarkerEvents(createMarkerDispatcher(), batch);
  assert.equal(res.dispatcher.dispatchedCount, MAX_DISPATCH_LOG + 5);
  assert.equal(res.dispatcher.recentLog.length, MAX_DISPATCH_LOG);
  assert.equal(res.dispatcher.recentLog[0].event.loop, 5);
  assert.equal(
    res.dispatcher.recentLog[MAX_DISPATCH_LOG - 1].event.loop,
    MAX_DISPATCH_LOG + 4,
  );
});
