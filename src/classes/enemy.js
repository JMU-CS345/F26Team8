// Enemy sprites are horizontal sprite sheets. Collision boxes are kept
// independent from their rendered size so spells can reuse getHitbox().
class Enemy {
  constructor({ type, image, frameWidth, frameHeight, /*frameCount,*/ size, speed, health,
    experienceReward = 5, aggroRange = Infinity }) {
    this.type = type;
    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    //this.frameCount = frameCount;
    this.size = size;
    this.speed = speed;
    this.knockbackX = 0;
    this.knockbackY = 0;
    this.maxHealth = health;
    this.health = health;
    this.experienceReward = experienceReward;
    this.aggroRange = aggroRange;

    this.alwaysChase = false;
    this.isAgro = false;
    this.x = 0;
    this.y = 0;
    this.moving = false;

    this.action = "idle";
    this.prevAction = "";
    this.direction = 1;
    this.frame = 0;
    this.currentFrame = 0;
    this.lastFrameUpdate = 0;
    this.durations = [];
    this.animations = {};
    this.hold = [];

    
    

    this.hitFlash = 0;
    this.lastContactDamageAt = -Infinity;
    this.hitbox = { width: size * 0.55, height: size * 0.5 };
    this.showHitbox = false;
    this.frozenUntil = 0;
    this.slowedUntil = 0;
    this.slowMultiplier = 1;
    this.poisonedUntil = 0;
    this.nextPoisonTickAt = 0;
    this.poisonTickInterval = 1000; 
    this.poisonTickDamage = 1;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  update(player) {
    this.updatePoison();
    if (this.isFrozen()) return;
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
    //if (millis() - this.lastFrameAt < this.frameDuration) return;
    const animation = this.animations[this.action];
    const durations = this.durations[this.action];

    // Custom enemies may not define every action in the shared animation
    // table. Keep a missing animation from stopping the whole draw loop.
    if (!animation?.length || !durations?.length) return;


    if (this.action != this.prevAction){
        this.currentFrame = 0;
        this.prevAction = this.action;
        this.lastFrameUpdate = millis();
      }

    if (millis() - this.lastFrameUpdate >= durations[this.currentFrame]){
      this.currentFrame++;

      if (this.currentFrame >= animation.length){
        if (this.hold.includes(this.action)){
          this.currentFrame = animation.length-1;
        } else {
          this.currentFrame = 0;
        }
      }
      this.frame = animation[this.currentFrame];
      this.lastFrameUpdate = millis();
    }


    /*if (this.isAgro && this.agroFrameRange) {
      if (!this.agroTransitionComplete && this.agroTransitionFrame !== null) {
        this.frame = this.agroTransitionFrame;
        this.agroTransitionComplete = true;
        return;
      }
      const [first, last] = this.agroFrameRange;
      this.frame = this.frame < first || this.frame + 1 >= last ? first : this.frame + 1;
      return;
    }*/

    /*const [first, last] = this.idleFrameRange;
    this.frame = this.frame < first || this.frame + 1 >= last ? first : this.frame + 1;*/
  }

  // Ground enemies stay inside the room walls. Rooms currently have no
  // interior obstacles; this also gives future obstacle collision a clear hook.
  move(dx, dy, speed) {
    const activeSpeed = this.isSlowed() ? speed * this.slowMultiplier : speed;
    this.x = constrain(this.x + dx * activeSpeed, 66, width - 66);
    this.y = constrain(this.y + dy * activeSpeed, 66, height - 66);
  }

  // shockingly works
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
    if (this.isFrozen()) {
      tint(130, 215, 255);
    } else if (this.isPoisoned()) {
      tint(120, 240, 130);
    } else if (this.isSlowed()) {
      tint(180, 230, 255);
    }
  
    const offsetX = animation.offsetX === undefined ? 0 : animation.offsetX;
    const offsetY = animation.offsetY === undefined ? 0 : animation.offsetY;
    const drawWidth = animation.drawWidth || this.size;
    const drawHeight = animation.drawHeight || this.size;

    // THIS MAKES EM RED ON HURT
    if (millis() < this.hitFlash){
      tint(255,0,0);
    }
    image(animation.image, offsetX, offsetY, drawWidth, drawHeight,
      animation.frame * animation.frameWidth, 0, animation.frameWidth, animation.frameHeight);
    noTint();

    noTint();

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
    this.hitFlash = millis() + 130;
    return this.health === 0;
  }

  freeze(durationMs = 2500) {
    this.frozenUntil = Math.max(this.frozenUntil, millis() + durationMs);
  }

  isFrozen() {
    return millis() < this.frozenUntil;
  }

  applySlow(durationMs = 3000, multiplier = 0.45) {
    this.slowedUntil = Math.max(this.slowedUntil, millis() + durationMs);
    this.slowMultiplier = multiplier;
  }

  isSlowed() {
    return millis() < this.slowedUntil;
  }

  applyKnockback(sourceX, sourceY, force = 65) {
    const dx = this.x - sourceX;
    const dy = this.y - sourceY;
    const dist = Math.hypot(dx, dy);

    const dirX = dist > 0 ? dx / dist : 1;
    const dirY = dist > 0 ? dy / dist : 0;

    /*
    this.x = constrain(this.x + dirX * force, margin, width - margin);
    this.y = constrain(this.y + dirY * force, margin, height - margin);*/

    this.knockbackX = dirX * force * 0.18;
    this.knockbackY = dirY * force * 0.18;
  }

  updateKnockback(){
    if (Math.abs(this.knockbackX) < 0.15 && Math.abs(this.knockbackY) < 0.15){
      this.knockbackX = 0;
      this.knockbackY = 0;
      return;
    }

    const margin = this.type === "bat" ? 36 : 66;
    const nextX = this.x + this.knockbackX;
    const limX = constrain(nextX, margin, width - margin);
    if (limX !== nextX){
      this.knockbackX = 0;
    } else {
      this.x = limX;
    }
    
    const nextY = this.y + this.knockbackY;
    const limY = constrain(nextY, margin, height - margin);
    if (limY !== nextX){
      this.knockbackY = 0;
    } else {
      this.y = limY;
    }

    //slowdown movement
    this.knockbackX *= 0.82;
    this.knockbackY *= 0.82;
  }

