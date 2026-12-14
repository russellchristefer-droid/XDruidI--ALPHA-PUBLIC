/** DoD 6 console-error gate (DRUIDI_DEFINITION_OF_DONE.md item 6):
 * "No new console errors over a 90-second in-game day (before/after compared)."
 * Engine adapter: counts console.error calls during a window without changing what they print,
 * groups them by a short label so a watcher can explain each one, and compares a before window
 * with an after window. Local only: it keeps counts and labels, never message text or state.
 */

/** One in-game day for the DoD 6 check, in milliseconds (90 seconds). */
export const DOD6_DAY_MS = 90_000;

export type ConsoleCensus = {
  /** Total console.error calls seen in the window. */
  errors: number;
  /** Count per label (a leading "[tag]" of the first argument, else the Error name, else "unlabeled"). */
  byLabel: Record<string, number>;
  /** Window length in ms when the census was read. */
  windowMs: number;
};

export type CensusCompare = {
  pass: boolean;
  newErrors: number;
  /** Labels whose count rose from before to after, with the rise. */
  rose: Record<string, number>;
  /** True when the after window covered at least one in-game day. */
  fullDay: boolean;
};

/** Short, text-free label for a console.error call. */
export function errorLabel(args: readonly unknown[]): string {
  const a = args[0];
  if (typeof a === "string") {
    const m = /^\s*\[([^\]]{1,40})\]/.exec(a);
    return m ? m[1] : "unlabeled";
  }
  if (a instanceof Error) return a.name || "Error";
  return "unlabeled";
}

type ErrorSink = { error: (...args: unknown[]) => void };

/** Start counting console.error calls on target. stop() restores the original and returns the census. */
export function startConsoleCensus(target: ErrorSink = console, now: () => number = Date.now) {
  const original = target.error;
  const t0 = now();
  const byLabel: Record<string, number> = {};
  let errors = 0;
  let stopped = false;
  const wrapped = (...args: unknown[]) => {
    errors++;
    const k = errorLabel(args);
    byLabel[k] = (byLabel[k] ?? 0) + 1;
    original.apply(target, args);
  };
  target.error = wrapped;
  const read = (): ConsoleCensus => ({ errors, byLabel: { ...byLabel }, windowMs: now() - t0 });
  return {
    read,
    stop(): ConsoleCensus {
      if (!stopped && target.error === wrapped) target.error = original;
      stopped = true;
      return read();
    },
  };
}

/** DoD 6 comparison: pass when the after window has no more errors than before, label by label. */
export function compareCensus(before: ConsoleCensus, after: ConsoleCensus, dayMs: number = DOD6_DAY_MS): CensusCompare {
  const rose: Record<string, number> = {};
  for (const [k, n] of Object.entries(after.byLabel)) {
    const d = n - (before.byLabel[k] ?? 0);
    if (d > 0) rose[k] = d;
  }
  const newErrors = Math.max(0, after.errors - before.errors);
  return { pass: newErrors === 0 && Object.keys(rose).length === 0, newErrors, rose, fullDay: after.windowMs >= dayMs };
}
