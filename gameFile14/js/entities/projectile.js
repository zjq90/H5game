class Projectile {
    constructor(x, y, damage, type = 'normal', slowEffect = 0, slowDuration = 0) {
        this.x = x;
        this.y = y;
        this.damage = damage;
        this.type = type;
        this.slowEffect = slowEffect;
        this.slowDuration = slowDuration;
        this.speed = 8;
        this.active = true;
        this.icon = type === 'snow' ? '🔵' : '🟢';
    }
    
    update(deltaTime, game) {
        this.x += this.speed;
        
        const maxX = CONSTANTS.GRID.OFFSET_X + CONSTANTS.GRID.COLS * CONSTANTS.GRID.CELL_WIDTH + 100;
        if (this.x > maxX) {
            this.active = false;
            return;
        }
        
        for (const zombie of game.zombies) {
            if (zombie.row !== null && Math.abs(zombie.x - this.x) < 25 && Math.abs(zombie.y - this.y) < 25) {
                zombie.takeDamage(this.damage);
                if (this.type === 'snow') {
                    zombie.applySlow(this.slowEffect, this.slowDuration);
                }
                this.active = false;
                break;
            }
        }
    }
    
    draw(ctx) {
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, this.x, this.y);
    }
}