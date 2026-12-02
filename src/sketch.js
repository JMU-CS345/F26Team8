
let dungeon;
let room;
let roomImg;
let character;
let charImg;
let fireImg = [];
let iceImg;
let grassImg;
let mages = [];
let fireSpells = [];
let classSelection;
let isSelectingClass = true;
let roomData;

function preload() {
  roomImg = loadImage("src/assets/Room.png")
  charImg = loadImage("src/assets/character.png");
  roomData = loadJSON("src/rooms.json");

  //they do nothing but break when deleted so...
  fireImg = loadImage("src/assets/fire.png");
  iceImg = loadImage("src/assets/ice.png");
  grassImg = loadImage("src/assets/grass.png");

  fireImages = [
    loadImage("src/assets/Fire/Mage2.png"),
    loadImage("src/assets/Fire/F1.png"),
    loadImage("src/assets/Fire/F2.png"),
    loadImage("src/assets/Fire/F3.png"),
    loadImage("src/assets/Fire/F4.png"),
    loadImage("src/assets/Fire/F5.png"),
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
  
}

function setup() {
  createCanvas(960, 640); //width, height

  // Generate the dungeon
  dungeon = new Dungeon();
  dungeon.generateDungeon();

  // Create the room background renderer
  room = new Room(roomImg, roomData);

  // Create the player
  character = new Character(fireImages, iceImages, grassImages);

  // Character class selection
  classSelection = new ClassSelection();

  // Start in the starting room
  character.setRoom(dungeon.rooms[0]);
  noSmooth(); // keep this last please
  frameRate(60);
}

function draw() {
  background(35);

  cursor("src/assets/Cursor.png")
  //room.loadRoom();
  room.loadRoom(character.currentRoom);

  if (isSelectingClass) {
    classSelection.draw();
  } else {
    character.movement(dungeon);
    character.update();
    character.display();
  }
  

  // Draw temporary doorway indicators
  room.drawDoors(character.currentRoom);

  
}


function keyPressed() {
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

// could be used for future things, doesn't help too much with animation
function keyReleased(){
    console.log("IM DOING MY PART <3")
  }
