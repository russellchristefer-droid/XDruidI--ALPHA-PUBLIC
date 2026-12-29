import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test, { afterEach, beforeEach } from "node:test";
import { runInNewContext } from "node:vm";
import type * as TypeScript from "typescript";
import type { Rect } from "./content.ts";
import { drawEditorBox, pickRect, snapRect, type SelMode } from "./tiles.ts";

// Tile-click world, readability: while a rectangle drag is in progress the
// editor draws the live rectangle; the committed selection changes only when
// the pointer is released. These tests run the actual editor handlers,
// synchronization effect and drawing statement from src/components/AssayGame.tsx
// with a stub canvas and window. Storage is an in-memory stub only.

const ts = createRequire(import.meta.url)("typescript") as typeof TypeScript;
const source = readFileSync(new URL("../components/AssayGame.tsx", import.meta.url), "utf8");
const file = ts.createSourceFile(
  "AssayGame.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);

const pieces = new Map<string, string>();
function add(name: string, code: string) {
  assert.equal(pieces.has(name), false, name + " occurs once");
  pieces.set(name, code);
}

function visit(node: TypeScript.Node) {
  if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
    if (node.tagName.getText(file) === "canvas") {
      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        const name = attr.name.getText(file);
        if (["onPointerDown", "onPointerMove", "onPointerUp", "onPointerLeave"].includes(name)) {
          const init = attr.initializer;
          assert.ok(init && ts.isJsxExpression(init) && init.expression);
          add(name, "(" + init.expression.getText(file) + ")");
        }
      }
    }
  }
  if (ts.isVariableDeclaration(node) && node.name.getText(file) === "worldOf" && node.initializer) {
    add("worldOf", "(" + node.initializer.getText(file) + ")");
  }
  if (
    ts.isCallExpression(node) &&
    node.expression.getText(file) === "useEffect" &&
    node.arguments[0]
  ) {
    const effect = node.arguments[0];
    const body = effect.getText(file);
    if (body.includes("editorRef.current.sel = editSel")) add("sync", "(" + body + ")");
    if (body.includes('window.addEventListener("pointerup", end)')) add("listen", "(" + body + ")");
  }
  if (ts.isIfStatement(node) && node.thenStatement.getText(file).startsWith("drawEditorBox(")) {
    add("render", "() => { " + node.getText(file) + " }");
  }
  ts.forEachChild(node, visit);
}
visit(file);

function compile(name: string): string {
  const code = pieces.get(name);
  assert.ok(code, name + " found in src/components/AssayGame.tsx");
  return ts.transpileModule("(" + code + ")", {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
}
const compiled = new Map([...pieces.keys()].map((name) => [name, compile(name)]));

type Point = { x: number; y: number };
type Editor = {
  open: boolean;
  mode: SelMode;
  tile: string;
  drag: Point | null;
  sprite: null;
  sel: Rect | null;
  live: Rect | null;
};
type Handler = (event?: unknown) => unknown;

const storage = new Map<string, string>();
const storageAccess: string[] = [];
beforeEach(() => {
  storage.clear();
  storageAccess.length = 0;
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => {
      storageAccess.push(k);
      return storage.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      storageAccess.push(k);
      storage.set(k, String(v));
    },
    removeItem: (k: string) => {
      storageAccess.push(k);
      storage.delete(k);
    },
  };
});
afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
  assert.deepEqual(storageAccess, [], "selecting an editor rectangle does not access storage");
});

const PREVIOUS: Rect = { x: 16, y: 16, w: 16, h: 16 };
const plain = (r: Rect | null): Rect | null => (r ? { x: r.x, y: r.y, w: r.w, h: r.h } : null);

