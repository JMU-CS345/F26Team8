
let dungeon;
let room;
let roomImg;
let character;
let charImg;
let fireImg;
let iceImg;
let death = [];
let deathTime = 0;
let deathTrans;
let transition;
let grassImg;
let mages = [];
let fireSpells = [];
let classSelection;
let isSelectingClass = true;
let roomData;
let titleScreen;
let gameState = "title";
let enemyImages;
let bossImages;
let gold = 0;
let experience = 0;
let playerLevel = 1;

function preload() {
  roomImg = loadImage("src/assets/Room2.png")
  charImg = loadImage("src/assets/character.png");
  roomData = loadJSON("src/rooms.json");

  fireImg = loadImage("src/assets/Fire/Fire.png");
  iceImg = loadImage("src/assets/Ice/Ice.png");
  grassImg = loadImage("src/assets/Grass/Grass.png");

  fireImages = [
    loadImage("src/assets/Fire/Mage2.png"),
    loadImage("src/assets/Fire/F1.png"),
    loadImage("src/assets/Fire/F2.png"),
    loadImage("src/assets/Fire/F3.png"),
    loadImage("src/assets/Fire/F4.png"),
    loadImage("src/assets/Fire/F5.png"),
    loadImage("src/assets/Fire/Fire 1_1.png"),
    
  ];
  iceImages = [
    loadImage("src/assets/Ice/Mage1.png"),
    loadImage("src/assets/Ice/I1.png"),
    loadImage("src/assets/Ice/I2.png"),
    loadImage("src/assets/Ice/I3.png"),
    loadImage("src/assets/Ice/I4.png"),
    loadImage("src/assets/Ice/I5.png"),
    
  ];
  grassImages = [
    loadImage("src/assets/Grass/Mage3.png"),
    loadImage("src/assets/Grass/G1.png"),
    loadImage("src/assets/Grass/G2.png"),
    loadImage("src/assets/Grass/G3.png"),
    loadImage("src/assets/Grass/G4.png"),
    loadImage("src/assets/Grass/G5.png"),
    
  ];

  death = [
    loadImage("src/assets/Fire/die.png"),
    loadImage("src/assets/Ice/die.png"),
    loadImage("src/assets/Grass/die.png")
  ];

  enemyImages = {
    bat: loadImage("src/assets/Enemies/Bat.png"),
    frog: loadImage("src/assets/Enemies/Frogob.png"),
    snake: loadImage("src/assets/Enemies/Snake.png"),
    tackRat: loadImage("src/assets/Enemies/TackRat.png"),
    tackRatAttack: loadImage("src/assets/Enemies/TackRat_attack.png"),
    mageRat: loadImage("src/assets/Enemies/MageRat.png"),
    frogSlime: loadImage("src/assets/Enemies/slimeball.png"),
    mageOrb: loadImage("src/assets/Enemies/RatOrb.png")
  };
  bossImages = {
    lightningRat: loadImage("src/assets/Bosses/BossRat.png"),
    giantSlime: loadImage("src/assets/Bosses/BOSS_Slime.png"),
    mageRat: loadImage("src/assets/Enemies/MageRat.png"),
    frogSlime: enemyImages.frogSlime,
    mageOrb: enemyImages.mageOrb,
  }; 

  deathTrans = loadImage("src/assets/deathTrans.png");
  
}
console.log(typeof TitleScreen);

function setup() {
  createCanvas(960, 640); //width, height



  console.log("Before title");
  titleScreen = new TitleScreen();
  console.log("After title", titleScreen);



  // Generate the dungeon



  dungeon = new Dungeon();
  dungeon.generateDungeon();
  console.log("temptrans:", typeof temptrans);
  console.log("deathTrans:", deathTrans);
  transition = new TempTrans(deathTrans);
  // Create the room background renderer
  room = new Room(roomImg, roomData);

  // Create the player
  character = new Character(fireImages, iceImages, grassImages, death);

  // Character class selection
  classSelection = new ClassSelection();

  // Start in the starting room
  character.setRoom(dungeon.rooms[0]);
  spawnEnemies();
  frameRate(60);

  introMusic = new Audio("src/assets/Audio/Intro.mp3");
  introMusic.loop = true;

  noSmooth(); // keep this last please
  pixelDensity(2);
  
}

