// Enemy sprites are horizontal sprite sheets. Collision boxes are kept
// independent from their rendered size so spells can reuse getHitbox().
class Enemy {
  constructor({ type, image, frameWidth, frameHeight, frameCount, size, speed, health,
    experienceReward = 5, aggroRange = Infinity }) {
    this.type = type;
    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.frameCount = frameCount;
    this.size = size;
    this.speed = speed;
    this.maxHealth = health;
    this.health = health;
    this.experienceReward = experienceReward;
    this.aggroRange = aggroRange;
    this.alwaysChase = false;
    this.isAgro = false;
    this.x = 0;
    this.y = 0;
    this.direction = 1;
    this.frame = 0;
    this.lastFrameAt = 0;
    this.frameDuration = 150;
    this.idleFrameRange = [0, frameCount];
    this.agroFrameRange = null;
    this.agroTransitionFrame = null;
    this.agroTransitionComplete = false;
    this.lastContactDamageAt = -Infinity;
    this.hitbox = { width: size * 0.55, height: size * 0.5 };
    this.showHitbox = false;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  update(player) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= this.aggroRange) this.isAgro = true;
    this.updateAnimation();
    if (distance > 0 && (this.alwaysChase || this.isAgro)) {
      this.move(dx / distance, dy / distance, this.speed);
      if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
    } else {
      this.updateIdleMovement();
    }
    this.tryContactDamage(player);
  }

  tryContactDamage(player) {
    const playerHitbox = player.getHitbox();
    const enemyHitbox = this.getHitbox();
    const overlaps = playerHitbox.left < enemyHitbox.right && playerHitbox.right > enemyHitbox.left &&
      playerHitbox.top < enemyHitbox.bottom && playerHitbox.bottom > enemyHitbox.top;
    if (overlaps && millis() - this.lastContactDamageAt >= 700) {
      this.lastContactDamageAt = millis();
      damagePlayer(1);
    }
  }

  updateAnimation() {
    if (millis() - this.lastFrameAt < this.frameDuration) return;
    this.lastFrameAt = millis();

    if (this.isAgro && this.agroFrameRange) {
      if (!this.agroTransitionComplete && this.agroTransitionFrame !== null) {
        this.frame = this.agroTransitionFrame;
        this.agroTransitionComplete = true;
        return;
      }
      const [first, last] = this.agroFrameRange;
      this.frame = this.frame < first || this.frame + 1 >= last ? first : this.frame + 1;
      return;
    }

    const [first, last] = this.idleFrameRange;
    this.frame = this.frame < first || this.frame + 1 >= last ? first : this.frame + 1;
  }

  // Ground enemies stay inside the room walls. Rooms currently have no
  // interior obstacles; this also gives future obstacle collision a clear hook.
  move(dx, dy, speed) {
    this.x = constrain(this.x + dx * speed, 66, width - 66);
    this.y = constrain(this.y + dy * speed, 66, height - 66);
  }

  updateIdleMovement() {}

  getCurrentAnimation() {
    return {
      image: this.image,
      frameWidth: this.frameWidth,
      frameHeight: this.frameHeight,
      frame: this.frame
    };
  }

  display() {
    const animation = this.getCurrentAnimation();
    push();
    imageMode(CENTER);
    translate(this.x, this.y);
    scale(this.direction, 1);
    image(animation.image, 0, 0, this.size, this.size,
      animation.frame * animation.frameWidth, 0, animation.frameWidth, animation.frameHeight);

    if (this.showHitbox) {
      noFill();
      stroke(255, 40, 40);
      strokeWeight(2);
      rectMode(CORNERS);
      const hitbox = this.getHitbox();
      rect(hitbox.left - this.x, hitbox.top - this.y,
        hitbox.right - this.x, hitbox.bottom - this.y);
    }

    if (this.health < this.maxHealth) {
      const barWidth = this.size * 0.7;
      noStroke();
      fill(55);
      rectMode(CORNER);
      rect(-barWidth / 2, -this.size / 2 - 8, barWidth, 5);
      fill("#d94343");
      rect(-barWidth / 2, -this.size / 2 - 8, barWidth * this.health / this.maxHealth, 5);
    }
    pop();
  }

  getHitbox() {
    return {
      left: this.x - this.hitbox.width / 2,
      right: this.x + this.hitbox.width / 2,
      top: this.y - this.hitbox.height / 2,
      bottom: this.y + this.hitbox.height / 2
    };
  }

  takeDamage(amount = 1) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    this.health = Math.max(0, this.health - amount);
    return this.health === 0;
  }
}

