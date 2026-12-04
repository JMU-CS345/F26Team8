class GoldPickup {
  constructor(x, y, amount, treasureChoice = false) {
    this.x = x;
    this.y = y;
    this.amount = amount;
    this.radius = amount >= 100 ? 16 : 11;
    this.collected = false;
    this.treasureChoice = treasureChoice;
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

class HealingPickup {
  constructor(x, y, treasureChoice = false) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.collected = false;
    this.treasureChoice = treasureChoice;
  }

  update(player) {
    const hitbox = player.getHitbox();
    const nearestX = constrain(this.x, hitbox.left, hitbox.right);
    const nearestY = constrain(this.y, hitbox.top, hitbox.bottom);
    if (Math.hypot(this.x - nearestX, this.y - nearestY) <= this.radius) {
      player.health = player.maxHealth;
      this.collected = true;
    }
    return this.collected;
  }

  display() {
    push();
    noStroke();
    fill(30, 100, 48);
    circle(this.x + 2, this.y + 3, this.radius * 2);
    fill("#45b85a");
    circle(this.x, this.y, this.radius * 2);
    fill("#f4fff1");
    rectMode(CENTER);
    rect(this.x, this.y, 7, 22, 2);
    rect(this.x, this.y, 22, 7, 2);
    fill("#d9ffe0");
    textAlign(CENTER, CENTER);
    textSize(13);
    text("HEAL", this.x, this.y - 29);
    pop();
  }
}
