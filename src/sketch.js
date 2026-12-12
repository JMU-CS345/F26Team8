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
let introMusic;
let titleScreen;
let gameState = "title";

// Previously undeclared globals (used by gold.js and the HUD).
// NOTE: `element` is already declared in character.js, so it is NOT redeclared here.
let gold = 0;
let experience = 0;
let playerLevel = 1;
let fireImages;
let iceImages;
let grassImages;
let enemyImages;

// Overworld / shop
let overworld;
let overworldImgs;
let shopTransImg;
let shopTransition;
let pendingState = null; // scene to switch to when the shop transition hits its midpoint

// p5 never finishes preload() if an image fails to load without a failure callback,
// which leaves a blank page. These wrappers log the missing file and keep going.
function loadImg(path) {
  return loadImage(path, () => {}, () => console.warn("MISSING ASSET: " + path));
}

function preload() {
  roomImg = loadImg("src/assets/Room2.png");
  charImg = loadImg("src/assets/character.png");
  roomData = loadJSON("src/rooms.json", () => {}, () => console.warn("MISSING FILE: src/rooms.json"));

  fireImg = loadImg("src/assets/Fire/Fire.png");
  iceImg = loadImg("src/assets/Ice/Ice.png");
  grassImg = loadImg("src/assets/Grass/Grass.png");

  fireImages = [
    loadImg("src/assets/Fire/Mage2.png"),
    loadImg("src/assets/Fire/F1.png"),
    loadImg("src/assets/Fire/F2.png"),
    loadImg("src/assets/Fire/F3.png"),
    loadImg("src/assets/Fire/F4.png"),
    loadImg("src/assets/Fire/F5.png"),
    loadImg("src/assets/Fire/Fire 1_1.png"),
  ];
  iceImages = [
    loadImg("src/assets/Ice/Mage1.png"),
    loadImg("src/assets/Ice/I1.png"),
    loadImg("src/assets/Ice/I2.png"),
    loadImg("src/assets/Ice/I3.png"),
    loadImg("src/assets/Ice/I4.png"),
    loadImg("src/assets/Ice/I5.png"),
  ];
  grassImages = [
    loadImg("src/assets/Grass/Mage3.png"),
    loadImg("src/assets/Grass/G1.png"),
    loadImg("src/assets/Grass/G2.png"),
    loadImg("src/assets/Grass/G3.png"),
    loadImg("src/assets/Grass/G4.png"),
    loadImg("src/assets/Grass/G5.png"),
  ];

  death = [
    loadImg("src/assets/Fire/die.png"),
    loadImg("src/assets/Ice/die.png"),
    loadImg("src/assets/Grass/die.png")
  ];

  enemyImages = {
    bat: loadImg("src/assets/Enemies/Bat.png"),
    frog: loadImg("src/assets/Enemies/Frogob.png"),
    snake: loadImg("src/assets/Enemies/Snake.png"),
    tackRat: loadImg("src/assets/Enemies/TackRat.png"),
    tackRatAttack: loadImg("src/assets/Enemies/TackRat_attack.png"),
    mageRat: loadImg("src/assets/Enemies/MageRat.png"),
    frogSlime: loadImg("src/assets/Enemies/slimeball.png"),
    mageOrb: loadImg("src/assets/Enemies/RatOrb.png"),
  };

  deathTrans = loadImg("src/assets/deathTrans.png");

  // Overworld (shop) assets - rename paths to match your files.
  shopTransImg = loadImg("src/assets/shopTrans.png");
  overworldImgs = {
    bg: loadImg("src/assets/Overworld/Overworld.png"),
    shopkeeper: loadImg("src/assets/Overworld/Shopkeeper.png"),
    sign: loadImg("src/assets/Overworld/Sign.png"),
    sold: loadImg("src/assets/Overworld/Sold.png"),
    mace: loadImg("src/assets/Overworld/Mace.png"),
    sword: loadImg("src/assets/Overworld/Sword.png"),
    shield: loadImg("src/assets/Overworld/Shield.png"),
    stick: loadImg("src/assets/Overworld/Stick.png"),
    frisbee: loadImg("src/assets/Overworld/Frisbee.png"),
    healthPotion: loadImg("src/assets/Overworld/HealthPotion.png"),
    expPotion: loadImg("src/assets/Overworld/ExpPotion.png")
  };
}

function setup() {
  pixelDensity(2); // must come before createCanvas / noSmooth
  createCanvas(960, 640); // width, height
  titleScreen = new TitleScreen();

  // Generate the dungeon
  dungeon = new Dungeon();
  dungeon.generateDungeon();

  transition = new TempTrans(deathTrans);
  shopTransition = new TempTrans(shopTransImg);
  overworld = new Overworld(overworldImgs);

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
}

function draw() {
  if (gameState === "title") {
    titleScreen.drawTitleScreen();
  } else if (gameState === "shop") {
    drawShop();
  } else {
    drawGame();
  }

  // Transitions go last so they are drawn on top of everything.
  updateDeathTransition();
  updateShopTransition();
}