  applyPoison(durationMs = 3500, tickDamage = 1, tickInterval = 1000) {
    const now = millis();
    if (!this.isPoisoned()) {
      this.nextPoisonTickAt = now + tickInterval;
    }
    this.poisonedUntil = Math.max(this.poisonedUntil, now + durationMs);
    this.poisonTickDamage = tickDamage;
    this.poisonTickInterval = tickInterval;
  }

  isPoisoned() {
    return millis() < this.poisonedUntil;
  }

  updatePoison() {
    if (!this.isPoisoned() || this.health <= 0) return;
    if (millis() >= this.nextPoisonTickAt) {
      this.takeDamage(this.poisonTickDamage);
      this.nextPoisonTickAt += this.poisonTickInterval;
    }
  }
}

// Another thing is the the animation frames are not all the same, so like bat transition is 80

//For framerate, going above 100 is actually bad, 120 should be 80, 110 should be 90

//SO if you could, just like add a way for the framerates to change on aggro :)
class Bat extends Enemy {
  constructor(image) {
    super({ type: "bat", image, frameWidth: 32, frameHeight:32,
      size: 48, speed: 3.7, health: 2, experienceReward: 5, aggroRange: 160 });
    this.offsetX = 0;
    this.offsetY = 0;
    this.idleDirection = { x: 0, y: 0 };

    this.durations = {
      idle: Array(6).fill(80),
      agro: Array(5).fill(80)
    };

    this.hold = [];
    this.animations = {
      idle: [0,1,2,3,4,5],
      agro: [7,8,9,10,11]
    };
    this.nextWanderAt = 0;
  }

  update(player){
    this.updateKnockback();
    this.updatePoison();
    if (this.isFrozen()) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= this.aggroRange) {
      this.isAgro = true;
    }
    if (this.isAgro){
      this.action = "agro";

      if (distance > 0){
        this.move(dx/distance, dy / distance, this.speed);

        if (dx !== 0){
          this.direction = dx < 0 ? -1: 1;
        }
      }
    } else {
      this.action = "idle";
      this.updateIdleMovement();
    }
    this.updateAnimation();
    this.tryContactDamage(player);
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
  constructor(image, projImage) {
    super({ type: "slime-frog", image, frameWidth: 48, frameHeight: 48,
      size: 72, speed: 1.15, health: 5, experienceReward: 10, aggroRange: 280 });
    this.hold = [];
    this.projImage = projImage;
    this.idleDirection = {x:0, y:0};
    this.offsetX = 0;
    this.offsetY = 0;
    this.wanderSpeed = 0.7;
    this.wanderTarget = null;
    this.nextWanderAt = 0;
    this.nextAttackAt = 0;
    this.projectiles = [];
    this.projectileCreated = false;
    this.animations = {
      idle: [0,1,2,3],
      moving: [8,9,10,11],
      attacking: [4,5,6,7]
    }
    this.durations = {
      idle: Array(4).fill(100),
      moving: Array(4).fill(100),
      attacking: Array(4).fill(70),
    };

  }

  updateIdleMovement() {
    if (this.wanderTarget === null) {
      if (millis() < this.nextWanderAt) {
        return;
      }

      const angle = random(TWO_PI);
      const distance = random(25, 65);

      this.wanderTarget = {
        x: constrain(this.x + Math.cos(angle) * distance, 36, width - 36),
        y: constrain(this.y + Math.sin(angle) * distance, 36, height - 36)
      };
    }

      const dx = this.wanderTarget.x - this.x;
      const dy = this.wanderTarget.y - this.y;
      const distance = Math.hypot(dx, dy);

    if (distance <= this.wanderSpeed) {
      this.x = this.wanderTarget.x;
      this.y = this.wanderTarget.y;
      this.wanderTarget = null;
      this.nextWanderAt = millis() + random(800, 1800);
      return;
    }

    this.x += dx / distance * this.wanderSpeed;
    this.y += dy / distance * this.wanderSpeed;

    if (dx !== 0) {
      this.direction = dx < 0 ? -1 : 1;
    }
  }
  update(player){
    this.updateKnockback();
    this.updatePoison();
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    this.isAgro = distance <= this.aggroRange;

    for (const projectile of this.projectiles){
      projectile.update(player);
    }

    this.projectiles = this.projectiles.filter(projectile => !projectile.destroyed);

    if (dx !== 0){
      this.direction = dx < 0 ? -1 : 1;
    }

    if (this.action === "attacking"){
      if (this.currentFrame === 2 && !this.projectileCreated){
        this.projectiles.push(new SlimeProjectile(this.x, this.y, player, this.projImage));
        this.projectileCreated = true;
      }

      if (this.currentFrame === this.animations.attacking.length -1 && millis() - this.lastFrameUpdate>= this.durations.attacking[this.currentFrame]){
        this.action = "idle";
      }
      this.updateAnimation();
      this.tryContactDamage(player);
      return;
    }

  
    if (this.isAgro){
      this.action = "idle";
      if (millis() >= this.nextAttackAt) {
        this.action = "attacking";
        this.projectileCreated = false;
        this.nextAttackAt = millis() + 2000;
      }
    } else {
      this.action = "idle";
      this.updateIdleMovement();
    }
    this.updateAnimation();
    this.tryContactDamage(player);
  }
  

  display(){
    super.display();

    for (const projectile of this.projectiles) {
      projectile.display();
    }
  }
}

//So snakes are different than Bats, they have an attack part that should lunge at you, being the bat
//Snake wanders
class Snake extends Enemy {
  constructor(image) {
    super({ type: "snake", image, frameWidth:48, frameheight:32,
      size: 40, speed: 2.3, health: 3, experienceReward: 5, aggroRange: 120 });

    this.attackRange = 110;
    this.attackCooldown = 1800;
    this.isAgro = false;
    this.nextAttackAt = 0;
    this.hold = [];
    this.offsetX = 0;
    this.offsetY = 0;
    this.idleDirection = {x:0, y:0}
    this.nextWanderAt = 0;
    this.alwaysChase = false;
    this.lungeSpeed = 7;
    this.lungeDirection = {x: 0, y:0}

    this.animations = {
      idle: [0,1,2,3],
      moving: [4,5,6,7,8],
      attacking: [9,10,11,12,13]
    }
    this.durations = {
      idle: Array(4).fill(100),
      moving: Array(5).fill(80),
      attacking: Array(5).fill(100),
    };
    
  }
  updateIdleMovement(){
    if (millis() >= this.nextWanderAt) {
    const angle = random(TWO_PI);
    this.idleDirection = {x: Math.cos(angle), y: Math.sin(angle)};
    this.nextWanderAt = millis() + random(900,2200);
    }
    this.x = constrain(this.x + this.idleDirection.x * 0.55, 36, width - 36);
    this.y = constrain(this.y + this.idleDirection.y * 0.55, 36, height - 36);

    if (this.idleDirection.x !== 0) {
      this.direction = this.idleDirection.x < 0 ? -1 : 1;
    }
  }

