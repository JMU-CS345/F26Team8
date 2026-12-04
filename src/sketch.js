
let dungeon;
let room;
let roomImg;
let character;
let charImg;
let fireImg;
let iceImg;
let grassImg;
let classSelection;
let isSelectingClass = true;
let roomData;
<<<<<<< Updated upstream
=======
let enemyImages;
let gold = 0;
let experience = 0;
let playerLevel = 1;
>>>>>>> Stashed changes
let introMusic;
let titleScreen;
let gameState = "title";

function preload() {
  roomImg = loadImage("src/assets/Room.png");
  charImg = loadImage("src/assets/character.png");
  roomData = loadJSON("src/rooms.json");
  fireImg = loadImage("src/assets/fire.png");
  iceImg = loadImage("src/assets/ice.png");
  grassImg = loadImage("src/assets/grass.png");
}

function setup() {
  createCanvas(960, 640); //width, height
<<<<<<< Updated upstream
  titleScreen = new TitleScreen();
  
=======

  titleScreen = new TitleScreen;

  noSmooth(); // keep this last please
  frameRate(60);

  introMusic = new Audio("src/assets/IntroMusicV4.mp3");
  introMusic.loop = true;

>>>>>>> Stashed changes
  // Generate the dungeon
  dungeon = new Dungeon();
  dungeon.generateDungeon();

  // Create the room background renderer
  room = new Room(roomImg, roomData);

  // Create the player
  character = new Character(charImg);

  // Character class selection
  classSelection = new ClassSelection();

  // Start in the starting room
  character.setRoom(dungeon.rooms[0]);
  noSmooth(); // keep this last please

  introMusic = new Audio("src/assets/Intro.mp3");
  introMusic.loop = true;
}

function draw() {
  if (gameState === "title") {
    titleScreen.drawTitleScreen();
    return;
  }
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
  background(35);

  cursor("src/assets/Cursor.png")
  //room.loadRoom();
  room.loadRoom(character.currentRoom);

  if (isSelectingClass) {
    classSelection.draw();
  } else {
    character.movement(dungeon);
  }

  // Draw temporary doorway indicators
<<<<<<< Updated upstream
  room.drawDoors(character.currentRoom);

  
=======
  room.drawDoors(character.currentRoom, hasLivingEnemies(character.currentRoom));
>>>>>>> Stashed changes
}

function keyPressed() {
  if (gameState === "title") {
    if (titleScreen.handleKey(key)) startGame();
    return;
  }

  if (key === "p" || key === "P") {
    if (introMusic.paused) {
      introMusic.play().catch((err) => console.error("Audio failed:", err));
    } else {
      introMusic.pause();
    }
  }

  // Press R to regenerate the dungeon
  if (key === "i" || key === "I") {
    character.showHitbox = !character.showHitbox;
  }

  if (key === "r" || key === "R") {
    dungeon.generateDungeon();

    // Return the player to the starting room
    character.reset(dungeon.rooms[0]);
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

<<<<<<< Updated upstream
function mousePressed() {
  if (gameState === "title" && titleScreen.handleClick()) {
    startGame();
  }
}

function startGame() {
  gameState = "game";
  introMusic.play().catch((err) => console.error("Audio failed:", err));
=======
function startGame() {
  gameState = "game";
  introMusic.play().catch((err) => console.error("Audio failed:", err));
}


function mousePressed() {
  if (gameState === "title" && titleScreen.handleClick()) {
    startGame();
  }
>>>>>>> Stashed changes
}