// Another thing is the the animation frames are not all the same, so like bat transition is 80

//For framerate, going above 100 is actually bad, 120 should be 80, 110 should be 90

//SO if you could, just like add a way for the framerates to change on aggro :)
class Bat extends Enemy {
  constructor(image) {
    super({ type: "bat", image, frameWidth: 32, frameHeight: 32, frameCount: 12,
      size: 48, speed: 4.2, health: 2, experienceReward: 5, aggroRange: 220 });
    this.frameDuration = 80;
    this.idleFrameRange = [0, 5];
    this.agroTransitionFrame = 6;
    this.agroFrameRange = [7, 11];
    this.idleDirection = { x: 0, y: 0 };
    this.nextWanderAt = 0;
  }

  // Bats can fly freely around the room, including over the wall edge tiles
  // only up to the canvas bounds, and slowly change direction while wandering.
  updateIdleMovement() {
    if (millis() >= this.nextWanderAt) {
      const angle = random(TWO_PI);
      this.idleDirection = { x: Math.cos(angle), y: Math.sin(angle) };
      this.nextWanderAt = millis() + random(900, 2200);
    }
    this.x = constrain(this.x + this.idleDirection.x * 1.1, 36, width - 36);
    this.y = constrain(this.y + this.idleDirection.y * 1.1, 36, height - 36);
    if (this.idleDirection.x !== 0) this.direction = this.idleDirection.x < 0 ? -1 : 1;
  }
}

// Differentiation Actually
// SlimeFrogs are Ranged Classes, they don't chase but rather stay in place and shoot stuff at you
class SlimeFrog extends Enemy {
  constructor(image) {
    super({ type: "slime-frog", image, frameWidth: 48, frameHeight: 48, frameCount: 12,
      size: 72, speed: 1.15, health: 5, experienceReward: 10 });
    this.frameDuration = 100;
  }
}

//So snakes are different than Bats, they have an attack part that should lunge at you, being the bat
//Snake wanders
class Snake extends Enemy {
  constructor(image) {
    super({ type: "snake", image, frameWidth: 48, frameHeight: 32, frameCount: 12,
      size: 32, speed: 2.3, health: 3, experienceReward: 5, aggroRange: 120 });
    this.frameDuration = 80;
    this.alwaysChase = true;
    this.idleFrameRange = [0, 3];
    this.agroTransitionFrame = 9;
    this.agroFrameRange = [9, 13]; //this should be the bite (in which the start up is slower than the lunge)
    // 4-8 is the motion range
  }
}

//The Rats always aggro 
//The Mage Rat is similar to the SlimeFrog, but they run up semi close and then stop before shooting stuff to you

//The Tack Rat is similar to the Mage Rat but instead they use their tail to attack

class TackRat extends Enemy {
  constructor(image, attackImage) {
    super({ type: "tack-rat", image, frameWidth: 64, frameHeight: 64, frameCount: 12,
      size: 72, speed: 2.2, health: 4, experienceReward: 15 });
    this.attackImage = attackImage;
    this.attackFrame = 0;
    this.attackFrameCount = 14;
    this.attackFrameDuration = 100;
    this.attackStartedAt = 0;
    this.attackDamageFrame = 8;
    this.attackDamageApplied = false;
    this.attackRange = 145;
    this.nextAttackAt = 0;
    this.attacking = false;
    this.frameDuration = 130;
    this.idleFrameRange = [0, 12];
    this.hitbox = { width: 42, height: 40 };
  }

  update(player) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (this.attacking) {
      this.updateTailAttack(distance);
    } else if (distance > this.attackRange) {
      this.updateAnimation();
      this.move(dx / distance, dy / distance, this.speed);
      if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
    } else {
      this.updateAnimation();
      if (millis() >= this.nextAttackAt) {
        this.attacking = true;
        this.attackFrame = 0;
        this.attackStartedAt = millis();
        this.attackDamageApplied = false;
        if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
      }
    }
    this.tryContactDamage(player);
  }

  updateTailAttack(distance) {
    const elapsed = millis() - this.attackStartedAt;
    this.attackFrame = Math.min(
      Math.floor(elapsed / this.attackFrameDuration),
      this.attackFrameCount - 1
    );

    if (this.attackFrame >= this.attackDamageFrame && !this.attackDamageApplied) {
      this.attackDamageApplied = true;
      if (distance <= this.attackRange + 30) damagePlayer(1);
    }
    if (elapsed >= this.attackFrameCount * this.attackFrameDuration) {
      this.attacking = false;
      this.nextAttackAt = millis() + 600;
    }
  }

  getCurrentAnimation() {
    if (this.attacking) {
      return { image: this.attackImage, frameWidth: 64, frameHeight: 64, frame: this.attackFrame };
    }
    return super.getCurrentAnimation();
  }
}