  update(player) {
    this.updateKnockback();
    if (this.isFrozen()) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= this.aggroRange) {
      this.isAgro = true;
    }
  
    if (this.action === "attacking") {
   
      if (this.currentFrame >= 2) {
        this.x += this.lungeDirection.x * this.lungeSpeed;
        this.y += this.lungeDirection.y * this.lungeSpeed;
      }


    if ( this.currentFrame === this.animations.attacking.length - 1 && millis() - this.lastFrameUpdate >= this.durations.attacking[this.currentFrame]) {
        this.action = "idle";
      }

      this.updateAnimation();
      this.tryContactDamage(player);
      return;
    }

    if (this.isAgro && distance <= this.attackRange && millis() >= this.nextAttackAt) {
      this.action = "attacking";
      if (distance > 0) {
        this.lungeDirection = {x: dx / distance, y: dy / distance};
      }

      if (dx !== 0) {
        this.direction = dx < 0 ? -1 : 1;
      }

      this.nextAttackAt = millis() + this.attackCooldown;
    } else if (this.isAgro) {
      this.action = "moving";

      if (distance > 0) { this.move(dx / distance, dy / distance ,this.speed);}
      if (dx !== 0) {
        this.direction = dx < 0 ? -1 : 1;
      }
    } else {
      this.action = "idle";
      this.updateIdleMovement();
    }

    this.updateAnimation();
    this.tryContactDamage(player);
  }
}

//The Rats always aggro 
//The Mage Rat is similar to the SlimeFrog, but they run up semi close and then stop before shooting stuff to you

//The Tack Rat is similar to the Mage Rat but instead they use their tail to attack

class TackRat extends Enemy {
  constructor(image, attackImage) {
    super({ type: "tack-rat", image, frameWidth: 64, frameHeight: 64, //frameCount: 12,
      size: 72, speed: 2.2, health: 4, experienceReward: 15 });
    this.attackImage = attackImage;
    this.attackFrame = 0;
    this.attackFrameCount = 8;
    this.hold = [];
    this.offsetX = 0;
    this.offsetY = 0;
    this.attackStartedAt = 0;
    this.attackDamageFrame = 4;
    this.attackDamageApplied = false;
    this.attackRange = 90;
    this.nextAttackAt = 0;
    this.attacking = false;
    
    
    this.hitbox = { width: 42, height: 40 };

    this.animations = {
      idle: [0,1,2,3,4,5],
      moving: [6,7,8,9,10,11]
    };
    this.durations = {
      idle: Array(6).fill(100),
      moving: Array(6).fill(80)
    };
  }

  update(player) {
    this.updateKnockback();
    this.updatePoison();
    if (this.isFrozen()) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);
    const vdistance = Math.abs(dy);
    const hdistance = Math.abs(dx);


    if (this.attacking) {
      this.updateTailAttack(distance);
    } else  {
      if (hdistance > this.attackRange || vdistance > 20) {
        this.action = "moving";

        if (distance > 0) {
          this.move(dx / distance, dy / distance, this.speed);
        }

        if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
      } else {
        this.action = "idle";

        if (millis() >= this.nextAttackAt) {
        this.attacking = true;
        this.attackFrame = 0;
        this.attackStartedAt = millis();
        this.attackDamageApplied = false;

        if (dx !== 0) this.direction = dx < 0 ? -1 : 1;
        }
      }
      if (!this.attacking){
        this.updateAnimation();
      }
      
    }
    this.tryContactDamage(player);
  }

  updateTailAttack(distance) {
    const elapsed = millis() - this.attackStartedAt;
    this.attackFrame = Math.min(
      Math.floor(elapsed / 100),
      this.attackFrameCount - 1
    );

    if (this.attackFrame >= this.attackDamageFrame && !this.attackDamageApplied) {
      this.attackDamageApplied = true;
      if (distance <= this.attackRange + 25) damagePlayer(1);
    }
    if (elapsed >= this.attackFrameCount * 100) {
      this.attacking = false;
      this.currentFrame = 0;
      this.frame = this.animations.idle[0];
      this.prevAction = "idle";
      this.action = "idle";
      this.lastFrameUpdate = millis();
      this.nextAttackAt = millis() + 600;
    }
  }

  getCurrentAnimation() {
    if (this.attacking) {
      return { image: this.attackImage, frameWidth: 112, frameHeight: 64, frame: this.attackFrame, drawWidth:126, drawHeight:72, offsetX:27, offsetY:0 };
    }
    return super.getCurrentAnimation();
  }
}

class MageProjectile {
  constructor(x, y, player, image) {
    this.image = image;
    this.x = x;
    this.y = y;
    const angle = Math.atan2(player.y - y, player.x - x);
    this.vx = Math.cos(angle) * 2.8;
    this.vy = Math.sin(angle) * 2.8;
    this.speed = 1.8;
    this.homingUntil = millis() + 1200;
    this.destroyed = false;
    this.radius = 10;
    this.frame = 0;
    this.lastFrameUpdate = millis();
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
    const shieldPadding = player.isIceShieldActive() ? 6 : 0;
    const nearestX = constrain(this.x, box.left - shieldPadding, box.right + shieldPadding);
    const nearestY = constrain(this.y, box.top - shieldPadding, box.bottom + shieldPadding);
    if (Math.hypot(this.x - nearestX, this.y - nearestY) <= this.radius) {
      this.destroyed = true;
      if (!player.isIceShieldActive()) {
        damagePlayer(1, "projectile");
      }
    }
    this.updateAnimation();
  }


  updateAnimation(){
    if (millis() - this.lastFrameUpdate >= 100) {
      this.frame = (this.frame + 1) % 8;
      this.lastFrameUpdate = millis();
    }
  }
  display() {
    if (this.destroyed || !this.image) return;
    push();
    imageMode(CENTER);
    image(this.image, this.x, this.y, 26, 26, this.frame * 26, 0, 26, 26);
    pop();
  }
}

