
class Projectile {
  constructor({ x, y, direction, speed = 10, damage = 1, radius = 16, img, frameCount = 5, frameDuration = 70, type = "normal"}) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.speed = speed;
    this.damage = damage;
    this.radius = radius;
    this.img = img;
    this.frameCount = frameCount;
    this.frameDuration = frameDuration;
    this.currentFrame = 0;
    this.lastFrameAt = millis();
    this.active = true;
    this.type = type;
    // piercing projectiles
    this.hitEnemies = new Set();

    // Just to ensure frisbees return to the player
    this.sx = x;
    this.returning = false;
    this.returnDist = 500;
  }

  update(enemies, player) {
    if (!this.active) return;

    if (this.type === "frisbee"){
      if (!this.returning && Math.abs(this.x - this.sx) >= this.returnDist) {
        this.returning = true;
      }

      if (this.returning) {
        let dx = player.x - this.x;
        let dy = player.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= this.speed) {
          this.active = false;
          return;
        }

        this.x += (dx / distance) * this.speed;
        this.y += (dy / distance) * this.speed;
        this.direction = dx < 0 ? -1 : 1;
      } else {
        this.x += this.direction * this.speed;
      }
    } else {
    

    this.x += this.direction * this.speed;

    // Advance the 5-frame fireball animation
    if (millis() - this.lastFrameAt >= this.frameDuration) {
      this.currentFrame = (this.currentFrame + 1) % this.frameCount;
      this.lastFrameAt = millis();
    }

    // Despawn if it hits the room walls
    if (this.type !== "frisbee" && (this.x < 40 || this.x > width - 40 || this.y < 40 || this.y > height - 40)) {
      this.active = false;
      return;
    }

    // Check collision against living enemies
    const box = this.getHitbox();
    for (const enemy of enemies) {
      if (enemy.health <= 0 || this.hitEnemies.has(enemy)) continue;
      const enemyBox = enemy.getHitbox();
      const overlaps =
        box.left < enemyBox.right &&
        box.right > enemyBox.left &&
        box.top < enemyBox.bottom &&
        box.bottom > enemyBox.top;

      if (overlaps) {
        enemy.takeDamage(this.damage);
        this.hitEnemies.add(enemy);
        if (this.type == "normal"){
          this.active = false;
          break;
        }
      }
    }
    }
  }

  getHitbox() {
    return {
      left: this.x - this.radius,
      right: this.x + this.radius,
      top: this.y - this.radius,
      bottom: this.y + this.radius
    };
  }

  display(showHitbox = false) {
    if (!this.active) return;

    const frameW = this.img.width / this.frameCount;
    const frameH = this.img.height;
    const drawScale = 2; // Adjust scale if the sprite looks too small or large

    push();
    translate(this.x, this.y);
    scale(this.direction, 1);
    imageMode(CENTER);
    image(
      this.img,
      0, 0,
      frameW * drawScale, frameH * drawScale,
      this.currentFrame * frameW, 0,
      frameW, frameH
    );
    pop();

    if (showHitbox) {
      const box = this.getHitbox();
      push();
      noFill();
      stroke(255, 200, 0);
      strokeWeight(2);
      rectMode(CORNERS);
      rect(box.left, box.top, box.right, box.bottom);
      pop();
    }
  }
}