class MageProjectile {
  constructor(x, y, player) {
    this.x = x;
    this.y = y;
    const angle = Math.atan2(player.y - y, player.x - x);
    this.vx = Math.cos(angle) * 3.2;
    this.vy = Math.sin(angle) * 3.2;
    this.speed = 3.2;
    this.homingUntil = millis() + 2000;
    this.destroyed = false;
    this.radius = 10;
  }

  update(player) {
    if (this.destroyed) return;
    if (millis() < this.homingUntil) {
      const targetAngle = Math.atan2(player.y - this.y, player.x - this.x);
      let angle = Math.atan2(this.vy, this.vx);
      let difference = targetAngle - angle;
      while (difference > Math.PI) difference -= Math.PI * 2;
      while (difference < -Math.PI) difference += Math.PI * 2;
      angle += constrain(difference, -0.045, 0.045);
      this.vx = Math.cos(angle) * this.speed;
      this.vy = Math.sin(angle) * this.speed;
    }

    this.x += this.vx;
    this.y += this.vy;
    if (this.x - this.radius <= 0 || this.x + this.radius >= width ||
        this.y - this.radius <= 0 || this.y + this.radius >= height) {
      this.destroyed = true;
      return;
    }

    const box = player.getHitbox();
    const nearestX = constrain(this.x, box.left, box.right);
    const nearestY = constrain(this.y, box.top, box.bottom);
    if (Math.hypot(this.x - nearestX, this.y - nearestY) <= this.radius) {
      this.destroyed = true;
      damagePlayer(1);
    }
  }

  display() {
    if (this.destroyed) return;
    push();
    noStroke();
    fill(205, 95, 255);
    circle(this.x, this.y, this.radius * 2);
    fill(245, 215, 255);
    circle(this.x - 3, this.y - 3, 6);
    pop();
  }
}

class MageRat extends Enemy {
  constructor(image) {
    super({ type: "mage-rat", image, frameWidth: 64, frameHeight: 64, frameCount: 21,
      size: 72, speed: 1.6, health: 5, experienceReward: 15 });
    this.frameDuration = 130;
    this.idleFrameRange = [0, 9];
    this.castFrameRange = [9, 21];
    this.castFrame = 9;
    this.castFrameLastAt = 0;
    this.castFrameDuration = 110;
    this.castProjectileFrame = 6;
    this.castProjectileCreated = false;
    this.attacking = false;
    this.nextAttackAt = 0;
    this.preferredRangeMin = 245;
    this.preferredRangeMax = 365;
    this.attackRange = 600;
    this.projectiles = [];
    this.hitbox = { width: 42, height: 42 };
  }

  update(player) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);
    for (const projectile of this.projectiles) projectile.update(player);
    this.projectiles = this.projectiles.filter(projectile => !projectile.destroyed);

    if (this.attacking) {
      this.updateCast(player);
      this.tryContactDamage(player);
      return;
    }

    this.updateAnimation();
    if (distance > this.preferredRangeMax) {
      this.move(dx / distance, dy / distance, this.speed);
    } else if (distance < this.preferredRangeMin && distance > 0) {
      this.move(-dx / distance, -dy / distance, this.speed);
    }
    if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
    if (distance <= this.attackRange && millis() >= this.nextAttackAt) {
      this.attacking = true;
      this.castFrame = this.castFrameRange[0];
      this.castFrameLastAt = millis();
      this.castProjectileCreated = false;
    }
    this.tryContactDamage(player);
  }

  updateCast(player) {
    if (millis() - this.castFrameLastAt < this.castFrameDuration) return;
    this.castFrameLastAt = millis();
    this.castFrame++;
    if (this.castFrame === this.castFrameRange[0] + this.castProjectileFrame && !this.castProjectileCreated) {
      this.projectiles.push(new MageProjectile(this.x, this.y, player));
      this.castProjectileCreated = true;
    }
    if (this.castFrame >= this.castFrameRange[1]) {
      this.attacking = false;
      this.nextAttackAt = millis() + 1100;
    }
  }

  getCurrentAnimation() {
    return {
      image: this.image,
      frameWidth: this.frameWidth,
      frameHeight: this.frameHeight,
      frame: this.attacking ? Math.min(this.castFrame, this.frameCount - 1) : this.frame
    };
  }

  display() {
    super.display();
    for (const projectile of this.projectiles) projectile.display();
  }
}

