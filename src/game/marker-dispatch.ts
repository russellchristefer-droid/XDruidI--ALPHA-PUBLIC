/**
 * ANIM-MARKER-007 — deterministic animation marker-event dispatch bridge adapter.
 *
 * Contract source: docs/COS_ADDENDUM_16_ANIMATION.md (16.2–16.3 item 2: marker accuracy,
 * "A marker one frame late is a bug, not a nuance") and docs/DRUIDI_MARKER_TABLE.md.
 * Bridges MarkerEvent streams from anim-markers.ts and clip-session.ts into ordered,
 * deduplicated gameplay / SFX / watcher hooks with fault isolation and plain-language
 * watcher reporting.
 *
 * Pure and unwired: draw.ts, logic.ts, and save code are untouched. Prepared for
 * Lead-Engineer-reviewed wiring (ANIM-MARKER-003).
 */
import type { MarkerEvent, MarkerKind } from "./anim-markers.ts";
import type { SessionStepResult, SessionTransition } from "./clip-session.ts";

export const DISPATCH_CHANNELS = ["gameplay", "sfx", "watcher"] as const;
export type DispatchChannel = (typeof DISPATCH_CHANNELS)[number];

export const MAX_DISPATCH_LOG = 16;

export type MarkerHandler = (event: MarkerEvent, channel: DispatchChannel) => void;

export type ChannelHandlers = Partial<Record<MarkerKind, MarkerHandler>> & {
  readonly any?: MarkerHandler;
};

export type MarkerHandlerMap = Partial<Record<DispatchChannel, ChannelHandlers>>;

export type DispatchError = {
  readonly key: string;
  readonly channel: DispatchChannel;
  readonly message: string;
};

export type DispatchedMarker = {
  readonly event: MarkerEvent;
  readonly key: string;
  readonly channelsFired: readonly DispatchChannel[];
};

export type MarkerDispatcher = {
  readonly seenKeys: readonly string[];
  readonly dispatchedCount: number;
  readonly dedupedCount: number;
  readonly errorCount: number;
  readonly recentLog: readonly DispatchedMarker[];
};

export type DispatchResult = {
  readonly dispatcher: MarkerDispatcher;
  readonly dispatched: readonly DispatchedMarker[];
  readonly deduped: readonly MarkerEvent[];
  readonly errors: readonly DispatchError[];
};

export type SessionDispatchResult = DispatchResult & {
  readonly transition: SessionTransition;
  readonly resetDedupe: boolean;
  readonly watcherLine: string;
};

/** Stable unique key for a single marker firing within a clip playback run. */
export function formatMarkerKey(event: MarkerEvent): string {
  return `${event.clipId}#${event.loop}@f${event.frame}:${event.kind}`;
}

/** Create a fresh immutable marker dispatcher. */
export function createMarkerDispatcher(): MarkerDispatcher {
  return {
    seenKeys: [],
    dispatchedCount: 0,
    dedupedCount: 0,
    errorCount: 0,
    recentLog: [],
  };
}

/** Clear per-clip deduplication keys (e.g. on clip start or switch) while keeping lifetime totals. */
export function resetClipDedupe(dispatcher: MarkerDispatcher): MarkerDispatcher {
  if (dispatcher.seenKeys.length === 0) return dispatcher;
  return {
    ...dispatcher,
    seenKeys: [],
  };
}

