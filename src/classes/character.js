
const PLAYER_SIZE = 96;
const PLAYER_SPEED = 5;
const DOOR_WIDTH = 180;

let element = "";
let advance = 0;
let itemAdvance = 0;
let healAdvance = 0;
// Collision dimensions are independent from the rendered sprite size.
const PLAYER_HITBOX_WIDTH = 42;
const PLAYER_HITBOX_HEIGHT = 34;
const PLAYER_HITBOX_OFFSET_Y = 10;
const PLAYER_MAX_HEALTH = 5;

class Character {
  constructor(fireImages, iceImages, grassImages, death, items, curItem, level) {
  
    this.level = level;
    this.castSlowdown = 0;
    this.curItem = curItem;
    this.items = items;
    //this.img = img;
    this.item = item;
    this.death = death;
    this.element = element;
    this.fireImages = fireImages;
    this.iceImages = iceImages;
    this.grassImages = grassImages;
    this.casting = false;
    this.x = 450;
    this.y = 450;
    this.cooldowns = [0,0,0,0,0];
    this.onCooldown = [0,0,0,0,0];
    this.potionCount = 2;
    this.size = PLAYER_SIZE;

    this.levelMultiplier = 1;
    this.dead = false;
    this.direction = 1;
    this.action = "idle";
    this.prevAction = "";
    //Desired framerate = 100 (10 fps)
    this.durations = [100];
    this.currentFrame = 0;
    this.lastframeUpdate = 0;
    this.casting = false;

    this.inventory = inventory;


    // variables specifically for the items
    this.itemInUse = false;
    this.currentItemFrame = 0;
    this.lastItemFrameUpdate = 0;
    this.currentHealFrame = 0;
    this.lastHealFrameUpdate = 0;
    this.itemDurations = [];
    this.itemSpawn = false;
    this.potionInUse = false;
    this.frisbeeActive = false;
    this.maceUsesLeft = 15;
    this.maceBroken = false;
    this.maceDamageAppliedThisSwing = false;
    this.shieldUsesLeft = 10;
    this.shieldBroken = false;


    // intentionally left blank
    this.spell1 = "";
    this.spell2 = "";
    this.spell3 = "";
    this.spell4 = "";
    this.spell5 = "";
    this.deathAni = "";
    this.setClassStats();
    this.setItemStats();

    this.hitbox = {
      width: PLAYER_HITBOX_WIDTH,
      height: PLAYER_HITBOX_HEIGHT,
      offsetX: 0,
      offsetY: PLAYER_HITBOX_OFFSET_Y
    };
    this.showHitbox = false;

    this.currentRoom = null;
    this.nextFloorRoom = null;
    this.visitedRooms = [];
    this.maxHealth = PLAYER_MAX_HEALTH;
    this.health = PLAYER_MAX_HEALTH;
    this.hitFlash = 0;
    this.lastDamageAt = -Infinity;

    this.hitEnemiesThisCast = new Map();
    this.hitEnemiesThisItem = new Set();

    this.projectiles = [];
    this.spellSpawnedThisCast = false;

    // Fire spell 5 pillars
    this.pillars = [];
    this.pendingPillars = [];

    // Ice spell 1 ice beam
    this.beams = [];

    // Grass spell 3 flower
    this.flowers = [];
  }
  // Updates current animation and direction of character
  update(){
    this.updateMovement();
    this.updateActions();
    this.fixDurations();
    this.fixItemDurations();
    this.updateSpells();
    this.updateItems();
  }
  
  // Displays character changes
  display(){
    push();
    imageMode(CENTER);
    translate(this.x, this.y);
    scale(this.direction, 1);
    if (millis() < this.hitFlash){
      tint(255,0,0);
    }
    this.playAnimation();
    this.playItems();
    
    this.playHealEffect();
    
    noTint();
    pop();

    for (const proj of this.projectiles) {
      proj.display(this.showHitbox);
    }

    for (const pillar of this.pillars) {
      pillar.display(this.showHitbox);
    }

    for (const beam of this.beams) {
      beam.display(this.showHitbox);
    }

    for (const flower of this.flowers) {
      flower.display(this.showHitbox);
    }

    //Shows the hitboxes of spells
    if (this.showHitbox) {

      if (this.isIceShieldActive()) {
        const hitbox = this.getHitbox();
        push();
        noFill();
        stroke(100, 220, 255);
        strokeWeight(3);
        rectMode(CORNERS);
        rect(hitbox.left - 6, hitbox.top - 6, hitbox.right + 6, hitbox.bottom + 6);
        pop();
        return;
      }

      const spellBox = this.getSpellHitbox();
      const isNonMeleeSpell =
      (this.element === "fire" && (this.action === "Spell1" || this.action === "Spell5")) ||
      (this.element === "ice" && (this.action === "Spell1" || this.action === "Spell2")) ||
      (this.element === "grass" && (this.action === "Spell3" || this.action === "Spell5"));

      if (spellBox && !isNonMeleeSpell) {
        push();
        noFill();
        stroke(255, 200, 0);
        strokeWeight(2);
        rectMode(CORNERS);
        rect(spellBox.left, spellBox.top, spellBox.right, spellBox.bottom);
        pop();
      }

      const itemBox = this.getItemHitbox();
      if (itemBox) {
        push();
        noFill();
        stroke(255, 140, 0);
        strokeWeight(2);
        rectMode(CORNERS);
        rect(itemBox.left, itemBox.top, itemBox.right, itemBox.bottom);
        pop();
      }
    }
  }
  

  
  fixItemDurations() {
    switch (this.curItem) {
      case "mace":
        this.itemDurations = Array(9).fill(60);
        break;
      case "sword":
        this.itemDurations = Array(5).fill(40);
        break;
      case "frisbee":
        this.itemDurations = [100];
        break;
      case "stick":
        this.itemDurations = Array(8).fill(80);
        break;
      case "shield":
        this.itemDurations = Array(5).fill(100);
        break;
    }
  }

