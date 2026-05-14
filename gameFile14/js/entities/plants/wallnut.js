class Wallnut extends Plant {
    constructor(col, row) {
        super('WALLNUT', col, row);
    }
    
    draw(ctx) {
        super.draw(ctx);
        
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent < 0.5) {
            ctx.font = '20px Arial';
            ctx.fillStyle = '#8B4513';
            ctx.fillText(healthPercent < 0.25 ? '💥' : '💢', this.x, this.y + 25);
        }
    }
}