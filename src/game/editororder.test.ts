import assert from "node:assert/strict";
import test from "node:test";
import { GRID, editorOrder } from "./tiles.ts";

// Dev console: editorOrder writes the paste-ready work order for a selected
// rectangle. tiles.test.ts checks one rectangle and one note; these tests pin
// the target line, the scene line with land names and weather, the quoted
// report, and which improvement hint each kind of note gets. Pure function
// only: no storage, no save data.

const R = { x: 248, y: 88, w: 56, h: 48 };
const lines = (text: string) => text.split("\n");
const lineAfter = (text: string, label: string) => {
  const ls = lines(text);
  const i = ls.indexOf(label);
  assert.notEqual(i, -1, `section "${label}" present`);
  return ls[i + 1];
};
const scene = (text: string) => lines(text).find((l) => l.startsWith("scene    ")) as string;

test("the order opens with the console header and keeps its fixed sections in order", () => {
  const ls = lines(editorOrder(R, "make it nicer"));
  assert.equal(ls[0], "XDRUIDI  DEV CONSOLE");
  const labels = ["report", "read", "also", "keep", "check"];
  const at = labels.map((l) => ls.indexOf(l));
  for (const i of at) assert.notEqual(i, -1);
  assert.deepEqual([...at].sort((a, b) => a - b), at);
});

test("the target line gives both edges, the pixel size and the cell count", () => {
  const t = lines(editorOrder(R, "x"))[1];
  assert.equal(t, `target   x 248–304   y 88–136   56×48 px   7×6 cells`);
  assert.equal(GRID, 8);
});

test("cell counts round to the nearest cell and never drop below one", () => {
  const cells = (w: number, h: number) => {
    const m = lines(editorOrder({ x: 0, y: 0, w, h }, "x"))[1].match(/(\d+)×(\d+) cells$/);
    assert.ok(m);
    return [Number(m[1]), Number(m[2])];
  };
  assert.deepEqual(cells(4, 12), [1, 2], "half a cell or less still counts as one cell");
  assert.deepEqual(cells(0, 0), [1, 1]);
  assert.deepEqual(cells(12, 20), [2, 3], "1.5 cells rounds to 2, 2.5 rounds to 3");
  assert.deepEqual(cells(32, 32), [4, 4]);
});

test("without a sampled farmer position the scene line says so", () => {
  assert.equal(scene(editorOrder(R, "x")), "scene    Farmer position was not sampled.");
  assert.equal(scene(editorOrder(R, "x", {})), "scene    Farmer position was not sampled.");
  assert.equal(scene(editorOrder(R, "x", { y: 20, wing: 3 })), "scene    Farmer position was not sampled.");
  assert.equal(scene(editorOrder(R, "x", { x: 20 })), "scene    Farmer position was not sampled.");
});

test("a sampled position is rounded and names the land", () => {
  assert.equal(scene(editorOrder(R, "x", { x: 10.4, y: 20.6 })), "scene    Farmer is at 10, 21 on the Homestead.");
  assert.equal(scene(editorOrder(R, "x", { x: 10.5, y: 20.5 })), "scene    Farmer is at 11, 21 on the Homestead.");
});

test("every wing number maps to its land name, and unknown or missing wings read as Homestead", () => {
  const names: [number | undefined, string][] = [
    [-1, "Naraka"], [0, "Homestead"], [1, "Svarga"], [2, "Skill Grove"], [3, "Combat Yard"],
    [4, "Combat Ring"], [5, "Armour Yard"], [6, "Weapon Yard"], [7, "Quarry"], [8, "Sanctum"],
    [9, "Market"], [10, "Enchanting"], [11, "Wilds"], [12, "Floor 332"], [13, "Tech Market"],
    [14, "Medical"], [15, "Biology"], [16, "Library"], [17, "Jyotisha"], [18, "Mantra"],
    [19, "Mansion"], [undefined, "Homestead"], [25, "Homestead"],
  ];
  for (const [wing, name] of names) {
    const read = { x: 5, y: 6, wing } as Parameters<typeof editorOrder>[2];
    assert.equal(scene(editorOrder(R, "x", read)), `scene    Farmer is at 5, 6 on the ${name}.`, `wing ${wing}`);
  }
});

test("weather is added to the scene line only when it is given", () => {
  assert.equal(scene(editorOrder(R, "x", { x: 1, y: 2, wing: -1, weather: "rain" })), "scene    Farmer is at 1, 2 on the Naraka, weather rain.");
  assert.equal(scene(editorOrder(R, "x", { x: 1, y: 2, weather: "fog" })), "scene    Farmer is at 1, 2 on the Homestead, weather fog.");
  assert.equal(scene(editorOrder(R, "x", { x: 1, y: 2, weather: "" })), "scene    Farmer is at 1, 2 on the Homestead.");
});

test("the report quotes the note with surrounding and repeated whitespace collapsed", () => {
  assert.equal(lineAfter(editorOrder(R, "  Make   the\ngrass\t nice  "), "report"), '  "Make the grass nice"');
  assert.equal(lineAfter(editorOrder(R, "   "), "report"), '  ""');
});

test("each kind of note gets its own improvement hint, ignoring case", () => {
  const hints: [string, string][] = [
    ["add a LAWN here", "Match the farm grass already in use. No new tile, no seam, no second green."],
    ["fix the sidewalk", "That surface is the floor. Do not leave grass, dirt, or another picture under it, and keep it walkable."],
    ["make the house stone", "Scale it to the farmer, keep the door a real entrance, and match the warm farm around it."],
    ["a bigger oak tree", "Keep the silhouette whole. The farmer walks behind trunks and bushes, not through them."],
    ["put a dock by the pond", "Water stays water. He can fish from the bank or the dock, and he cannot walk on it."],
    ["add a goat", "Keep the animal at farm scale, on the ground, with a side view that does not clip."],
    ["make the campfire brighter", "Keep the effect on the land. It must not follow the farmer, and it must not blow out the picture."],
    ["the portal is stuck", "The crossing has to work from the sidewalk and the courtyard, and he must not walk through the portal."],
    ["make it nicer", "Make this same spot clearer and more consistent with the rest of the homestead. Do not add a system he did not ask for."],
  ];
  for (const [note, hint] of hints) {
    assert.equal(lineAfter(editorOrder(R, note), "also"), `  ${hint}`, note);
  }
});

test("when a note matches more than one kind, the earlier rule wins", () => {
  const grass = "  Match the farm grass already in use. No new tile, no seam, no second green.";
  const floor = "  That surface is the floor. Do not leave grass, dirt, or another picture under it, and keep it walkable.";
  assert.equal(lineAfter(editorOrder(R, "grass path"), "also"), grass);
  assert.equal(lineAfter(editorOrder(R, "dirt by the house"), "also"), floor);
  assert.equal(lineAfter(editorOrder(R, "tree near the pond"), "also"), "  Keep the silhouette whole. The farmer walks behind trunks and bushes, not through them.");
});