  playItems(){
    if (!this.itemInUse || this.itemDurations.length === 0 || this.action === "death"){
      return;
    }


    //not fixed yet for items

  
      let itemDuration = this.itemDurations[this.currentItemFrame];

      if (millis() - this.lastItemFrameUpdate >= itemDuration) {
        if (this.currentItemFrame < this.itemDurations.length - 1) {
            this.currentItemFrame++;
          } else {
            this.itemInUse = false;
          }
          this.lastItemFrameUpdate = millis();
      }
    

    switch (this.curItem){
      case "mace":
        //118 121
        itemAdvance = this.currentItemFrame * 118;
        image(this.items[0], 6, 2.5, 177, 181.5, itemAdvance, 0 , 118, 121);
        break;
      case "sword":
        // 59 65
        itemAdvance = this.currentItemFrame * 59;
        image(this.items[1], 23.5, 2, 88.5, 97.5, itemAdvance, 0, 59, 65);
        break;
      case "shield":
        //
        itemAdvance = this.currentItemFrame * 28;
        image(this.items[2], -1.25, 1, 43.5, 97.5, itemAdvance, 0, 27.9, 65);
    }
  }




  fixDurations(){
    if (this.action != this.prevAction){
      this.currentFrame = 0;
      this.durations =[];

      switch (this.action) {
        case "death":
          this.durations = Array(12).fill(80);
          break;
        case "idle":
          this.durations = [100];
          break;
        case "motion":
          this.durations = Array(4).fill(100);
          break;
        case "Spell1":
          switch (this.element){
            case "fire":
              this.durations = Array(5).fill(80);
              break;
            case "ice":
              this.durations = Array(8).fill(70); //[80,80,800,90,500,90,80,80] //Array(8).fill(100);
              break;
            case "grass":
              this.durations = Array(11).fill(70);
              break;
          }
          break;
        case "Spell2":
          switch (this.element){
            case "fire":
              this.durations = [90,90,90,70,70,70,90,90,90,100,100,100,100];
              break;
            case "ice":
              this.durations = Array(15).fill(100);
              break;
            case "grass":
              this.durations = [100,100,100,100,100,80,80,80,80,80,80];
              break;
          }
          break;
        case "Spell3":
          switch (this.element){
            case "fire":
              this.durations = [100,100,100,80,80,80,80,80,80,80,80,80,80,80,80,80,80,80,80,80,80,80];
              break;
            case "ice":
              this.durations = Array(15).fill(80); // [100,100,100,80,80,80,80,100,600,10,10,100,80,80,80];
              break;
            case "grass":
              this.durations = Array(20).fill(80);
              break;
          }
          break;
        case "Spell4":
          switch (this.element){
            case "fire":
              this.durations = Array(8).fill(80);
              break;
            case "ice":
              this.durations = Array(9).fill(100);
              break;
            case "grass":
              this.durations = [100,100,100,100,60,60,60,100,100, 80,80,80,80,80,80,80,80, 80,80];
              break;
          }
          break;
        case "Spell5":
          switch (this.element){
            case "fire":
              this.durations = Array(17).fill(100);
              break;
            case "ice":
              this.durations = Array(9).fill(60);
              break;
            case "grass":
              this.durations = Array(12).fill(80);
              break;
          }
          break;
      }

      this.prevAction = this.action;
      this.lastframeUpdate = millis();
    }
  }

