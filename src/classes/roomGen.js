
const ROOM_SIZE = 70;

class RoomGen {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.floorNumber = null;
    this.bossType = null;
    this.dungeonId = null;
    this.roomVariant = null;
    this.nextFloorRoom = null;
    this.enemies = [];
    this.goldPickups = [];

    this.connections = {
      up: false,
      down: false,
      left: false,
      right: false
    };
  }

  getRoomColor() {
    switch (this.type) {
      case "starting":
        return color(60, 130, 230);

      case "treasure":
        return color(240, 195, 60);

      case "boss":
        return color(210, 65, 65);

      case "normal":
        return color(120, 120, 130);
    }
  }

  /*draw(x, y) {
    fill(this.getRoomColor());
    stroke(255);
    strokeWeight(2);

    rectMode(CENTER);
    rect(x, y, ROOM_SIZE, ROOM_SIZE);

    fill(255);
    noStroke();

    textAlign(CENTER, CENTER);
    textSize(11);

    text(this.type, x, y);
  }*/
}
