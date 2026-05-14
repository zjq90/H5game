class Snowpea extends Plant {
    constructor(col, row) {
        super('SNOWPEA', col, row);
    }
    
    update(deltaTime, game) {
        const now = Date.now();
        if (now - this.lastAction >= this.config.attackInterval) {
            const zombiesInRow = game.zombies.filter(z => z.row === this.row && z.x > this.x);
            if (zombiesInRow.length > 0) {
                this.shoot(game);
                this.lastAction = now;
            }
        }
    }
    
    shoot(game) {
        const projectile = new Projectile(
            this.x + 20,
            this.y,
            this.config.damage,
            'snow',
            this.config.slowEffect,
            this.config.slowDuration
        );
        game.projectiles.push(projectile);
        AudioManager.playSound('shoot');
    }
    
    draw(ctx) {
        ctx.fillStyle = 'rgba(135, 206, 235, 0.2)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 35, 0, Math.PI * 2);
        ctx.fill();
        
        super.draw(ctx);
    }
}