  playHealEffect(){
    if (!this.potionInUse || this.action === "death") return;
    let healDuration = 100;

      if (millis() - this.lastHealFrameUpdate >= healDuration) {
        if (this.currentHealFrame < 6) {
            this.currentHealFrame++;
            if (this.currentHealFrame == 2){
              this.health = Math.min(this.maxHealth, this.health + 4);
            }
          } else {
            this.potionInUse = false;
            
          }
          this.lastHealFrameUpdate = millis();
      }
      healAdvance = this.currentHealFrame * 36;
      image(this.items[5], 3, 1,54, this.size, healAdvance, 0, 36, 64);
  }
  //Animation Controller
  playAnimation(){
    
    if (this.durations.length === 0){
      return;
    }

    if (this.action === "death" && this.currentFrame >= this.durations.length - 1){
      this.currentFrame = this.durations.length - 1;
    } else {
      let duration = this.durations[this.currentFrame];
        
      if (millis() - this.lastframeUpdate >= duration) {
        this.currentFrame++;

        if (this.currentFrame >= this.durations.length){
          if (this.action.startsWith("Spell")){
            this.casting = false;
            this.action = "idle";
            this.currentFrame = 0;
          } else if (this.action === "death"){ 
            this.currentFrame = this.durations.length - 1;
          } else {
            this.currentFrame = 0;
          }
        }
      this.lastframeUpdate = millis();
      }
    }
  
    //if (this.he)
    

  // Switches Character display based on animation state for spells atm
    switch (this.action){
      case "death":
        advance = this.currentFrame * 91;
        image(this.deathAni, 41.5, 0, 136.5, 96, advance, 0 , 91, 64);
        break;
      case "idle":
        image(this.img, 0, 0, this.size, this.size, 0, 0, 64);
        break;
      case "motion":
        advance = this.currentFrame * 64;
        image(this.img, 0, 0,this.size, this.size, advance + 64, 0, 64, 64);

        break;
      case "Spell1":
        switch (this.element){
          case "fire":
            advance = this.currentFrame * 43;
            //      src      posx posy sizex       sizey, xloc,   y loc
            image(this.spell1, 11.25, .75, 64.5, 94.5, advance, 0, 43, 63);
            break;
          case "ice":
            advance = this.currentFrame * 54;
            image(this.spell1, 19.5, .75, 81, 94.5, advance, 0, 54, 63);
            break;
          case "grass":
            advance = this.currentFrame * 74;
            image(this.spell1, 34.5, .75, 111, 94.5, advance, 0, 74, 63);
            break;
        }
        break;
      case "Spell2":
        switch (this.element){
          case "fire":
            advance = this.currentFrame * 127;
            //      src      posx posy sizex       sizey, xloc,   y loc
            image(this.spell2, -.75, -3.75, 190.5, 190.5, advance, 0, 127, 127);
            break;
          case "ice":
            advance = this.currentFrame * 64;
            image(this.spell2, 27, .75,this.size, 94.5, advance, 0, 64);
            break;
          case "grass":
            advance = this.currentFrame * 107;
            image(this.spell2, 59.25, .75, 160.5, 94.5, advance, 0, 107, 63);
            break;
        }
        break;
      case "Spell3":
        switch (this.element){
          case "fire":
            advance = this.currentFrame * 120;
            image(this.spell3, 69, .75, 180, 94.5, advance, 0, 120, 63);
            break;
          case "ice":
            advance = this.currentFrame * 136;
            image(this.spell3, 81, .75, 204, 94.5, advance, 0, 136, 69);
            break;
          case "grass":
            advance = this.currentFrame * 86;
            image(this.spell3, 43.5, .75, 129, 94.5, advance, 0, 86, 63);
            break;
        }
        break;
      case "Spell4":
        switch (this.element){
          case "fire":
            advance = this.currentFrame * 152;
            image(this.spell4, 93, .75, 228, 94.5, advance, 0, 152, 63);
            break;
          case "ice":
            advance = this.currentFrame * 95;
            image(this.spell4, 50.25, -3.75, 142.5, 103.5, advance, 0, 95, 69);
            break;
          case "grass":
            advance = this.currentFrame * 78;
            image(this.spell4, 37.5, .75, 117, 94.5, advance, 0, 78, 63);
            break;
        }
        break;
      case "Spell5":
        switch (this.element){
          case "fire":
            advance = this.currentFrame * 39;
            image(this.spell5, 8.25, .75, 58.5, 94.5, advance, 0, 39, 63);
            break;
          case "ice":
            advance = this.currentFrame * 90;
            image(this.spell5, 46.5, -.75, 135, 115.5, advance, 0, 90, 77);
            break;
          case "grass":
            advance = this.currentFrame * 52;
            image(this.spell5, 18, .75, 78, 94.5, advance, 0, 52, 63);
            break;
        }

    }
  }
  // DO NOT DELETE THIS PLEASE
  keyReleased(){
    if (key === LEFT_ARROW && this.action == "motion"){
      this.action = "idle";
    }
    if (key === RIGHT_ARROW && this.action == "motion"){
      this.action = "idle";
    }
  }

  setItemStats(){
    
  }

  // Set's the player's stats to match their class (element)
  setClassStats() {
    this.element = element;
    switch (element) {
      case "fire":
        console.log("You are a fire mage!")
        this.img = this.fireImages[0];
        this.spell1 = this.fireImages[1];
        this.spell2 = this.fireImages[2];
        this.spell3 = this.fireImages[3];
        this.spell4 = this.fireImages[4];
        this.spell5 = this.fireImages[5];
        this.fireballImg = this.fireImages[6];
        this.firePillarImg = this.fireImages[7];
        this.deathAni = this.death[0];
        this.castSlowdown = .35;
        this.cooldowns = [0, 5000, 8000, 3000, 15000];
        break;
      case "ice":
        console.log("You are an ice mage!")
        this.img = this.iceImages[0];
        this.spell1 = this.iceImages[1];
        this.spell2 = this.iceImages[2];
        this.spell3 = this.iceImages[5];
        this.spell4 = this.iceImages[3];
        this.spell5 = this.iceImages[4];
        this.iceBeamImg = this.iceImages[6];
        this.iceBeamEnd = this.iceImages[7];
        this.deathAni = this.death[1];
        this.castSlowdown = .25;
        this.cooldowns = [0, 7000, 4000, 6000, 8000];
        break;
      case "grass":
        console.log("You are a grass mage!")
        this.img = this.grassImages[0];
        this.spell1 = this.grassImages[1];
        this.spell2 = this.grassImages[2];
        this.spell3 = this.grassImages[3];
        this.spell4 = this.grassImages[4];
        this.spell5 = this.grassImages[5];
        this.grassFlowerImg = this.grassImages[6];
        this.sapSeedImg = this.grassImages[7];
        this.deathAni = this.death[2];
        this.castSlowdown = .40;
        this.cooldowns = [0, 2000, 4000, 7000, 7000];
        break;
    }
  }

