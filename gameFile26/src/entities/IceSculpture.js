class IceSculpture {
    constructor(game, enemy) {
        this.game = game;
        this.enemy = enemy;
        
        this.x = enemy.x;
        this.y = enemy.y;
        this.width = enemy.width + 10;
        this.height = enemy.height + 10;
        
        this.velocityX = 0;
        this.velocityY = 0;
        
        this.direction = Direction.RIGHT;
        this.isRolling = false;
        this.onGround = false;
        
        this.rollDistance = 0;
        this.startY = enemy.y;
        this.chainCount = 0;
        
        this.enemiesFrozen = 1;
        this.mass = 1;
        this.maxSpeed = 8;
        
        this.active = true;
        this.rotation = 0;
        this.breakTimer = 0;
        this.shouldBreak = false;
        this.rollTimer = 0;
        this.maxRollTime = 5000;
        this.lastWallHitTime = 0;
        
        this.points = enemy.points;
        this.physicsEnabled = true;
    }

    update(deltaTime, platforms, enemies) {
        if (!this.active) return;

        if (this.isRolling) {
            this.rollTimer += deltaTime * 1000;
            physicsSystem.updateIceSculpture(this, platforms, enemies);
            this.rotation += this.velocityX * 0.1 * this.direction;
            this.mass = 1 + this.chainCount * 0.5;

            const hitWall = (this.x <= 0 || this.x + this.width >= GameConfig.WIDTH);
            if (hitWall && Date.now() - this.lastWallHitTime > 500) {
                this.lastWallHitTime = Date.now();
                this.velocityX *= 0.7;
                
                if (this.rollTimer > 2000) {
                    this.shouldBreak = true;
                }
            }

            if (this.rollTimer > this.maxRollTime) {
                this.shouldBreak = true;
            }

            if (this.shouldBreak) {
                this.breakTimer += deltaTime * 1000;
                if (this.breakTimer > 500) {
                    this.breakApart();
                }
            }
        } else {
            physicsSystem.update(this, platforms, deltaTime);
        }

        if (this.y > GameConfig.HEIGHT + 100) {
            this.active = false;
        }
    }

    startRolling(direction) {
        if (this.isRolling) return;
        
        this.isRolling = true;
        this.direction = direction;
        this.velocityX = 3;
        this.rollDistance = 0;
        this.startY = this.y;
        
        audioManager.playFreeze();
    }

    addEnemy(enemy) {
        this.enemiesFrozen++;
        this.mass = 1 + this.enemiesFrozen * 0.3;
        this.height = Math.min(this.height + 10, 100);
        this.chainCount++;
    }

    breakApart() {
        this.active = false;
        
        const totalPoints = this.points * (1 + this.chainCount * 0.5);
        this.game.addScore(Math.floor(totalPoints));

        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const speed = Math.random() * 5 + 3;
            this.game.addParticle(
                this.x + this.width / 2,
                this.y + this.height / 2,
                '#88DDFF',
                Math.cos(angle) * speed,
                Math.sin(angle) * speed - 2,
                40
            );
        }

        audioManager.playChainClear();
    }

    checkPlayerCollision(player) {
        if (!this.isRolling) {
            const playerBounds = player.getBounds();
            const sculptureBounds = this.getBounds();
            
            if (Helpers.rectCollision(playerBounds, sculptureBounds)) {
                const pushDirection = player.x < this.x + this.width / 2 ? 1 : -1;
                
                if (player.x + player.width / 2 < this.x + this.width / 2 && 
                    player.direction === Direction.RIGHT) {
                    this.startRolling(1);
                } else if (player.x + player.width / 2 > this.x + this.width / 2 && 
                           player.direction === Direction.LEFT) {
                    this.startRolling(-1);
                }
            }
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        const gradient = ctx.createRadialGradient(
            0, 0, 0,
            0, 0, Math.max(this.width, this.height) / 2
        );
        gradient.addColorStop(0, 'rgba(200, 240, 255, 0.9)');
        gradient.addColorStop(0.5, 'rgba(150, 220, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(100, 180, 255, 0.7)');

        ctx.fillStyle = gradient;
        ctx.strokeStyle = '#88CCFF';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 8);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-this.width / 3 + i * 10, -this.height / 3);
            ctx.lineTo(-this.width / 4 + i * 10, this.height / 3);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.ellipse(-this.width / 4, -this.height / 4, 8, 5, -0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (this.isRolling && this.chainCount > 0) {
            ctx.save();
            ctx.fillStyle = '#FFFF00';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`x${this.chainCount + 1}`, this.x + this.width / 2, this.y - 10);
            ctx.restore();
        }
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = IceSculpture;
}