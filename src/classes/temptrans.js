
class TempTrans {
    constructor(images) {
        this.images = images;
        this.transition = "";
        this.durations = [];
        this.currentFrame = 0;
        this.lastFrameUpdate = 0;
        this.restarted = false;
        this.finished = false;
        this.deathdelay = 1000;
        this.midFrame = 0;
    }

    start(name) {
        this.transition = name;
        this.fixDurations();
        this.restarted = false;
        this.finished = false;
    }

    update() {
        this.playTransition();
    }

    fixDurations() {
        switch (this.transition) {
            case "death":
                this.durations = [
                    60, 60, 60, 60, 60, 80, 80, 80,
                    20, 20, 20, 20, 20, 20, 20,
                    80, 80, 80, 60, 60, 60, 60, 60
                ];
                this.midFrame = 13;
                break;

            case "shop":
                this.durations = Array(23).fill(60);
                this.midFrame = 11;
                break;
            case "dungeon":
                this.durations = Array(23).fill(60);
                this.midFrame = 11;
                break;
        }

        this.currentFrame = 0;
        this.lastFrameUpdate = millis();
    }

    playTransition() {
        if (this.durations.length === 0 || this.finished) {
            return;
        }

        let duration = this.durations[this.currentFrame];

        if (millis() - this.lastFrameUpdate >= duration) {
            if (this.currentFrame < this.durations.length - 1) {
                this.currentFrame++;
            } else {
                this.finished = true;
            }

            this.lastFrameUpdate = millis();
        }

        let adv = this.currentFrame * 240;

        image(
            this.images,
            0, 0, 960, 640,
            adv, 0, 240, 160
        );

        if (this.currentFrame === this.midFrame && !this.restarted) {
            this.restarted = true;
        }
    }

    reset() {
        this.transition = "";
        this.durations = [];
        this.currentFrame = 0;
        this.lastFrameUpdate = 0;
        this.restarted = false;
        this.finished = false;
        this.midFrame = 0;
    }
}
