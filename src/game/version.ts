// REL-001 adapter (docs/RELEASE_MANAGEMENT.md:38): the game reads the repo-root VERSION
// file at runtime and shows it on the main menu. Pure: the raw text is passed in by the
// caller (AssayGame imports VERSION?raw), so node tests can read the same file from disk.

export const GAME_TITLE = "XDruid I";

// Semantic version with an optional pre-release tag, e.g. "0.1.0-alpha".
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export type GameVersion = {
  major: number;
  minor: number;
  patch: number;
  pre: string | null;
  text: string;
};

/** Parse the VERSION file text. Returns null when it is not a single semantic version. */
export function parseVersion(raw: string): GameVersion | null {
  const text = raw.trim();
  const m = SEMVER.exec(text);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] ?? null, text };
}

/** Short tag for the menu, e.g. "v0.1.0-alpha". Empty when VERSION is malformed, so the
 *  menu never shows a broken or misleading number. */
export function versionTag(raw: string): string {
  const v = parseVersion(raw);
  return v ? `v${v.text}` : "";
}

/** Full label as RELEASE_MANAGEMENT.md:38 gives it, e.g. "XDruid I · 0.1.0-alpha". */
export function versionLabel(raw: string): string {
  const v = parseVersion(raw);
  return v ? `${GAME_TITLE} · ${v.text}` : GAME_TITLE;
}
