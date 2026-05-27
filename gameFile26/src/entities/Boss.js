class Boss {
    constructor(game, bossType, x, y) {
        this.game = game;
        this.bossType = bossType;
        this.x = x;
        this.y = y;
        
        const config = GameConfig.BOSS.ICE_DEMON;
        this.name = config.name;
        this.maxHealth = config.health;
        this.health = config.health;
        this.phases = config.phases;
        this.color = config.color;
        this.points = config.points;
        this.attackInterval = config.attackInterval;
        this.phaseHealthThreshold = config.phaseHealthThreshold;

        this.width = 80;
        this.height = 100;
        this.velocityX = 0;
        this.velocityY = 0;
        this.direction = Direction.LEFT;
        
        this.currentPhase = BossPhase.PHASE1;
        this.attackTimer = 0;
        this.currentAttack = null;
        this.attackProjectiles = [];
        
        this.physicsEnabled = false;
        this.onGround = false;
        
        this.animFrame = 0;
        this.animTimer = 0;
        this.hitFlashTimer = 0;
        this.invincible = false;
        
        this.active = true;
        this.phaseTransitioning = false;
        this.transitionTimer = 0;
        
        this.weaknessActive = false;
        this.weaknessTimer = 0;
        this.iceCoreDropped = false;

        this.movementPattern = 'hover';
        this.movementTimer = 0;
        this.baseY = y;
        this.isSwooping = false;
        this.swoopTargetY = 0;
        this.swoopPauseTimer = 0;
        this.swoopCooldown = 0;
        this.swoopCycle = 0;
    }

    update(deltaTime, platforms, players, snowballs) {
        if (!this.active) return;

        this.updateMovement(deltaTime, players);
        this.updateAttacks(deltaTime, players);
        this.updateProjectiles(deltaTime, players);
        this.updatePhase(deltaTime);
        this.checkSnowballCollisions(snowballs);
        this.updateAnimation(deltaTime);

        if (this.hitFlashTimer > 0) {
            this.hitFlashTimer -= deltaTime * 1000;
        }

        if (this.weaknessActive) {
            this.weaknessTimer -= deltaTime * 1000;
            if (this.weaknessTimer <= 0) {
                this.weaknessActive = false;
            }
        }
    }

    updateMovement(deltaTime, players) {
        this.movementTimer += deltaTime;

        if (this.swoopCooldown > 0) {
            this.swoopCooldown -= deltaTime;
        }

        if (this.isSwooping) {
            this.updateSwoop(deltaTime);
            return;
        }

        switch (this.currentPhase) {
            case BossPhase.PHASE1:
                this.x += Math.sin(this.movementTimer * 0.5) * 2;
                this.y = this.baseY + Math.sin(this.movementTimer * 0.8) * 30;
                if (this.swoopCooldown <= 0 && this.movementTimer > 4) {
                    this.startSwoop(players);
                }
                break;
            case BossPhase.PHASE2:
                this.x += Math.sin(this.movementTimer * 0.8) * 3;
                this.y = this.baseY + Math.sin(this.movementTimer * 1.2) * 40;
                if (this.swoopCooldown <= 0 && this.movementTimer > 3) {
                    this.startSwoop(players);
                }
                break;
            case BossPhase.PHASE3:
                this.x += Math.sin(this.movementTimer * 1.2) * 4;
                this.y = this.baseY + Math.sin(this.movementTimer * 1.5) * 50;
                if (this.swoopCooldown <= 0 && this.movementTimer > 2) {
                    this.startSwoop(players);
                }
                break;
        }

        this.x = Helpers.clamp(this.x, 50, GameConfig.WIDTH - this.width - 50);
    }

    startSwoop(players) {
        this.isSwooping = true;
        this.swoopCycle = 0;
        this.swoopTargetY = GameConfig.HEIGHT - 200;
        this.swoopPauseTimer = 0;
        this.movementTimer = 0;
    }

    updateSwoop(deltaTime) {
        if (this.swoopCycle === 0) {
            this.y += 5;
            this.x += Math.sin(this.movementTimer * 3) * 2;
            if (this.y >= this.swoopTargetY) {
                this.y = this.swoopTargetY;
                this.swoopCycle = 1;
                this.swoopPauseTimer = 0;
            }
        } else if (this.swoopCycle === 1) {
            this.swoopPauseTimer += deltaTime;
            this.x += Math.sin(this.movementTimer * 2) * 2;
            const pauseDuration = this.currentPhase === BossPhase.PHASE3 ? 1.5 : 2.5;
            if (this.swoopPauseTimer >= pauseDuration) {
                this.swoopCycle = 2;
            }
        } else if (this.swoopCycle === 2) {
            this.y -= 4;
            this.x += Math.sin(this.movementTimer * 2) * 3;
            if (this.y <= this.baseY) {
                this.y = this.baseY;
                this.isSwooping = false;
                this.swoopCooldown = this.currentPhase === BossPhase.PHASE3 ? 2 : 3;
                this.movementTimer = 0;
            }
        }

        this.x = Helpers.clamp(this.x, 50, GameConfig.WIDTH - this.width - 50);
    }

    updateAttacks(deltaTime, players) {
        if (this.phaseTransitioning) return;

        this.attackTimer += deltaTime * 1000;
        
        const interval = this.attackInterval / this.currentPhase;
        if (this.attackTimer >= interval) {
            this.performAttack(players);
            this.attackTimer = 0;
        }
    }

    performAttack(players) {
        const attackType = this.chooseAttack();
        
        switch (attackType) {
            case BossAttackType.ICE_CONE:
                this.shootIceCone(players);
                break;
            case BossAttackType.SNOW_STORM:
                this.summonSnowStorm();
                break;
            case BossAttackType.ICE_SPIKES:
                this.shootIceSpikes();
                break;
        }
    }

    chooseAttack() {
        const attacks = [BossAttackType.ICE_CONE];
        if (this.currentPhase >= BossPhase.PHASE2) {
            attacks.push(BossAttackType.SNOW_STORM);
        }
        if (this.currentPhase >= BossPhase.PHASE3) {
            attacks.push(BossAttackType.ICE_SPIKES);
        }
        return Helpers.randomChoice(attacks);
    }

    shootIceCone(players) {
        const nearestPlayer = this.findNearestPlayer(players);
        if (!nearestPlayer) return;

        const dx = nearestPlayer.x - this.x;
        const dy = nearestPlayer.y - this.y;
        const angle = Math.atan2(dy, dx);

        for (let i = -1; i <= 1; i++) {
            const spreadAngle = angle + i * 0.3;
            this.attackProjectiles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height,
                velocityX: Math.cos(spreadAngle) * 5,
                velocityY: Math.sin(spreadAngle) * 5,
                type: 'ice_cone',
                damage: 1,
                active: true,
                size: 15
            });
        }
    }

    summonSnowStorm() {
        for (let i = 0; i < 8; i++) {
            this.attackProjectiles.push({
                x: Helpers.randomRange(50, GameConfig.WIDTH - 50),
                y: -20,
                velocityX: Helpers.randomRange(-1, 1),
                velocityY: Helpers.randomRange(3, 6),
                type: 'snow_storm',
                damage: 1,
                active: true,
                size: 20
            });
        }
    }

    shootIceSpikes() {
        for (let i = 0; i < 5; i++) {
            this.attackProjectiles.push({
                x: this.x + (i * 20),
                y: this.y + this.height,
                velocityX: 0,
                velocityY: 4,
                type: 'ice_spike',
                damage: 1,
                active: true,
                size: 12,
                delay: i * 200,
                timer: 0
            });
        }
    }

    findNearestPlayer(players) {
        let nearest = null;
        let minDist = Infinity;
        
        for (const player of players) {
            const dist = Helpers.distance(this.x, this.y, player.x, player.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = player;
            }
        }
        
        return nearest;
    }

    updateProjectiles(deltaTime, players) {
        for (let i = this.attackProjectiles.length - 1; i >= 0; i--) {
            const proj = this.attackProjectiles[i];

            if (proj.delay && proj.delay > 0) {
                proj.delay -= deltaTime * 1000;
                continue;
            }

            proj.x += proj.velocityX;
            proj.y += proj.velocityY;

            if (proj.type === 'ice_cone') {
                proj.velocityY += 0.1;
            }

            if (proj.y > GameConfig.HEIGHT + 50 || proj.x < -50 || proj.x > GameConfig.WIDTH + 50) {
                this.attackProjectiles.splice(i, 1);
                continue;
            }

            for (const player of players) {
                if (Helpers.rectCircleCollision(player.getBounds(), proj.x, proj.y, proj.size)) {
                    player.takeDamage();
                    this.attackProjectiles.splice(i, 1);
                    break;
                }
            }
        }
    }

    checkSnowballCollisions(snowballs) {
        for (let i = snowballs.length - 1; i >= 0; i--) {
            const snowball = snowballs[i];
            if (!snowball.active) continue;

            if (Helpers.rectCircleCollision(this.getBounds(), snowball.x, snowball.y, snowball.radius)) {
                this.takeHit(snowball.power);
                snowball.active = false;
            }
        }
    }

    takeHit(power = 1) {
        if (this.invincible || this.phaseTransitioning) return;

        const damage = this.weaknessActive ? power * 2 : power;
        this.health -= damage;
        this.hitFlashTimer = 200;

        if (this.health <= 0) {
            this.die();
        }
    }

    updatePhase(deltaTime) {
        const healthPercent = this.health / this.maxHealth;
        
        let newPhase = BossPhase.PHASE1;
        if (healthPercent <= 0.33) newPhase = BossPhase.PHASE3;
        else if (healthPercent <= 0.66) newPhase = BossPhase.PHASE2;

        if (newPhase > this.currentPhase) {
            this.currentPhase = newPhase;
            this.phaseTransitioning = true;
            this.transitionTimer = 2000;
            this.invincible = true;
            this.attackProjectiles = [];
            this.iceCoreDropped = false;
        }

        if (this.phaseTransitioning) {
            this.transitionTimer -= deltaTime * 1000;
            if (!this.iceCoreDropped && this.transitionTimer < 1500) {
                this.iceCoreDropped = true;
            }
            if (this.transitionTimer <= 0) {
                this.phaseTransitioning = false;
                this.invincible = false;
            }
        }
    }

    getPendingIceCore() {
        if (this.iceCoreDropped) {
            this.iceCoreDropped = false;
            return new PowerUp(
                this.game,
                'ice_core',
                this.x + this.width / 2 - 12,
                this.y + this.height,
                GameConfig.POWERUPS.ICE_CORE
            );
        }
        return null;
    }

    dropIceCore() {
        const iceCore = new PowerUp(
            this.game,
            'ice_core',
            this.x + this.width / 2,
            this.y + this.height,
            GameConfig.POWERUPS.ICE_CORE
        );
        return iceCore;
    }

    activateWeakness() {
        this.weaknessActive = true;
        this.weaknessTimer = 5000;
    }

    die() {
        this.active = false;
        this.game.addScore(this.points);
        this.game.iceCores++;

        for (let i = 0; i < 30; i++) {
            const angle = (Math.PI * 2 * i) / 30;
            const speed = Math.random() * 8 + 2;
            this.game.addParticle(
                this.x + this.width / 2,
                this.y + this.height / 2,
                i % 2 === 0 ? '#00FFFF' : '#88DDFF',
                Math.cos(angle) * speed,
                Math.sin(angle) * speed - 3,
                60
            );
        }

        audioManager.playChainClear();
    }

    updateAnimation(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 0.1) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 6;
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();

        if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer / 50) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        if (this.phaseTransitioning) {
            ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.01) * 0.3;
        }

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        this.renderBossBody(ctx, centerX, centerY);
        this.renderBossFace(ctx, centerX, centerY - 10);
        this.renderBossAura(ctx, centerX, centerY);
        this.renderProjectiles(ctx);
        this.renderHealthBar(ctx);
        this.renderPhaseIndicator(ctx);

        if (this.weaknessActive) {
            this.renderWeaknessIndicator(ctx);
        }

        ctx.restore();
    }

    renderBossBody(ctx, centerX, centerY) {
        const bodyColor = this.currentPhase === BossPhase.PHASE3 ? '#FF4444' :
                          this.currentPhase === BossPhase.PHASE2 ? '#FF8800' : this.color;

        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = '#004466';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 15, 35, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(centerX, centerY - 10, 25, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.moveTo(centerX - 30, centerY - 5);
        ctx.lineTo(centerX - 55, centerY - 30);
        ctx.lineTo(centerX - 25, centerY - 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX + 30, centerY - 5);
        ctx.lineTo(centerX + 55, centerY - 30);
        ctx.lineTo(centerX + 25, centerY - 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 30);
        ctx.lineTo(centerX - 5, centerY - 40);
        ctx.lineTo(centerX + 5, centerY - 40);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    renderBossFace(ctx, centerX, centerY) {
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.ellipse(centerX - 8, centerY - 5, 5, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX + 8, centerY - 5, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(centerX - 8, centerY - 5, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 8, centerY - 5, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX - 12, centerY + 8);
        ctx.lineTo(centerX - 5, centerY + 12);
        ctx.lineTo(centerX, centerY + 8);
        ctx.lineTo(centerX + 5, centerY + 12);
        ctx.lineTo(centerX + 12, centerY + 8);
        ctx.stroke();
    }

    renderBossAura(ctx, centerX, centerY) {
        const auraRadius = 60 + Math.sin(Date.now() * 0.005) * 10;
        const auraColor = this.currentPhase === BossPhase.PHASE3 ? 'rgba(255, 50, 50, 0.15)' :
                          this.currentPhase === BossPhase.PHASE2 ? 'rgba(255, 150, 0, 0.15)' :
                          'rgba(0, 200, 255, 0.15)';
        
        ctx.fillStyle = auraColor;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
        ctx.fill();
    }

    renderProjectiles(ctx) {
        for (const proj of this.attackProjectiles) {
            if (proj.delay && proj.delay > 0) continue;

            ctx.save();
            ctx.fillStyle = proj.type === 'ice_cone' ? '#00BFFF' :
                           proj.type === 'snow_storm' ? '#E0F0FF' : '#88CCFF';
            
            ctx.beginPath();
            
            switch (proj.type) {
                case 'ice_cone':
                    ctx.moveTo(proj.x, proj.y - proj.size);
                    ctx.lineTo(proj.x - proj.size / 2, proj.y + proj.size / 2);
                    ctx.lineTo(proj.x + proj.size / 2, proj.y + proj.size / 2);
                    ctx.closePath();
                    break;
                case 'snow_storm':
                    ctx.arc(proj.x, proj.y, proj.size, 0, Math.PI * 2);
                    break;
                case 'ice_spike':
                    ctx.moveTo(proj.x, proj.y - proj.size);
                    ctx.lineTo(proj.x - 4, proj.y);
                    ctx.lineTo(proj.x + 4, proj.y);
                    ctx.closePath();
                    break;
            }
            
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        }
    }

    renderHealthBar(ctx) {
        const barWidth = 200;
        const barHeight = 12;
        const barX = this.x + this.width / 2 - barWidth / 2;
        const barY = this.y - 25;

        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        const healthPercent = this.health / this.maxHealth;
        const healthColor = healthPercent > 0.6 ? '#00FF00' :
                           healthPercent > 0.3 ? '#FFFF00' : '#FF0000';
        
        ctx.fillStyle = healthColor;
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.name} - 阶段${this.currentPhase}`, barX + barWidth / 2, barY - 5);
    }

    renderPhaseIndicator(ctx) {
        const phaseY = this.y + this.height + 15;
        for (let i = 1; i <= this.phases; i++) {
            const phaseX = this.x + this.width / 2 - (this.phases - 1) * 10 + (i - 1) * 20;
            ctx.fillStyle = i <= this.currentPhase ? '#FF4444' : '#666666';
            ctx.beginPath();
            ctx.arc(phaseX, phaseY, 6, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    renderWeaknessIndicator(ctx) {
        ctx.save();
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = '#FF0000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('弱点暴露!', this.x + this.width / 2, this.y - 35);
        ctx.restore();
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
    module.exports = Boss;
}