  // Set the player's current room
  setRoom(room) {
    this.currentRoom = room;
  }

  // Return the hitbox in canvas coordinates, centered on the player.
  getHitbox() {
    return {
      left: this.x + this.hitbox.offsetX - this.hitbox.width / 2,
      right: this.x + this.hitbox.offsetX + this.hitbox.width / 2,
      top: this.y + this.hitbox.offsetY - this.hitbox.height / 2,
      bottom: this.y + this.hitbox.offsetY + this.hitbox.height / 2
    };
  }

  // Reset the player to the starting room
  reset(startingRoom) {
    this.x = 450;
    this.y = 450;
    this.health = this.maxHealth;
    this.lastDamageAt = -Infinity;
    this.casting = false;
    this.action = "idle";
    this.dead = false;
    this.prevAction = "";
    this.currentRoom = startingRoom;
    this.projectiles = [];
    this.hitEnemiesThisCast.clear();
    this.hitEnemiesThisItem.clear();
    this.spellSpawnedThisCast = false;
    this.pillars = [];
    this.pendingPillars = [];
    this.beams = [];
    this.flowers = [];
    this.maceUsesLeft = 3;
    this.maceBroken = false;
    this.maceDamageAppliedThisSwing = false;
    this.shieldUsesLeft = 5;
    this.shieldBroken = false;
  }

  // Apply one point of damage. Returns true when this hit causes death.
  takeDamage(amount = 1, source = "contact") {
    if (this.isItemShieldActive()) {
      return false;
    }
    if (!Number.isFinite(amount) || amount <= 0) return false;

    // Ice shield can block damage
    if (source === "projectile" && this.isIceShieldActive()) {
      return false;
    }

    if (millis() - this.lastDamageAt < 700) return false;
    this.lastDamageAt = millis();
    this.health = Math.max(0, this.health - amount);
    this.hitFlash = millis() + 130;
    if (this.health <= 0){
      this.health = 0;
      this.dead = true;
      this.projectiles = [];
    }
    return this.health === 0;
  }


  //previously called tryEnterHatch
  gameProgress() {
    const room = this.currentRoom;
    if (!room?.nextFloorRoom || (room.enemies || []).some(enemy => enemy.health > 0)) return false;
    if (Math.hypot(this.x + this.hitbox.offsetX - width / 2,
      this.y + this.hitbox.offsetY - height / 2) > 82) return false;

    this.projectiles = [];
    this.nextFloorRoom = room.nextFloorRoom;
    saveGame(this.nextFloorRoom);
    //this.x = width / 2 - this.hitbox.offsetX;
    //this.y = 72 - this.hitbox.offsetY;
    changeState("shop");
    return true;
  }

  // Check whether the player can enter another room
  tryTransition(dungeon, direction) {
    // Keep exits locked until every living enemy in this room is defeated.
    if ((this.currentRoom.enemies || []).some(enemy => enemy.health > 0)) {
      return false;
    }

    let nextRoom = dungeon.getNeighbor(
      this.currentRoom,
      direction
    );

    // No connected room exists
    if (nextRoom === null) {
      return false;
    }

    // Check whether the player is aligned with the doorway
    let horizontalDoorRange = (DOOR_WIDTH - this.hitbox.width) / 2;
    let verticalDoorRange = (DOOR_WIDTH - this.hitbox.height) / 2;

    let aligned = false;

    if (direction === "left" || direction === "right") {
      aligned = Math.abs(this.y + this.hitbox.offsetY - height / 2) <= horizontalDoorRange;
    } else {
      aligned = Math.abs(this.x + this.hitbox.offsetX - width / 2) <= verticalDoorRange;
    }

    if (!aligned) {
      return false;
    }

    // Switch to the neighboring room
    this.projectiles = [];
    this.currentRoom = nextRoom;

    this.pillars = [];
    this.pendingPillars = [];

    this.beams = [];

    this.flowers = [];

    // Place the player just inside the opposite doorway
    switch (direction) {
      case "left":
        this.x = width - 35 - this.hitbox.offsetX - this.hitbox.width / 2;
        break;

      case "right":
        this.x = 35 - this.hitbox.offsetX + this.hitbox.width / 2;
        break;

      case "up":
        this.y = height - 52 - this.hitbox.offsetY - this.hitbox.height / 2;
        break;

      case "down":
        this.y = 35 - this.hitbox.offsetY + this.hitbox.height / 2;
        break;
    }

    return true;
  }