function invokeChannel(
  channel: DispatchChannel,
  handlers: ChannelHandlers | undefined,
  event: MarkerEvent,
  key: string,
  errors: DispatchError[],
): boolean {
  if (!handlers) return false;
  const specific = handlers[event.kind];
  const fallback = handlers.any;
  if (!specific && !fallback) return false;

  let ran = false;
  if (specific) {
    ran = true;
    try {
      specific(event, channel);
    } catch (err) {
      errors.push({
        key,
        channel,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
  if (fallback) {
    ran = true;
    try {
      fallback(event, channel);
    } catch (err) {
      errors.push({
        key,
        channel,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return ran;
}

/**
 * Dispatch a batch of MarkerEvents in fixed channel order (gameplay -> sfx -> watcher).
 * Duplicate (clipId, loop, frame, kind) keys already seen in the current clip run are
 * skipped so gameplay consequences cannot double-fire. Handler exceptions are caught and
 * reported in `errors` without blocking subsequent channels or events.
 */
export function dispatchMarkerEvents(
  dispatcher: MarkerDispatcher,
  events: readonly MarkerEvent[],
  handlers: MarkerHandlerMap = {},
): DispatchResult {
  if (events.length === 0) {
    return {
      dispatcher,
      dispatched: [],
      deduped: [],
      errors: [],
    };
  }

  const seen = new Set<string>(dispatcher.seenKeys);
  const dispatched: DispatchedMarker[] = [];
  const deduped: MarkerEvent[] = [];
  const errors: DispatchError[] = [];

  for (const event of events) {
    const key = formatMarkerKey(event);
    if (seen.has(key)) {
      deduped.push(event);
      continue;
    }
    seen.add(key);

    const channelsFired: DispatchChannel[] = [];
    for (const channel of DISPATCH_CHANNELS) {
      if (invokeChannel(channel, handlers[channel], event, key, errors)) {
        channelsFired.push(channel);
      }
    }

    dispatched.push({ event, key, channelsFired });
  }

  const nextLog = [...dispatcher.recentLog, ...dispatched].slice(-MAX_DISPATCH_LOG);
  const nextDispatcher: MarkerDispatcher = {
    seenKeys: [...seen],
    dispatchedCount: dispatcher.dispatchedCount + dispatched.length,
    dedupedCount: dispatcher.dedupedCount + deduped.length,
    errorCount: dispatcher.errorCount + errors.length,
    recentLog: nextLog,
  };

  return {
    dispatcher: nextDispatcher,
    dispatched,
    deduped,
    errors,
  };
}

/**
 * Bridge a clip-session step directly into marker dispatch.
 * Resets per-clip deduplication keys on "started" or "switched" transitions so a fresh
 * clip play (e.g. a second axe chop) fires its markers cleanly without colliding with the
 * previous run's loop 0.
 */
export function dispatchSessionStep(
  dispatcher: MarkerDispatcher,
  step: SessionStepResult,
  handlers: MarkerHandlerMap = {},
): SessionDispatchResult {
  const shouldReset = step.transition === "started" || step.transition === "switched";
  const base = shouldReset ? resetClipDedupe(dispatcher) : dispatcher;
  const result = dispatchMarkerEvents(base, step.events, handlers);
  return {
    ...result,
    transition: step.transition,
    resetDedupe: shouldReset,
    watcherLine: describeDispatch(result),
  };
}

/** Plain-language single-line watcher summary for one dispatch batch. */
export function describeDispatch(result: DispatchResult): string {
  if (result.dispatched.length === 0 && result.deduped.length === 0) {
    return "no markers fired";
  }
  const items = result.dispatched.map((d) => {
    const ch = d.channelsFired.length > 0 ? d.channelsFired.join(",") : "none";
    return `${d.key} -> ${ch}`;
  });
  const parts: string[] = [];
  if (items.length > 0) {
    parts.push(`dispatched ${items.length} (${items.join("; ")})`);
  }
  if (result.deduped.length > 0) {
    parts.push(`${result.deduped.length} deduped`);
  }
  if (result.errors.length > 0) {
    parts.push(`${result.errors.length} error${result.errors.length === 1 ? "" : "s"}`);
  }
  return parts.join("; ");
}

/** Plain-language lifetime watcher summary for a MarkerDispatcher. */
export function describeDispatcher(dispatcher: MarkerDispatcher): string {
  const last =
    dispatcher.recentLog.length > 0
      ? dispatcher.recentLog[dispatcher.recentLog.length - 1].key
      : "none";
  return `markers: ${dispatcher.dispatchedCount} dispatched, ${dispatcher.dedupedCount} deduped, ${dispatcher.errorCount} errors; last: ${last}`;
}
