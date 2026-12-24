/**
 * Deterministic playback-fixture replay harness adapter (ANIM-MARKER-010).
 *
 * Replays JSON-serializable AnimInput and playback-control timelines through
 * ClipSession, MarkerDispatcher, and PlaybackTelemetrySnapshot without touching
 * draw.ts, logic.ts, save.ts, or any browser/Node I/O. Produces an explainable
 * per-step trace, ordered marker sequence, deterministic FNV-1a digest, and
 * expectation verifier for QA and watcher regression capture.
 */

import type { AnimInput } from "./player-anim.ts";
import type { MarkerKind } from "./anim-markers.ts";
import {
  createClipSession,
  syncClipSession,
  pauseSession,
  resumeSession,
  setSessionSpeed,
  seekSession,
  type ClipSession,
  type SessionTransition,
} from "./clip-session.ts";
import {
  createMarkerDispatcher,
  dispatchSessionStep,
  type DispatchedMarker,
  type MarkerDispatcher,
  type MarkerHandlerMap,
} from "./marker-dispatch.ts";
import {
  buildPlaybackTelemetry,
  diffPlaybackTelemetry,
  type PlaybackTelemetrySnapshot,
} from "./playback-telemetry.ts";

export type PlaybackFixtureStep =
  | {
      readonly kind: "tick";
      readonly dtMs: number;
      readonly input?: AnimInput;
      readonly label?: string;
    }
  | {
      readonly kind: "pause";
      readonly label?: string;
    }
  | {
      readonly kind: "resume";
      readonly label?: string;
    }
  | {
      readonly kind: "speed";
      readonly speed: number;
      readonly label?: string;
    }
  | {
      readonly kind: "seek";
      readonly frame: number;
      readonly label?: string;
    };

export type PlaybackFixture = {
  readonly id: string;
  readonly description?: string;
  readonly initialSpeed?: number;
  readonly initialInput: AnimInput;
  readonly steps: readonly PlaybackFixtureStep[];
};

export type ReplayMarkerRecord = {
  readonly step: number;
  readonly elapsedMs: number;
  readonly clipId: string;
  readonly frame: number;
  readonly marker: MarkerKind;
  readonly key: string;
};

export type ReplayStepTrace = {
  readonly index: number;
  readonly kind: "init" | PlaybackFixtureStep["kind"];
  readonly label: string | null;
  readonly elapsedMs: number;
  readonly transition: SessionTransition | "control";
  readonly clipId: string;
  readonly frame: number | null;
  readonly paused: boolean;
  readonly wasPausedBefore: boolean;
  readonly speed: number;
  readonly dispatchedKeys: readonly string[];
  readonly dedupedCount: number;
  readonly errorCount: number;
  readonly shouldRepaint: boolean;
  readonly headline: string;
  readonly watcherLine: string;
};

export type PlaybackReplayReport = {
  readonly fixtureId: string;
  readonly description: string | null;
  readonly totalSteps: number;
  readonly totalElapsedMs: number;
  readonly totalDispatched: number;
  readonly totalDeduped: number;
  readonly totalErrors: number;
  readonly clipTransitions: readonly string[];
  readonly markerSequence: readonly ReplayMarkerRecord[];
  readonly traces: readonly ReplayStepTrace[];
  readonly finalSession: ClipSession;
  readonly finalDispatcher: MarkerDispatcher;
  readonly finalTelemetry: PlaybackTelemetrySnapshot;
  readonly digest: string;
};

export type ExpectedMarkerSpec = {
  readonly clipId?: string;
  readonly frame?: number;
  readonly marker: MarkerKind;
};

export type PlaybackReplayExpectation = {
  readonly expectedMarkerSequence?: readonly ExpectedMarkerSpec[];
  readonly expectedFinalClipId?: string;
  readonly expectedFinalFrame?: number | null;
  readonly maxErrors?: number;
  readonly expectedDigest?: string;
  readonly forbiddenDispatchesOnSeek?: boolean;
  readonly forbiddenDispatchesWhilePaused?: boolean;
};

export type ReplayVerification = {
  readonly ok: boolean;
  readonly failures: readonly string[];
};

