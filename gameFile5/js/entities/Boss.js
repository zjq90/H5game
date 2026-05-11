class Boss extends Enemy {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, {
            health: 500 * getBossHealthMultiplier(),
            speed: 30,
            damage: 2,
            scoreValue: 5000,
            attackCooldown: 500,
            isPatrol: false,
            ...config
        });
        
        this.enemyType = GameConfig.ENEMY_TYPES.BOSS;
        this.maxHealth = this.health;
        
        this.createGraphics();
        this.setSize(80, 80);
        this.setOffset(0, 0);
        
        this.phase = 1;
        this.maxPhase = 3;
        this.phaseThresholds = [0.66, 0.33];
        
        this.moveDirection = 1;
        this.moveRange = 200;
        this.startX = x;
        
        this.attackPattern = 0;
        this.attackTimer = 0;
        this.patternDuration = 3000;
        
        this.homingCooldown = 3000;
        this.lastHomingTime = 0;
    }
    
    createGraphics() {
        const existingTexture = this.scene.textures.get('boss_texture');
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            graphics.fillStyle(0xcc0000, 1);
            graphics.fillRoundedRect(20, 20, 80, 80, 10);
            
            graphics.fillStyle(0xff4444, 1);
            graphics.fillRect(35, 45, 50, 10);
            
            graphics.fillStyle(0x000000, 1);
            graphics.fillRect(40, 47, 15, 6);
            graphics.fillRect(65, 47, 15, 6);
            
            graphics.fillStyle(0xff0000, 1);
            graphics.fillTriangle(60, 5, 40, 20, 80, 20);
            
            graphics.fillStyle(0x444444, 1);
            graphics.fillRect(0, 60, 20, 10);
            graphics.fillRect(100, 60, 20, 10);
            
            graphics.generateTexture('boss_texture', 120, 120);
            graphics.destroy();
        }
        
        this.setTexture('boss_texture');
    }
    
    update() {
        if (!this.active) return;
        
        this.checkPhaseTransition();
        this.move();
        this.updateAttacks();
    }
    
    checkPhaseTransition() {
        const healthPercent = this.health / this.maxHealth;
        
        let newPhase = 1;
        if (healthPercent < this.phaseThresholds[1]) {
            newPhase = 3;
        } else if (healthPercent < this.phaseThresholds[0]) {
            newPhase = 2;
        }
        
        if (newPhase > this.phase) {
            this.phase = newPhase;
            this.onPhaseChange();
        }
    }
    
    onPhaseChange() {
        this.scene.cameras.main.shake(500, 0.02);
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('explosion');
        }
        
        if (this.phase === 2) {
            this.speed = 50;
            this.attackCooldown = 400;
        } else if (this.phase === 3) {
            this.speed = 70;
            this.attackCooldown = 300;
        }
        
        this.scene.updateBossHUD();
    }
    
    move() {
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.moveDirection *= -1;
        }
        
        this.setVelocityX(this.moveDirection * this.speed);
    }
    
    updateAttacks() {
        const now = this.scene.time.now;
        this.attackTimer += this.scene.game.loop.delta;
        
        if (this.attackTimer >= this.patternDuration / this.phase) {
            this.attackTimer = 0;
            this.attackPattern = (this.attackPattern + 1) % 4;
        }
        
        switch (this.attackPattern) {
            case 0:
                this.radialBurst();
                break;
            case 1:
                this.directedAttack();
                break;
            case 2:
                this.spiralPattern();
                break;
            case 3:
                this.homingAttack();
                break;
        }
    }
    
    radialBurst() {
        const now = this.scene.time.now;
        if (now - this.lastAttackTime < this.attackCooldown * 2) return;
        this.lastAttackTime = now;
        
        const bulletCount = Math.ceil(8 * getBulletDensity() * this.phase);
        
        if (this.scene.enemyBulletPool) {
            this.scene.enemyBulletPool.fireRadial(
                this.x,
                this.y,
                bulletCount,
                0,
                360,
                {
                    damage: this.damage,
                    speed: 200,
                    color: GameConfig.COLORS.RED,
                    type: 'large'
                }
            );
        }
    }
    
    directedAttack() {
        const now = this.scene.time.now;
        if (now - this.lastAttackTime < this.attackCooldown) return;
        this.lastAttackTime = now;
        
        const player = this.scene.player;
        if (!player || !player.active) return;
        
        const angleToPlayer = Phaser.Math.Angle.Between(
            this.x, this.y,
            player.x, player.y
        ) * 180 / Math.PI;
        
        const spread = 30;
        const bulletCount = 3 + this.phase;
        const angleStep = spread / (bulletCount - 1);
        const startAngle = angleToPlayer - spread / 2;
        
        if (this.scene.enemyBulletPool) {
            for (let i = 0; i < bulletCount; i++) {
                const angle = startAngle + (i * angleStep);
                this.scene.enemyBulletPool.fireBullet(
                    this.x,
                    this.y,
                    angle,
                    {
                        damage: this.damage,
                        speed: 300,
                        color: GameConfig.COLORS.ORANGE
                    }
                );
            }
        }
    }
    
    spiralPattern() {
        const now = this.scene.time.now;
        if (now - this.lastAttackTime < this.attackCooldown * 0.5) return;
        this.lastAttackTime = now;
        
        const time = this.scene.time.now / 100;
        const bulletCount = 2 * this.phase;
        
        if (this.scene.enemyBulletPool) {
            for (let i = 0; i < bulletCount; i++) {
                const baseAngle = (time + i * (180 / bulletCount)) % 360;
                this.scene.enemyBulletPool.fireBullet(
                    this.x,
                    this.y,
                    baseAngle,
                    {
                        damage: this.damage,
                        speed: 250,
                        color: GameConfig.COLORS.PINK
                    }
                );
            }
        }
    }
    
    homingAttack() {
        const now = this.scene.time.now;
        if (now - this.lastHomingTime < this.homingCooldown) return;
        this.lastHomingTime = now;
        
        const player = this.scene.player;
        if (!player || !player.active) return;
        
        const homingCount = this.phase;
        
        if (this.scene.enemyBulletPool) {
            for (let i = 0; i < homingCount; i++) {
                const angle = i * 120;
                this.scene.enemyBulletPool.fireBullet(
                    this.x,
                    this.y,
                    angle,
                    {
                        damage: this.damage,
                        speed: 200,
                        color: GameConfig.COLORS.CYAN,
                        type: 'homing',
                        isHoming: true
                    },
                    player
                );
            }
        }
    }
    
    takeDamage(amount) {
        super.takeDamage(amount);
        this.scene.updateBossHUD();
    }
    
    die() {
        GlobalState.score += this.scoreValue;
        
        for (let i = 0; i < 5; i++) {
            this.scene.time.delayedCall(i * 200, () => {
                if (this.active) {
                    const offsetX = Phaser.Math.Between(-40, 40);
                    const offsetY = Phaser.Math.Between(-40, 40);
                    this.scene.createExplosion(this.x + offsetX, this.y + offsetY);
                }
            });
        }
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('bomb');
        }
        
        this.scene.cameras.main.shake(1000, 0.03);
        
        if (this.scene.powerUpSpawner) {
            for (let i = 0; i < 3; i++) {
                this.scene.time.delayedCall(i * 300, () => {
                    this.scene.powerUpSpawner.spawn(
                        this.x + Phaser.Math.Between(-30, 30),
                        this.y,
                        [GameConfig.POWERUPS.P, GameConfig.POWERUPS.L, GameConfig.POWERUPS.B][i]
                    );
                });
            }
        }
        
        this.scene.time.delayedCall(1500, () => {
            this.scene.victory();
        });
        
        super.destroy();
    }
}