class SlimeProjectile {
  constructor(x, y, player, image) {
    this.image = image;
    this.x = x;
    this.y = y;

    const angle = Math.atan2(player.y - y, player.x - x);

    this.vx = Math.cos(angle) * 4.25;
    this.vy = Math.sin(angle) * 4.25;
    this.frame = 0;
    this.lastFrameUpdate = millis();

    this.destroyed = false;
    this.radius = 10;
  }

  update(player) {

    if (this.destroyed) return;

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
    this.updateAnimation();
  }

  updateAnimation(){
    if (millis() - this.lastFrameUpdate >= 100) {
      this.frame = (this.frame + 1) % 4;
      this.lastFrameUpdate = millis();
    }
  }

  display() {
    if (this.destroyed || !this.image) return;

    push();
    imageMode(CENTER);
    image(this.image, this.x, this.y, 24, 24, this.frame * 24, 0, 24, 24);
    pop();
  }
}

class MageRat extends Enemy {
  constructor(image, projImage) {
    super({ type: "mage-rat", image, //frameWidth: 64, frameHeight: 64, frameCount: 21,
      size: 72, speed: 1.6, health: 5, experienceReward: 15 });
    this.hold = ["castRecoil"];
    this.action = "idle";
    this.projImage = projImage;
    this.prevAction = "";
    this.offsetX = 0;
    this.offsetY = 0;
    this.castProjectileCreated = false;
    this.nextAttackAt = 0;  
    this.preferredRangeMin = 245;
    this.preferredRangeMax = 365;
    this.attackRange = 600;
    this.projectiles = [];
    this.hitbox = { width: 42, height: 42 };

    this.animations = {
      idle: [0,1,2,3,4,5],
      moving:[15,16,17,18,19,20],
      cast:[6,7,8,9,10],
      castRecoil:[11,12,13,14]
    }
    this.durations = {
      idle: Array(6).fill(100),
      moving: Array(6).fill(80),
      cast: Array(5).fill(100),
      castRecoil: Array(4).fill(100)
    }
  }

  update(player) {
    this.updateKnockback();
    this.updatePoison();
    for (const projectile of this.projectiles) projectile.update(player);
    this.projectiles = this.projectiles.filter(projectile => !projectile.destroyed);
    if (this.isFrozen()) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distance = Math.hypot(dx, dy);

    for (const projectile of this.projectiles) projectile.update(player);

    this.projectiles = this.projectiles.filter(projectile => !projectile.destroyed);

    const curAction = this.action;

    switch (curAction){
      case "cast":
        this.updateCast(player);
        this.updateAnimation();
        this.tryContactDamage(player);
        return;
      case "castRecoil":
        
        if (this.currentFrame === this.animations.castRecoil.length - 1 && millis() - this.lastFrameUpdate >= this.durations.castRecoil[this.currentFrame]){
          this.action = "idle";
        } else {
          this.updateAnimation();
        }
        this.tryContactDamage(player);
        return;
    }
    this.moving = false;
    

    if (distance > this.preferredRangeMax) {
      this.move(dx / distance, dy / distance, this.speed);
      this.moving = true;
    } else if (distance < this.preferredRangeMin && distance > 0) {
      this.move(-dx / distance, -dy / distance, this.speed);
      this.moving = true;
    }


    if (dx !== 0) this.direction = dx < 0 ? -1 : 1;

    if (this.moving){
      this.action = "moving";
    } else {
      this.action = "idle";
    }

    if (distance <= this.attackRange && millis() >= this.nextAttackAt) {
      this.action = "cast";
      this.castProjectileCreated = false;
    }
    this.tryContactDamage(player);
    this.updateAnimation();
  }

  updateCast(player) {

    if (this.currentFrame === this.animations.cast.length - 1 && !this.castProjectileCreated){
      this.projectiles.push(new MageProjectile(this.x + (25 * this.direction), this.y +10, player, this.projImage));
      this.castProjectileCreated = true;

      this.action = "castRecoil";
      this.currentFrame = 0;
      this.prevAction = "cast";
      this.lastFrameUpdate = millis();
      this.nextAttackAt= millis() + 1100;
    }
  }

