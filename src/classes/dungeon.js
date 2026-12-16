
const GRID_SPACING = 110;

const BOSS_FLOORS = 3;
const FINAL_BOSS_DUNGEON = {
  id: "shop-cat-sanctum",
  roomVariant: "shop-cat-arena"
};

class Dungeon {
  constructor() {
    this.rooms = [];

    this.directions = [
      { x: 0, y: -1, name: "up", opposite: "down" },
      { x: 0, y: 1, name: "down", opposite: "up" },
      { x: -1, y: 0, name: "left", opposite: "right" },
      { x: 1, y: 0, name: "right", opposite: "left" }
    ];
  }

  isOccupied(x, y) {
    return this.rooms.some(room =>
      room.x === x && room.y === y
    );
  }

  getAvailablePositions() {
    let available = [];

    for (let room of this.rooms) {
      for (let direction of this.directions) {
        let newX = room.x + direction.x;
        let newY = room.y + direction.y;

        if (this.isOccupied(newX, newY)) {
          continue;
        }

        let neighbors = 0;

        for (let dir of this.directions) {
          if (this.isOccupied(newX + dir.x, newY + dir.y)) {
            neighbors++;
          }
        }

        if (neighbors === 1) {
          available.push({
            x: newX,
            y: newY,
            parent: room,
            direction: direction
          });
        }
      }
    }

    return available;
  }

  addRoom(position, type) {
    let newRoom = new RoomGen(
      position.x,
      position.y,
      type
    );

    let direction = position.direction;

    position.parent.connections[direction.name] = true;
    newRoom.connections[direction.opposite] = true;

    this.rooms.push(newRoom);
  }

  generateDungeon() {
    this.rooms = [];
    const bossTypes = ["lightning-rat", "giant-slime", "horde"];
    // Each run visits all three miniboss floors in a different order.
    for (let i = bossTypes.length - 1; i > 0; i--) {
      const j = floor(random(i + 1));
      [bossTypes[i], bossTypes[j]] = [bossTypes[j], bossTypes[i]];
    }

    let previousBossRoom = null;
    for (let floorNumber = 1; floorNumber <= BOSS_FLOORS; floorNumber++) {
      // Floors are separate room networks connected by boss hatches. Each
      // network has a randomized number of ordinary rooms before its boss.
      const floorOriginX = (floorNumber - 1) * 100;
      const floorEntry = new RoomGen(floorOriginX, 0, "starting");
      floorEntry.floorNumber = floorNumber;
      this.rooms.push(floorEntry);
      if (previousBossRoom) previousBossRoom.nextFloorRoom = floorEntry;

      let parent = floorEntry;
      const normalRoomCount = floor(random(3, 6));
      for (let i = 0; i < normalRoomCount; i++) {
        const position = random(this.getAvailablePositions()
          .filter(candidate => candidate.parent === parent));
        this.addRoom(position, "normal");
        parent = this.rooms[this.rooms.length - 1];
        parent.floorNumber = floorNumber;
      }

      // Keep a treasure room in the floor mix, as in the previous dungeon.
      const treasurePosition = random(this.getAvailablePositions()
        .filter(candidate => candidate.parent === parent));
      this.addRoom(treasurePosition, "treasure");
      parent = this.rooms[this.rooms.length - 1];
      parent.floorNumber = floorNumber;

      const bossPosition = random(this.getAvailablePositions()
        .filter(candidate => candidate.parent === parent));
      this.addRoom(bossPosition, "boss");
      const bossRoom = this.rooms[this.rooms.length - 1];
      bossRoom.floorNumber = floorNumber;
      bossRoom.bossType = bossTypes[floorNumber - 1];
      previousBossRoom = bossRoom;
    }

    // The final boss has its own dungeon identity and arena variant key for
    // the room layout that will be added later.
    this.finalBossRoom = new RoomGen(1000, 0, "final-boss");
    this.finalBossRoom.floorNumber = BOSS_FLOORS + 1;
    this.finalBossRoom.dungeonId = FINAL_BOSS_DUNGEON.id;
    this.finalBossRoom.roomVariant = FINAL_BOSS_DUNGEON.roomVariant;
    // The third boss hatch returns through the overworld before entering the
    // final boss arena, just like the earlier floor transitions.
    previousBossRoom.nextFloorRoom = this.finalBossRoom;
    this.rooms.push(this.finalBossRoom);
  }

  // Find a room connected in the requested direction
  getNeighbor(currentRoom, direction) {
    let dir = this.directions.find(d => d.name === direction);

    if (!dir || !currentRoom.connections[direction]) {
      return null;
    }

    return this.rooms.find(room =>
      room.x === currentRoom.x + dir.x &&
      room.y === currentRoom.y + dir.y
    );
  }

  // Draw the dungeon map (useful for debugging)
  draw() {
    if (this.rooms.length === 0) return;

    let minX = Math.min(...this.rooms.map(r => r.x));
    let maxX = Math.max(...this.rooms.map(r => r.x));

    let minY = Math.min(...this.rooms.map(r => r.y));
    let maxY = Math.max(...this.rooms.map(r => r.y));

    let offsetX = width / 2 - ((minX + maxX) / 2) * GRID_SPACING;
    let offsetY = height / 2 - ((minY + maxY) / 2) * GRID_SPACING;

    stroke(255);
    strokeWeight(8);

    for (let room of this.rooms) {
      let x = offsetX + room.x * GRID_SPACING;
      let y = offsetY + room.y * GRID_SPACING;

      if (room.connections.right) {
        line(
          x + ROOM_SIZE / 2, y,
          x + GRID_SPACING - ROOM_SIZE / 2, y
        );
      }

      if (room.connections.down) {
        line(
          x, y + ROOM_SIZE / 2,
          x, y + GRID_SPACING - ROOM_SIZE / 2
        );
      }
    }

    for (let room of this.rooms) {
      let x = offsetX + room.x * GRID_SPACING;
      let y = offsetY + room.y * GRID_SPACING;

      room.draw(x, y);
    }
  }
}
