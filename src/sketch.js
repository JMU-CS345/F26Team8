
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
let introMusic;
let shopMusic;
let treasureRoomAudio;
let damageSfx;
let deathSfx;
let spellSfx;
let treasureAudioRoom = null;
let treasurePausedIntroMusic = false;
let musicMuted = false;
let classSelection;
let isSelectingClass = true;
let roomData;
let titleScreen;
let gameState = "title";
let enemyImages;
let bossImages;
let winImages;
let gold = 0;
let experience = 0;
let playerLevel = 1;
let appliedStatsLevel = 1;

let savedRun = null;


//Overworld stuff
let overworld;
let overworldImgs;
let shopTransImg;
let shopTransition;
let dungeonTransImg;
let pendingState = null; //scene switching

function preload() {
  escapeImg = loadImage("src/assets/escape.png");
  roomImg = loadImage("src/assets/Room2.png")
  charImg = loadImage("src/assets/character.png");
  roomData = loadJSON("src/rooms.json");

  fireImg = loadImage("src/assets/Fire/Fire.png");
  iceImg = loadImage("src/assets/Ice/Ice.png");
  grassImg = loadImage("src/assets/Grass/Grass.png");

  healthbar = loadImage("src/assets/healthbar.png");
  expbar = loadImage("src/assets/expbar.png");
  bag = loadImage("src/assets/goldbag.png");
  coin = loadImage("src/assets/coin.png");
  goldpad = loadImage("src/assets/goldpad.png");
  healpad = loadImage("src/assets/healpad.png");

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
    loadImage("src/assets/Ice/Ice 1_2.png"),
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

  shopTransImg = loadImage("src/assets/OverWorld/ToShop.png");
  dungeonTransImg = loadImage("src/assets/OverWorld/ToDungeon.png");
  overworldImgs = {
    bg: loadImage("src/assets/OverWorld/Overworld.png"),
    shopkeeper: loadImage("src/assets/OverWorld/Shopkeeper.png"),
    sign: loadImage("src/assets/OverWorld/Exit.png"),
    sold: loadImage("src/assets/OverWorld/Sold.png"),
    mace: loadImage("src/assets/OverWorld/mace.png"),
    sword: loadImage("src/assets/OverWorld/sword.png"),
    shield: loadImage("src/assets/OverWorld/Shield.png"),
    stick: loadImage("src/assets/OverWorld/stick.png"),
    frisbee: loadImage("src/assets/OverWorld/frisbee.png"),
    healthPotion: loadImage("src/assets/OverWorld/pot1.png"),
    expPotion: loadImage("src/assets/OverWorld/pot2.png"),
  }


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
    mageOrb: loadImage("src/assets/Enemies/RatOrb.png")
  };
  bossImages = {
    lightningRat: loadImage("src/assets/Bosses/BossRat.png"),
    lightningAttack: loadImage("src/assets/Bosses/Ning1.png"),
    ratReappear: loadImage("src/assets/Bosses/Ning2.png"),
    giantSlime: loadImage("src/assets/Bosses/BOSS_Slime.png"),
    floorSlime: loadImage("src/assets/Bosses/FloorSlime.png"),
    mageRat: loadImage("src/assets/Enemies/MageRat.png"),
    frogSlime: enemyImages.frogSlime,
    mageOrb: enemyImages.mageOrb,
    shopCat: {
      idle: loadImage("src/assets/Bosses/spells/CattyIdle.png"),
      appear: loadImage("src/assets/Bosses/spells/CattyAppear.png"),
      vanish: loadImage("src/assets/Bosses/spells/CattyVanish.png"),
      castIce: loadImage("src/assets/Bosses/spells/CattyIceAttack.png"),
      castGrass: loadImage("src/assets/Bosses/spells/CattyGrassAttack.png"),
      castFire: loadImage("src/assets/Bosses/spells/CattyFireAttack.png"),
      castLightning: loadImage("src/assets/Bosses/spells/CattyNingAttack.png"),
      fireball: loadImage("src/assets/Bosses/spells/CattyFire.png"),
      smallFire: loadImage("src/assets/Bosses/spells/CattySmallFire.png"),
      iceCube: loadImage("src/assets/Bosses/spells/CattyIce.png"),
      vine: loadImage("src/assets/Bosses/spells/CattyGrass.png"),
      lightningStart: loadImage("src/assets/Bosses/spells/Catningstart.png"),
      lightningSpawn: loadImage("src/assets/Bosses/spells/Catningspawn.png"),
      lightningWait: loadImage("src/assets/Bosses/spells/Catningwait.png"),
      lightningLoop: loadImage("src/assets/Bosses/spells/catnintloop.png"),
      lightningDie: loadImage("src/assets/Bosses/spells/catningdie.png")
    }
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
  winImages = {
    ice: loadImage("src/assets/win1.png"),
    grass: loadImage("src/assets/win2.png"),
    fire: loadImage("src/assets/win3.png")
  };
  
}
//console.log(typeof TitleScreen);

