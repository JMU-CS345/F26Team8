const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { createSketch } = require("./helpers");

let s;
beforeEach(() => {
  s = createSketch();
});

// Builds a dungeon with a start room at (0,0) and a room to its right at (1,0).
function twoRoomDungeon() {
  const d = new s.Dungeon();
  d.rooms.push(new s.RoomGen(0, 0, "starting"));
  d.addRoom({ x: 1, y: 0, parent: d.rooms[0], direction: d.directions[3] }, "normal");
  return d;
}

describe("RoomGen", () => {
  test("stores position and type, with no connections", () => {
    const r = new s.RoomGen(2, -3, "boss");
    assert.equal(r.x, 2);
    assert.equal(r.y, -3);
    assert.equal(r.type, "boss");
    assert.equal(r.connections.up, false);
    assert.equal(r.connections.down, false);
    assert.equal(r.connections.left, false);
    assert.equal(r.connections.right, false);
  });

  test("getRoomColor returns a color for each room type", () => {
    for (const type of ["starting", "treasure", "boss", "normal"]) {
      assert.ok(new s.RoomGen(0, 0, type).getRoomColor(), type);
    }
  });
});

describe("Dungeon", () => {
  test("isOccupied reflects room positions", () => {
    const d = new s.Dungeon();
    d.rooms.push(new s.RoomGen(0, 0, "starting"));
    assert.equal(d.isOccupied(0, 0), true);
    assert.equal(d.isOccupied(1, 0), false);
  });

  test("addRoom connects parent and child in opposite directions", () => {
    const d = twoRoomDungeon();
    assert.equal(d.rooms.length, 2);
    assert.equal(d.rooms[0].connections.right, true);
    assert.equal(d.rooms[1].connections.left, true);
    assert.equal(d.rooms[1].connections.right, false);
  });

  test("getAvailablePositions only returns empty cells touching exactly one room", () => {
    const d = new s.Dungeon();
    d.rooms.push(new s.RoomGen(0, 0, "starting"));
    const spots = d.getAvailablePositions();
    assert.equal(spots.length, 4);
    for (const p of spots) {
      assert.equal(d.isOccupied(p.x, p.y), false);
    }
  });

  test("getNeighbor returns the connected room, or null", () => {
    const d = twoRoomDungeon();
    assert.equal(d.getNeighbor(d.rooms[0], "right"), d.rooms[1]);
    assert.equal(d.getNeighbor(d.rooms[1], "left"), d.rooms[0]);
    assert.equal(d.getNeighbor(d.rooms[0], "up"), null);
    assert.equal(d.getNeighbor(d.rooms[0], "nonsense"), null);
  });

  test("generateDungeon creates MAX_ROOMS rooms with the right types", () => {
    const d = new s.Dungeon();
    d.generateDungeon();
    const count = (t) => d.rooms.filter((r) => r.type === t).length;
    assert.equal(d.rooms.length, s.MAX_ROOMS);
    assert.equal(count("starting"), 1);
    assert.equal(count("treasure"), 1);
    assert.equal(count("boss"), 1);
    assert.equal(count("normal"), s.MAX_ROOMS - 3);
  });

  test("generated rooms never overlap and connections are symmetric", () => {
    const d = new s.Dungeon();
    d.generateDungeon();

    const positions = new Set(d.rooms.map((r) => `${r.x},${r.y}`));
    assert.equal(positions.size, d.rooms.length);

    for (const room of d.rooms) {
      for (const dir of d.directions) {
        if (room.connections[dir.name]) {
          const neighbor = d.getNeighbor(room, dir.name);
          assert.ok(neighbor, `${dir.name} neighbor of (${room.x},${room.y}) missing`);
          assert.equal(neighbor.connections[dir.opposite], true);
        }
      }
    }
  });

  test("generateDungeon is reliable across many runs", () => {
    for (let i = 0; i < 100; i++) {
      const d = new s.Dungeon();
      assert.doesNotThrow(() => d.generateDungeon(), `run ${i}`);
    }
  });
});

describe("Room.getRoomType", () => {
  const room = (conns) => {
    const r = new s.RoomGen(0, 0, "normal");
    Object.assign(r.connections, conns);
    return r;
  };
  const view = () => new s.Room({}, {});

  test("maps connection combinations to room names", () => {
    const v = view();
    assert.equal(v.getRoomType(room({})), null);
    assert.equal(v.getRoomType(room({ right: true })), "room12");
    assert.equal(v.getRoomType(room({ left: true })), "room13");
    assert.equal(v.getRoomType(room({ left: true, right: true })), "room6");
    assert.equal(v.getRoomType(room({ up: true })), "room14");
    assert.equal(v.getRoomType(room({ up: true, right: true })), "room10");
    assert.equal(v.getRoomType(room({ down: true })), "room15");
    assert.equal(
      v.getRoomType(room({ up: true, down: true, left: true, right: true })),
      "room1"
    );
  });

  test("returns undefined when no room is given", () => {
    assert.equal(view().getRoomType(null), undefined);
  });
});