function drawShop() {
  background(35);
  const frozen = shopTransition.transition !== "";
  if (!frozen) overworld.update();
  overworld.display();
  drawGoldCounter();
}

function drawGame() {
  background(35);

  // Doors stay locked while the current room still has living enemies.
  const exitsLocked = hasLivingEnemies(character.currentRoom);
  room.loadRoom(character.currentRoom, exitsLocked);

  if (isSelectingClass) {
    classSelection.draw();
    return;
  }

  // ---- Update (paused while the shop transition plays) ----
  const frozen = shopTransition.transition !== "";
  if (!frozen) {
    if (!character.dead) {
      updateCurrentRoomEnemies();
    }
    character.movement(dungeon); // movement + room transitions (also draws debug text)
    character.update();          // animation, input, spells, projectiles
    updateCurrentRoomGold();
  }

  // ---- Display ----
  displayCurrentRoomGold();
  displayCurrentRoomEnemies();
  character.display();

  drawHealth();
  drawGoldCounter();
  drawExperienceBar();
}

// Start a scene change covered by the shop transition (ignored if one is already playing).
function changeState(next) {
  if (shopTransition.transition !== "") return;
  pendingState = next;
  shopTransition.start("shop");
}

function updateShopTransition() {
  if (shopTransition.transition === "") return;

  imageMode(CORNER);
  shopTransition.update();

  // Midpoint: the screen is covered, so swap scenes now.
  if (shopTransition.restarted && pendingState) {
    if (pendingState === "shop") {
      isSelectingClass = false; // class was picked before heading to the shop
      overworld.enter();        // restock shelves
    }
    gameState = pendingState;
    pendingState = null;
  }
  if (shopTransition.finished) {
    shopTransition.reset();
  }
}

function updateDeathTransition() {
  // Wait for the death animation, then start the screen transition.
  if (character.dead && transition.transition === "" &&
      millis() - deathTime >= transition.deathdelay) {
    transition.start("death");
  }

  if (transition.transition !== "") {
    imageMode(CORNER);
    transition.update();

    // Midway through the transition the screen is covered, so restart the run.
    if (transition.restarted && character.dead) {
      restartRun();
    }
    if (transition.finished) {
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
  if (!roomGen) return false;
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
  for (const enemy of enemies) enemy.takeDamage(amount);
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
  gold = 0;
  deathTime = 0;
  experience = 0;
  playerLevel = 1;
  spawnEnemies();
}

// Enemies can call this when they hit the player.
function damagePlayer(amount = 1) {
  if (character.dead) return;
  if (character.takeDamage(amount)) {
    deathTime = millis();

    for (const roomGen of dungeon.rooms) {
      roomGen.enemies = [];
    }
  }
}

function keyPressed() {
  if (gameState === "title") {
    if (titleScreen.handleKey(key)) startGame();
    return;
  }

  // Toggle music (works in the shop too)
  if (key === "p" || key === "P") {
    if (introMusic.paused) {
      introMusic.play().catch((err) => console.error("Audio failed:", err));
    } else {
      introMusic.pause();
    }
  }

  // The shop is mouse-only; ignore the game/debug keys there.
  if (gameState === "shop") return;

  // Press I to toggle hitboxes
  if (key === "i" || key === "I") {
    character.showHitbox = !character.showHitbox;
  }

  // Press R to restart the run
  if (key === "r" || key === "R") {
    transition.reset();
    restartRun();
  }

  // Debug: D damages the player
  if (key === "d" || key === "D") {
    damagePlayer(5);
  }

  // Debug: K damages every enemy in the room
  if (key === "k" || key === "K") {
    damageAllEnemiesInCurrentRoom();
  }

  // Class selection buttons (Q, E, F)
  // After picking, transition to the shop (isSelectingClass is cleared at the midpoint).
  if (isSelectingClass && shopTransition.transition === "") {
    let picked = null;
    if (key === "q" || key === "Q") picked = "fire";
    if (key === "e" || key === "E") picked = "ice";
    if (key === "f" || key === "F") picked = "grass";
    if (picked) {
      element = picked;
      character.setClassStats();
      changeState("shop");
    }
  }
}

// Character.keyReleased() is marked "DO NOT DELETE", so forward p5's event to it.
function keyReleased() {
  if (character && !isSelectingClass) character.keyReleased();
}

function mousePressed() {
  if (gameState === "title" && titleScreen.handleClick()) {
    startGame();
    return;
  }
  // Clicking the sign in the shop heads to the dungeon (class selection is already done).
  if (gameState === "shop" && shopTransition.transition === "") {
    if (overworld.handleClick() === "exit") changeState("game");
  }
}

function startGame() {
  gameState = "game";
  cursor("src/assets/Cursor.png");
  introMusic.play().catch((err) => console.error("Audio failed:", err));
}