function draw() {
  if (gameState == "title"){
    //background(255);
    titleScreen.drawTitleScreen();
    return;
  }

  if (character.dead) {
    background(0);
    character.update();
    character.display();
  } else {
    background(35);

  cursor("src/assets/Cursor.png");
  //room.loadRoom();
  room.loadRoom(character.currentRoom, hasLivingEnemies(character.currentRoom));

  
  if (!isSelectingClass){
    character.movement(dungeon);
    character.update();
    updateCurrentRoomEnemies();
    updateCurrentRoomGold();
    displayCurrentRoomGold();
    displayCurrentRoomEnemies();


    character.display();
    drawHealth();
    drawGoldCounter();
    drawExperienceBar();
  }
  
  if (isSelectingClass || !classSelection.finished) {
    classSelection.remove = !isSelectingClass;
    classSelection.draw();
  }
  }
  

  /*if (character.dead){

  }*/

  if (character.dead && character.action === "death" && character.currentFrame === character.durations.length - 1 && transition.transition === ""){
    if (millis() - deathTime >= transition.deathdelay)
    transition.start("death");
  }
  // Draw temporary doorway indicators
  room.drawDoors(character.currentRoom, hasLivingEnemies(character.currentRoom));
  drawFloorLabel();

  if(!character.dead){
    room.drawDoors(character.currentRoom, hasLivingEnemies(character.currentRoom));
  }
  

  if (transition.transition !== ""){
    transition.update();
    if (transition.restarted){
      restartRun();
      transition.restarted = false;
    }
    if (transition.finished){
      transition.reset();
    }
  }
  
}

// Give every generated room one randomly selected enemy, placed on its open floor.
function spawnEnemies() {
  for (const roomGen of dungeon.rooms) {
    if (roomGen === dungeon.rooms[0]) {
      roomGen.enemies = [];
      roomGen.goldPickups = [];
      continue;
    }
    roomGen.goldPickups = [];
    if (roomGen.type === "boss") {
      if (roomGen.bossType === "horde") {
        const hordeType = random(["rats", "creepy-crawlies", "slime-packed"]);
        const hordeSize = hordeType === "creepy-crawlies" ? 15 : hordeType === "slime-packed" ? 12 : 10;
        roomGen.enemies = Array.from({ length: hordeSize }, () => {
          let enemy;
          if (hordeType === "rats") {
            enemy = random([
              () => new MageRat(enemyImages.mageRat, enemyImages.mageOrb),
              () => new TackRat(enemyImages.tackRat, enemyImages.tackRatAttack)
            ])();
          } else if (hordeType === "creepy-crawlies") {
            enemy = random([() => new Snake(enemyImages.snake), () => new Bat(enemyImages.bat)])();
          } else {
            enemy = new SlimeFrog(enemyImages.frog, enemyImages.frogSlime);
          }
          enemy.setPosition(random(130, width - 130), random(130, height - 130));
          return enemy;
        });
        continue;
      }
      const boss = createFloorBoss(roomGen);
      if (boss) {
        boss.setPosition(width / 2, height / 2);
        roomGen.enemies = [boss];
      }
      continue;
    }
    if (roomGen.type === "treasure") {
      roomGen.goldPickups.push(new GoldPickup(
        random(320, 420),
        random(250, 390),
        100,
        true
      ));
      roomGen.goldPickups.push(new HealingPickup(
        random(540, 640),
        random(250, 390),
        true
      ));
    }
    const enemy = createRandomEnemy(enemyImages);
    let x;
    let y;
    let attempts = 0;
    do {
      x = random(105, width - 105);
      y = random(105, height - 105);
      attempts++;
    } while (Math.hypot(x - character.x, y - character.y) < 130 && attempts < 100);
    enemy.setPosition(x, y);
    roomGen.enemies = [enemy];
  }
}

