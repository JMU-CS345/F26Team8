// Loads the p5.js game scripts into a sandbox with mocked p5 globals,
// so the classes can be tested in plain Node without a browser.
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

// Order matters: later files reference classes/constants from earlier ones.
const FILES = ["roomGen.js", "dungeon.js", "room.js", "character.js", "classSelection.js"];

const P5_FUNCTIONS = [
  "image", "imageMode", "fill", "noFill", "stroke", "noStroke", "strokeWeight",
  "rect", "rectMode", "line", "text", "textSize", "textAlign", "push", "pop"
];

function createSketch({ srcDir = path.join(__dirname, "..") } = {}) {
  const calls = [];
  const keys = new Set();

  const ctx = {
    console: { log() {}, warn() {}, error: console.error },
    Math,
    width: 960,
    height: 640,
    LEFT: "left", TOP: "top", CENTER: "center", CORNER: "corner", CORNERS: "corners",
    LEFT_ARROW: 37, UP_ARROW: 38, RIGHT_ARROW: 39, DOWN_ARROW: 40,
    keyIsDown: (code) => keys.has(code),
    random: (arr) => arr[Math.floor(Math.random() * arr.length)],
    color: (...args) => ({ color: args }),
    fireImg: { name: "fire" },
    iceImg: { name: "ice" },
    grassImg: { name: "grass" }
  };

  for (const fn of P5_FUNCTIONS) {
    ctx[fn] = (...args) => { calls.push({ name: fn, args }); };
  }

  vm.createContext(ctx);
  for (const file of FILES) {
    vm.runInContext(fs.readFileSync(path.join(srcDir, file), "utf8"), ctx, { filename: file });
  }

  // Top-level class/const declarations aren't properties of the context,
  // so pull them out with an expression evaluated inside it.
  const exported = vm.runInContext(
    "({ RoomGen, Dungeon, Room, Character, ClassSelection, DOOR_WIDTH, PLAYER_SPEED, MAX_ROOMS })",
    ctx
  );

  return {
    ...exported,
    ctx,
    keys,
    calls,
    callsTo: (name) => calls.filter((c) => c.name === name),
    setElement: (el) => vm.runInContext(`element = ${JSON.stringify(el)}`, ctx)
  };
}

module.exports = { createSketch };
