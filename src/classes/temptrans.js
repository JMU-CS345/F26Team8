let advance = 0;

class temptrans{
    constructor(images){
        this.images = images;
        this.transition = "";
        this.durations = [];
        this.currentFrame = 0;
        this.lastFrameUpdate = 0;
        this.restarted = false;
        this.finished = false;
    }

    start(name){
        this.transition = name;
        this.fixDurations();
        this.restarted = false;
        this.finished = false;
    }

    update(){

        this.playTransition();
    }
    fixDurations(){
        switch (this.transition){
            case "death":
                this.durations = [60,60,60,60,60,80,80,80,20,20,20,20,20,20,20,80,80,80,60,60,60,60,60];
        }

        this.currentFrame = 0;
        this.lastFrameUpdate = millis();
    }

    playTransition(){
        if (this.durations.length === 0){
            return;
        }

        let duration = this.durations[this.currentFrame];
        if (millis() - this.lastFrameUpdate >= duration){
            
            if (this.currentFrame < this.durations.length - 1){
                this.currentFrame++;
            } else {
                this.finished = true;
            }
            this.lastFrameUpdate = millis();
        }
        
        switch(this.transition) {
            
            case "death":
                advance = this.currentFrame * 240;
                image(this.images, 0,0, 960, 640, advance, 0, 240, 160);
                if (this.currentFrame === 13 && !this.restarted){
                    this.restarted = true;
                }
                break;
        }
    }

    reset(){
        this.transition = "";
        this.durations = [];
        this.currentFrame = 0;
        this.lastFrameUpdate = 0;
        this.restarted = false;
        this.finished = false;
    }
}