// Shared read-only extractor for the unexported skyWash() in src/game/draw.ts (CLOCK-SKYWASH-001).
// Reads the live source text, so the probe always tracks the real function; no game code is changed.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export type Wash = { tone: string; alpha: number } | null;

export async function loadSkyWash(drawPath: string): Promise<{ fn: (time: number) => Wash; line: number; lines: number }> {
  const src = readFileSync(drawPath, "utf8");
  const start = src.indexOf("function skyWash(");
  if (start < 0) throw new Error("skyWash not found in " + drawPath);
  const end = src.indexOf("\n}\n", start);
  if (end < 0) throw new Error("skyWash end not found");
  const body = src.slice(start, end + 2);
  const line = src.slice(0, start).split("\n").length;
  const dir = mkdtempSync(join(tmpdir(), "cts-skywash-"));
  const file = join(dir, "skywash.ts");
  writeFileSync(file, "export " + body + "\n");
  const mod = await import(pathToFileURL(file).href);
  return { fn: mod.skyWash, line, lines: body.split("\n").length };
}
