import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GAME_TITLE, parseVersion, versionLabel, versionTag } from "./version.ts";

// REL-001: the repo-root VERSION file must be a semantic version the menu can show.
test("REL-001: VERSION file parses and labels as the menu shows it", () => {
  const raw = readFileSync(new URL("../../VERSION", import.meta.url), "utf8");
  const v = parseVersion(raw);
  assert.ok(v, `VERSION is not a semantic version: ${JSON.stringify(raw)}`);
  assert.equal(versionTag(raw), `v${raw.trim()}`);
  assert.equal(versionLabel(raw), `${GAME_TITLE} · ${raw.trim()}`);
});

test("REL-001: parseVersion fields and malformed input", () => {
  assert.deepEqual(parseVersion("0.1.0-alpha\n"), { major: 0, minor: 1, patch: 0, pre: "alpha", text: "0.1.0-alpha" });
  assert.deepEqual(parseVersion("1.2.3"), { major: 1, minor: 2, patch: 3, pre: null, text: "1.2.3" });
  for (const bad of ["", "1.2", "v1.2.3", "01.2.3", "1.2.3-", "1.2.3 beta", "1.2.3\n4.5.6"]) {
    assert.equal(parseVersion(bad), null, bad);
    assert.equal(versionTag(bad), "", bad);
    assert.equal(versionLabel(bad), GAME_TITLE, bad);
  }
});
