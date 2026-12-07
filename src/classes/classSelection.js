class ClassSelection {
    constructor(remove) {
        this.remove = remove;
        this.opacity = 255;
        this.finished = false;
        this.lastFade = 0;
    }

    draw() {
        push();
        rectMode(CENTER);
        imageMode(CENTER);
        textAlign(CENTER, CENTER);

        // Center the selection panel and its three evenly spaced choices.
        fill(0, this.opacity);
        noStroke();
        rect(width / 2, height / 2, 940, 620, 30);

        fill(255, this.opacity);
        textSize(40);
        text("Select Your Class", width/2, 90);

        const classX = [220, 480, 740];
        const icons = [fireImg, iceImg, grassImg];
        const names = ["Pyromancer", "Cyromancer", "Botonomancer"];
        //const spells = ["Fireballs", "Ice Beam", "Grass Blade"];
        const keys = ["Q", "E", "F"];

        for (let i = 0; i < classX.length; i++) {
            tint(255, this.opacity);
            image(icons[i], classX[i], 255, 100, 100);

            fill(255, this.opacity);
            textSize(20);
            text(names[i], classX[i], 335);
            textSize(15);
            //text(spells[i], classX[i], 365);

            fill(26, 201, 29, this.opacity);
            rect(classX[i], 440, 110, 44, 8);
            fill(0, this.opacity);
            textSize(15);
            text("Press [" + keys[i] + "]", classX[i], 440);
        }

        noTint();
        
        if (this.remove == true && !this.finished){
            if (millis() - this.lastFade >= 1){
                this.opacity-=15;
                this.lastFade = millis();
            }
            if (this.opacity <=0) {
                this.opacity = 0;
                this.finished = true;
            }
        }
        pop();
    }

}