  // Player movement
  movement(dungeon) {
    let dx = 0;
    let dy = 0;
    
    if (this.dead){
      return;
    }
    
    //image(this.img, this.x, this.y, this.size, this.size, 0, 0, 64);
    // Get movement input
    if (keyIsDown(LEFT_ARROW)) {
      if (this.casting){
        dx -= this.castSlowdown;
      } else {
        dx--;
      }
    }

    if (keyIsDown(RIGHT_ARROW)) {
      if (this.casting){
        dx += this.castSlowdown;
      } else {
        dx++;
      }
    }

    if (keyIsDown(UP_ARROW)) {
      if (this.casting){
        dy -= this.castSlowdown;
      } else {
        dy--;
      }
    }

    if (keyIsDown(DOWN_ARROW)) {
      if (this.casting){
        dy += this.castSlowdown;
      } else {
        dy++;
      }
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }

    // Move horizontally if not in a wall
    if (!this.checkWalls(this.x + dx * PLAYER_SPEED, this.y)){
      this.x += dx * PLAYER_SPEED;
    }
    

    let bounds = this.getHitbox();

    if (bounds.left < 0) {
      if (!this.tryTransition(dungeon, "left")) {
        this.x -= bounds.left;
      }
    }

    bounds = this.getHitbox();
    if (bounds.right > width) {
      if (!this.tryTransition(dungeon, "right")) {
        this.x -= bounds.right - width;
      }
    }

    // Move vertically if not in a wall
    if (!this.checkWalls(this.x, this.y + dy * PLAYER_SPEED)){
      this.y += dy * PLAYER_SPEED;
    }
    

    bounds = this.getHitbox();
    if (bounds.top < 0) {
      if (!this.tryTransition(dungeon, "up")) {
        this.y -= bounds.top;
      }
    }

    bounds = this.getHitbox();
    if (bounds.bottom > height) {
      if (!this.tryTransition(dungeon, "down")) {
        this.y -= bounds.bottom - height;
      }
    }

    

    if (this.showHitbox) {
      const hitbox = this.getHitbox();
      push();
      noFill();
      stroke(0, 255, 0);
      strokeWeight(2);
      rectMode(CORNERS);
      rect(hitbox.left, hitbox.top, hitbox.right, hitbox.bottom);
      pop();
    }

    // Display current room information (debugging)
    fill(255);
    noStroke();
    textAlign(LEFT, TOP);
    textSize(16);

    if (this.currentRoom !== null) {
      /*text(
        "Room: " + this.currentRoom.type,
        15,
        15
      );

      text(
        "Coordinates: " +
        this.currentRoom.x + ", " +
        this.currentRoom.y,
        15,
        35
      );*/
    }
    
  }
  // helper methods for update

  //movement helper
  updateMovement(){
    if (this.casting === true || this.dead === true || this.itemInUse === true || this.potionInUse === true){
      return;
    }
    if (keyIsDown(LEFT_ARROW) && (this.action == "motion" || this.action == "idle")){
      this.action = "motion";
      this.direction = -1;
    } else if (keyIsDown(RIGHT_ARROW) && (this.action == "motion" || this.action == "idle")){
      this.action = "motion";
      this.direction = 1;
    } else if ((keyIsDown(UP_ARROW) || keyIsDown(DOWN_ARROW)) && (this.action == "motion" || this.action == "idle")){
      this.action = "motion";
    }
    if (!keyIsPressed){
      this.action = "idle";
    }
  }

  updateActions(){
    if (this.dead){
      this.action = "death";
      return;
    }

    //heal
    if (keyIsDown(54) && !this.potionInUse && this.potionCount > 0 /*&& this.health < this.maxHealth*/){
      this.potionInUse = true;
      this.currentHealFrame = 0;
      this.lastHealFrameUpdate = millis();
      this.potionCount--;
    }
    //item
    if (keyIsDown(55) && !this.itemInUse && this.curItem !== ""){
      if ((this.curItem === "mace" && this.maceBroken) || (this.curItem === "shield" && this.shieldBroken)) {
        return;
      }
      this.itemInUse = true;
      this.currentItemFrame = 0;
      this.lastItemFrameUpdate = millis();
      this.itemSpawn = false;
      this.hitEnemiesThisItem.clear();

      if (this.curItem === "mace") {
        this.maceDamageAppliedThisSwing = false;
        this.maceUsesLeft--;
        if (this.maceUsesLeft <= 0) {
          this.maceUsesLeft = 0;
          this.maceBroken = true;
        }
      } else if (this.curItem === "shield") {
        this.shieldUsesLeft--;
        if (this.shieldUsesLeft <= 0) {
          this.shieldUsesLeft = 0;
          this.shieldBroken = true;
        }
      }
    }

    if (this.casting === true){
      return;
    }
    if (keyIsDown(49) && millis() - this.onCooldown[0] >= this.cooldowns[0]){ // 1 key
      this.action = "Spell1";
      this.casting = true;
      playGameSfx(spellSfx);
      this.hitEnemiesThisCast.clear();
      this.spellSpawnedThisCast = false;
      this.onCooldown[0] = millis();
    }
    if (keyIsDown(50) && millis() - this.onCooldown[1] >= this.cooldowns[1] && this.level >= 3){ // 2 key
      this.action = "Spell2";
      this.casting = true;
      playGameSfx(spellSfx);
      this.hitEnemiesThisCast.clear();
      this.spellSpawnedThisCast = false;
      this.onCooldown[1] = millis();
    }
    if (keyIsDown(51) && millis() - this.onCooldown[2] >= this.cooldowns[2] && this.level >= 5){ // 3 key
      this.action = "Spell3";
      this.casting = true;
      playGameSfx(spellSfx);
      this.hitEnemiesThisCast.clear();
      this.spellSpawnedThisCast = false;
      this.onCooldown[2] = millis();
    }
    if (keyIsDown(52) && millis() - this.onCooldown[3] >= this.cooldowns[3] && this.level >= 7){ // 4 key
      this.action = "Spell4";
      this.casting = true;
      playGameSfx(spellSfx);
      this.hitEnemiesThisCast.clear();
      this.spellSpawnedThisCast = false;
      this.onCooldown[3] = millis();
    }
    if (keyIsDown(53) && millis() - this.onCooldown[4] >= this.cooldowns[4] && this.level >= 9){ // 5 key
      this.action = "Spell5";
      this.casting = true;
      playGameSfx(spellSfx);
      this.hitEnemiesThisCast.clear();
      this.spellSpawnedThisCast = false;
      this.onCooldown[4] = millis();
    }
    
  }