function setup() {
  createCanvas(960, 640); //width, height

  titleScreen = new TitleScreen();
  console.log("Title screen created:", titleScreen);

  // Generate the dungeon



  dungeon = new Dungeon();
  dungeon.generateDungeon();
  
  transition = new TempTrans(deathTrans);
  shopTransition = new TempTrans(shopTransImg);
  overworld = new Overworld(overworldImgs);
  // Create the room background renderer
  room = new Room(roomImg, roomData);

  curItem = "";
  // Create the player
  character = new Character(fireImages, iceImages, grassImages, death, ingameImages , curItem, playerLevel);

  // Character class selection
  classSelection = new ClassSelection();

  // Start in the starting room
  character.setRoom(dungeon.rooms[0]);
  spawnEnemies();
  frameRate(60);

  introMusic = new Audio("src/assets/Audio/Intro.mp3");
  introMusic.loop = true;

  shopMusic = new Audio("src/assets/Audio/Overworld V2.mp3");
  shopMusic.loop = true;

  treasureRoomAudio = new Audio("src/assets/Audio/Coin V1.m4a");
  treasureRoomAudio.loop = true;
  treasureRoomAudio.volume = 0.45;
  damageSfx = new Audio("src/assets/Audio/Damage V1.m4a");
  deathSfx = new Audio("src/assets/Audio/Death V2.m4a");
  spellSfx = new Audio("src/assets/Audio/ShortRange V1.m4a");

  noSmooth(); // keep this last please
  pixelDensity(2);
  
}


function drawShop(){
  background(35);
  const frozen = shopTransition.transition !== "";
  if (!frozen) overworld.update();
  overworld.display();
  drawGoldCounter(120, 412);
}
function draw() {
  if (gameState == "title"){
    //background(255);
    titleScreen.drawTitleScreen();
  } else if (gameState === "win") {
    drawWinScreen();
  } else if (gameState === "shop"){
    drawShop();
  } else {
    drawGame();
  }

  updateDeathTransition();
  updateShopTransition();
}



function drawGame(){
  updateTreasureRoomAudio();
  if (character.dead){
    background(0);
    character.update();
    character.display();
    
  } else{
  background(35);

  
   room.loadRoom(character.currentRoom, hasLivingEnemies(character.currentRoom));
   drawFloorLabel();

   if (isSelectingClass || !classSelection.finished) {
    classSelection.remove = !isSelectingClass;
    classSelection.draw();
    if (isSelectingClass || !classSelection.finished) return;
   }
   const frozen = shopTransition.transition !== "";
   if (!frozen) {
    
      updateCurrentRoomEnemies();
    
    character.movement(dungeon);
    character.update();
    updateCurrentRoomGold();
   }
  drawEscape();
  displayCurrentRoomGold();
  displayCurrentRoomEnemies();
  character.display();
  

  drawHealth();
  drawGoldCounter();
  drawExperienceBar();
  drawSpellBar();
  statsUpdate();
  }
}/*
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
    statsUpdate();
  }
  
  if (isSelectingClass || !classSelection.finished) {
    classSelection.remove = !isSelectingClass;
    classSelection.draw();
  }
  }
  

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
  
} */




