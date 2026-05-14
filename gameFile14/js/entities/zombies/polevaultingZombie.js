class PolevaultingZombie extends Zombie {
    constructor(row) {
        super('POLEVAULTING', row);
        this.hasJumped = false;
        this.jumpTarget = null;
        this.isJumping = false;
        this.jumpProgress = 0;
    }
    
    update(deltaTime, game) {
        if (this.isJumping) {
            this.jumpProgress += deltaTime * 0.003;
            if (this.jumpProgress >= 1) {
                this.isJumping = false;
                this.hasJumped = true;
                this.x = this.jumpTarget + 40;
            }
            return;
        }
        
        if (!this.hasJumped) {
            for (const plant of game.plants) {
                if (plant.row === this.row && this.x - plant.x < 50 && this.x - plant.x > 0) {
                    this.startJump(plant.x);
                    break;
                }
            }
        }
        
        super.update(deltaTime, game);
    }
    
    startJump(targetX) {
        this.isJumping = true;
        this.jumpProgress = 0;
        this.jumpTarget = targetX;
    }
    
    draw(ctx) {
        if (this.isJumping) {
            const jumpHeight = Math.sin(this.jumpProgress * Math.PI) * 50;
            ctx.save();
            ctx.translate(0, -jumpHeight);
        }
        
        super.draw(ctx);
        
        if (this.isJumping) {
            ctx.restore();
        }
    }
}