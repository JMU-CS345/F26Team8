class TitleScreen {
    constructor() {
        this.title = "MAGEQUEST";

        // Start button (centered, so x/y are the center point)
        this.button = {
            x: 480,
            y: 360,
            w: 220,
            h: 56,
            label: "Start"
        };
    }

    // Draws the whole title screen
    drawTitleScreen() {
<<<<<<< Updated upstream
        background(12, 10, 28);
        this.drawTitle();
        this.drawButton();
=======
        push();
        background(12, 10, 28);
        this.drawTitle();
        this.drawButton();
        pop();
>>>>>>> Stashed changes
    }

    drawTitle() {
        textAlign(CENTER, CENTER);
        textFont("Georgia");
        textStyle(BOLD);
        textSize(84);
        noStroke();
        fill(214, 178, 94);
        text(this.title, 480, 220);
        textStyle(NORMAL);
    }

    drawButton() {
        let b = this.button;
        let hover = this.isOverButton();

        rectMode(CENTER);
        stroke(214, 178, 94);
        strokeWeight(2);
        fill(hover ? color(214, 178, 94) : color(12, 10, 28));
        rect(b.x, b.y, b.w, b.h, 8);

        noStroke();
        fill(hover ? color(12, 10, 28) : color(214, 178, 94));
        textSize(24);
        text(b.label, b.x, b.y);

        cursor(hover ? HAND : ARROW);
    }

    // Is the mouse over the Start button?
    isOverButton() {
        let b = this.button;
        return mouseX > b.x - b.w / 2 && mouseX < b.x + b.w / 2 &&
               mouseY > b.y - b.h / 2 && mouseY < b.y + b.h / 2;
    }

    // Returns true if the click should start the game
    handleClick() {
        return this.isOverButton();
    }

    // Returns true if the key should start the game
    handleKey(k) {
        return k === "Enter" || k === " ";
    }
}