  getCurrentAnimation() {
    return {
      image: this.image,
      frameWidth: 64,
      frameHeight: 64,
      frame: this.frame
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
  constructor(image, lightningImage, reappearImage) {
    super({ type: "lightning-rat", image, frameWidth: 64, frameHeight: 64,
      frameCount: 12, size: 112, speed: 0, health: 30, experienceReward: 50 });
    this.animations = {
      idle: [0, 1, 2, 3, 4, 5],
      cast: [6, 7, 8, 9, 10],
      teleport: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
    };
    this.durations = {
      idle: Array(6).fill(100),
      cast: Array(5).fill(100),
      teleport: [100, 100, 100, 100, 50, 50, 50, 50, 50, 50]
    };
    this.hold = ["teleport"];
    this.hitbox = { width: 52, height: 48 };
    this.lightningImage = lightningImage;
    this.reappearImage = reappearImage;
    this.effects = [];
    this.lightningTargets = [];
    this.mode = "idle";
    this.modeEndsAt = 0;
    this.hidden = false;
    this.reappearing = false;
    this.hittable = true;
    this.nextAttackAt = millis() + 1400;
    this.nextTeleportAt = millis() + 6500;
  }

  setAnimationAction(action) {
    this.action = action;
    this.prevAction = action;
    this.currentFrame = 0;
    this.frame = this.animations[action][0];
    this.lastFrameUpdate = millis();
  }

  chooseLightningTargets(player) {
    const pattern = floor(random(3));
    if (pattern === 0) return [{ x: player.x, y: player.y }];
    if (pattern === 1) {
      return [
        { x: player.x, y: player.y },
        { x: player.x - 105, y: player.y },
        { x: player.x + 105, y: player.y },
        { x: player.x, y: player.y - 105 },
        { x: player.x, y: player.y + 105 }
      ].map(target => ({
        x: constrain(target.x, 75, width - 75),
        y: constrain(target.y, 75, height - 75)
      }));
    }
    return Array.from({ length: 3 }, () => ({
      x: random(90, width - 90),
      y: random(90, height - 90)
    }));
  }

  update(player) {
    this.effects = this.effects.filter(effect => {
      effect.update(player);
      if (effect.kind === "reappear") {
        // Ning2's nineteenth frame is the first frame where the rat is fully
        // back on screen. Enable damage and collision on that exact frame.
        this.hittable = effect.frame >= 18;
        this.reappearing = !effect.finished;
        if (effect.finished) this.hidden = false;
      }
      return !effect.finished;
    });

    if (this.mode === "casting") {
      if (millis() >= this.modeEndsAt) {
        for (const target of this.lightningTargets) {
          this.effects.push(new BossSpriteEffect(this.lightningImage, target.x, target.y, {
            kind: "lightning",
            durations: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80,
              80, 80, 45, 45, 60, 60, 60, 60, 60, 60, 80, 80],
            damageAt: 1120,
            damageRadius: 68,
            size: 132
          }));
        }
        this.lightningTargets = [];
        this.mode = "idle";
        this.setAnimationAction("idle");
        this.nextAttackAt = millis() + random(2200, 3000);
      } else {
        this.updateAnimation();
      }
      this.tryContactDamage(player);
      return;
    }

    if (this.mode === "vanishing") {
      this.updateAnimation();
      if (millis() >= this.modeEndsAt) {
        this.x = random(130, width - 130);
        this.y = random(130, height - 130);
        this.mode = "idle";
        this.hidden = true;
        this.reappearing = true;
        this.setAnimationAction("idle");
        this.effects.push(new BossSpriteEffect(this.reappearImage, this.x, this.y, {
          kind: "reappear",
          durations: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80,
            80, 80, 45, 45, 60, 60, 60, 60, 60, 60, 80, 80],
          size: this.size
        }));
        this.nextTeleportAt = millis() + random(6500, 8500);
        this.nextAttackAt = millis() + 2500;
      }
      this.tryContactDamage(player);
      return;
    }

    if (this.hidden || this.reappearing) return;
    if (millis() >= this.nextTeleportAt) {
      this.mode = "vanishing";
      this.hittable = false;
      this.setAnimationAction("teleport");
      this.modeEndsAt = millis() + this.durations.teleport.reduce((sum, duration) => sum + duration, 0);
      return;
    }
    if (millis() >= this.nextAttackAt) {
      this.mode = "casting";
      this.lightningTargets = this.chooseLightningTargets(player);
      this.setAnimationAction("cast");
      this.modeEndsAt = millis() + this.durations.cast.reduce((sum, duration) => sum + duration, 0);
      return;
    }
    this.updateAnimation();
    this.tryContactDamage(player);
  }

  display() {
    if (!this.hidden && !this.reappearing) super.display();
    for (const effect of this.effects) effect.display();
  }

  getHitbox() {
    if (!this.hittable) {
      return { left: this.x, right: this.x, top: this.y, bottom: this.y };
    }
    return super.getHitbox();
  }
}

class BossSpriteEffect {
  constructor(image, x, y, { kind, durations, damageAt = Infinity, damageRadius = 0, size }) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.durations = durations;
    this.totalDuration = durations.reduce((total, duration) => total + duration, 0);
    this.damageAt = damageAt;
    this.damageRadius = damageRadius;
    this.size = size;
    this.startedAt = millis();
    this.frame = 0;
    this.finished = false;
    this.damageApplied = false;
  }

  update(player) {
    const elapsed = millis() - this.startedAt;
    if (this.damageAt !== Infinity && !this.damageApplied && elapsed >= this.damageAt) {
      this.damageApplied = true;
      if (Math.hypot(player.x - this.x, player.y - this.y) <= this.damageRadius) damagePlayer(1);
    }

    if (elapsed >= this.totalDuration) {
      this.frame = this.durations.length - 1;
      this.finished = true;
      return;
    }

    let remaining = elapsed;
    this.frame = 0;
    while (this.frame < this.durations.length - 1 && remaining >= this.durations[this.frame]) {
      remaining -= this.durations[this.frame];
      this.frame++;
    }
  }

  display() {
    if (!this.image) return;
    push();
    imageMode(CENTER);
    image(this.image, this.x, this.y, this.size, this.size * 86 / 64,
      this.frame * 64, 0, 64, 86);
    pop();
  }
}

// Miniboss 2: leaps toward the player and briefly leaves a damaging slime
// patch at each landing point.
class GiantSlimeBoss extends Enemy {
  constructor(image, hazardImage) {
    // The source sheet is 18 frames wide, with 128x96 pixel frames.
    super({ type: "giant-slime", image, frameWidth: 128, frameHeight: 96,
      frameCount: 18, size: 164, speed: 0, health: 38, experienceReward: 60 });
    this.animations = {
      idle: [0, 1],
      rollStart: [0, 1, 2, 3],
      rolling: [4, 5, 6, 7, 4, 5],
      rollStop: [8, 9, 10, 11],
      windup: [0, 1],
      jump: [12, 13, 14, 15, 16, 17]
    };
    this.durations = {
      idle: [180, 180],
      rollStart: Array(4).fill(100),
      rolling: Array(6).fill(60),
      rollStop: Array(4).fill(60),
      windup: [180, 180],
      // Slightly slowed from the source timing, retaining the long landing frame.
      jump: [140, 140, 140, 500, 140, 140]
    };
    this.idleFrameRange = [0, 2];
    this.frameDuration = 180;
    this.hitbox = { width: 96, height: 75 };
    this.hazardImage = hazardImage;
    this.nextJumpAt = millis() + 900;
    this.hazards = [];
    this.jumpStartedAt = 0;
    this.jumpDuration = this.durations.jump.reduce((total, duration) => total + duration, 0);
    this.jumpFrom = null;
    this.jumpTo = null;
    this.jumpWindupUntil = 0;
    this.landingFlashUntil = 0;
    this.rollStartedAt = 0;
    this.rollStartDuration = 400;
    this.rollTravelDuration = 360;
    this.rollStopDuration = 240;
    this.jumpCount = 0;
    this.spawnedMinions = 0;
  }

  setAnimationAction(action) {
    this.action = action;
    this.prevAction = action;
    this.currentFrame = 0;
    this.frame = this.animations[action][0];
    this.lastFrameUpdate = millis();
  }

