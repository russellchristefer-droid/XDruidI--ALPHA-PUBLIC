/** DoD 6 before/after defect delta (DRUIDI_DEFINITION_OF_DONE.md item 6; contract watcher explainability).
 * Engine adapter on top of defect-census.ts: given the census from a baseline window and the census
 * from the window after a change, it names the sources whose logged-defect count rose, so the DoD 6
 * harness can say which source (react.boundary, window.error, unhandledrejection, ...) caused a
 * regression instead of reporting one lump count. Counts are normalised per minute when the two
 * windows differ in length. Text-free and pure: reads two censuses, prints, logs and saves nothing.
 */
import type { DefectCensus } from "./defect-census.ts";

export type SourceDelta = {
  readonly source: string;
  readonly before: number;
  readonly after: number;
  /** after minus before, in logged defects (window-length adjusted when both windows are > 0 ms). */
  readonly delta: number;
};

export type DefectDelta = {
  readonly rose: readonly SourceDelta[];
  readonly fell: readonly SourceDelta[];
  readonly totalBefore: number;
  readonly totalAfter: number;
  /** true when any source rose; the DoD 6 gate fails on a rise, not on an unchanged count. */
  readonly regressed: boolean;
};

function scale(c: DefectCensus, target: number): number {
  return c.windowMs > 0 && target > 0 ? target / c.windowMs : 1;
}

/** Compare a baseline census with an after-change census, source by source. */
export function diffDefectCensus(before: DefectCensus, after: DefectCensus): DefectDelta {
  const k = scale(after, before.windowMs);
  const sources = new Set([...Object.keys(before.bySource), ...Object.keys(after.bySource)]);
  const rose: SourceDelta[] = [];
  const fell: SourceDelta[] = [];
  for (const source of sources) {
    const b = before.bySource[source] ?? 0;
    const a = after.bySource[source] ?? 0;
    const delta = Math.round((a * k - b) * 100) / 100;
    if (delta > 0) rose.push({ source, before: b, after: a, delta });
    else if (delta < 0) fell.push({ source, before: b, after: a, delta });
  }
  const order = (x: SourceDelta, y: SourceDelta) => Math.abs(y.delta) - Math.abs(x.delta) || x.source.localeCompare(y.source);
  rose.sort(order);
  fell.sort(order);
  return { rose, fell, totalBefore: before.defects, totalAfter: after.defects, regressed: rose.length > 0 };
}

/** Plain-language watcher line naming the source that rose first. */
export function describeDefectDelta(d: DefectDelta): string {
  if (!d.regressed && d.fell.length === 0) return `Defects unchanged (${d.totalBefore} before, ${d.totalAfter} after).`;
  const fmt = (s: SourceDelta) => `${s.source} ${s.before} -> ${s.after}`;
  if (!d.regressed) return `No source rose; fewer defects from ${d.fell.map(fmt).join(", ")}.`;
  return `Defects rose from ${d.rose.map(fmt).join(", ")}.`;
}
