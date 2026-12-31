import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CHANT_ROUND_MS } from "./chant-clips.ts";
import { chantNotice, chantNoticeTransition } from "./chant-notice.ts";
import {
  describeChantSession,
  interruptChantSession,
  pauseChantSession,
  resumeChantSession,
  startChantSession,
  stepChantSession,
} from "./chant-session.ts";

describe("ANIM-MARKER-017 player-facing chant notices", () => {
  it("stays silent while chanting, after resuming and after release", () => {
    const start = startChantSession().session;
    assert.equal(chantNotice(start), null);
    const mid = stepChantSession(start, 3000).session;
    assert.equal(chantNotice(mid), null);
    assert.equal(chantNotice(resumeChantSession(pauseChantSession(mid))), null);
    const done = stepChantSession(mid, CHANT_ROUND_MS).session;
    assert.equal(done.state, "released");
    assert.equal(chantNotice(done), null);
  });

  it("says the chant is paused and that an interrupted round keeps completed rounds", () => {
    const paused = pauseChantSession(stepChantSession(startChantSession().session, 1500).session);
    assert.equal(chantNotice(paused), "Chant paused.");
    assert.equal(chantNotice(interruptChantSession(paused, "moved")), "The round is broken. Completed rounds still count.");
  });

  it("never exposes diagnostic details to the player", () => {
    const mid = stepChantSession(startChantSession().session, 2450).session;
    const broken = interruptChantSession(mid, "internal reason 42");
    const paused = pauseChantSession(mid);
    for (const s of [broken, paused, { ...paused, interruptReason: "internal reason 42" }]) {
      const text = chantNotice(s) ?? "";
      assert.doesNotMatch(text, /[0-9]|frame|\bms\b|internal reason|chant events/);
    }
    assert.equal(chantNotice(broken), chantNotice(interruptChantSession(mid, "")));
    assert.match(describeChantSession(broken), /internal reason 42/);
  });

  it("announces pause, a second pause and an interruption once each", () => {
    let s = startChantSession().session;
    const notices: string[] = [];
    const apply = (next: typeof s) => {
      const n = chantNoticeTransition(s, next);
      if (n !== null) notices.push(n);
      s = next;
    };
    apply(stepChantSession(s, 500).session);
    apply(pauseChantSession(s));
    apply(pauseChantSession(s));
    apply(stepChantSession(s, 500).session);
    apply(resumeChantSession(s));
    apply(pauseChantSession(s));
    apply(interruptChantSession(s, "downed"));
    apply(interruptChantSession(s, "downed"));
    apply(resumeChantSession(s));
    apply(stepChantSession(s, CHANT_ROUND_MS).session);
    assert.deepEqual(notices, [
      "Chant paused.",
      "Chant paused.",
      "The round is broken. Completed rounds still count.",
    ]);
  });

  it("does not announce a broken round after release, and does not mutate the session", () => {
    const done = stepChantSession(startChantSession().session, CHANT_ROUND_MS).session;
    const after = interruptChantSession(done, "moved");
    assert.equal(chantNoticeTransition(done, after), null);
    assert.equal(chantNotice(after), null);

    const paused = Object.freeze(pauseChantSession(startChantSession().session));
    const copy = structuredClone(paused);
    chantNotice(paused);
    chantNoticeTransition({ state: "chanting" }, paused);
    assert.deepEqual(paused, copy);
  });
});
