class GoldPickup {
  constructor(x, y, amount) {
    this.x = x;
    this.y = y;
    this.amount = amount;
    this.radius = amount >= 100 ? 16 : 11;
    this.collected = false;
  }

  update(player) {
    const hitbox = player.getHitbox();
    const nearestX = constrain(this.x, hitbox.left, hitbox.right);
    const nearestY = constrain(this.y, hitbox.top, hitbox.bottom);
    if (Math.hypot(this.x - nearestX, this.y - nearestY) <= this.radius) {
      gold += this.amount;
      this.collected = true;
    }
    return this.collected;
  }

  display() {
    push();
    noStroke();
    fill(125, 77, 15);
    circle(this.x + 2, this.y + 3, this.radius * 2);
    fill("#e5a927");
    circle(this.x, this.y, this.radius * 2);
    fill("#ffe58a");
    circle(this.x - 3, this.y - 3, this.radius);
    if (this.amount >= 100) {
      fill("#fff2be");
      textAlign(CENTER, CENTER);
      textSize(14);
      text("100", this.x, this.y - 27);
    }
    pop();
  }
}
