class Plant {
    constructor(type, col, row) {
        this.type = type;
        this.col = col;
        this.row = row;
        this.config = CONSTANTS.PLANTS[type];
        this.health = this.config.health;
        this.maxHealth = this.config.health;
        this.x = CONSTANTS.GRID.OFFSET_X + col * CONSTANTS.GRID.CELL_WIDTH + CONSTANTS.GRID.CELL_WIDTH / 2;
        this.y = CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT + CONSTANTS.GRID.CELL_HEIGHT / 2;
        this.lastAction = 0;
        this.active = true;
    }
    
    update(deltaTime, game) {
    }
    
    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(this.x - 30, this.y - 55, 60, 6);
        
        ctx.fillStyle = healthPercent > 0.5 ? '#32CD32' : healthPercent > 0.25 ? '#FFA500' : '#DC143C';
        ctx.fillRect(this.x - 30, this.y - 55, 60 * healthPercent, 6);
        
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.icon, this.x, this.y);
    }
}