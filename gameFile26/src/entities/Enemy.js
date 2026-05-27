class Enemy {
    constructor(game, type, x, y) {
        this.game = game;
        this.type = type;
        this.x = x;
        this.y = y;
        
        const config = this.getEnemyConfig(type);
        this.name = config.name;
        this.maxHealth = config.freezeHits;
        this.health = config.freezeHits;
        this.speed = config.speed;
        this.color = config.color;
        this.points = config.points;
        this.behavior = config.behavior;
        this.fireInterval = config.fireInterval || 0;

        this.width = 40;
        this.height = 40;
        this.velocityX = 0;
        this.velocityY = 0;
        this.direction = Direction.LEFT;
        
        this.state = EnemyState.PATROL;
        this.physicsEnabled = true;
        this.onGround = false;
        this.onPlatform = null;

        this.patrolTimer = 0;
        this.patrolDuration = 2000;
        this.jumpTimer = 0;
        this.jumpInterval = 3000;
        
        this.stunTimer = 0;
        this.hitFlashTimer = 0;

        this.floatY = y;
        this.floatSpeed = 1;
        this.floatAmplitude = 30;
        this.floatTimer = 0;

        this.fireTimer = 0;
        this.fires = [];

        this.animFrame = 0;
        this.animTimer = 0;

        this.freezeProgress = 0;
        this.frozen = false;
    }

    getEnemyConfig(type) {
        const configs = {
            snow_monster: GameConfig.ENEMIES.SNOW_MONSTER,
            flying_snow: GameConfig.ENEMIES.FLYING_SNOW,
            lava_monster: GameConfig.ENEMIES.LAVA_MONSTER
        };
        return configs[type] || GameConfig.ENEMIES.SNOW_MONSTER;
    }

    update(deltaTime, platforms, players) {
        if (this.state === EnemyState.DEAD) return;

        if (this.state === EnemyState.STUNNED) {
            this.stunTimer -= deltaTime * 1000;
            if (this.stunTimer <= 0) {
                this.state = EnemyState.PATROL;
            }
            return;
        }

        if (this.state === EnemyState.FROZEN) return;

        this.updateBehavior(deltaTime, platforms, players);
        this.updateFires(deltaTime, players);
        this.updateAnimation(deltaTime);

        if (this.hitFlashTimer > 0) {
            this.hitFlashTimer -= deltaTime * 1000;
        }
    }

    updateBehavior(deltaTime, platforms, players) {
        switch (this.behavior) {
            case 'patrol_jump':
                this.updatePatrolJump(deltaTime, platforms);
                break;
            case 'float_descend':
                this.updateFloatDescend(deltaTime);
                break;
            case 'crawl_fire':
                this.updateCrawlFire(deltaTime, platforms, players);
                break;
        }
    }

    updatePatrolJump(deltaTime, platforms) {
        this.patrolTimer += deltaTime * 1000;
        
        if (this.patrolTimer >= this.patrolDuration) {
            this.direction *= -1;
            this.patrolTimer = 0;
            this.patrolDuration = Helpers.randomRange(1500, 3000);
        }

        this.velocityX = this.speed * this.direction;
        
        this.jumpTimer += deltaTime * 1000;
        if (this.jumpTimer >= this.jumpInterval && this.onGround) {
            this.velocityY = -8;
            this.onGround = false;
            this.jumpTimer = 0;
            this.jumpInterval = Helpers.randomRange(2000, 5000);
        }

        physicsSystem.update(this, platforms, deltaTime);
    }

    updateFloatDescend(deltaTime) {
        this.floatTimer += deltaTime;
        this.y = this.floatY + Math.sin(this.floatTimer * this.floatSpeed) * this.floatAmplitude;
        this.x += this.speed * this.direction;

        if (this.x <= 50 || this.x >= GameConfig.WIDTH - 50 - this.width) {
            this.direction *= -1;
        }
    }

    updateCrawlFire(deltaTime, platforms, players) {
        this.patrolTimer += deltaTime * 1000;
        
        if (this.patrolTimer >= this.patrolDuration) {
            this.direction *= -1;
            this.patrolTimer = 0;
            this.patrolDuration = Helpers.randomRange(2000, 4000);
        }

        this.velocityX = this.speed * this.direction;
        physicsSystem.update(this, platforms, deltaTime);

        this.fireTimer += deltaTime * 1000;
        if (this.fireTimer >= this.fireInterval) {
            this.shootFire();
            this.fireTimer = 0;
        }
    }

    shootFire() {
        this.fires.push({
            x: this.x + (this.direction === Direction.RIGHT ? this.width : 0),
            y: this.y + this.height / 2,
            velocityX: this.direction * 4,
            velocityY: 0,
            active: true,
            timer: 0,
            maxTime: 2000
        });
    }

    updateFires(deltaTime, players) {
        for (let i = this.fires.length - 1; i >= 0; i--) {
            const fire = this.fires[i];
            fire.x += fire.velocityX;
            fire.y += fire.velocityY;
            fire.timer += deltaTime * 1000;

            if (fire.timer > fire.maxTime || fire.x < -20 || fire.x > GameConfig.WIDTH + 20) {
                this.fires.splice(i, 1);
                continue;
            }

            for (const player of players) {
                if (Helpers.rectCollision(player.getBounds(), {
                    x: fire.x - 8, y: fire.y - 8, width: 16, height: 16
                })) {
                    player.takeDamage();
                    this.fires.splice(i, 1);
                    break;
                }
            }
        }
    }

    takeHit(power = 1) {
        this.health -= power;
        this.hitFlashTimer = 200;

        if (this.type === 'snow_monster') {
            this.state = EnemyState.STUNNED;
            this.stunTimer = 500;
        }

        this.freezeProgress = 1 - (this.health / this.maxHealth);

        if (this.health <= 0) {
            this.freeze();
        }
    }

    freeze() {
        this.state = EnemyState.FROZEN;
        this.frozen = true;
        this.velocityX = 0;
        this.velocityY = 0;
        audioManager.playFreeze();
    }

    die() {
        this.state = EnemyState.DEAD;
        this.game.addScore(this.points);
        
        for (let i = 0; i < 10; i++) {
            this.game.addParticle(
                this.x + this.width / 2,
                this.y + this.height / 2,
                this.color,
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8 - 3,
                30
            );
        }
    }

    updateAnimation(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 0.15) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    render(ctx) {
        if (this.state === EnemyState.DEAD) return;

        ctx.save();

        if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer / 50) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        if (this.state === EnemyState.FROZEN) {
            this.renderFrozen(ctx);
            ctx.restore();
            return;
        }

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        switch (this.type) {
            case 'snow_monster':
                this.renderSnowMonster(ctx, centerX, centerY);
                break;
            case 'flying_snow':
                this.renderFlyingSnow(ctx, centerX, centerY);
                break;
            case 'lava_monster':
                this.renderLavaMonster(ctx, centerX, centerY);
                break;
        }

        this.renderFreezeProgress(ctx);
        this.renderFires(ctx);

        ctx.restore();
    }

    renderSnowMonster(ctx, centerX, centerY) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#AAAAAA';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 5, 18, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX, centerY - 8, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX - 4, centerY - 10, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 4, centerY - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 4, 4, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();

        if (this.state === EnemyState.STUNNED) {
            ctx.strokeStyle = '#FFFF00';
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                const angle = -Math.PI / 2 + (i - 1) * 0.3;
                ctx.beginPath();
                ctx.moveTo(centerX + Math.cos(angle) * 15, centerY - 20 + Math.sin(angle) * 5);
                ctx.lineTo(centerX + Math.cos(angle) * 25, centerY - 20 + Math.sin(angle) * 10);
                ctx.stroke();
            }
        }
    }

    renderFlyingSnow(ctx, centerX, centerY) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#88BBFF';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, 20, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(180, 220, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(centerX - 15, centerY - 3, 12, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(centerX + 15, centerY - 3, 12, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX - 5, centerY - 2, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 5, centerY - 2, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX - 3, centerY + 5);
        ctx.lineTo(centerX + 3, centerY + 5);
        ctx.stroke();
    }

    renderLavaMonster(ctx, centerX, centerY) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#CC3300';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 5, 18, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FF6600';
        ctx.beginPath();
        ctx.arc(centerX, centerY - 5, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(centerX - 3, centerY - 7, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 3, centerY - 7, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX - 3, centerY - 7, 1, 0, Math.PI * 2);
        ctx.arc(centerX + 3, centerY - 7, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF4400';
        const flameOffset = Math.sin(Date.now() * 0.01) * 3;
        ctx.beginPath();
        ctx.moveTo(centerX - 8, centerY - 12);
        ctx.lineTo(centerX - 3, centerY - 20 + flameOffset);
        ctx.lineTo(centerX, centerY - 12);
        ctx.lineTo(centerX + 3, centerY - 22 - flameOffset);
        ctx.lineTo(centerX + 8, centerY - 12);
        ctx.fill();
    }

    renderFrozen(ctx) {
        ctx.fillStyle = 'rgba(150, 220, 255, 0.7)';
        ctx.strokeStyle = '#88CCFF';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(this.x - 3, this.y - 3, this.width + 6, this.height + 6, 5);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(this.x + 5 + i * 12, this.y);
            ctx.lineTo(this.x + 10 + i * 12, this.y + this.height);
            ctx.stroke();
        }
    }

    renderFreezeProgress(ctx) {
        if (this.freezeProgress > 0 && this.freezeProgress < 1) {
            ctx.save();
            ctx.fillStyle = '#88DDFF';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            
            const barWidth = 30;
            const barX = this.x + this.width / 2 - barWidth / 2;
            const barY = this.y - 10;
            
            ctx.fillRect(barX, barY, barWidth * this.freezeProgress, 4);
            ctx.strokeRect(barX, barY, barWidth, 4);
            ctx.restore();
        }
    }

    renderFires(ctx) {
        for (const fire of this.fires) {
            ctx.save();
            ctx.fillStyle = '#FF4400';
            ctx.beginPath();
            ctx.arc(fire.x, fire.y, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFF00';
            ctx.beginPath();
            ctx.arc(fire.x, fire.y, 4, 0, Math.PI * 2);
            ctx.fill();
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

    canMeltIceSculptures() {
        return this.type === 'lava_monster';
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Enemy;
}