function createFloorBoss(roomGen) {
  if (roomGen.bossType === "lightning-rat") return new LightningRatBoss(bossImages.lightningRat);
  if (roomGen.bossType === "giant-slime") return new GiantSlimeBoss(bossImages.giantSlime);
  return null;
}

function drawFloorLabel() {
  const currentRoom = character.currentRoom;
  if (currentRoom?.type !== "boss") return;
  const bossName = {
    "lightning-rat": "Lightning Rat",
    "giant-slime": "Giant Slime",
    horde: "Enemy Horde"
  }[currentRoom.bossType];
  push();
  noStroke();
  fill(20, 20, 30, 190);
  rectMode(CORNER);
  rect(720, 18, 220, 32, 8);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(`Floor ${currentRoom.floorNumber}: ${bossName}`, 830, 34);
  pop();
}

function updateCurrentRoomEnemies() {
  const currentRoom = character.currentRoom;
  const enemies = currentRoom.enemies || [];
  for (const enemy of enemies) enemy.update(character);
  removeDefeatedEnemies(currentRoom);
}

function removeDefeatedEnemies(roomGen) {
  roomGen.enemies = (roomGen.enemies || []).filter(enemy => {
    if (enemy.health > 0) return true;
    if (!enemy.goldDropped) {
      enemy.goldDropped = true;
      roomGen.goldPickups.push(new GoldPickup(enemy.x, enemy.y, floor(random(1, 11))));
      gainExperience(enemy.experienceReward);
    }
    return false;
  });
}

function updateCurrentRoomGold() {
  const currentRoom = character.currentRoom;
  const remainingPickups = [];
  let treasureChoiceCollected = false;

  for (const pickup of currentRoom.goldPickups || []) {
    if (treasureChoiceCollected && pickup.treasureChoice) continue;
    const collected = pickup.update(character);
    if (collected && pickup.treasureChoice) {
      treasureChoiceCollected = true;
    } else if (!collected) {
      remainingPickups.push(pickup);
    }
  }

  currentRoom.goldPickups = treasureChoiceCollected
    ? remainingPickups.filter(pickup => !pickup.treasureChoice)
    : remainingPickups;
}

function displayCurrentRoomGold() {
  for (const pickup of character.currentRoom.goldPickups || []) pickup.display();
}

function hasLivingEnemies(roomGen) {
  return (roomGen.enemies || []).some(enemy => enemy.health > 0);
}

function displayCurrentRoomEnemies() {
  for (const enemy of character.currentRoom.enemies || []) {
    enemy.showHitbox = character.showHitbox;
    enemy.display();
  }
}

// Spell collision can call this with a rectangle using left/right/top/bottom.
function damageEnemiesInCurrentRoom(spellHitbox, amount = 1) {
  const enemies = character.currentRoom.enemies || [];
  for (const enemy of enemies) {
    const hitbox = enemy.getHitbox();
    const overlaps = spellHitbox.left < hitbox.right && spellHitbox.right > hitbox.left &&
      spellHitbox.top < hitbox.bottom && spellHitbox.bottom > hitbox.top;
    if (overlaps) enemy.takeDamage(amount);
  }
  removeDefeatedEnemies(character.currentRoom);
}

function damageAllEnemiesInCurrentRoom(amount = 1) {
  const enemies = character.currentRoom.enemies || [];
  for (const enemy of enemies) {
    enemy.takeDamage(amount);
  }
  removeDefeatedEnemies(character.currentRoom);
}

function drawHealth() {
  push();
  textAlign(LEFT, TOP);
  textSize(28);
  noStroke();
  for (let i = 0; i < character.maxHealth; i++) {
    fill(i < character.health ? "#e84a5f" : "#777777");
    text("♥", 15 + i * 34, 52);
  }
  pop();
}