function editor(initial: Rect | null = PREVIOUS, mode: SelMode = "rect") {
  const ed: Editor = {
    open: true,
    mode,
    tile: "grass",
    drag: null,
    sprite: null,
    sel: initial ? { ...initial } : null,
    live: null,
  };
  let selected: Rect | null = ed.sel;
  const commits: Rect[] = [];
  const walks: Point[] = [];
  let fills: number[][] = [];
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    fillRect(...args: number[]) {
      fills.push(args);
    },
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    save() {},
    restore() {},
  };
  // The canvas is offset and scaled, and the camera is offset too, so the
  // window and canvas release paths must both convert the same coordinates.
  const canvas = {
    width: 600,
    height: 800,
    dataset: {} as Record<string, string>,
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 300, height: 400 }),
  };
  const listeners = new Map<string, Handler>();
  const unexpected = () => {
    throw new Error("unexpected non-selection editor action");
  };
  const env: Record<string, unknown> = {
    editorRef: { current: ed },
    screenRef: { current: "play" },
    hoverRef: { current: null },
    canvasRef: { current: canvas },
    camRef: { current: { ox: 20, oy: 40, scale: 2 } },
    ctx,
    snapRect,
    pickRect,
    drawEditorBox,
    armWind() {},
    window: {
      clearTimeout() {},
      addEventListener(name: string, fn: Handler) {
        listeners.set(name, fn);
      },
      removeEventListener(name: string) {
        listeners.delete(name);
      },
    },
    setEditSel(r: Rect) {
      selected = r;
      commits.push(plain(r) as Rect);
    },
    gotoAt(x: number, y: number) {
      walks.push({ x, y });
    },
    setSpriteGhost: unexpected,
    snapSprite: unexpected,
    devSpriteBook: unexpected,
    editorOpen: true,
    editMode: mode,
    editTile: "grass",
    editSel: selected,
  };
  const get = (name: string): Handler => {
    const code = compiled.get(name);
    assert.ok(code, name);
    return runInNewContext(code, env) as Handler;
  };
  const handlers = new Map(
    [
      "sync",
      "listen",
      "render",
      "worldOf",
      "onPointerDown",
      "onPointerMove",
      "onPointerUp",
      "onPointerLeave",
    ].map((name) => {
      if (name === "worldOf") {
        env.worldOf = get(name);
        return [name, env.worldOf as Handler] as const;
      }
      return [name, get(name)] as const;
    }),
  );
  const call = (name: string, event?: unknown) => {
    const h = handlers.get(name);
    assert.ok(h, name);
    return h(event);
  };
  const cleanup = call("listen") as () => void;
  const event = (x: number, y: number) => ({
    clientX: x + 20,
    clientY: y + 40,
    button: 0,
    pointerType: "mouse",
    currentTarget: canvas,
    preventDefault() {},
  });
  return {
    ed,
    commits,
    walks,
    listeners,
    cleanup,
    down: (x: number, y: number) => call("onPointerDown", event(x, y)),
    move: (x: number, y: number) => call("onPointerMove", event(x, y)),
    leave: () => call("onPointerLeave"),
    up: (x: number, y: number) => call("onPointerUp", event(x, y)),
    windowEvent(name: "pointerup" | "pointercancel", x: number, y: number) {
      const fn = listeners.get(name);
      assert.ok(fn, name);
      fn(event(x, y));
    },
    sync(open = ed.open) {
      env.editorOpen = open;
      env.editSel = selected;
      call("sync");
    },
    drawn(): number[][] {
      fills = [];
      call("render");
      return fills;
    },
  };
}

const box = (r: Rect): number[][] => [[r.x, r.y, r.w, r.h]];

test("pressing to start a rectangle drag draws the starting cell and keeps the committed selection", () => {
  const e = editor();
  assert.deepEqual(e.drawn(), box(PREVIOUS));
  e.down(41, 83);
  assert.deepEqual(e.drawn(), box({ x: 40, y: 80, w: 8, h: 8 }));
  assert.deepEqual(plain(e.ed.sel), PREVIOUS);
  assert.deepEqual(e.commits, []);
});

test("dragging redraws only the live rectangle while the previous selection stays committed", () => {
  const e = editor();
  e.down(41, 83);
  e.move(79, 111);
  assert.deepEqual(e.drawn(), box({ x: 40, y: 80, w: 40, h: 32 }));
  e.move(55, 91);
  assert.deepEqual(e.drawn(), box({ x: 40, y: 80, w: 16, h: 16 }));
  e.sync();
  assert.deepEqual(e.drawn(), box({ x: 40, y: 80, w: 16, h: 16 }));
  assert.deepEqual(plain(e.ed.sel), PREVIOUS);
  assert.deepEqual(e.commits, []);
});

