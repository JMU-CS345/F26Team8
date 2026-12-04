class ClassSelection {
    constructor() {

    }

    draw() {
        push();
        rectMode(CENTER);
        imageMode(CENTER);
        textAlign(CENTER, CENTER);

        // Center the selection panel and its three evenly spaced choices.
        fill(0);
        noStroke();
        rect(width / 2, height / 2, 780, 500, 30);

        fill(255);
        textSize(40);
        text("Select Your Class", width / 2, 145);

        const classX = [300, 480, 660];
        const icons = [fireImg, iceImg, grassImg];
        const names = ["Fire", "Ice", "Grass"];
        const spells = ["Fireballs", "Ice Beam", "Grass Blade"];
        const keys = ["Q", "E", "F"];

        for (let i = 0; i < classX.length; i++) {
            image(icons[i], classX[i], 255, 100, 100);

            fill(255);
            textSize(20);
            text(names[i], classX[i], 335);
            textSize(15);
            text(spells[i], classX[i], 365);

            fill(26, 201, 29);
            rect(classX[i], 440, 110, 44, 8);
            fill(0);
            textSize(15);
            text("Press [" + keys[i] + "]", classX[i], 440);
        }

        pop();
    }
}
