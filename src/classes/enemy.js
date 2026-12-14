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
    this.x = constrain(this.x + dx * speed, 66, width - 66);
    this.y = constrain(this.y + dy * speed, 66, height - 66);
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
}

// Another thing is the the animation frames are not all the same, so like bat transition is 80

//For framerate, going above 100 is actually bad, 120 should be 80, 110 should be 90

//SO if you could, just like add a way for the framerates to change on aggro :)
class Bat extends Enemy {
  constructor(image) {
    super({ type: "bat", image, frameWidth: 32, frameHeight:32,
      size: 48, speed: 4.2, health: 2, experienceReward: 5, aggroRange: 220 });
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
    this.speed = 2.8;
    this.homingUntil = millis() + 1600;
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

    this.vx = Math.cos(angle) * 5;
    this.vy = Math.sin(angle) * 5;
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
  constructor(image) {
    super({ type: "lightning-rat", image, frameWidth: 64, frameHeight: 64,
      frameCount: 12, size: 112, speed: 0, health: 30, experienceReward: 50 });
    this.animations = { idle: Array.from({ length: 12 }, (_, frame) => frame) };
    this.durations = { idle: Array(12).fill(110) };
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
  constructor(image, hazardImage) {
    super({ type: "giant-slime", image, frameWidth: 128, frameHeight: 128,
      frameCount: 18, size: 164, speed: 0, health: 38, experienceReward: 60 });
    this.animations = { idle: [0, 1], jump: [2, 3, 4, 5, 6, 7, 8, 9] };
    this.durations = { idle: [180, 180], jump: Array(8).fill(55) };
    this.idleFrameRange = [0, 2];
    this.frameDuration = 180;
    this.hitbox = { width: 96, height: 75 };
    this.hazardImage = hazardImage;
    this.nextJumpAt = millis() + 900;
    this.hazards = [];
    this.jumpStartedAt = 0;
    this.jumpDuration = 500;
    this.jumpFrom = null;
    this.jumpTo = null;
    this.jumpCount = 0;
    this.spawnedMinions = 0;
  }

  update(player, room) {
    this.hazards = this.hazards.filter(hazard => hazard.expiresAt > millis());
    for (const hazard of this.hazards) {
      if (Math.hypot(player.x - hazard.x, player.y - hazard.y) < hazard.radius + 12 &&
          millis() - hazard.lastHitAt > 750) {
        hazard.lastHitAt = millis();
        damagePlayer(1);
      }
    }

    if (this.action === "jump") {
      const progress = constrain((millis() - this.jumpStartedAt) / this.jumpDuration, 0, 1);
      this.x = this.jumpFrom.x + (this.jumpTo.x - this.jumpFrom.x) * progress;
      this.y = this.jumpFrom.y + (this.jumpTo.y - this.jumpFrom.y) * progress;
      this.updateAnimation();

      if (progress >= 1) {
        this.action = "idle";
        this.hazards.push({ x: this.x, y: this.y, radius: 48,
          expiresAt: millis() + 7000, lastHitAt: -Infinity });
        this.nextJumpAt = millis() + random(950, 1500);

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
      }
      this.tryContactDamage(player);
      return;
    }

    this.updateAnimation();
    if (millis() >= this.nextJumpAt) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const distance = Math.hypot(dx, dy) || 1;
      const rollDistance = random(170, 260);
      this.jumpFrom = { x: this.x, y: this.y };
      this.jumpTo = {
        x: constrain(this.x + dx / distance * rollDistance, 110, width - 110),
        y: constrain(this.y + dy / distance * rollDistance, 110, height - 110)
      };
      this.jumpStartedAt = millis();
      this.action = "jump";
      this.jumpCount++;
    }
    this.tryContactDamage(player);
  }

  display() {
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
    super.display();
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