// Miniboss 1: a stationary caster that teleports between casts and strikes
// the player's position after a short, visible warning.
class LightningRatBoss extends Enemy {
  constructor(image) {
    super({ type: "lightning-rat", image, frameWidth: 64, frameHeight: 64,
      frameCount: 12, size: 112, speed: 0, health: 30, experienceReward: 50 });
    this.idleFrameRange = [0, 12];
    this.frameDuration = 110;
    this.hitbox = { width: 52, height: 48 };
    this.nextAttackAt = millis() + 1300;
    this.strikeAt = 0;
    this.strikes = [];
    this.nextTeleportAt = millis() + 4200;
  }

  update(player) {
    this.updateAnimation();
    if (millis() >= this.nextTeleportAt) {
      this.x = random(150, width - 150);
      this.y = random(150, height - 150);
      this.nextTeleportAt = millis() + random(3800, 5200);
    }
    if (this.strikes.length === 0 && millis() >= this.nextAttackAt) {
      const pattern = floor(random(3));
      if (pattern === 0) {
        this.strikes = [{ x: player.x, y: player.y, radius: 58 }];
      } else if (pattern === 1) {
        this.strikes = [-1, 0, 1].flatMap(column => [-1, 0, 1]
          .filter(row => column === 0 || row === 0)
          .map(row => ({ x: player.x + column * 100, y: player.y + row * 100, radius: 42 })));
      } else {
        this.strikes = Array.from({ length: 3 }, () => ({
          x: random(100, width - 100), y: random(100, height - 100), radius: 48
        }));
      }
      this.strikeAt = millis() + 750;
    }
    if (this.strikes.length > 0 && millis() >= this.strikeAt) {
      if (this.strikes.some(strike => Math.hypot(player.x - strike.x, player.y - strike.y) < strike.radius + 18)) {
        damagePlayer(1);
      }
      this.strikes = [];
      this.nextAttackAt = millis() + 950;
    }
    this.tryContactDamage(player);
  }

  display() {
    super.display();
    if (this.strikes.length === 0) return;
    push();
    noFill();
    stroke(255, 225, 75);
    strokeWeight(4);
    for (const strike of this.strikes) circle(strike.x, strike.y, strike.radius * 2);
    pop();
  }
}

// Miniboss 2: leaps toward the player and briefly leaves a damaging slime
// patch at each landing point.
class GiantSlimeBoss extends Enemy {
  constructor(image) {
    super({ type: "giant-slime", image, frameWidth: 128, frameHeight: 128,
      frameCount: 18, size: 164, speed: 0, health: 38, experienceReward: 60 });
    this.idleFrameRange = [0, 2];
    this.frameDuration = 180;
    this.hitbox = { width: 96, height: 75 };
    this.nextJumpAt = millis() + 900;
    this.hazards = [];
    this.jumpingUntil = 0;
  }

  update(player) {
    this.updateAnimation();
    this.hazards = this.hazards.filter(hazard => hazard.expiresAt > millis());
    for (const hazard of this.hazards) {
      if (Math.hypot(player.x - hazard.x, player.y - hazard.y) < hazard.radius + 12 &&
          millis() - hazard.lastHitAt > 750) {
        hazard.lastHitAt = millis();
        damagePlayer(1);
      }
    }
    if (millis() >= this.nextJumpAt) {
      if (millis() < this.jumpingUntil) return;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const distance = Math.hypot(dx, dy) || 1;
      this.x = constrain(this.x + dx / distance * random(100, 190), 110, width - 110);
      this.y = constrain(this.y + dy / distance * random(100, 190), 110, height - 110);
      this.hazards.push({ x: this.x, y: this.y, radius: 48, expiresAt: millis() + 7000, lastHitAt: -Infinity });
      this.jumpingUntil = millis() + 380;
      this.nextJumpAt = millis() + random(1450, 2300);
    }
    this.tryContactDamage(player);
  }

  display() {
    for (const hazard of this.hazards) {
      push();
      noStroke();
      fill(81, 65, 194, 125);
      ellipse(hazard.x, hazard.y, hazard.radius * 2, hazard.radius);
      pop();
    }
    super.display();
  }
}

function createRandomEnemy(images) {
  const constructors = [
    () => new Bat(images.bat),
    () => new SlimeFrog(images.frog),
    () => new Snake(images.snake),
    () => new TackRat(images.tackRat, images.tackRatAttack),
    () => new MageRat(images.mageRat)
  ];
  return random(constructors)();
}
