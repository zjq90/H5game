class Zombie {
    constructor(type, row) {
        this.type = type;
        this.row = row;
        this.config = CONSTANTS.ZOMBIES[type];
        this.health = this.config.health;
        this.maxHealth = this.config.health;
        this.x = CONSTANTS.GRID.OFFSET_X + CONSTANTS.GRID.COLS * CONSTANTS.GRID.CELL_WIDTH + 50;
        this.y = CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT + CONSTANTS.GRID.CELL_HEIGHT / 2;
        this.speed = this.config.speed;
        this.baseSpeed = this.config.speed;
        this.lastAttack = 0;
        this.active = true;
        this.slowedUntil = 0;
        this.targetPlant = null;
    }
    
    update(deltaTime, game) {
        const now = Date.now();
        
        if (now < this.slowedUntil) {
            this.speed = this.baseSpeed * 0.5;
        } else {
            this.speed = this.baseSpeed;
        }
        
        this.targetPlant = null;
        for (const plant of game.plants) {
            if (plant.row === this.row && Math.abs(plant.x - this.x) < 30) {
                this.targetPlant = plant;
                break;
            }
        }
        
        if (this.targetPlant) {
            if (now - this.lastAttack >= this.config.attackInterval) {
                this.targetPlant.takeDamage(this.config.damage);
                this.lastAttack = now;
                AudioManager.playSound('zombie_hit');
            }
        } else {
            this.x -= this.speed * deltaTime;
        }
        
        if (this.x < CONSTANTS.GRID.OFFSET_X - 20) {
            game.gameOver(false);
        }
    }
    
    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.active = false;
        }
    }
    
    applySlow(effect, duration) {
        const now = Date.now();
        this.slowedUntil = Math.max(this.slowedUntil, now + duration);
    }
    
    draw(ctx) {
        const now = Date.now();
        if (now < this.slowedUntil) {
            ctx.fillStyle = 'rgba(135, 206, 235, 0.3)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 35, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(this.x - 30, this.y - 50, 60, 6);
        
        ctx.fillStyle = healthPercent > 0.5 ? '#32CD32' : healthPercent > 0.25 ? '#FFA500' : '#DC143C';
        ctx.fillRect(this.x - 30, this.y - 50, 60 * healthPercent, 6);
        
        ctx.font = '45px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.icon, this.x, this.y);
    }
}