
let dungeon;
let room;
let roomImg;
let character;
let charImg;
let fireImg;
let iceImg;
let item = 0;
let death = [];
let deathTime = 0;
let deathTrans;
let curItem;
let spellbar, ficons, gicons, iicons, itemcons;
let allItems = ["mace","sword","shield","stick","frisbee"];
let ingameImages = [];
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

  healthbar = loadImage("src/assets/healthbar.png");
  expbar = loadImage("src/assets/expbar.png");
  bag = loadImage("src/assets/goldbag.png");

  fireImages = [
    loadImage("src/assets/Fire/Mage2.png"),
    loadImage("src/assets/Fire/F1.png"),
    loadImage("src/assets/Fire/F2.png"),
    loadImage("src/assets/Fire/F3.png"),
    loadImage("src/assets/Fire/F4.png"),
    loadImage("src/assets/Fire/F5.png"),
    loadImage("src/assets/Fire/Fire 1_1.png"),
    loadImage("src/assets/Fire/Fire 5_1.png"),
  ];
  iceImages = [
    loadImage("src/assets/Ice/Mage1.png"),
    loadImage("src/assets/Ice/I1.png"),
    loadImage("src/assets/Ice/I2.png"),
    loadImage("src/assets/Ice/I3.png"),
    loadImage("src/assets/Ice/I4.png"),
    loadImage("src/assets/Ice/I5.png"),
    loadImage("src/assets/Ice/Ice 1_1.png"),
  ];
  grassImages = [
    loadImage("src/assets/Grass/Mage3.png"),
    loadImage("src/assets/Grass/G1.png"),
    loadImage("src/assets/Grass/G2.png"),
    loadImage("src/assets/Grass/G3.png"),
    loadImage("src/assets/Grass/G4.png"),
    loadImage("src/assets/Grass/G5.png"),
    loadImage("src/assets/Grass/Flowe.png"),
    loadImage("src/assets/Grass/sapseed.png")
  ];

  death = [
    loadImage("src/assets/Fire/die.png"),
    loadImage("src/assets/Ice/die.png"),
    loadImage("src/assets/Grass/die.png")
  ];

  ingameImages = [
    loadImage("src/assets/playerItems/maceUse.png"),
    loadImage("src/assets/playerItems/swordUse.png"),
    loadImage("src/assets/playerItems/shielded.png"),
    loadImage("src/assets/playerItems/sitckUse.png"),
    loadImage("src/assets/playerItems/frisbeeUse.png"),
    loadImage("src/assets/playerItems/healy.png")
  ];

  enemyImages = {
    bat: loadImage("src/assets/Enemies/Bat.png"),
    frog: loadImage("src/assets/Enemies/Frogob.png"),
    snake: loadImage("src/assets/Enemies/Snake.png"),
    tackRat: loadImage("src/assets/Enemies/TackRat.png"),
    tackRatAttack: loadImage("src/assets/Enemies/TackRat_attack.png"),
    mageRat: loadImage("src/assets/Enemies/MageRat.png"),
    frogSlime: loadImage("src/assets/Enemies/slimeball.png"),
    mageOrb: loadImage("src/assets/Enemies/RatOrb.png"),
  }; 

  spellbar = loadImage("src/assets/spellbar/Spell bar.png");
  ficons = [
    loadImage("src/assets/spellbar/f1.png"),
    loadImage("src/assets/spellbar/f2.png"),
    loadImage("src/assets/spellbar/f3.png"),
    loadImage("src/assets/spellbar/f4.png"),
    loadImage("src/assets/spellbar/f5.png")
  ];
  gicons = [
    loadImage("src/assets/spellbar/g1.png"),
    loadImage("src/assets/spellbar/g2.png"),
    loadImage("src/assets/spellbar/g3.png"),
    loadImage("src/assets/spellbar/g4.png"),
    loadImage("src/assets/spellbar/g5.png")
  ];
  iicons = [
    loadImage("src/assets/spellbar/i1.png"),
    loadImage("src/assets/spellbar/i2.png"),
    loadImage("src/assets/spellbar/i3.png"),
    loadImage("src/assets/spellbar/i4.png"),
    loadImage("src/assets/spellbar/i5.png")
  ];
  itemcons = [
    loadImage("src/assets/spellbar/mace.png"),
    loadImage("src/assets/spellbar/sword.png"),
    loadImage("src/assets/spellbar/shield.png"),
    loadImage("src/assets/spellbar/stick.png"),
    loadImage("src/assets/spellbar/frisbee.png"),
    loadImage("src/assets/spellbar/1pot.png"),
    loadImage("src/assets/spellbar/2pot.png")
  ]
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

  curItem = allItems[item];
  // Create the player
  character = new Character(fireImages, iceImages, grassImages, death, ingameImages , curItem);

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
    drawSpellBar();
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