  update(player, room) {
    this.updatePoison();
    this.hazards = this.hazards.filter(hazard => hazard.expiresAt > millis());
    for (const hazard of this.hazards) {
      if (Math.hypot(player.x - hazard.x, player.y - hazard.y) < hazard.radius + 12 &&
          millis() - hazard.lastHitAt > 750) {
        hazard.lastHitAt = millis();
        damagePlayer(1);
      }
    }

    if (this.action === "windup") {
      this.updateAnimation();
      if (millis() >= this.jumpWindupUntil) {
        this.setAnimationAction("jump");
        this.jumpStartedAt = millis();
      }
      this.tryContactDamage(player);
      return;
    }

    if (["rollStart", "rolling", "rollStop"].includes(this.action)) {
      const elapsed = millis() - this.rollStartedAt;
      const rollDuration = this.rollStartDuration + this.rollTravelDuration + this.rollStopDuration;
      if (elapsed >= rollDuration) {
        this.setAnimationAction("idle");
        this.nextJumpAt = millis() + random(950, 1500);
        this.hazards.push({ x: this.x, y: this.y, radius: 48,
          expiresAt: millis() + 7000, lastHitAt: -Infinity });

        const minionLimit = 2 + (room?.floorNumber || 1);
        if (room && this.jumpCount % 2 === 0 && this.spawnedMinions < minionLimit) {
          const minion = new SlimeFrog(enemyImages.frog, enemyImages.frogSlime);
          minion.setPosition(
            constrain(this.x + random(-90, 90), 100, width - 100),
            constrain(this.y + random(-90, 90), 100, height - 100)
          );
          room.enemies.push(minion);
          this.spawnedMinions++;
        }
        this.tryContactDamage(player);
        return;
      }

      const stage = elapsed < this.rollStartDuration
        ? "rollStart"
        : elapsed < this.rollStartDuration + this.rollTravelDuration
          ? "rolling"
          : "rollStop";
      if (stage !== this.action) this.setAnimationAction(stage);
      if (elapsed >= this.rollStartDuration) {
        const travelProgress = constrain(
          (elapsed - this.rollStartDuration) / this.rollTravelDuration, 0, 1
        );
        this.x = this.jumpFrom.x + (this.jumpTo.x - this.jumpFrom.x) * travelProgress;
        this.y = this.jumpFrom.y + (this.jumpTo.y - this.jumpFrom.y) * travelProgress;
      }
      this.updateAnimation();
      this.tryContactDamage(player);
      return;
    }

    if (this.action === "jump") {
      const progress = constrain((millis() - this.jumpStartedAt) / this.jumpDuration, 0, 1);
      this.x = this.jumpFrom.x + (this.jumpTo.x - this.jumpFrom.x) * progress;
      this.y = this.jumpFrom.y + (this.jumpTo.y - this.jumpFrom.y) * progress;
      this.updateAnimation();

      if (progress >= 1) {
        this.setAnimationAction("idle");
        this.nextJumpAt = millis() + random(950, 1500);
        this.landingFlashUntil = millis() + 280;
        if (Math.hypot(player.x - this.x, player.y - this.y) < 105) damagePlayer(1);
      }
      this.tryContactDamage(player);
      return;
    }

    this.updateAnimation();
    if (millis() >= this.nextJumpAt) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const distance = Math.hypot(dx, dy) || 1;
      this.jumpFrom = { x: this.x, y: this.y };
      this.jumpIsSlam = random() < 0.35;
      if (this.jumpIsSlam) {
        this.jumpTo = {
          x: constrain(player.x, 110, width - 110),
          y: constrain(player.y, 110, height - 110)
        };
        this.setAnimationAction("windup");
        this.jumpWindupUntil = millis() + 500;
      } else {
        this.jumpIsSlam = false;
        const rollDistance = random(230, 310);
        this.jumpTo = {
          x: constrain(this.x + dx / distance * rollDistance, 110, width - 110),
          y: constrain(this.y + dy / distance * rollDistance, 110, height - 110)
        };
        this.setAnimationAction("rollStart");
        this.rollStartedAt = millis();
        this.jumpCount++;
      }
    }
    this.tryContactDamage(player);
  }

  getCurrentAnimation() {
    const animation = super.getCurrentAnimation();
    const progress = this.action === "jump"
      ? constrain((millis() - this.jumpStartedAt) / this.jumpDuration, 0, 1)
      : 0;
    const arc = Math.sin(progress * Math.PI);
    return {
      ...animation,
      offsetY: -100 * arc,
      drawWidth: this.size * (1 + arc * 0.35),
      drawHeight: this.size * 0.75 * (1 + arc * 0.35)
    };
  }

  display() {
    if (this.action === "windup") {
      push();
      noFill();
      stroke(255, 225, 90);
      strokeWeight(4);
      circle(this.jumpTo.x, this.jumpTo.y, 130);
      pop();
    }
    for (const hazard of this.hazards) {
      push();
      if (this.hazardImage) {
        imageMode(CENTER);
        tint(255, 180);
        image(this.hazardImage, hazard.x, hazard.y, hazard.radius * 2, hazard.radius);
      } else {
        noStroke();
        fill(81, 65, 194, 125);
        ellipse(hazard.x, hazard.y, hazard.radius * 2, hazard.radius);
      }
      pop();
    }
    if (millis() < this.landingFlashUntil) {
      push();
      noFill();
      stroke(255, 245, 175, 210);
      strokeWeight(6);
      circle(this.x, this.y, 120);
      pop();
    }
    super.display();
  }
}

class ShopCatBoss extends Enemy {
  constructor(images) {
    super({ type: "shop-cat", image: images.idle, frameWidth: 64, frameHeight: 74,
      size: 128, speed: 0, health: 110, experienceReward: 200 });
    this.images = images;
    this.hitbox = { width: 72, height: 78 };
    this.animation = { image: images.idle, frameWidth: 64, frameHeight: 74,
      frameCount: 1, sourceFrameCount: 1, frameDuration: 100 };
    this.frame = 0;
    this.animationStartedAt = millis();
    this.mode = "idle";
    this.modeEndsAt = 0;
    this.hidden = false;
    this.invulnerable = false;
    this.effects = [];
    this.nextActionAt = millis() + 900;
    this.nextTeleportAt = millis() + 7500;
  }

