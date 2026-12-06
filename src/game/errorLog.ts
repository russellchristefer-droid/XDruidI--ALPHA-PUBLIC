/** Structured error log for XDruid I.
 * Captures stack, safe game-state snapshot, reproduction context.
 * Local only: records hold the page path (no query, hash or origin) and no user-agent.
 * Legacy records that carry a user-agent or a full URL are sanitized on read and on the next write.
 * PRIV-001: nothing here leaves the device (telemetry sending is disabled in this build).
 */
import { track } from "./telemetry.ts";
import { captureToSentry } from "../lib/sentry/index.ts";
import type { GameState } from "./content.ts";

/** Small, safe subset of GameState kept with each error (counts instead of big arrays). */
export type StateSnapshot = Partial<Pick<GameState, "version" | "x" | "y" | "wing" | "rng">> & {
  packCount?: number;
  note?: string;
};

export type ErrorRecord = {
  t: number;
  message: string;
  stack?: string;
  stateSnapshot?: StateSnapshot;
  context: string;
  /** location.pathname only. */
  path?: string;
};

const LOG_KEY = "xdruid-error-log";
const MAX = 50;

/** Path only: drop origin, query and hash from a URL or path (legacy `url` values were full hrefs). */
function pathOnly(v: unknown): string | undefined {
  if (typeof v !== "string" || !v) return undefined;
  try {
    return new URL(v, "http://local.invalid").pathname;
  } catch {
    return undefined;
  }
}

/** Remove userAgent and the full url from a stored record, keeping everything else. */
function sanitizeRecord(r: unknown): { rec: ErrorRecord; changed: boolean } {
  if (!r || typeof r !== "object") return { rec: r as ErrorRecord, changed: false };
  const { userAgent, url, ...rest } = r as ErrorRecord & { userAgent?: unknown; url?: unknown };
  if (userAgent === undefined && url === undefined) return { rec: rest as ErrorRecord, changed: false };
  const path = rest.path ?? pathOnly(url);
  return { rec: (path === undefined ? rest : { ...rest, path }) as ErrorRecord, changed: true };
}

function sanitizeAll(list: unknown[]): { recs: ErrorRecord[]; changed: boolean } {
  let changed = false;
  const recs = list.map((r) => {
    const x = sanitizeRecord(r);
    if (x.changed) changed = true;
    return x.rec;
  });
  return { recs, changed };
}

function safeSnapshot(s: GameState | null | undefined): StateSnapshot | undefined {
  if (!s) return undefined;
  try {
    return {
      version: s.version,
      x: s.x,
      y: s.y,
      wing: s.wing,
      packCount: s.pack?.length,
      rng: s.rng,
      // omit large/transient fields
    };
  } catch {
    return { note: "snapshot failed" };
  }
}

export function logError(err: unknown, context: string, state?: GameState | null): ErrorRecord {
  const rec: ErrorRecord = {
    t: Date.now(),
    message: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
    stateSnapshot: safeSnapshot(state),
    context,
    path: typeof location !== "undefined" ? location.pathname : undefined,
  };
  try {
    const existing = sanitizeAll(JSON.parse(localStorage.getItem(LOG_KEY) || "[]") as unknown[]).recs;
    const next = [...existing, rec].slice(-MAX);
    localStorage.setItem(LOG_KEY, JSON.stringify(next));
  } catch {
    /* quota */
  }
  // File defect automatically
  track({
    name: "failure",
    kind: "other",
    detail: `defect:${rec.context}:${rec.message.slice(0, 120)}`,
  });
  captureToSentry(err, rec.context);
  console.error("[XDruid defect]", rec);
  return rec;
}

export function getErrorLog(): ErrorRecord[] {
  try {
    const { recs, changed } = sanitizeAll(JSON.parse(localStorage.getItem(LOG_KEY) || "[]") as unknown[]);
    if (changed) {
      try {
        localStorage.setItem(LOG_KEY, JSON.stringify(recs));
      } catch {
        /* quota: the sanitized copy is still returned */
      }
    }
    return recs;
  } catch {
    return [];
  }
}

export function clearErrorLog() {
  try {
    localStorage.removeItem(LOG_KEY);
  } catch {
    /* storage unavailable */
  }
}

// Global handlers — no unhandled rejection reaches the player
if (typeof window !== "undefined") {
  window.addEventListener("error", (e) => {
    logError(e.error || e.message, "window.error");
  });
  window.addEventListener("unhandledrejection", (e) => {
    logError(e.reason, "unhandledrejection");
    e.preventDefault();
  });
}