//only works for maxhealth 1 and 5
function drawHealth() {
  push();
  textAlign(LEFT, TOP);
  textSize(28);
  noStroke();
  
  for (let i = 0; i < character.maxHealth; i++) {
    fill(i < character.health ? "#e84a5f" : "#777777");
    if (character.maxHealth === 1){
      rect(782 + 75, 18, 185, 18);
    } else {
      rect(782 + i * (185 / character.maxHealth), 18, (185 / character.maxHealth) + 0.5, 18);
    }
  }
  image(healthbar, 740, 4, 210, 28);
  pop();
}

function drawGoldCounter() {
  push();
  noStroke();
  fill("#e5a927");
  textSize(20);
  textAlign(CENTER);
  image(bag, 214+690, 66-10, 48, 48);
  text(gold, 240+690, 88-10);
  pop();
}

function spellIcon(icon, i){
  let cooldown = millis() - character.onCooldown[i];
  let alpha = 255;

  if (cooldown < character.cooldowns[i]) {
    alpha = map(cooldown, 0 , character.cooldowns[i], 20, 255);
  }
  tint(255, alpha);
  image(icon, 4, 580, 320, 52);
  noTint();
}

function drawSpellBar(){
  push();
  image(spellbar, 4, 580, 320, 52);
  switch (character.element){
    case "fire":
      spellIcon(ficons[0],0);
      spellIcon(ficons[1],1);
      spellIcon(ficons[2],2);
      spellIcon(ficons[3],3);
      spellIcon(ficons[4],4);
      break;
    case "grass":
      spellIcon(gicons[0],0);
      spellIcon(gicons[1],1);
      spellIcon(gicons[2],2);
      spellIcon(gicons[3],3);
      spellIcon(gicons[4],4);
      break;
    case "ice":
      spellIcon(iicons[0],0);
      spellIcon(iicons[1],1);
      spellIcon(iicons[2],2);
      spellIcon(iicons[3],3);
      spellIcon(iicons[4],4);
      break;
  }
  if (character.potionCount >=2){
    image(itemcons[6], 4, 580, 320, 52);
  } else if (character.potionCount == 1){
    image(itemcons[5], 4, 580, 320, 52);
  }
  switch (character.curItem){
    case "mace":
      image(itemcons[0], 4, 580, 320, 52);
      break;
    case "sword":
      image(itemcons[1], 4, 580, 320, 52);
      break;
    case "stick":
      image(itemcons[3], 4, 580, 320, 52);
      break;
    case "frisbee":
      image(itemcons[4], 4, 580, 320, 52);
      break;
    case "shield":
      image(itemcons[2], 4, 580, 320, 52);
      break;
  }
  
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
  const barX = 385+405;
  const barY = 57-20;
  const barWidth = 160;
  const barHeight = 12.5;
  const required = experienceRequiredForLevel();

  push();
  textAlign(RIGHT);
  textSize(18);
  noStroke();
  fill("#3483eb");
  text("Lv. " + playerLevel, 320+445, 32.5);
  fill(35, 35, 45);
  rectMode(CORNER);
  rect(barX, barY, barWidth, barHeight);
  fill("#54c8e8");
  rect(barX, barY, barWidth * experience / required, barHeight);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(9);
  text(experience + " / " + required + " XP", barX + barWidth / 2, barY + barHeight / 2);
  image(expbar, 370+405, 53-20, 175, 20);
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
function damagePlayer(amount = 1, source = "contact") {
  if (character.dead) return;
  if (character.takeDamage(amount, source)) {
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
  if (key === "," || key === ".") {
    if(item >= 4){
      item = 0;
    } else {
      item++;
    }
    curItem = allItems[item];
    character.curItem = curItem;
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

