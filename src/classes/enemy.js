// Enemy sprites are horizontal sprite sheets. Collision boxes are kept
// independent from their rendered size so spells can reuse getHitbox().
class Enemy {
  constructor({ type, image, frameWidth, frameHeight, frameCount, size, speed, health, aggroRange = Infinity }) {
    this.type = type;
    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.frameCount = frameCount;
    this.size = size;
    this.speed = speed;
    this.maxHealth = health;
    this.health = health;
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

  display() {
    push();
    imageMode(CENTER);
    translate(this.x, this.y);
    scale(this.direction, 1);
    image(this.image, 0, 0, this.size, this.size,
      this.frame * this.frameWidth, 0, this.frameWidth, this.frameHeight);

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
      size: 48, speed: 4.2, health: 2, aggroRange: 220 });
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
      size: 72, speed: 1.15, health: 5 });
    this.frameDuration = 100;
  }
}

//So snakes are different than Bats, they have an attack part that should lunge at you, being the bat
//Snake wanders
class Snake extends Enemy {
  constructor(image) {
    super({ type: "snake", image, frameWidth: 48, frameHeight: 32, frameCount: 12,
      size: 32, speed: 2.3, health: 3, aggroRange: 120 });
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

function createRandomEnemy(images) {
  const constructors = [
    () => new Bat(images.bat),
    () => new SlimeFrog(images.frog),
    () => new Snake(images.snake)
  ];
  return random(constructors)();
}