  playAnimation(image, frameCount, frameWidth, frameHeight, frameDuration = 100,
    sourceFrameCount = frameCount) {
    this.animation = { image, frameCount, sourceFrameCount, frameWidth, frameHeight, frameDuration };
    this.frame = 0;
    this.animationStartedAt = millis();
  }

  startCast(element) {
    const castAnimations = {
      ice: { image: this.images.castIce, frames: 8 },
      grass: { image: this.images.castGrass, frames: 7 },
      fire: { image: this.images.castFire, frames: 9 },
      lightning: { image: this.images.castLightning, frames: 10 }
    };
    const animation = castAnimations[element];
    this.mode = `cast-${element}`;
    this.playAnimation(animation.image, animation.frames, 64, 74);
    this.modeEndsAt = millis() + animation.frames * 100;
  }

  startTeleport() {
    this.mode = "vanishing";
    this.invulnerable = true;
    // The Aseprite group has seven frames; the exported strip has six, so
    // hold its final image for the seventh frame interval.
    this.playAnimation(this.images.vanish, 7, 64, 74, 100, 6);
    this.modeEndsAt = millis() + 700;
  }

  fireOrbAttack(player) {
    const angle = Math.atan2(player.y - this.y, player.x - this.x);
    for (let i = 0; i < 2; i++) {
      const spread = i === 0 ? -0.14 : 0.14;
      this.effects.push(new ShopCatFireball(this.images.smallFire, this.x, this.y,
        angle + spread, 2.1, 30, 3, millis() + i * 180));
    }
    this.effects.push(new ShopCatFireball(this.images.fireball, this.x, this.y,
      angle, 3.2, 56, 9, millis() + 520, 6, 3));
  }

  iceCubeAttack(player) {
    const angle = Math.atan2(player.y - this.y, player.x - this.x);
    for (const spread of [-0.24, 0, 0.24]) {
      this.effects.push(new ShopCatIceCube(this.images.iceCube, this.x, this.y, angle + spread, 3.4));
    }
  }

  grassVineAttack(player) {
    for (const offset of [-100, 0, 100]) {
      this.effects.push(new ShopCatVine(this.images.vine,
        constrain(player.x + offset, 75, width - 75),
        constrain(player.y, 95, height - 95)));
    }
  }

  update(player) {
    this.updatePoison();
    this.effects = this.effects.filter(effect => {
      effect.update(player);
      return !effect.finished;
    });

    if (this.mode === "vanishing") {
      this.frame = Math.min(Math.floor((millis() - this.animationStartedAt) /
        this.animation.frameDuration), this.animation.frameCount - 1);
      if (millis() >= this.modeEndsAt) {
        this.x = random(130, width - 130);
        this.y = random(130, height - 130);
        this.hidden = false;
        this.mode = "appearing";
        this.invulnerable = true;
        this.playAnimation(this.images.appear, 6, 64, 74);
        this.modeEndsAt = millis() + 600;
      }
      return;
    }

    if (this.mode === "appearing") {
      this.frame = Math.min(Math.floor((millis() - this.animationStartedAt) /
        this.animation.frameDuration), this.animation.frameCount - 1);
      if (millis() >= this.modeEndsAt) {
        this.hidden = false;
        this.invulnerable = false;
        this.mode = "idle";
        this.playAnimation(this.images.idle, 1, 64, 74);
        this.nextActionAt = millis() + 1200;
        this.nextTeleportAt = millis() + random(7000, 9000);
      }
      return;
    }

    if (this.mode.startsWith("cast-")) {
      this.frame = Math.min(Math.floor((millis() - this.animationStartedAt) /
        this.animation.frameDuration), this.animation.frameCount - 1);
      if (millis() >= this.modeEndsAt) {
        const element = this.mode.slice(5);
        if (element === "fire") this.fireOrbAttack(player);
        if (element === "ice") this.iceCubeAttack(player);
        if (element === "grass") this.grassVineAttack(player);
        if (element === "lightning") {
          this.effects.push(new ShopCatLightningStorm(this.images, player));
        }
        this.mode = "idle";
        this.playAnimation(this.images.idle, 1, 64, 74);
        this.nextActionAt = millis() + random(1500, 2200);
      }
      this.tryContactDamage(player);
      return;
    }

    this.frame = 0;
    if (millis() >= this.nextTeleportAt) {
      this.startTeleport();
      return;
    }
    if (millis() >= this.nextActionAt) {
      this.startCast(random(["ice", "grass", "fire", "lightning"]));
      return;
    }
    this.tryContactDamage(player);
  }

  getCurrentAnimation() {
    return {
      image: this.animation.image,
      frameWidth: this.animation.frameWidth,
      frameHeight: this.animation.frameHeight,
      frame: Math.min(this.frame, this.animation.sourceFrameCount - 1),
      drawWidth: this.size,
      drawHeight: this.size * 74 / 64
    };
  }

  display() {
    if (!this.hidden) super.display();
    for (const effect of this.effects) effect.display();
  }

  getHitbox() {
    if (this.hidden || this.invulnerable) {
      return { left: this.x, right: this.x, top: this.y, bottom: this.y };
    }
    return super.getHitbox();
  }
}

class ShopCatFireball {
  constructor(image, x, y, angle, speed, size, frameCount, startsAt,
    loopStartFrame = 0, loopFrameCount = frameCount) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.speed = speed;
    this.size = size;
    this.frameCount = frameCount;
    this.startsAt = startsAt;
    this.loopStartFrame = loopStartFrame;
    this.loopFrameCount = loopFrameCount;
    this.createdAt = millis();
    this.radius = size * 0.35;
    this.finished = false;
    this.hitPlayer = false;
  }

  update(player) {
    if (this.finished || millis() < this.startsAt) return;
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < -this.radius || this.x > width + this.radius ||
        this.y < -this.radius || this.y > height + this.radius) {
      this.finished = true;
      return;
    }
    const box = player.getHitbox();
    const nearestX = constrain(this.x, box.left, box.right);
    const nearestY = constrain(this.y, box.top, box.bottom);
    if (!this.hitPlayer && Math.hypot(this.x - nearestX, this.y - nearestY) < this.radius) {
      this.hitPlayer = true;
      this.finished = true;
      damagePlayer(1);
    }
  }

  display() {
    if (this.finished || millis() < this.startsAt) return;
    if (!this.image) return;
    const frame = this.loopStartFrame +
      Math.floor((millis() - this.startsAt) / 100) % this.loopFrameCount;
    push();
    imageMode(CENTER);
    image(this.image, this.x, this.y, this.size, this.size,
      frame * 32, 0, 32, 32);
    pop();
  }
}

