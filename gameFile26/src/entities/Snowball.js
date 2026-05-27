class Snowball {
    constructor(game, x, y, velocityX, velocityY, power = 1, range = 1, ownerId = 1) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.power = power;
        this.range = range;
        this.ownerId = ownerId;
        
        this.radius = GameConfig.SNOWBALL.SIZE / 2;
        this.active = true;
        this.gravity = GameConfig.SNOWBALL.GRAVITY;
        this.maxDistance = 800 * range;
        this.traveledDistance = 0;
        this.startX = x;
        
        this.rotation = 0;
        this.rotationSpeed = velocityX > 0 ? 0.3 : -0.3;
    }

    update(deltaTime, platforms, enemies) {
        if (!this.active) return;

        this.velocityY += this.gravity;
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.rotation += this.rotationSpeed;

        this.traveledDistance = Math.abs(this.x - this.startX);
        if (this.traveledDistance > this.maxDistance) {
            this.active = false;
            this.createBreakParticles();
            return;
        }

        if (this.y > GameConfig.HEIGHT + 50 || this.x < -50 || this.x > GameConfig.WIDTH + 50) {
            this.active = false;
            return;
        }

        this.checkPlatformCollisions(platforms);
        this.checkEnemyCollisions(enemies);
    }

    checkPlatformCollisions(platforms) {
        for (const platform of platforms) {
            if (Helpers.rectCircleCollision(platform, this.x, this.y, this.radius)) {
                this.active = false;
                this.createBreakParticles();
                return;
            }
        }
    }

    checkEnemyCollisions(enemies) {
        for (const enemy of enemies) {
            if (enemy.state === EnemyState.DEAD || enemy.state === EnemyState.FROZEN) continue;

            const enemyBounds = enemy.getBounds();
            if (Helpers.rectCircleCollision(enemyBounds, this.x, this.y, this.radius)) {
                this.handleEnemyHit(enemy);
                this.active = false;
                return;
            }
        }
    }

    handleEnemyHit(enemy) {
        enemy.takeHit(this.power);

        for (let i = 0; i < 5; i++) {
            this.game.addParticle(
                this.x,
                this.y,
                '#FFFFFF',
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 5,
                30
            );
        }
    }

    createBreakParticles() {
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            this.game.addParticle(
                this.x,
                this.y,
                '#FFFFFF',
                Math.cos(angle) * 3,
                Math.sin(angle) * 3,
                20
            );
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        const gradient = ctx.createRadialGradient(
            -this.radius * 0.3, -this.radius * 0.3, 0,
            0, 0, this.radius
        );
        gradient.addColorStop(0, '#FFFFFF');
        gradient.addColorStop(0.7, '#E8E8E8');
        gradient.addColorStop(1, '#CCCCCC');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#AAAAAA';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.5, 0);
        ctx.lineTo(this.radius * 0.5, 0);
        ctx.stroke();

        ctx.restore();

        if (this.power > 1) {
            ctx.save();
            ctx.fillStyle = '#4444FF';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`x${this.power}`, this.x, this.y - this.radius - 5);
            ctx.restore();
        }
    }

    getBounds() {
        return {
            x: this.x - this.radius,
            y: this.y - this.radius,
            width: this.radius * 2,
            height: this.radius * 2
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Snowball;
}