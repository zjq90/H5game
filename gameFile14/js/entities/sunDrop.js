class SunDrop {
    constructor(x, y, isFalling = true) {
        this.x = x;
        this.y = isFalling ? 50 : y;
        this.targetY = y;
        this.isFalling = isFalling;
        this.value = CONSTANTS.SUN.VALUE;
        this.active = true;
        this.createdAt = Date.now();
        this.lifetime = CONSTANTS.SUN.LIFETIME;
        this.bounceOffset = 0;
        this.bounceTime = 0;
    }
    
    update(deltaTime, game) {
        if (this.isFalling) {
            this.y += 2;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.isFalling = false;
            }
        } else {
            this.bounceTime += deltaTime * 0.005;
            this.bounceOffset = Math.sin(this.bounceTime) * 5;
        }
        
        if (Date.now() - this.createdAt > this.lifetime) {
            this.active = false;
        }
    }
    
    collect(game) {
        game.addSun(this.value);
        this.active = false;
        AudioManager.playSound('sun');
    }
    
    draw(ctx) {
        ctx.font = '35px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 15;
        
        ctx.fillText('☀️', this.x, this.y + this.bounceOffset);
        
        ctx.shadowBlur = 0;
    }
    
    isHit(x, y) {
        const dx = x - this.x;
        const dy = y - (this.y + this.bounceOffset);
        return Math.sqrt(dx * dx + dy * dy) < 30;
    }
}