test("releasing on the canvas commits the release position and draws that selection", () => {
  const e = editor();
  e.down(41, 83);
  e.move(79, 111);
  e.up(95, 119);
  const committed = { x: 40, y: 80, w: 56, h: 40 };
  assert.equal(e.ed.live, null);
  assert.equal(e.ed.drag, null);
  assert.deepEqual(e.commits, [committed]);
  e.windowEvent("pointerup", 95, 119);
  assert.deepEqual(e.commits, [committed], "the bubbling window release does not commit twice");
  e.sync();
  e.move(150, 200);
  assert.deepEqual(e.drawn(), box(committed));
  assert.deepEqual(plain(e.ed.sel), committed);
  assert.deepEqual(e.walks, []);
});

test("a first drag from no selection draws a live rectangle before committing anything", () => {
  const e = editor(null);
  assert.deepEqual(e.drawn(), []);
  e.down(79, 111);
  e.move(17, 33);
  const reversed = { x: 16, y: 32, w: 64, h: 80 };
  assert.deepEqual(e.drawn(), box(reversed));
  assert.equal(e.ed.sel, null);
  assert.deepEqual(e.commits, []);
  e.up(17, 33);
  assert.deepEqual(e.drawn(), box(reversed));
  assert.deepEqual(e.commits, [reversed]);
});

test("releasing outside the canvas commits the live drag at the window release position", () => {
  const e = editor();
  e.down(300, 900);
  e.move(340, 950);
  assert.deepEqual(e.commits, []);
  e.leave();
  assert.deepEqual(e.drawn(), box({ x: 296, y: 896, w: 48, h: 56 }));
  e.windowEvent("pointerup", 400, 1000);
  const clipped = { x: 296, y: 896, w: 51, h: 64 };
  assert.deepEqual(e.commits, [clipped]);
  assert.equal(e.ed.live, null);
  assert.deepEqual(e.drawn(), box(clipped));
});

test("a pointer cancel commits the rectangle at the cancellation position, as the window handler does", () => {
  const e = editor();
  e.down(41, 83);
  e.move(79, 111);
  assert.deepEqual(plain(e.ed.sel), PREVIOUS);
  e.windowEvent("pointercancel", 79, 111);
  const committed = { x: 40, y: 80, w: 40, h: 32 };
  assert.deepEqual(e.commits, [committed]);
  assert.equal(e.ed.drag, null);
  assert.equal(e.ed.live, null);
  assert.deepEqual(e.drawn(), box(committed));
});

test("a second drag previews a new rectangle while keeping the first committed one until release", () => {
  const e = editor(null);
  e.down(41, 83);
  e.up(79, 111);
  const first = { x: 40, y: 80, w: 40, h: 32 };
  e.sync();
  e.down(120, 160);
  e.move(136, 176);
  assert.deepEqual(e.drawn(), box({ x: 120, y: 160, w: 16, h: 16 }));
  assert.deepEqual(plain(e.ed.sel), first);
  e.up(136, 176);
  assert.deepEqual(e.commits, [first, { x: 120, y: 160, w: 16, h: 16 }]);
});

test("tile, cell, row and column picks keep showing the pressed pick when the pointer moves", () => {
  for (const mode of ["tile", "cell", "row", "column"] as const) {
    const e = editor(PREVIOUS, mode);
    e.down(5, 5);
    const start = pickRect(mode, { x: 5, y: 5 });
    e.move(65, 65);
    assert.deepEqual(e.drawn(), box(start), mode);
    e.up(97, 97);
    e.sync();
    assert.deepEqual(e.drawn(), box(start), mode);
    assert.deepEqual(plain(e.ed.sel), start, mode);
    assert.deepEqual(e.commits, [start], mode);
  }
});

test("closing the editor during a drag hides the box and clears the live rectangle", () => {
  const e = editor();
  e.down(41, 83);
  e.move(79, 111);
  e.sync(false);
  assert.deepEqual(e.drawn(), []);
  assert.equal(e.ed.live, null);
  e.windowEvent("pointerup", 95, 119);
  assert.deepEqual(e.commits, []);
  e.sync(true);
  assert.deepEqual(e.drawn(), box(PREVIOUS));
});

test("hovering without a drag keeps drawing the committed selection, and listeners are removed on cleanup", () => {
  const e = editor();
  e.move(79, 111);
  assert.deepEqual(e.drawn(), box(PREVIOUS));
  e.windowEvent("pointerup", 79, 111);
  assert.deepEqual(e.commits, []);
  assert.deepEqual([...e.listeners.keys()].sort(), ["pointercancel", "pointerup"]);
  e.cleanup();
  assert.equal(e.listeners.size, 0);
});