  getSpellHitbox() {

    const isNonMeleeSpell =
      (this.element === "fire" && (this.action === "Spell1" || this.action === "Spell5")) ||
      (this.element === "ice" && (this.action === "Spell1" || this.action === "Spell2")) ||
      (this.element === "grass" && (this.action === "Spell3" || this.action === "Spell5"));

    if (isNonMeleeSpell) {
      return;
    }

    if (!this.casting || !this.action.startsWith("Spell")) return null;

    const spellData = {
      fire: {
        Spell1: [11.25, 0.75, 64.5, 94.5, 1, 3],
        Spell2: [-0.75, -3.75, 190.5, 190.5, 8, 10],
        Spell3: [69, 0.75, 180, 94.5, 4, 18],
        Spell4: [93, 0.75, 228, 94.5, 2, 6],
        Spell5: [8.25, 0.75, 58.5, 94.5, 4, 14]
      },
      ice: {
        Spell1: [19.5, 0.75, 81, 94.5, 2, 6],
        Spell2: [27, 0.75, this.size, 94.5, 3, 12],
        Spell3: [81, 0.75, 204, 94.5, 3, 12],
        Spell4: [50.25 + 35, -3.75, 142.5 - 30, 103.5 + 20, 2, 7],
        Spell5: [46.5, -0.75, 135, 115.5, 2, 7]
      },
      grass: {
        Spell1: [50, 0.75, 111 - 25, 94.5, 2, 8],
        Spell2: [59.25 + 30, 5.75, 160.5 - 40, 94.5-25, 5, 9],
        Spell3: [43.5, 0.75, 129, 94.5, 4, 16],
        Spell4: [37.5+30, 0.75, 117-40, 94.5, 9, 17],
        Spell5: [18, 0.75, 78, 94.5, 3, 9]
      }
    }

    const config = spellData[this.element]?.[this.action];
    if (!config) return null;

    const [offsetX, offsetY, w, h, startFrame, endFrame] = config;

    if (this.currentFrame < startFrame || this.currentFrame > endFrame) {
      return null;
    }

    const centerX = this.x + offsetX * this.direction;
    const centerY = this.y + offsetY;

    return {
      left: centerX - w / 2,
      right: centerX + w / 2,
      top: centerY - h / 2,
      bottom: centerY + h / 2
    };
  }

  getItemHitbox() {
    if (!this.itemInUse || this.dead) return null;

    if (this.curItem === "mace") {
      if (this.currentItemFrame < 2 || this.currentItemFrame > 6) {
        return null;
      }

      const radius = 92; // Radial reach around the player
      return {
        left: this.x - radius,
        right: this.x + radius,
        top: this.y - radius,
        bottom: this.y + radius
      };
    }

    if (this.curItem !== "sword") return null;

    if (this.currentItemFrame < 1 || this.currentItemFrame > 3) {
      return null;
    }

    const offsetX = 23.5;
    const offsetY = 2;
    const w = 88.5;
    const h = 97.5;

    const centerX = this.x + offsetX * this.direction;
    const centerY = this.y + offsetY;

    return {
      left: centerX - w / 2,
      right: centerX + w / 2,
      top: centerY - h / 2,
      bottom: centerY + h / 2
    };
  }

  getSpellDamage() {
    switch (this.action) {
      case "Spell1": return 1;
      case "Spell2": return 2;
      case "Spell3": return 2;
      case "Spell4": return 3;
      case "Spell5": return 3;
      default: return 1;
    }
  }


