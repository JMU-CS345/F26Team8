
class Room {
    constructor(img, roomData) {
        this.img = img;
        this.roomData = roomData; // necessary
        this.currentlyLocked;
        this.wallHitboxes = [];
        this.unlockAnimation = false;
        this.unlockDurations = Array(3).fill(100);
        this.unlockFrame = 0;
        this.lastUnlockFrameUpdate = 0;
    }
    

    /*loadRoom() {
       
        imageMode(CORNER);
        image(this.img, 0, 0, 960, 640);
    }*/

    // Creates the room based on JSON prebuilt Map Structure
    // Numbers correspond to corners, Letters correspond to wall type
    // Empty for bare floor, D for Door

    // Idea, pass in the current room and the json file instead of the json array
    // using the method for draw doors, detect the connection types, then attach the
    //specific room type

    roomTen(){
        return "room10";
    }

    loadRoom(currentRoom, exitsLocked) {
        this.wallHitboxes = [];
        this.exitsLocked = exitsLocked;
        if(exitsLocked){
            this.currentlyLocked = true;
        }

        if (this.currentlyLocked && !exitsLocked && !this.unlockAnimation){
            this.unlockAnimation = true;
            this.unlockFrame = 1;
            this.lastUnlockFrameUpdate = millis();
        }
        if (this.unlockAnimation && millis() - this.lastUnlockFrameUpdate >= 100){
            this.unlockFrame++;
            if (this.unlockFrame > 3){
                this.unlockFrame = 0;
            }
            this.lastUnlockFrameUpdate = millis();
        }

        let roomType = this.roomData[this.getRoomType(currentRoom)];
        imageMode(CORNER);
        // Rows
        for (let i = 0; i < roomType.length; i++){
            // Columns
            for (let j = 0; j < roomType[i].length; j++){
                let curTile = roomType[i][j];
                //Tile Selection
                switch (curTile){
                    case "": // Empty
                        image(this.img, (j * 64), (i * 64), 64, 64, 32, 32, 32, 32);
                        
                        break;
                    case "1": // Corner (Top Left)
                        image(this.img,(j * 64), (i * 64), 64, 64, 0, 0, 32, 32);
                        this.wallHitboxes.push({x: j*64, y:i*64, w:32, h:32});
                        break;
                    case "2": // Corner (Top Right)
                        image(this.img,(j * 64), (i * 64), 64, 64, 64, 0, 32, 32);
                        this.wallHitboxes.push({x: j*64 + 48, y:i*64, w:16, h:32});
                        break;
                    case "3": // Corner (Bottom Left)
                        image(this.img,(j * 64), (i * 64), 64, 64, 0, 64, 32, 32);
                        this.wallHitboxes.push({x: j*64, y:i*64 + 48, w:32, h:32});
                        break;
                    case "4": // Corner (Bottom Right)
                        image(this.img, (j * 64), (i * 64), 64, 64, 64, 64, 32, 32);
                        this.wallHitboxes.push({x: j*64 + 48, y:i*64 + 48, w:32, h:32});
                        break;
                    case "T": //Top Wall
                        image(this.img, (j * 64),(i * 64), 64, 64, 32, 0, 32, 32);
                        this.wallHitboxes.push({x: j*64, y:i*64, w:64, h:32});
                        break;
                    case "B": // Bottom Wall
                        image(this.img, (j * 64),(i * 64), 64, 64, 32, 64, 32, 32);
                        this.wallHitboxes.push({x: j*64, y:i*64 + 16, w:64, h:32});
                        break;
                    case "S1": // Left Wall
                        image(this.img, (j * 64),(i * 64), 64, 64, 0, 32, 32, 32);
                        this.wallHitboxes.push({x: j*64, y:i*64, w:32, h:64});
                        break;
                    case "S2": // Right Wall
                        image(this.img, (j * 64),(i * 64), 64, 64, 64, 32, 32, 32);
                        this.wallHitboxes.push({x: j*64 + 48, y:i*64, w:32, h:64});
                        break;
                    case "TD":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                    case "BD":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                    case "SD1":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                    case "SD1_1":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                    case "SD2":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                    case "SD2_1":
                        this.doorlock(i,j,exitsLocked, curTile);
                        break;
                }
                
                
            }

        }
        if (this.unlockAnimation && this.unlockFrame === 0) {
            this.unlockAnimation = false;
            this.currentlyLocked = false;
        }
    }

    drawDoors(currentRoom, exitsLocked = false) {
        if (!currentRoom) return;

        const doorSize = 140;
        const doorThickness = 15;

        rectMode(CENTER);
        noStroke();

        // Top doorway
        fill(!currentRoom.connections.up ? "red" : exitsLocked ? "orange" : "lime");
        rect(480, doorThickness / 2, doorSize, doorThickness);

        // Bottom doorway
        fill(!currentRoom.connections.down ? "red" : exitsLocked ? "orange" : "lime");
        rect(480, 640 - doorThickness / 2, doorSize, doorThickness);

        // Left doorway
        fill(!currentRoom.connections.left ? "red" : exitsLocked ? "orange" : "lime");
        rect(doorThickness / 2, 320, doorThickness, doorSize);

        // Right doorway
        fill(!currentRoom.connections.right ? "red" : exitsLocked ? "orange" : "lime");
        rect(960 - doorThickness / 2, 320, doorThickness, doorSize);

        if (currentRoom.type === "boss" && currentRoom.nextFloorRoom) {
            // A small floor hatch appears closed during the fight and opens
            // once the boss is defeated.
            const hatchOpen = !exitsLocked;
            push();
            rectMode(CENTER);
            stroke(hatchOpen ? "#ffe18a" : "#6b5360");
            strokeWeight(4);
            fill(hatchOpen ? "#352b3d" : "#765c68");
            rect(width / 2, height / 2, 94, 42, 7);
            if (hatchOpen) {
                noFill();
                stroke("#e9c66e");
                rect(width / 2, height / 2, 70, 24, 4);
                line(width / 2 - 30, height / 2 + 9, width / 2 + 28, height / 2 - 11);
                noStroke();
                fill(255, 235, 175);
                textAlign(CENTER, CENTER);
                textSize(12);
                text("Press E", width / 2, height / 2 - 34);
            } else {
                noStroke();
                fill(255, 220, 120);
                circle(width / 2 + 34, height / 2, 7);
            }
            pop();
        }
    }
    