function switchMusic(next) {
  const from = next === "shop" ? introMusic : shopMusic;
  const to = next === "shop" ? shopMusic : introMusic;
  from.pause();
  if (!musicMuted){
    to.play().catch((err) => console.error("Audio failed:", err));
  }
}

function drawWinScreen() {
  background(25, 20, 32);
  const winImage = winImages[character.element];
  if (winImage) image(winImage, 120, 25, 720, 540);
  push();
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(28);
  text("You Win!", width / 2, 578);
  textSize(18);
  text("Press Enter to restart", width / 2, 613);
  pop();
}

function updateTreasureRoomAudio() {
  const currentRoom = character?.currentRoom;
  if (currentRoom?.type === "treasure") {
    if (treasureAudioRoom !== currentRoom) {
      if (treasureAudioRoom === null && !introMusic.paused) {
        introMusic.pause();
        treasurePausedIntroMusic = true;
      }
      treasureRoomAudio.pause();
      treasureRoomAudio.currentTime = 0;
      treasureAudioRoom = currentRoom;
      treasureRoomAudio.play().catch((err) => console.error("Treasure audio failed:", err));
    }
    return;
  }

  if (treasureAudioRoom) {
    treasureRoomAudio.pause();
    treasureRoomAudio.currentTime = 0;
    treasureAudioRoom = null;
    if (treasurePausedIntroMusic) {
      treasurePausedIntroMusic = false;
      if (!musicMuted) {
        introMusic.play().catch((err) => console.error("Intro audio failed:", err));
      }
    }
  }
}

function playGameSfx(sound) {
  if (!sound) return;
  sound.currentTime = 0;
  sound.play().catch((err) => console.error("Sound effect failed:", err));
}

function changeState(next){
  if (shopTransition.transition !== "") return;
  pendingState = next;

  if (next === "shop"){
    shopTransition.images = shopTransImg;
    shopTransition.start("shop");
  } else if (next === "game"){
    shopTransition.images = dungeonTransImg;
    shopTransition.start("dungeon");
  }
}

function updateShopTransition(){
  if (shopTransition.transition === "") return;

  imageMode(CORNER);
  shopTransition.update();

  //covered screen supposedly
  if (shopTransition.restarted && pendingState) {
    if (pendingState === "shop") {
      isSelectingClass = false;
      overworld.enter();
    }

    if (pendingState === "game" && character.nextFloorRoom) {
      character.currentRoom = character.nextFloorRoom;
      character.nextFloorRoom = null;
      if (character.currentRoom.type === "final-boss") {
        character.x = width / 2 - character.hitbox.offsetX;
        character.y = height - 120 - character.hitbox.offsetY;
      } else {
        character.x = width / 2 - character.hitbox.offsetX;
        character.y = 72 - character.hitbox.offsetY;
      }
    }

    switchMusic(pendingState);
    gameState = pendingState;
    pendingState = null;
  }
  if (shopTransition.finished){
    shopTransition.reset();
  }
}

function updateDeathTransition(){
  if (character.dead && transition.transition === "" && millis() - deathTime >= transition.deathdelay){
    transition.start("death");
  }
  
  if (transition.transition !== ""){
    imageMode(CORNER);
    transition.update();

    if (transition.restarted && character.dead){
      restartRun();
    }
    if (transition.finished){
      transition.reset();
    }
  }
}