/** Pure FNV-1a 32-bit hex digest (browser- and Node-identical, zero external deps). */
export function computeReplayDigest(traces: readonly ReplayStepTrace[]): string {
  let hash = 0x811c9dc5;
  for (const t of traces) {
    const line = [
      String(t.index),
      t.kind,
      t.transition,
      t.clipId,
      t.frame === null ? "null" : String(t.frame),
      t.paused ? "1" : "0",
      String(t.speed),
      t.dispatchedKeys.join(","),
      String(t.dedupedCount),
      String(t.errorCount),
      t.headline,
    ].join("|");
    for (let i = 0; i < line.length; i++) {
      hash ^= line.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    hash ^= 10; // newline separator
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function clampDt(dtMs: number): number {
  return Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0;
}

/**
 * Replays a PlaybackFixture deterministically through ClipSession,
 * MarkerDispatcher, and PlaybackTelemetrySnapshot.
 */
export function replayPlaybackFixture(
  fixture: PlaybackFixture,
  handlers: MarkerHandlerMap = {},
): PlaybackReplayReport {
  const initialSpeed = fixture.initialSpeed ?? 1;
  let currentInput: AnimInput = fixture.initialInput;
  let elapsedMs = 0;

  const initStep = createClipSession(currentInput, initialSpeed);
  let session = initStep.session;
  let dispatcher = createMarkerDispatcher();
  const initDispatch = dispatchSessionStep(dispatcher, initStep, handlers);
  dispatcher = initDispatch.dispatcher;

  let prevTelemetry = buildPlaybackTelemetry(session, dispatcher);
  const traces: ReplayStepTrace[] = [];
  const markerSequence: ReplayMarkerRecord[] = [];
  const clipTransitions: string[] = [prevTelemetry.clipId];

  let totalDispatched = 0;
  let totalDeduped = 0;
  let totalErrors = 0;

  const recordDispatch = (
    stepIndex: number,
    dispatched: readonly DispatchedMarker[],
    dedupedLen: number,
    errorsLen: number,
  ): readonly string[] => {
    const keys: string[] = [];
    for (const d of dispatched) {
      keys.push(d.key);
      markerSequence.push({
        step: stepIndex,
        elapsedMs,
        clipId: d.event.clipId,
        frame: d.event.frame,
        marker: d.event.kind,
        key: d.key,
      });
    }
    totalDispatched += dispatched.length;
    totalDeduped += dedupedLen;
    totalErrors += errorsLen;
    return keys;
  };

  const initKeys = recordDispatch(
    0,
    initDispatch.dispatched,
    initDispatch.deduped.length,
    initDispatch.errors.length,
  );

  traces.push({
    index: 0,
    kind: "init",
    label: fixture.description ?? null,
    elapsedMs: 0,
    transition: initStep.transition,
    clipId: prevTelemetry.clipId,
    frame: prevTelemetry.frame,
    paused: prevTelemetry.paused,
    wasPausedBefore: false,
    speed: prevTelemetry.speed,
    dispatchedKeys: initKeys,
    dedupedCount: initDispatch.deduped.length,
    errorCount: initDispatch.errors.length,
    shouldRepaint: true,
    headline: prevTelemetry.headline,
    watcherLine: initDispatch.watcherLine,
  });

  for (let i = 0; i < fixture.steps.length; i++) {
    const stepSpec = fixture.steps[i];
    const stepIndex = i + 1;
    const wasPausedBefore = session.paused;

    let transition: SessionTransition | "control" = "control";
    let dispatchedKeys: readonly string[] = [];
    let dedupedCount = 0;
    let errorCount = 0;
    let watcherLine = "";

    if (stepSpec.kind === "tick") {
      if (stepSpec.input !== undefined) {
        currentInput = stepSpec.input;
      }
      const dt = clampDt(stepSpec.dtMs);
      elapsedMs += dt;
      const stepRes = syncClipSession(session, currentInput, dt);
      session = stepRes.session;
      transition = stepRes.transition;

      const dispatchRes = dispatchSessionStep(dispatcher, stepRes, handlers);
      dispatcher = dispatchRes.dispatcher;
      dispatchedKeys = recordDispatch(
        stepIndex,
        dispatchRes.dispatched,
        dispatchRes.deduped.length,
        dispatchRes.errors.length,
      );
      dedupedCount = dispatchRes.deduped.length;
      errorCount = dispatchRes.errors.length;
      watcherLine = dispatchRes.watcherLine;
    } else if (stepSpec.kind === "pause") {
      session = pauseSession(session);
      watcherLine = "control: pause";
    } else if (stepSpec.kind === "resume") {
      session = resumeSession(session);
      watcherLine = "control: resume";
    } else if (stepSpec.kind === "speed") {
      session = setSessionSpeed(session, stepSpec.speed);
      watcherLine = "control: speed=" + String(session.speed);
    } else if (stepSpec.kind === "seek") {
      session = seekSession(session, stepSpec.frame);
      watcherLine = "control: seek=" + String(stepSpec.frame);
    }

    const nextTelemetry = buildPlaybackTelemetry(session, dispatcher);
    const diff = diffPlaybackTelemetry(prevTelemetry, nextTelemetry);
    if (diff.clipChanged) {
      clipTransitions.push(nextTelemetry.clipId);
    }
    prevTelemetry = nextTelemetry;

    traces.push({
      index: stepIndex,
      kind: stepSpec.kind,
      label: stepSpec.label ?? null,
      elapsedMs,
      transition,
      clipId: nextTelemetry.clipId,
      frame: nextTelemetry.frame,
      paused: nextTelemetry.paused,
      wasPausedBefore,
      speed: nextTelemetry.speed,
      dispatchedKeys,
      dedupedCount,
      errorCount,
      shouldRepaint: diff.shouldRepaint,
      headline: nextTelemetry.headline,
      watcherLine,
    });
  }

  const digest = computeReplayDigest(traces);

  return {
    fixtureId: fixture.id,
    description: fixture.description ?? null,
    totalSteps: fixture.steps.length,
    totalElapsedMs: elapsedMs,
    totalDispatched,
    totalDeduped,
    totalErrors,
    clipTransitions,
    markerSequence,
    traces,
    finalSession: session,
    finalDispatcher: dispatcher,
    finalTelemetry: prevTelemetry,
    digest,
  };
}

/** Verifies a PlaybackReplayReport against regression expectations. */
export function verifyPlaybackReplay(
  report: PlaybackReplayReport,
  expectation: PlaybackReplayExpectation,
): ReplayVerification {
  const failures: string[] = [];
  const maxErrors = expectation.maxErrors ?? 0;

  if (report.totalErrors > maxErrors) {
    failures.push(
      "totalErrors=" + String(report.totalErrors) + " exceeds maxErrors=" + String(maxErrors),
    );
  }

  if (
    expectation.expectedFinalClipId !== undefined &&
    report.finalTelemetry.clipId !== expectation.expectedFinalClipId
  ) {
    failures.push(
      "final clipId=" +
        report.finalTelemetry.clipId +
        " expected=" +
        expectation.expectedFinalClipId,
    );
  }

  if (
    expectation.expectedFinalFrame !== undefined &&
    report.finalTelemetry.frame !== expectation.expectedFinalFrame
  ) {
    failures.push(
      "final frame=" +
        String(report.finalTelemetry.frame) +
        " expected=" +
        String(expectation.expectedFinalFrame),
    );
  }

  if (
    expectation.expectedDigest !== undefined &&
    report.digest !== expectation.expectedDigest
  ) {
    failures.push(
      "digest=" + report.digest + " expected=" + expectation.expectedDigest,
    );
  }

  if (expectation.forbiddenDispatchesOnSeek !== false) {
    for (const t of report.traces) {
      if (t.kind === "seek" && t.dispatchedKeys.length > 0) {
        failures.push(
          "step " + String(t.index) + " seek dispatched markers: " + t.dispatchedKeys.join(","),
        );
      }
    }
  }

  if (expectation.forbiddenDispatchesWhilePaused !== false) {
    for (const t of report.traces) {
      if (t.kind === "tick" && t.wasPausedBefore && t.paused && t.dispatchedKeys.length > 0) {
        failures.push(
          "step " + String(t.index) + " paused tick dispatched markers: " + t.dispatchedKeys.join(","),
        );
      }
    }
  }

  if (expectation.expectedMarkerSequence !== undefined) {
    const expected = expectation.expectedMarkerSequence;
    const actual = report.markerSequence;
    if (actual.length !== expected.length) {
      failures.push(
        "markerSequence length=" + String(actual.length) + " expected=" + String(expected.length),
      );
    }
    const len = Math.min(actual.length, expected.length);
    for (let i = 0; i < len; i++) {
      const a = actual[i];
      const e = expected[i];
      if (a.marker !== e.marker) {
        failures.push(
          "marker[" + String(i) + "] kind=" + a.marker + " expected=" + e.marker,
        );
      }
      if (e.clipId !== undefined && a.clipId !== e.clipId) {
        failures.push(
          "marker[" + String(i) + "] clipId=" + a.clipId + " expected=" + e.clipId,
        );
      }
      if (e.frame !== undefined && a.frame !== e.frame) {
        failures.push(
          "marker[" + String(i) + "] frame=" + String(a.frame) + " expected=" + String(e.frame),
        );
      }
    }
  }

  return { ok: failures.length === 0, failures };
}

/** Formats a compact human-readable QA/watcher transcript for a replay report. */
export function formatReplayTranscript(report: PlaybackReplayReport): string {
  const lines: string[] = [
    "replay:" +
      report.fixtureId +
      " steps=" +
      String(report.totalSteps) +
      " elapsed=" +
      String(report.totalElapsedMs) +
      "ms dispatched=" +
      String(report.totalDispatched) +
      " errors=" +
      String(report.totalErrors) +
      " digest=" +
      report.digest,
  ];
  for (const t of report.traces) {
    const tag = t.label ? " [" + t.label + "]" : "";
    const fired = t.dispatchedKeys.length > 0 ? " fired=" + t.dispatchedKeys.join(",") : "";
    lines.push(
      "#" +
        String(t.index) +
        " @" +
        String(t.elapsedMs) +
        "ms " +
        t.kind +
        tag +
        " -> " +
        t.clipId +
        " f=" +
        (t.frame === null ? "-" : String(t.frame)) +
        (t.paused ? " PAUSED" : "") +
        fired,
    );
  }
  return lines.join("\n");
}
