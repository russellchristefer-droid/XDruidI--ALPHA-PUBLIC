/** DoD 6 defect census by source (DRUIDI_DEFINITION_OF_DONE.md item 6; contract watcher explainability).
 * Engine adapter on top of console-gate.ts: logError (src/game/errorLog.ts) prints every defect as
 * console.error("[XDruid defect]", record), so the DoD 6 census files window errors, unhandled
 * rejections and the ERR-002 render boundary (GameErrorBoundary, context "react.boundary:<stack>")
 * under one label. This splits those calls by the record's context prefix so a watcher can say
 * which source rose. Text-free: it keeps the prefix only, never the message, stack or snapshot.
 * Pure and unwired: it changes nothing that is printed, logged or saved.
 */
import { errorLabel } from "./console-gate.ts";

/** Label that console-gate.ts errorLabel gives a logError call. */
export const DEFECT_LABEL = "XDruid defect";

export type DefectCensus = {
  /** logError calls seen in the window. */
  defects: number;
  /** Count per source (context prefix before the first ":"; "unknown" when absent). */
  bySource: Record<string, number>;
  windowMs: number;
};

/** Source of a console.error call made by logError, or null when the call is not a logged defect. */
export function defectSource(args: readonly unknown[]): string | null {
  if (errorLabel(args) !== DEFECT_LABEL) return null;
  const rec = args[1];
  if (!rec || typeof rec !== "object") return "unknown";
  const ctx = (rec as { context?: unknown }).context;
  if (typeof ctx !== "string") return "unknown";
  const m = /^([A-Za-z][A-Za-z0-9._-]{0,39})/.exec(ctx.trim());
  return m ? m[1] : "unknown";
}

type ErrorSink = { error: (...args: unknown[]) => void };

/** Start counting logged defects by source on target. stop() restores the original and returns the census. */
export function startDefectCensus(target: ErrorSink = console, now: () => number = Date.now) {
  const original = target.error;
  const t0 = now();
  const bySource: Record<string, number> = {};
  let defects = 0;
  let stopped = false;
  const wrapped = (...args: unknown[]) => {
    const src = defectSource(args);
    if (src !== null) {
      defects++;
      bySource[src] = (bySource[src] ?? 0) + 1;
    }
    original.apply(target, args);
  };
  target.error = wrapped;
  const read = (): DefectCensus => ({ defects, bySource: { ...bySource }, windowMs: now() - t0 });
  return {
    read,
    stop(): DefectCensus {
      if (!stopped && target.error === wrapped) target.error = original;
      stopped = true;
      return read();
    },
  };
}

/** Plain-language watcher line, sources sorted by count then name. */
export function describeDefectCensus(c: DefectCensus): string {
  if (c.defects === 0) return "No defects logged.";
  const parts = Object.entries(c.bySource)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([k, n]) => `${k} ${n}`);
  return `${c.defects} defect${c.defects === 1 ? "" : "s"} logged: ${parts.join(", ")}.`;
}