// Give every generated room one randomly selected enemy, placed on its open floor.
// Select weighted enemy types and place room-sized packs with spacing between them.
function chooseWeighted(entries) {
  const totalWeight = entries.reduce((total, entry) => total + entry.weight, 0);
  let selection = random(totalWeight);
  for (const entry of entries) {
    selection -= entry.weight;
    if (selection < 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}

function createWeightedEnemy(floorNumber) {
  const layer = Math.max(1, floorNumber || 1);
  const entries = [
    { value: () => new Bat(enemyImages.bat), weight: 24 },
    { value: () => new SlimeFrog(enemyImages.frog, enemyImages.frogSlime), weight: 22 },
    { value: () => new Snake(enemyImages.snake), weight: 22 },
    { value: () => new TackRat(enemyImages.tackRat, enemyImages.tackRatAttack), weight: 14 + layer * 3 },
    { value: () => new MageRat(enemyImages.mageRat, enemyImages.mageOrb), weight: 10 + layer * 4 }
  ];
  return chooseWeighted(entries)();
}

function createEnemyPack(floorNumber, count, excludedPoints = [], factory = null) {
  const enemies = [];
  for (let i = 0; i < count; i++) {
    const enemy = factory ? factory() : createWeightedEnemy(floorNumber);
    let x = width / 2;
    let y = height / 2;
    let attempts = 0;
    const minimumSpacing = count >= 12 ? 42 : 62;
    do {
      x = random(100, width - 100);
      y = random(100, height - 100);
      attempts++;
    } while (attempts < 100 && (
      enemies.some(other => Math.hypot(x - other.x, y - other.y) < minimumSpacing) ||
      excludedPoints.some(point => Math.hypot(x - point.x, y - point.y) < point.radius)
    ));
    enemy.setPosition(x, y);
    enemies.push(enemy);
  }
  return enemies;
}

function spawnEnemies(floorOnly = null) {
  for (const roomGen of dungeon.rooms) {
    if (floorOnly !== null && roomGen.floorNumber !== floorOnly) continue;
    if (roomGen.type === "starting") {
      roomGen.enemies = [];
      roomGen.goldPickups = [];
      continue;
    }
    roomGen.goldPickups = [];
    if (roomGen.type === "boss") {
      if (roomGen.bossType === "horde") {
        const hordeType = chooseWeighted([
          { value: "rats", weight: 40 },
          { value: "creepy-crawlies", weight: 35 },
          { value: "slime-packed", weight: 25 }
        ]);
        const layer = roomGen.floorNumber || 1;
        const hordeSize = (hordeType === "creepy-crawlies" ? 13 : hordeType === "slime-packed" ? 9 : 8) /*+ layer * 2*/;
        const hordeFactory = hordeType === "rats"
          ? () => chooseWeighted([
            { value: () => new TackRat(enemyImages.tackRat, enemyImages.tackRatAttack), weight: 65 },
            { value: () => new MageRat(enemyImages.mageRat, enemyImages.mageOrb), weight: 35 }
          ])()
          : hordeType === "creepy-crawlies"
            ? () => chooseWeighted([
              { value: () => new Snake(enemyImages.snake), weight: 70 },
              { value: () => new Bat(enemyImages.bat), weight: 30 }
            ])()
            : () => new SlimeFrog(enemyImages.frog, enemyImages.frogSlime);
        roomGen.enemies = createEnemyPack(layer, hordeSize, [], hordeFactory);
        continue;
      }
      const boss = createFloorBoss(roomGen);
      if (boss) {
        boss.setPosition(width / 2, height / 2);
        const scriptedMinions = [];
        if (roomGen.bossType === "lightning-rat") {
          const firstMageRat = new MageRat(enemyImages.mageRat, enemyImages.mageOrb);
          const secondMageRat = new MageRat(enemyImages.mageRat, enemyImages.mageOrb);
          firstMageRat.setPosition(width / 2 - 220, height / 2 - 100);
          secondMageRat.setPosition(width / 2 + 220, height / 2 - 100);
          scriptedMinions.push(firstMageRat, secondMageRat);
        }
        roomGen.enemies = [boss, ...scriptedMinions];
      }
      continue;
    }
    if (roomGen.type === "final-boss") {
      const boss = new ShopCatBoss(bossImages.shopCat);
      boss.setPosition(width / 2, height / 2);
      roomGen.enemies = [boss];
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
    // Ordinary rooms get a larger weighted pack on each successive floor.
    const floorNumber = roomGen.floorNumber || 1;
    roomGen.enemies = createEnemyPack(floorNumber, floorNumber + 1);
  }
}

function createFloorBoss(roomGen) {
  if (roomGen.bossType === "lightning-rat") {
    return new LightningRatBoss(bossImages.lightningRat, bossImages.lightningAttack, bossImages.ratReappear);
  }
  if (roomGen.bossType === "giant-slime") return new GiantSlimeBoss(bossImages.giantSlime, bossImages.floorSlime);
  return null;
}

function drawFloorLabel() {
  const currentRoom = character.currentRoom;
  if (currentRoom?.type === "final-boss") {
    push();
    noStroke();
    fill(20, 20, 30, 190);
    rectMode(CORNER);
    rect(720, 18, 220, 32, 8);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("Final Boss: Shop Cat", 130, 34);
    pop();
    return;
  }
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
  rect(20, 18, 220, 32, 8);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(`${bossName}`, 130, 34);
  pop();
}

function updateCurrentRoomEnemies() {
  const currentRoom = character.currentRoom;
  const enemies = currentRoom.enemies || [];
  for (const enemy of enemies) enemy.update(character, currentRoom);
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
    if (roomGen.type === "final-boss" && enemy.type === "shop-cat") {
      gameState = "win";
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
    } else if (character.maxHealth == 5){
      rect(782 + i * (185 / character.maxHealth), 18, (185 / character.maxHealth) + 0.5, 18);
    } else if (character.maxHealth == 7){
      rect(777 + i * (185 / character.maxHealth), 18, (185 / character.maxHealth) + 0.5, 18);
    } 
    else if (character.maxHealth == 9){
      rect(775 + i * (185 / character.maxHealth), 18, (185 / character.maxHealth) + 0.5, 18);
    }
    else if (character.maxHealth == 12){
      rect(772 + i * (185 / character.maxHealth), 18, (185 / character.maxHealth) + 0.5, 18);
    }
  }
  image(healthbar, 740, 4, 210, 28);
  pop();
}

function drawGoldCounter(x = 904, y = 56) {
  push();
  noStroke();
  fill("#e5a927");
  textSize(20);
  textAlign(CENTER);
  image(bag, x, y, 48, 48);
  text(gold, x + 26, y + 22);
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
      if (playerLevel >= 3) spellIcon(ficons[1],1);
      if (playerLevel >= 5) spellIcon(ficons[2],2);
      if (playerLevel >= 7) spellIcon(ficons[3],3);
      if (playerLevel >= 9) spellIcon(ficons[4],4);
      break;
    case "grass":
      spellIcon(gicons[0],0);
      if (playerLevel >= 3) spellIcon(gicons[1],1);
      if (playerLevel >= 5) spellIcon(gicons[2],2);
      if (playerLevel >= 7) spellIcon(gicons[3],3);
      if (playerLevel >= 9) spellIcon(gicons[4],4);
      break;
    case "ice":
      spellIcon(iicons[0],0);
      if (playerLevel >= 3) spellIcon(iicons[1],1);
      if (playerLevel >= 5) spellIcon(iicons[2],2);
      if (playerLevel >= 7) spellIcon(iicons[3],3);
      if (playerLevel >= 9) spellIcon(iicons[4],4);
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
    character.level++;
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
  if (!savedRun){
    dungeon.generateDungeon();
    character.reset(dungeon.rooms[0]);
    //transition.reset();
    gold = 0;
    //deathTime = 0;
    experience = 0;
    playerLevel = 1;
    spawnEnemies();
    appliedStatsLevel = 1;
    return;
  }
  gold = savedRun.gold;
  experience = savedRun.gold;
  playerLevel = savedRun.gold;
  appliedStatsLevel = savedRun.gold;
  character.level = savedRun.gold;
  character.levelMultiplier = savedRun.gold;
  character.maxHealth = savedRun.gold;

  character.curItem = savedRun.curItem;
  character.potionCount = savedRun.potionCount;

  character.reset(savedRun.room);

  character.health = character.maxHealth;
  character.maceUsesLeft = savedRun.maceUsesLeft;
  character.maceBroken = savedRun.maceBroken;
  character.shieldUsesLeft = savedRun.shieldUsesLeft;
  character.shieldBroken = savedRun.shieldBroken;

  character.itemInUse = savedRun.itemInUse;
  character.potionInUse = savedRun.potionInUse;
  character.frisbeeActive = savedRun.frisbeeActive;
  character.itemSpawn = savedRun.itemSpawn;

  character.x = 450;
  character.y = 450;

  spawnEnemies(savedRun.room.floorNumber);
  
}

function restartAfterVictory() {
  dungeon.generateDungeon();
  gold = 0;
  experience = 0;
  playerLevel = 1;
  appliedStatsLevel = 1;
  savedRun = null;
  character = new Character(fireImages, iceImages, grassImages, death, ingameImages, "", playerLevel);
  character.setRoom(dungeon.rooms[0]);
  spawnEnemies();
  isSelectingClass = false;
  gameState = "game";
}

// Enemies can call this when they hit the player.
function damagePlayer(amount = 1, source = "contact") {
  if (character.dead) return;
  const healthBeforeHit = character.health;
  if (character.takeDamage(amount, source)) {
    playGameSfx(deathSfx);
    deathTime = millis();
    for (const roomGen of dungeon.rooms) {
      roomGen.enemies = [];
    }
  } else if (character.health < healthBeforeHit) {
    playGameSfx(damageSfx);
  }
}

function statsUpdate(){
  if (playerLevel <= appliedStatsLevel) return;

  for (let i = appliedStatsLevel + 1; i <= playerLevel; i++) {
    if (i === 2 || i === 4 || i === 6 || i === 8 || i === 10 || i === 12 || i == 14 || i === 16 || i === 18 || i == 20) {
      character.levelMultiplier += .10;
    }

    if (i === 4 || i === 8) {
      character.health += 2;
      character.maxHealth += 2;
    }

    if (i === 10) {
      character.health += 3;
      character.maxHealth += 3;
    }
  }

  appliedStatsLevel = playerLevel;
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

function teleportToFinalBossArena() {
  const finalRoom = dungeon.rooms.find(candidate => candidate.type === "final-boss");
  if (!finalRoom) return;
  character.currentRoom = finalRoom;
  character.x = width / 2;
  character.y = height - 120;
  character.projectiles = [];
  character.hitEnemiesThisCast.clear();
}


function keyPressed() {
  if (gameState === "win") {
    if (key === "Enter" || keyCode === ENTER) restartAfterVictory();
    return;
  }
  if (gameState === "shop") return;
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
    damagePlayer(character.maxHealth);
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

  if ((key === "b" || key === "B") && !isSelectingClass) {
    teleportToCurrentFloorBoss();
  }
  if ((key === "v" || key === "V") && !isSelectingClass && !character.dead) {
    teleportToFinalBossArena();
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
    console.log("I WANT TO LEAVE");
    character.gameProgress();
  }
  if ((key === "9") && !isSelectingClass) {
    playerLevel = 10;
    character.level = 10;
  }
  if ((key === "0") && !isSelectingClass) {
    playerLevel += 1;
    character.level += 1;
  }
}

function mousePressed() {
  if (gameState === "title" && titleScreen.handleClick()) {
    startGame();
    return;
  }
  if (gameState === "shop" && shopTransition.transition === ""){
    if (overworld.handleClick() === "exit"){
      saveGame(character.nextFloorRoom);
      changeState("game");
    } 
  }
}

function startGame() {
  gameState = "game";
  cursor("src/assets/Cursor.png");
  introMusic.play().catch((err) => console.error("Audio failed:", err));
}
function saveGame(room){
  savedRun = {
    room: room,
    gold: gold,
    experience: experience,
    playerLevel: playerLevel,
    appliedStatsLevel: appliedStatsLevel,

    curItem: character.curItem,
    potionCount: character.potionCount,
    levelMultiplier: character.levelMultiplier,
    maxHealth: character.maxHealth,
    maceUsesLeft: character.maceUsesLeft,
    maceBroken: character.maceBroken,
    sheildUsesLeft: character.shieldUsesLeft,
    shieldBroken: character.shieldBroken
  }
}
function drawEscape(){
    if (character.currentRoom.type !== "boss") return;
    if (hasLivingEnemies(character.currentRoom)) return;

    image(escapeImg, 452, 272, 27*2, 50*2);
    if (character.currentRoom.floorNumber === 1) {
      push();
      fill(255);
      noStroke();
      textAlign(CENTER, TOP);
      textSize(13);
      text("Press E to escape", 480, 376);
      pop();
    }
  }