  updateItems(){
    if (!this.itemInUse || this.dead){
      return;
    }

    const itemHitbox = this.getItemHitbox();
    if (itemHitbox && this.currentRoom) {
      const isMace = this.curItem === "mace";
      const itemDamage = isMace ? 2.5 * this.levelMultiplier : 1.5 * this.levelMultiplier;
      const maceRadius = 92;
      
      for (const enemy of this.currentRoom.enemies || []) {
        if (enemy.health <= 0 || this.hitEnemiesThisCast.has(enemy)) continue;

        const enemyBox = enemy.getHitbox();
        const overlaps =
          itemHitbox.left < enemyBox.right &&
          itemHitbox.right > enemyBox.left &&
          itemHitbox.top < enemyBox.bottom &&
          itemHitbox.bottom > enemyBox.top;

        if (!overlaps) continue;

        if (isMace) {
          const nearestX = constrain(this.x, enemyBox.left, enemyBox.right);
          const nearestY = constrain(this.y, enemyBox.top, enemyBox.bottom);
          if (Math.hypot(this.x - nearestX, this.y - nearestY) > maceRadius) {
            continue;
          }
          enemy.applyKnockback(this.x, this.y, 110);
        }

        enemy.takeDamage(itemDamage);
        this.hitEnemiesThisItem.add(enemy);
      }
    }

    if (this.curItem === "stick" && !this.itemSpawn){
      this.itemSpawn = true;
      this.projectiles.push(new Projectile({
        x:this.x + 10 * this.direction, y: this.y, 
        direction: this.direction, 
        speed: 15,
        damage: .5 * this.levelMultiplier,
        radius:10,
        img: this.items[3],
        frameCount:8,
        frameDuration:80,
        pierce: true
      }))
      console.log("Stick spawned:", this.projectiles[this.projectiles.length - 1]);
    }
    if (this.curItem === "frisbee" && !this.itemSpawn && !this.frisbeeActive){
      this.itemSpawn = true;
      this.frisbeeActive = true;

      this.projectiles.push(new Projectile({
        x:this.x + 10 * this.direction, y: this.y, 
        direction: this.direction, 
        speed: 9,
        damage: .75 * this.levelMultiplier,
        radius:12,
        img: this.items[4],
        frameCount:1,
        frameDuration:80,
        type: "frisbee"
      }))
    }

  }