describe("Room.loadRoom", () => {
  const img = { name: "tileset" };

  test("draws one tile per grid cell at 64px spacing", () => {
    const v = new s.Room(img, { room12: [["1", "T"], ["S1", ""]] });
    const r = new s.RoomGen(0, 0, "normal");
    r.connections.right = true; // -> room12

    v.loadRoom(r);
    const tiles = s.callsTo("image");
    assert.equal(tiles.length, 4);

    // Second tile in row 0 is "T": drawn at x=64,y=0, sampled from (32,0)
    const [, x, y, w, h, sx, sy, sw, sh] = tiles[1].args;
    assert.deepEqual([x, y, w, h, sx, sy, sw, sh], [64, 0, 64, 64, 32, 0, 32, 32]);
  });

  test("draws doors in green when connected and red when not", () => {
    const v = new s.Room(img, {});
    const r = new s.RoomGen(0, 0, "normal");
    r.connections.up = true;

    v.drawDoors(r);
    const fills = s.callsTo("fill").map((c) => c.args[0]);
    assert.deepEqual(fills, ["lime", "red", "red", "red"]); // up, down, left, right
  });

  test("drawDoors does nothing without a room", () => {
    new s.Room(img, {}).drawDoors(null);
    assert.equal(s.calls.length, 0);
  });
});

describe("Character", () => {
  test("starts at (450, 450) with no room", () => {
    const c = new s.Character(null);
    assert.equal(c.x, 450);
    assert.equal(c.y, 450);
    assert.equal(c.currentRoom, null);
  });

  test("setClassStats picks the sprite matching the chosen element", () => {
    for (const el of ["fire", "ice", "grass"]) {
      s.setElement(el);
      assert.equal(new s.Character(null).img.name, el);
    }
  });

  test("getHitbox is centered on the player, including the y offset", () => {
    const c = new s.Character({});
    c.x = 100;
    c.y = 200;
    const hb = c.getHitbox();
    assert.equal(hb.left, 100 - 21);
    assert.equal(hb.right, 100 + 21);
    assert.equal(hb.top, 200 + 10 - 17);
    assert.equal(hb.bottom, 200 + 10 + 17);
  });

  test("reset restores position and sets the room", () => {
    const c = new s.Character({});
    c.x = 5;
    c.y = 5;
    const room = new s.RoomGen(0, 0, "starting");
    c.reset(room);
    assert.equal(c.x, 450);
    assert.equal(c.y, 450);
    assert.equal(c.currentRoom, room);
  });

  test("tryTransition fails when there is no connected room", () => {
    const d = twoRoomDungeon();
    const c = new s.Character({});
    c.setRoom(d.rooms[0]);
    assert.equal(c.tryTransition(d, "up"), false);
    assert.equal(c.currentRoom, d.rooms[0]);
  });

  test("tryTransition succeeds when aligned with the door and repositions the player", () => {
    const d = twoRoomDungeon();
    const c = new s.Character({});
    c.setRoom(d.rooms[0]);
    c.y = 320; // vertically centered on the door

    assert.equal(c.tryTransition(d, "right"), true);
    assert.equal(c.currentRoom, d.rooms[1]);
    assert.equal(c.x, 1 + 21); // just inside the left edge of the new room
  });

  test("tryTransition fails when not aligned with the door", () => {
    const d = twoRoomDungeon();
    const c = new s.Character({});
    c.setRoom(d.rooms[0]);
    c.y = 50;
    assert.equal(c.tryTransition(d, "right"), false);
    assert.equal(c.currentRoom, d.rooms[0]);
  });

  describe("movement", () => {
    test("arrow keys move the player by PLAYER_SPEED", () => {
      const d = twoRoomDungeon();
      const c = new s.Character({});
      c.setRoom(d.rooms[0]);
      c.x = 300;
      c.y = 300;

      s.keys.add(s.ctx.RIGHT_ARROW);
      c.movement(d);
      assert.equal(c.x, 300 + s.PLAYER_SPEED);
      assert.equal(c.y, 300);
    });

    test("diagonal movement is normalized", () => {
      const d = twoRoomDungeon();
      const c = new s.Character({});
      c.setRoom(d.rooms[0]);
      c.x = 300;
      c.y = 300;

      s.keys.add(s.ctx.RIGHT_ARROW);
      s.keys.add(s.ctx.DOWN_ARROW);
      c.movement(d);
      const dist = Math.hypot(c.x - 300, c.y - 300);
      assert.ok(Math.abs(dist - s.PLAYER_SPEED) < 1e-9);
    });

    test("player is stopped by a wall with no door", () => {
      const d = twoRoomDungeon();
      const c = new s.Character({});
      c.setRoom(d.rooms[0]);
      c.x = 21; // hitbox touching the left wall
      c.y = 320;

      s.keys.add(s.ctx.LEFT_ARROW); // room 0 has no left door
      c.movement(d);
      assert.equal(c.x, 21);
      assert.equal(c.currentRoom, d.rooms[0]);
    });

    test("walking through a door moves to the next room", () => {
      const d = twoRoomDungeon();
      const c = new s.Character({});
      c.setRoom(d.rooms[0]);
      c.x = 960 - 21;
      c.y = 320;

      s.keys.add(s.ctx.RIGHT_ARROW);
      c.movement(d);
      assert.equal(c.currentRoom, d.rooms[1]);
    });
  });
});

describe("ClassSelection", () => {
  test("draw renders all three class sprites and the title", () => {
    new s.ClassSelection().draw();
    const names = s.callsTo("image").map((c) => c.args[0].name);
    assert.deepEqual(names, ["fire", "ice", "grass"]);
    const texts = s.callsTo("text").map((c) => c.args[0]);
    assert.ok(texts.includes("Select Your Class"));
    assert.ok(texts.includes("Press [Q]"));
  });
});