function drawGoldCounter() {
  push();
  noStroke();
  fill("#e5a927");
  circle(195, 66, 24);
  fill("#fff2be");
  circle(191, 62, 9);
  fill(255);
  textAlign(LEFT, CENTER);
  textSize(20);
  text("Gold: " + gold, 214, 66);
  pop();
}

function experienceRequiredForLevel() {
  return 20 + (playerLevel - 1) * 10;
}

function gainExperience(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  experience += amount;
  while (experience >= experienceRequiredForLevel()) {
    experience -= experienceRequiredForLevel();
    playerLevel++;
  }
}

function drawExperienceBar() {
  const barX = 385;
  const barY = 57;
  const barWidth = 220;
  const barHeight = 18;
  const required = experienceRequiredForLevel();

  push();
  textAlign(LEFT, CENTER);
  textSize(18);
  noStroke();
  fill(255);
  text("Level " + playerLevel, 320, barY + barHeight / 2);
  fill(35, 35, 45);
  rectMode(CORNER);
  rect(barX, barY, barWidth, barHeight, 5);
  fill("#54c8e8");
  rect(barX, barY, barWidth * experience / required, barHeight, 5);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(12);
  text(experience + " / " + required + " XP", barX + barWidth / 2, barY + barHeight / 2);
  pop();
}

// Restart the current run while keeping the selected mage class.
function restartRun() {
  dungeon.generateDungeon();
  character.reset(dungeon.rooms[0]);
  //transition.reset();
  gold = 0;
  //deathTime = 0;
  experience = 0;
  playerLevel = 1;
  spawnEnemies();
}

// Enemies can call this when they hit the player.
function damagePlayer(amount = 1) {
  if (character.dead) return;
  if (character.takeDamage(amount)){
    deathTime = millis();

    for (const roomGen of dungeon.rooms) {
    roomGen.enemies = [];
  }
  }
}

function teleportToCurrentFloorBoss() {
  const floorNumber = character.currentRoom?.floorNumber ?? 1;
  const bossRoom = dungeon.rooms.find(candidate =>
    candidate.type === "boss" && candidate.floorNumber === floorNumber
  );
  if (!bossRoom) return;

  character.currentRoom = bossRoom;
  character.x = width / 2;
  character.y = height - 120;
  character.projectiles = [];
  character.hitEnemiesThisCast.clear();
}


function keyPressed() {
  if (gameState === "title") {
  if (titleScreen.handleKey(key)) startGame();
  return;
}
  // Press R to regenerate the dungeon
  if (key === "i" || key === "I") {
    character.showHitbox = !character.showHitbox;
  }

  if (key === "r" || key === "R") {
    restartRun();
  }
  if (key === "d" || key === "d") {
    damagePlayer(5);
  }

  if (key === "k" || key === "K") {
    damageAllEnemiesInCurrentRoom();
  }
  if (key === "p" || key === "P") {
    if (introMusic.paused) {
      introMusic.play().catch((err) => console.error("Audio failed:", err));
    } else {
      introMusic.pause();
    }
  }

  if ((key === "b" || key === "B") && !isSelectingClass) {
    teleportToCurrentFloorBoss();
  }

  // Class selection buttons (Q, E, F)
  if (isSelectingClass) {
    if (key === "q" || key === "Q") {
      element = "fire";
      character.setClassStats();
      isSelectingClass = false;
    }
    if (key === "e" || key === "E") {
      element = "ice";
      character.setClassStats();
      isSelectingClass = false;
    }
    if (key === "f" || key === "F") {
      element = "grass";
      character.setClassStats();
      isSelectingClass = false;
    }
  }

  if ((key === "e" || key === "E") && !isSelectingClass) {
    character.tryEnterHatch();
  }
}

function mousePressed() {
  if (gameState === "title" && titleScreen.handleClick()) {
    startGame();
  }
}

function startGame() {
  gameState = "game";
  introMusic.play().catch((err) => console.error("Audio failed:", err));
}

