class Projectile {
    constructor(options) {
        this.x = options.x;
        this.y = options.y;
        this.target = options.target;
        this.damage = options.damage;
        this.speed = options.speed;
        this.color = options.color;
        this.splashRadius = options.splashRadius || 0;
        this.homing = options.homing || false;
        this.slowFactor = options.slowFactor || 1;
        this.slowDuration = options.slowDuration || 0;
        this.pierce = options.pierce || false;
        this.sourceTower = options.sourceTower;

        this.expired = false;
        this.hit = false;
        this.vx = 0;
        this.vy = 0;

        this.updateDirection();
    }

    updateDirection() {
        if (!this.target) return;
        
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 0) {
            this.vx = (dx / dist) * this.speed;
            this.vy = (dy / dist) * this.speed;
        }
    }

    update(game) {
        if (this.expired) return;

        if (!this.target || this.target.hp <= 0) {
            this.expired = true;
            return;
        }

        if (this.homing) {
            this.updateDirection();
        }

        this.x += this.vx;
        this.y += this.vy;

        const dist = Util.distance(this.x, this.y, this.target.x, this.target.y);
        if (dist < this.target.size) {
            this.hit = true;
            this.expired = true;
            if (this.splashRadius > 0) {
                game.audio.playSound('explosion');
            }
        }

        if (this.x < 0 || this.x > game.map.columns * CONFIG.TILE_SIZE ||
            this.y < 0 || this.y > game.map.rows * CONFIG.TILE_SIZE) {
            this.expired = true;
        }
    }

    render(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}
