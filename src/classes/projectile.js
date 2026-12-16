
class Projectile {
  constructor({ x, y, direction, speed = 10, damage = 1, radius = 16, img, frameCount = 5, frameDuration = 70, type = "normal", onHit = null, pierce = false }) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.speed = speed;
    this.damage = damage;
    this.radius = radius;
    this.img = img;
    this.frameCount = frameCount;
    this.frameDuration = frameDuration;
    this.onHit = onHit;
    this.currentFrame = 0;
    this.lastFrameAt = millis();
    this.active = true;
    this.type = type;
    this.pierce = pierce;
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
        this.hitEnemies.clear();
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
    }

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
        if (typeof this.onHit === "function") {
          this.onHit(enemy);
        }
        this.hitEnemies.add(enemy);
        if (!this.pierce && this.type !== "frisbee") {
          this.active = false;
          break;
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


// Class for fire spell 5
class FirePillar {
  constructor({ x, y, img, damage = 2, frameCount = 9, frameDuration = 75, width = 33, height = 72 }) {
    this.x = x;
    this.y = y;
    this.img = img;
    this.damage = damage;
    this.frameCount = frameCount;
    this.frameDuration = frameDuration;
    this.width = width;
    this.height = height;

    this.currentFrame = 0;
    this.lastFrameAt = millis();
    this.active = true;
    this.hitEnemies = new Set();
  }

  update(enemies) {
    if (!this.active) return;

    if (millis() - this.lastFrameAt >= this.frameDuration) {
      this.currentFrame++;
      this.lastFrameAt = millis();

      if (this.currentFrame >= this.frameCount) {
        this.active = false;
        return;
      }
    }

    // Active damage frames (skips frame 0 spawn anticipation and frame 8 dissipation)
    if (this.currentFrame >= 1 && this.currentFrame <= 7) {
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
        }
      }
    }
  }

  getHitbox() {
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height / 2,
      bottom: this.y + this.height / 2
    };
  }

  display(showHitbox = false) {
    if (!this.active || !this.img) return;

    const frameW = this.img.width / this.frameCount;
    const frameH = this.img.height;
    const drawScale = 1.5;

    push();
    imageMode(CENTER);
    image(
      this.img,
      this.x, this.y,
      frameW * drawScale, frameH * drawScale,
      this.currentFrame * frameW, 0,
      frameW, frameH
    );
    pop();

    if (showHitbox) {
      const box = this.getHitbox();
      push();
      noFill();
      stroke(255, 120, 0);
      strokeWeight(2);
      rectMode(CORNERS);
      rect(box.left, box.top, box.right, box.bottom);
      pop();
    }
  }
}

//Ice Beam for ice spell 1
class IceBeam {
  constructor({ startX, y, direction, img, endImg, damage = 1, beamHeight = 26, duration = 350, frameCount = 1, frameDuration = 70 }) {
    this.startX = startX;
    this.endX = startX;
    this.y = y;
    this.direction = direction;
    this.img = img;
    this.endImg = endImg;
    this.damage = damage;
    this.beamHeight = beamHeight;

    this.createdAt = millis();
    this.duration = duration;
    this.frameCount = frameCount;
    this.frameDuration = frameDuration;
    this.currentFrame = 0;
    this.lastFrameAt = millis();

    this.active = true;
    this.hitEnemies = new Set();
  }

  update(enemies, casterX = this.startX, casterY = this.y) {
    if (!this.active) return;

    if (millis() - this.createdAt >= this.duration) {
      this.active = false;
      return;
    }

    if (this.frameCount > 1 && millis() - this.lastFrameAt >= this.frameDuration) {
      this.currentFrame = (this.currentFrame + 1) % this.frameCount;
      this.lastFrameAt = millis();
    }

    // Keep the beam anchored to the mage's hands
    this.startX = casterX + 60 * this.direction;
    this.y = casterY +3.5;

    // Default endpoint is the inner room wall
    const wallLimit = this.direction === 1 ? width - 66 : 66;
    this.endX = wallLimit;

    const bbox = this.getHitbox();

    for (const enemy of enemies){
      if (enemy.health <= 0 || this.hitEnemies.has(enemy)) continue;

      const box = enemy.getHitbox();

      const overlapping = bbox.left <box.right && bbox.right > box.left && bbox.top < box.bottom && bbox.bottom > box.top;

      if (overlapping){
        enemy.takeDamage(this.damage);
        this.hitEnemies.add(enemy);
      }
    }


    //wasn't piercing, changed to pierce
    /*let closestStopX = wallLimit;
    let closestEnemy = null;

    const top = this.y - this.beamHeight / 2;
    const bottom = this.y + this.beamHeight / 2;

    // Find the first living enemy blocking the beam along its path
    for (const enemy of enemies) {
      if (enemy.health <= 0) continue;
      const box = enemy.getHitbox();

      const verticalOverlap = top < box.bottom && bottom > box.top;
      if (!verticalOverlap) continue;

      if (this.direction === 1 && box.right > this.startX && box.left < closestStopX) {
        closestStopX = Math.max(this.startX, box.left);
        closestEnemy = enemy;
      } else if (this.direction === -1 && box.left < this.startX && box.right > closestStopX) {
        closestStopX = Math.min(this.startX, box.right);
        closestEnemy = enemy;
      }
    }

    this.endX = closestStopX;
    

    // Damage the enemy that stopped the beam (once per cast)
    if (closestEnemy && !this.hitEnemies.has(closestEnemy)) {
      closestEnemy.takeDamage(this.damage);
      this.hitEnemies.add(closestEnemy);
    } */
  }