class ShopCatIceCube {
  constructor(image, x, y, angle, speed) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.startedAt = millis();
    this.launchAt = this.startedAt + 400;
    this.finished = false;
    this.radius = 22;
  }

  update(player) {
    if (this.finished) return;
    if (millis() < this.launchAt) return;
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < this.radius || this.x > width - this.radius ||
        this.y < this.radius || this.y > height - this.radius) {
      this.finished = true;
      return;
    }
    const box = player.getHitbox();
    const nearestX = constrain(this.x, box.left, box.right);
    const nearestY = constrain(this.y, box.top, box.bottom);
    if (Math.hypot(this.x - nearestX, this.y - nearestY) < this.radius) {
      this.finished = true;
      damagePlayer(1);
    }
  }

  display() {
    if (this.finished) return;
    if (this.image) {
      const frame = millis() < this.launchAt
        ? Math.min(Math.floor((millis() - this.startedAt) / 100), 3)
        : 4 + (Math.floor((millis() - this.launchAt) / 100) % 2);
      push();
      imageMode(CENTER);
      image(this.image, this.x, this.y, 48, 48, frame * 32, 0, 32, 32);
      pop();
      return;
    }
    push();
    translate(this.x, this.y);
    noStroke();
    fill(205, 250, 255);
    quad(-20, -14, 0, -25, 20, -14, 0, -3);
    fill(100, 208, 245);
    quad(-20, -14, 0, -3, 0, 21, -20, 10);
    fill(50, 156, 219);
    quad(0, -3, 20, -14, 20, 10, 0, 21);
    pop();
  }
}

class ShopCatVine {
  constructor(image, x, y) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.startedAt = millis();
    this.finished = false;
    this.damageApplied = false;
  }

  update(player) {
    const elapsed = millis() - this.startedAt;
    const frame = Math.min(Math.floor(elapsed / 100), 15);
    if (frame >= 3 && !this.damageApplied) {
      this.damageApplied = true;
      if (Math.hypot(player.x - this.x, player.y - this.y) < 68) damagePlayer(1);
    }
    if (elapsed >= 1600) this.finished = true;
  }

  display() {
    if (this.finished) return;
    const elapsed = millis() - this.startedAt;
    const frame = Math.min(Math.floor(elapsed / 100), 15);
    if (!this.image) return;
    push();
    imageMode(CENTER);
    image(this.image, this.x, this.y - 76, 62, 264, frame * 22, 0, 22, 94);
    pop();
  }
}

class ShopCatLightningStorm {
  constructor(images, player) {
    this.images = images;
    this.x = player.x;
    this.y = player.y;
    this.startedAt = millis();
    this.finished = false;
    this.lastDamageAt = -Infinity;
    this.frames = [
      { image: images.lightningStart, count: 6, start: 0, duration: 80 },
      { image: images.lightningWait, count: 4, start: 6, duration: 80 }
    ];
    // Catning.aseprite timing for frames 11-31.
    this.attackDurations = [80, 80, 80, 80, 45, 45,
      60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 80, 80];
    // The storm tracks the player while spawning, then locks in place through
    // the idle-cloud warning frames so the player has time to escape.
    this.followDuration = 6 * 80;
    this.attackStartsAt = 10 * 80;
    this.strikeWindup = 220;
    this.damageRadius = 82;
    this.damageCooldown = 900;
    this.attackDuration = this.attackDurations.reduce((sum, duration) => sum + duration, 0);
    this.dieDuration = 5 * 80;
    this.totalDuration = 6 * 80 + 4 * 80 + this.attackDuration + this.dieDuration;
  }

  attackFrameAt(elapsed) {
    let remaining = elapsed;
    let frame = 0;
    while (frame < this.attackDurations.length - 1 && remaining >= this.attackDurations[frame]) {
      remaining -= this.attackDurations[frame++];
    }
    return frame;
  }

  update(player) {
    if (this.finished) return;
    const elapsed = millis() - this.startedAt;
    if (elapsed < this.followDuration) {
      this.x = player.x;
      this.y = player.y;
    }
    const attackElapsed = elapsed - this.attackStartsAt;
    if (attackElapsed >= this.strikeWindup && attackElapsed < this.attackDuration &&
        millis() - this.lastDamageAt >= this.damageCooldown &&
        Math.hypot(player.x - this.x, player.y - this.y) < this.damageRadius) {
      this.lastDamageAt = millis();
      damagePlayer(1);
    }
    if (elapsed >= this.totalDuration) this.finished = true;
  }

  display() {
    if (this.finished) return;
    const elapsed = millis() - this.startedAt;
    let image;
    let frame;
    if (elapsed < 6 * 80) {
      image = this.images.lightningStart;
      frame = Math.floor(elapsed / 80);
      const spawnFrame = Math.min(frame, 5);
      this.drawStrip(this.images.lightningSpawn, spawnFrame, this.x, this.y + 42);
    } else if (elapsed < this.attackStartsAt) {
      image = this.images.lightningWait;
      frame = Math.floor((elapsed - 6 * 80) / 80);
    } else if (elapsed < this.attackStartsAt + this.attackDuration) {
      const attackFrame = this.attackFrameAt(elapsed - this.attackStartsAt);
      image = this.images.lightningLoop;
      frame = attackFrame % 9;
    } else if (elapsed < this.totalDuration) {
      image = this.images.lightningDie;
      frame = Math.floor((elapsed - this.attackStartsAt - this.attackDuration) / 80);
    } else {
      this.finished = true;
      return;
    }
    this.drawStrip(image, frame, this.x, this.y);
  }

  drawStrip(sprite, frame, x, y) {
    if (!sprite) return;
    push();
    imageMode(CENTER);
    image(sprite, x, y, 150, 202, frame * 64, 0, 64, 86);
    pop();
  }
}

function createRandomEnemy(images) {
  const constructors = [
    () => new Bat(images.bat),
    () => new SlimeFrog(images.frog, images.frogSlime),
    () => new Snake(images.snake),
    () => new TackRat(images.tackRat, images.tackRatAttack),
    () => new MageRat(images.mageRat, images.mageOrb)
  ];
  return random(constructors)();
}