    getRoomType(currentRoom){
        // A future dungeon can provide a roomData entry for this explicit
        // variant; until then the arena uses the standard connected layout.
        if (currentRoom?.roomVariant && this.roomData[currentRoom.roomVariant]) {
            return currentRoom.roomVariant;
        }
        let choices = [
            null, // it literally doesn't exist :)
            "room12", // 0001 Right
            "room13", // 0010 Left
            "room6", // 0011 Left Right
            "room14", // 0100 Up
            "room10", // 0101 Up Right
            "room8", // 0110 Up Left
            "room4", // 0111 Up Left Right
            "room15", // 1000 Down
            "room11", // 1001 Down Right
            "room9", // 1010 Down Left
            "room2", // 1011 Down Left Right
            "room7", // 1100 Down Up
            "room3", // 1101 Down Up Right
            "room5", // 1110 Down Up Left
            "room1"  // 1111 Down Up Left Right
        ]
        if (!currentRoom) return;
        let roomDown, roomUp, roomLeft, roomRight, roomNumber;
        
        // Number Calculation for Room Selection
        roomDown = currentRoom.connections.down ? 8 : 0;
        roomUp = currentRoom.connections.up ? 4 : 0;
        roomLeft = currentRoom.connections.left ? 2 : 0;
        roomRight = currentRoom.connections.right ? 1 : 0;
        
        roomNumber = roomDown + roomUp + roomLeft + roomRight;


        // Isolated rooms (such as the test-only final boss arena) use the
        // complete room tile set while their exits remain disconnected.
        return roomNumber === 0 ? "room1" : choices[roomNumber];
    }
    //ROOMS
  
    doorlock(i,j,exitsLocked,curTile){
        if (exitsLocked){ // edit
            // this.currentlyLocked = true;
            switch (curTile){
                case "TD":
                    image(this.img, (j * 64),(i * 64), 64, 64, 64 + 96, 128, 32, 32);
                    this.wallHitboxes.push({x: j*64, y:i*64, w:64, h:32});
                    break;
                case "BD":
                    image(this.img, (j * 64),(i * 64), 64, 64, 64 + 96, 96, 32, 32);
                    this.wallHitboxes.push({x: j*64, y:i*64 + 16, w:64, h:32});
                    break;
                case "SD1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 0 + 96, 96, 32, 32);
                    this.wallHitboxes.push({x: j*64, y:i*64, w:32, h:64});
                    break;
                case "SD1_1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 0 + 96, 128, 32, 32);
                    this.wallHitboxes.push({x: j*64, y:i*64, w:32, h:64});
                    break;
                case "SD2":
                    image(this.img, (j * 64),(i * 64), 64, 64, 32 + 96, 96, 32, 32);
                    this.wallHitboxes.push({x: j*64 + 48, y:i*64, w:32, h:64});
                    break;
                case "SD2_1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 32 + 96, 128, 32, 32);
                    this.wallHitboxes.push({x: j*64 + 48, y:i*64, w:32, h:64});
                    break;
                
            }
        } else if (this.unlockAnimation){  

            switch (curTile){
                case "TD":
                    this.doorAnim(j,i,64, 128);
                    break;
                case "BD":
                    this.doorAnim(j,i,64, 96);
                    break;
                case "SD1":
                    this.doorAnim(j,i, 0, 96);
                    break;
                case "SD1_1":
                    this.doorAnim(j,i, 0, 128);
                    break;
                case "SD2":
                    this.doorAnim(j,i,32, 96);
                    break;
                case "SD2_1":
                    this.doorAnim(j,i,32, 128);
                    break;
                
            }
            return;
        }else { // leave
            switch (curTile){
                case "TD": //src      x         y      x   y   x   y    x   y
                    image(this.img, (j * 64),(i * 64), 64, 64, 64, 128, 32, 32);
                    break;
                case "BD":
                    image(this.img, (j * 64),(i * 64), 64, 64, 64, 96, 32, 32);
                    break;
                case "SD1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 0, 96, 32, 32);
                    break;
                case "SD1_1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 0, 128, 32, 32);
                    break;
                case "SD2":
                    image(this.img, (j * 64),(i * 64), 64, 64, 32, 96, 32, 32);
                    break;
                case "SD2_1":
                    image(this.img, (j * 64),(i * 64), 64, 64, 32, 128, 32, 32);
                    break;
                
            }
        }
    }
    doorAnim(j, i, locationx, locationy){
      let doorAdvance = this.unlockFrame * 96;
      image(this.img, (j*64), (i*64), 64, 64, locationx + doorAdvance, locationy, 32, 32);
    }
}
