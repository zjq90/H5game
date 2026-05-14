class Peashooter extends Plant {
    constructor(col, row) {
        super('PEASHOOTER', col, row);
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
            'normal'
        );
        game.projectiles.push(projectile);
        AudioManager.playSound('shoot');
    }
}