  getHitbox() {
    return {
      left: Math.min(this.startX, this.endX),
      right: Math.max(this.startX, this.endX),
      top: this.y - this.beamHeight / 2,
      bottom: this.y + this.beamHeight / 2
    };
  }

  display(showHitbox = false) {
    if (!this.active || !this.img) return;

    const length = Math.abs(this.endX - this.startX);
    if (length <= 0) return;

    const frameW = 32//this.img.width / this.frameCount;
    const frameH = 9//this.img.height;
    const drawHeight = frameH * 1.5;

    push();
    translate(this.startX, this.y);
    scale(this.direction, 1);
    imageMode(CORNER);

    // Draw the beam stretched from the mage to the stopping point
    image(
      this.img,
      0, -drawHeight / 2,
      length, drawHeight,
      this.currentFrame * frameW, 0,
      frameW, frameH
    );

    image(this.endImg, length - 16 * 1.5 +24, - 9 * 1.5 / 2, 16 * 1.5, 9 * 1.5, this.currentFrame * 16, 0, 16, 9);

    pop();

    if (showHitbox) {
      const box = this.getHitbox();
      push();
      noFill();
      stroke(100, 220, 255);
      strokeWeight(2);
      rectMode(CORNERS);
      rect(box.left, box.top, box.right, box.bottom);
      pop();
    }
  }
}

class HealingFlower {
  constructor({ x, y, img, healAmount = 1, radius = 24, frameCount = 11, frameDuration = 100, maxLifetime = 25000 }) {
    this.x = x;
    this.y = y;
    this.img = img;
    this.healAmount = healAmount;
    this.radius = radius;
    this.frameCount = frameCount;
    this.frameDuration = frameDuration;

    this.createdAt = millis();
    this.maxLifetime = maxLifetime;

    this.state = "loop"; // "loop" (frames 0-5) -> "dying" (frames 6-10)
    this.currentFrame = 0;
    this.lastFrameAt = millis();
    this.active = true;
  }

  triggerDeath() {
    if (this.state === "dying") return;
    this.state = "dying";
    this.currentFrame = 6; 
    this.lastFrameAt = millis();
  }

  update(enemies, player) {
    if (!this.active) return;

    // Advance animation frames based on state
    if (millis() - this.lastFrameAt >= this.frameDuration) {
      this.lastFrameAt = millis();

      if (this.state === "loop") {
        // Loop frames 1-6 (indices 0-5)
        this.currentFrame = (this.currentFrame + 1) % 6;
      } else if (this.state === "dying") {
        // Play frames 7-11 (indices 6-10) once, then remove
        this.currentFrame++;
        if (this.currentFrame >= this.frameCount) {
          this.active = false;
          return;
        }
      }
    }

    if (this.state === "dying") return;

    // Expire automatically if un-triggered after maxLifetime
    if (millis() - this.createdAt >= this.maxLifetime) {
      this.triggerDeath();
      return;
    }

    // Check if any living enemy walks over the flower
    const box = this.getHitbox();
    for (const enemy of enemies) {
      if (enemy.health <= 0) continue;

      const enemyBox = enemy.getHitbox();
      const overlaps =
        box.left < enemyBox.right &&
        box.right > enemyBox.left &&
        box.top < enemyBox.bottom &&
        box.bottom > enemyBox.top;

      if (overlaps) {
        if (player && typeof player.heal === "function") {
          enemy.takeDamage(this.healAmount);
          player.heal(this.healAmount);
        }
        this.triggerDeath();
        break;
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
    if (!this.active || !this.img) return;

    const frameW = this.img.width / this.frameCount;
    const frameH = this.img.height;
    const drawScale = 1.5;

    push();
    imageMode(CENTER);
    image(
      this.img,
      this.x, this.y,
      frameW * drawScale, frameH * drawScale,
      this.currentFrame * frameW, 0,
      frameW, frameH
    );
    pop();

    if (showHitbox) {
      const box = this.getHitbox();
      push();
      noFill();
      stroke(100, 255, 140);
      strokeWeight(2);
      rectMode(CORNERS);
      rect(box.left, box.top, box.right, box.bottom);
      pop();
    }
  }
}