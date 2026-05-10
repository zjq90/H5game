class Enemy {
    constructor(type, pathIndex, path, waveNumber) {
        const enemyType = ENEMY_TYPES[type];
        if (!enemyType) {
            throw new Error(`Unknown enemy type: ${type}`);
        }

        this.type = type;
        this.name = enemyType.name;
        this.icon = enemyType.icon;
        this.color = enemyType.color;
        this.size = enemyType.size;
        this.armor = enemyType.armor || 0;
        this.isBoss = enemyType.isBoss || false;

        this.maxHp = enemyType.hp * (1 + (waveNumber - 1) * 0.1);
        this.hp = this.maxHp;
        this.baseSpeed = enemyType.speed;
        this.speed = this.baseSpeed;
        this.reward = enemyType.reward;

        this.path = path;
        this.pathIndex = pathIndex;
        
        const startPoint = path[0];
        const center = {
            x: startPoint.x * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
            y: startPoint.y * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2
        };
        this.x = center.x;
        this.y = center.y;

        this.alive = true;
        this.reachedEnd = false;

        this.slowFactor = 1;
        this.slowEndTime = 0;
    }

    applySlow(factor, duration) {
        this.slowFactor = Math.min(this.slowFactor, factor);
        this.slowEndTime = Math.max(this.slowEndTime, Date.now() + duration);
    }

    update(currentTime, game) {
        if (!this.alive) return;

        if (currentTime > this.slowEndTime) {
            this.slowFactor = 1;
        }

        this.speed = this.baseSpeed * this.slowFactor;

        if (this.pathIndex < this.path.length) {
            const target = this.path[this.pathIndex];
            const targetX = target.x * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
            const targetY = target.y * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;

            const dx = targetX - this.x;
            const dy = targetY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.speed) {
                this.x = targetX;
                this.y = targetY;
                this.pathIndex++;
            } else {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        } else {
            this.reachedEnd = true;
            this.alive = false;
            game.onEnemyReachEnd(this);
        }
    }

    takeDamage(damage, game) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
            game.onEnemyKilled(this);
        }
    }

    render(ctx) {
        if (!this.alive) return;

        if (this.isBoss) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 5, 0, Math.PI * 2);
            ctx.strokeStyle = '#d63031';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#d63031';
            ctx.shadowBlur = 15;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, this.x, this.y);

        const barWidth = this.size * 2;
        const barHeight = 5;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.size - 10;

        ctx.fillStyle = '#2d3436';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        const hpPercent = this.hp / this.maxHp;
        let hpColor = '#00b894';
        if (hpPercent < 0.3) hpColor = '#d63031';
        else if (hpPercent < 0.6) hpColor = '#fdcb6e';

        ctx.fillStyle = hpColor;
        ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        if (this.slowFactor < 1) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 3, 0, Math.PI * 2);
            ctx.strokeStyle = '#74b9ff';
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.6;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }
}
