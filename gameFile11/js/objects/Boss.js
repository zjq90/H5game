export default class Boss {
    constructor(scene, level) {
        this.scene = scene;
        this.level = level;
        
        const bossTextures = [
            'boss_gold', 'boss_wood', 'boss_water',
            'boss_fire', 'boss_earth', 'boss_sun', 'boss_moon'
        ];
        
        const bossNames = [
            '金甲巨像', '树灵女王', '深海巨鲸',
            '火山领主', '大地守卫', '恒星核心', '月之祭司'
        ];
        
        const healthValues = [100, 150, 200, 250, 300, 350, 400];
        
        this.sprite = scene.physics.add.sprite(240, -50, bossTextures[level - 1]);
        this.maxHealth = healthValues[level - 1];
        this.health = this.maxHealth;
        this.name = bossNames[level - 1];
        this.phase = 0;
        this.attackTimer = 0;
        this.moveTimer = 0;
        this.isEntering = true;
        
        this.createHealthBar();
        
        scene.tweens.add({
            targets: this.sprite,
            y: 100,
            duration: 2000,
            ease: 'Power2',
            onComplete: () => {
                this.isEntering = false;
                window.audioManager.playBossWarning();
            }
        });
    }
    
    createHealthBar() {
        this.healthBarBg = this.scene.add.rectangle(240, 30, 300, 15, 0x333333);
        this.healthBar = this.scene.add.rectangle(240, 30, 300, 15, 0x00ff00);
        this.nameText = this.scene.add.text(240, 30, this.name, {
            fontSize: '12px',
            fill: '#ffffff'
        }).setOrigin(0.5);
    }
    
    update(time, playerPos) {
        if (this.isEntering) return;
        
        this.moveTimer += 0.02;
        this.attackTimer += 1;
        
        this.sprite.x = 240 + Math.sin(this.moveTimer) * 100;
        this.sprite.y = 100 + Math.cos(this.moveTimer * 0.7) * 30;
        
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent < 0.3 && this.phase < 2) {
            this.phase = 2;
        } else if (healthPercent < 0.6 && this.phase < 1) {
            this.phase = 1;
        }
        
        const attackInterval = 60 - this.phase * 15;
        if (this.attackTimer > attackInterval) {
            this.performAttack(playerPos);
            this.attackTimer = 0;
        }
    }
    
    performAttack(playerPos) {
        switch(this.level) {
            case 1: this.attackGold(playerPos); break;
            case 2: this.attackWood(playerPos); break;
            case 3: this.attackWater(playerPos); break;
            case 4: this.attackFire(playerPos); break;
            case 5: this.attackEarth(playerPos); break;
            case 6: this.attackSun(playerPos); break;
            case 7: this.attackMoon(playerPos); break;
        }
    }
    
    attackGold(playerPos) {
        const bulletCount = 5 + this.phase * 3;
        for (let i = 0; i < bulletCount; i++) {
            const angle = Phaser.Math.DegToRad(-90 + (i - bulletCount/2) * 15);
            const bullet = this.createBossBullet();
            this.scene.physics.velocityFromRotation(angle, 150, bullet.body.velocity);
        }
    }
    
    attackWood(playerPos) {
        for (let i = 0; i < 3; i++) {
            this.scene.time.delayedCall(i * 300, () => {
                const bullet = this.createBossBullet(0x00ff00);
                const angle = Phaser.Math.Angle.Between(
                    this.sprite.x, this.sprite.y, playerPos.x + (i - 1) * 30, playerPos.y
                );
                this.scene.physics.velocityFromRotation(angle, 180, bullet.body.velocity);
            });
        }
    }
    
    attackWater(playerPos) {
        const bulletCount = 8 + this.phase * 4;
        for (let i = 0; i < bulletCount; i++) {
            const angle = Phaser.Math.DegToRad(i * (360 / bulletCount));
            const bullet = this.createBossBullet(0x00ffff);
            this.scene.physics.velocityFromRotation(angle, 120, bullet.body.velocity);
        }
        
        if (this.phase >= 1 && Math.random() < 0.3) {
            for (let i = 0; i < 3; i++) {
                this.scene.time.delayedCall(i * 500, () => {
                    const trap = this.createBossBullet(0x88ffff);
                    trap.setPosition(Phaser.Math.Between(50, 430), 200);
                    trap.setVelocity(0, 50);
                });
            }
        }
    }
    
    attackFire(playerPos) {
        const startAngle = -120 + this.phase * 20;
        const endAngle = -60 - this.phase * 20;
        for (let angle = startAngle; angle <= endAngle; angle += 10) {
            const bullet = this.createBossBullet(0xff6600);
            this.scene.physics.velocityFromRotation(Phaser.Math.DegToRad(angle), 200, bullet.body.velocity);
        }
        
        if (this.phase >= 2) {
            for (let i = 0; i < 5; i++) {
                this.scene.time.delayedCall(i * 200, () => {
                    const ground = this.createBossBullet(0xff4400);
                    ground.setPosition(Phaser.Math.Between(50, 430), 600);
                    ground.setVelocity(0, -100);
                });
            }
        }
    }
    
    attackEarth(playerPos) {
        for (let i = 0; i < 2 + this.phase; i++) {
            const rock = this.createBossBullet(0x888888);
            rock.setDisplaySize(12, 12);
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x + (i - 1) * 40, this.sprite.y, playerPos.x, playerPos.y
            );
            this.scene.physics.velocityFromRotation(angle, 100, rock.body.velocity);
        }
        
        if (this.phase >= 1 && this.attackTimer % 180 === 0) {
            for (let i = 0; i < 8; i++) {
                const wave = this.createBossBullet(0xaaaaaa);
                wave.setPosition(30 + i * 60, 150);
                wave.setVelocity(0, 150);
            }
        }
    }
    
    attackSun(playerPos) {
        const laserCount = 3 + this.phase * 2;
        for (let i = 0; i < laserCount; i++) {
            this.scene.time.delayedCall(i * 100, () => {
                const laser = this.createBossBullet(0xffff00);
                laser.setDisplaySize(4, 30);
                laser.setPosition(Phaser.Math.Between(30, 450), this.sprite.y + 50);
                laser.setVelocity(0, 300);
            });
        }
    }
    
    attackMoon(playerPos) {
        if (this.phase >= 1 && this.attackTimer % 120 === 0) {
            const cloneX = Phaser.Math.Between(100, 380);
            const clone = this.createBossBullet(0x666666);
            clone.setPosition(cloneX, 80);
            clone.setDisplaySize(20, 20);
            clone.setVelocity(Phaser.Math.Between(-100, 100), 50);
        }
        
        if (this.phase >= 2 && this.attackTimer % 90 === 0) {
            this.sprite.setPosition(Phaser.Math.Between(100, 380), Phaser.Math.Between(60, 140));
        }
        
        const bullet = this.createBossBullet(0x9999ff);
        const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, playerPos.x, playerPos.y);
        this.scene.physics.velocityFromRotation(angle, 200, bullet.body.velocity);
    }
    
    createBossBullet(color = 0xffff00) {
        const bullet = this.scene.enemyBullets.create(this.sprite.x, this.sprite.y + 30, 'boss_bullet');
        return bullet;
    }
    
    takeDamage(damage) {
        this.health -= damage;
        
        const healthPercent = Math.max(0, this.health / this.maxHealth);
        this.healthBar.width = 300 * healthPercent;
        
        if (healthPercent > 0.6) {
            this.healthBar.setFillStyle(0x00ff00);
        } else if (healthPercent > 0.3) {
            this.healthBar.setFillStyle(0xffff00);
        } else {
            this.healthBar.setFillStyle(0xff0000);
        }
        
        if (this.health <= 0) {
            this.die();
            return true;
        }
        return false;
    }
    
    die() {
        window.playerState.score += 5000 * this.level;
        window.audioManager.playExplosion();
        
        for (let i = 0; i < 10; i++) {
            this.scene.time.delayedCall(i * 100, () => {
                const particles = this.scene.add.circle(
                    this.sprite.x + Phaser.Math.Between(-30, 30),
                    this.sprite.y + Phaser.Math.Between(-30, 30),
                    10, 0xff6600
                );
                this.scene.tweens.add({
                    targets: particles,
                    radius: 50,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => particles.destroy()
                });
            });
        }
        
        this.healthBarBg.destroy();
        this.healthBar.destroy();
        this.nameText.destroy();
        this.sprite.destroy();
        
        this.scene.time.delayedCall(2000, () => {
            this.scene.levelComplete();
        });
    }
    
    destroy() {
        if (this.healthBarBg) this.healthBarBg.destroy();
        if (this.healthBar) this.healthBar.destroy();
        if (this.nameText) this.nameText.destroy();
        if (this.sprite) this.sprite.destroy();
    }
}