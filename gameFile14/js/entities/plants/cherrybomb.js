class Cherrybomb extends Plant {
    constructor(col, row) {
        super('CHERRYBOMB', col, row);
        this.plantedTime = Date.now();
        this.exploded = false;
    }
    
    update(deltaTime, game) {
        const now = Date.now();
        if (!this.exploded && now - this.plantedTime >= this.config.fuseTime) {
            this.explode(game);
        }
    }
    
    explode(game) {
        this.exploded = true;
        this.active = false;
        
        const explosionRadius = this.config.explosionRadius * CONSTANTS.GRID.CELL_WIDTH;
        
        game.zombies.forEach(zombie => {
            const dx = zombie.x - this.x;
            const dy = zombie.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= explosionRadius) {
                zombie.takeDamage(this.config.damage);
            }
        });
        
        game.createExplosion(this.x, this.y);
        AudioManager.playSound('explosion');
    }
    
    draw(ctx) {
        if (!this.exploded) {
            const elapsed = Date.now() - this.plantedTime;
            const flash = Math.sin(elapsed * 0.02) > 0;
            
            if (flash) {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, 40, 0, Math.PI * 2);
                ctx.fill();
            }
            
            super.draw(ctx);
        }
    }
}