  updateSpells() {
    // Spawn Fire Spell 1 projectile once during the release frame
    if (this.dead){
      return;
    }
    if (
      this.casting &&
      this.element === "fire" &&
      this.action === "Spell1" &&
      this.currentFrame === 2 &&
      !this.spellSpawnedThisCast
    ) {
      this.spellSpawnedThisCast = true;
      this.projectiles.push(
        new Projectile({
          x: this.x + 15 * this.direction,
          y: this.y + 4,
          direction: this.direction,
          speed: 11,
          damage: 1 * this.levelMultiplier,
          radius: 16,
          img: this.fireballImg,
          frameCount: 5,
          frameDuration: 70,
        })
      );
    }

    // Queue 4-7 fire pillars along a path on Fire Spell 5 release frame
    if (
      this.casting &&
      this.element === "fire" &&
      this.action === "Spell5" &&
      this.currentFrame === 4 &&
      !this.spellSpawnedThisCast
    ) {
      this.spellSpawnedThisCast = true;
      const count = floor(random(4, 8));
      const spacing = 60;
      const spawnInterval = 110;
      const waveAmplitude = random(-10, 10);

      for (let i = 0; i < count; i++) {
        const px = constrain(
          this.x + this.direction * (55 + i * spacing),
          66,
          width - 66
        );
        const py = constrain(
          this.y + Math.sin(i * 0.9) * waveAmplitude,
          80,
          height - 80
        );

        this.pendingPillars.push({
          x: px,
          y: py,
          spawnAt: millis() + i * spawnInterval
        });
      }
    }

    // Spawn queued pillars sequentially as their timers arrive
    for (let i = this.pendingPillars.length - 1; i >= 0; i--) {
      const next = this.pendingPillars[i];
      if (millis() >= next.spawnAt) {
        this.pillars.push(
          new FirePillar({
            x: next.x,
            y: next.y,
            img: this.firePillarImg,
            damage: 2 * this.levelMultiplier,
            frameCount: 9,
            frameDuration: 75
          })
        );
        this.pendingPillars.splice(i, 1);
      }
    }

    // Spawn Ice Spell 1 beam once during the release frame
    if (
      this.casting &&
      this.element === "ice" &&
      this.action === "Spell1" &&
      this.currentFrame === 2 &&
      !this.spellSpawnedThisCast
    ) {
      this.spellSpawnedThisCast = true;
      this.beams.push(
        new IceBeam({
          startX: this.x + 20 * this.direction,
          y: this.y + 2,
          direction: this.direction,
          img: this.iceBeamImg,
          endImg: this.iceBeamEnd,
          damage: 1 * this.levelMultiplier,
          beamHeight: 26,
          duration: 350,
          frameCount: 5, // Change if Ice 1_1.png is a multi-frame sprite sheet
          frameDuration:70
        })
      );
    }

    // Spawn Grass Spell 3 healing flower once during the cast
    if (
      this.casting &&
      this.element === "grass" &&
      this.action === "Spell3" &&
      this.currentFrame === 13 &&
      !this.spellSpawnedThisCast
    ) {
      this.spellSpawnedThisCast = true;
      const flowerX = constrain(this.x + 85 * this.direction, 75, width - 75);
      const flowerY = constrain(this.y - 1, 75, height - 75);

      this.flowers.push(
        new HealingFlower({
          x: flowerX,
          y: flowerY,
          img: this.grassFlowerImg,
          healAmount: 1,
          radius: 24,
          frameCount: 11,
          frameDuration: 100
        })
      );
    }

    if (
      this.casting &&
      this.element === "grass" &&
      this.action === "Spell5" &&
      this.currentFrame === 5 &&
      !this.spellSpawnedThisCast
    ) {
      this.spellSpawnedThisCast = true;
      this.projectiles.push(
        new Projectile({
          x: this.x + 18 * this.direction,
          y: this.y + 4,
          direction: this.direction,
          speed: 10,
          damage: 1 * this.levelMultiplier,
          radius: 14,
          img: this.sapSeedImg,
          frameCount: 1, 
          frameDuration: 70,
          onHit: (enemy) => {
            enemy.applyPoison(3500, 1, 1000); // 1 poison damage per second for 3.5s (3 ticks)
          }
        })
      );
    }
    
    const enemies = this.currentRoom?.enemies || [];

    // Update active healing flowers
    for (const flower of this.flowers) {
      flower.update(enemies, this);
    }
    this.flowers = this.flowers.filter(flower => flower.active);

    // Update active beams
    for (const beam of this.beams) {
      beam.update(enemies, this.x, this.y);
    }
    this.beams = this.beams.filter(beam => beam.active);

    // Update active projectiles
    for (const proj of this.projectiles) {
      proj.update(enemies, this);
    }
    for (const proj of this.projectiles){
      if (proj.type === "frisbee" && !proj.active){
        this.frisbeeActive = false;
      }
    }
    this.projectiles = this.projectiles.filter(proj => proj.active);

    // Update active fire pillars
    for (const pillar of this.pillars) {
      pillar.update(enemies);
    }
    this.pillars = this.pillars.filter(pillar => pillar.active);

    // Skip stationary melee hitbox for projectile and pillar spells
    const isNonMeleeSpell =
      (this.element === "fire" && (this.action === "Spell1" || this.action === "Spell5")) ||
      (this.element === "ice" && (this.action === "Spell1" || this.action === "Spell2")) ||
      (this.element === "grass" && (this.action === "Spell3" || this.action === "Spell5"));

    if (isNonMeleeSpell) {
      return;
    }

    const spellHitbox = this.getSpellHitbox();
    if (!spellHitbox || !this.currentRoom) return;

    const isIceFreezeSpell = this.element === "ice" && this.action === "Spell4";
    const isIceKnockbackSlowSpell = this.element === "ice" && this.action === "Spell5";
    const isGrassLifestealSpell = this.element === "grass" && this.action === "Spell2";
    const isGrassKnockbackSpell = this.element === "grass" && this.action === "Spell4";
    const isFireTickSpell = this.element === "fire" && this.action === "Spell3";

    const damage = this.getSpellDamage() * this.levelMultiplier;
    const now = millis();

    for (const enemy of enemies) {
      if (enemy.health <= 0) continue;

      const enemyBox = enemy.getHitbox();
      const overlaps =
        spellHitbox.left < enemyBox.right &&
        spellHitbox.right > enemyBox.left &&
        spellHitbox.top < enemyBox.bottom &&
        spellHitbox.bottom > enemyBox.top;

      
      if (!overlaps) {
        if (isFireTickSpell) {
          this.hitEnemiesThisCast.delete(enemy);
        }
        continue;
      }

      if (isFireTickSpell) {
        const nextTickAt = this.hitEnemiesThisCast.get(enemy) ?? 0;
        if (now >= nextTickAt) {
          enemy.takeDamage(0.55 * this.levelMultiplier); 
          this.hitEnemiesThisCast.set(enemy, now + 200); 
        }
        continue;
      }

      if (this.hitEnemiesThisCast.has(enemy)) continue;

      if (isIceFreezeSpell) {
        enemy.freeze(2500);
      } else if (isGrassKnockbackSpell) {
        enemy.applyKnockback(this.x, this.y, 175);
      } else {
        enemy.takeDamage(damage);
        if (isIceKnockbackSlowSpell) {
          enemy.applyKnockback(this.x, this.y, 70);
          enemy.applySlow(3000, 0.45);
        }
        if (isGrassLifestealSpell) {
          this.heal(1);
        }
      }
      this.hitEnemiesThisCast.set(enemy, Infinity);
    }
  }

  isIceShieldActive() {
    return (
      this.casting &&
      this.element === "ice" &&
      this.action === "Spell2" &&
      this.currentFrame >= 2 &&
      this.currentFrame <= 13
    );
  }

  heal(amount = 1) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    this.health = Math.min(this.maxHealth, this.health + amount);
  }



  checkWalls(x, y) {
    const box = this.getHitbox();
    const dx = x-this.x;
    const dy = y - this.y;
  
    box.left += dx;
    box.right +=dx;
    box.top += dy;
    box.bottom +=dy;

    for (const wall of room.wallHitboxes){
      if (box.left < wall.x + wall.w && box.right > wall.x && box.top < wall.y + wall.h && box.bottom > wall.y){
        return true;
      }
    }
    return false;
  }
  isItemShieldActive() {
    return (
      !this.dead &&
      this.itemInUse &&
      this.curItem === "shield" &&
      this.currentItemFrame >= 0 &&
      this.currentItemFrame <= 4
    );
  }
}

