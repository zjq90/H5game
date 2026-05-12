export default class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'player');
        this.sprite.setCollideWorldBounds(true);
        this.sprite.body.setBoundsRectangle(new Phaser.Geom.Rectangle(0, 50, 480, 540));
        
        this.speed = window.playerState.speedValues[window.playerState.speedLevel - 1];
        this.shootCooldown = 0;
        this.weaponCooldowns = [200, 180, 220, 150, 160];
        this.shield = null;
        
        this.createShield();
    }
    
    createShield() {
        if (window.playerState.hasShield) {
            this.shield = this.scene.add.circle(this.sprite.x, this.sprite.y, 25, 0x00ffff, 0.3);
            this.shield.setStrokeStyle(2, 0x00ffff, 0.6);
        }
    }
    
    update(cursors, time) {
        if (window.playerState.isPaused) return;
        
        this.speed = window.playerState.speedValues[window.playerState.speedLevel - 1];
        
        this.sprite.setVelocity(0);
        
        if (cursors.left.isDown) {
            this.sprite.setVelocityX(-this.speed * 32);
        } else if (cursors.right.isDown) {
            this.sprite.setVelocityX(this.speed * 32);
        }
        
        if (cursors.up.isDown) {
            this.sprite.setVelocityY(-this.speed * 32);
        } else if (cursors.down.isDown) {
            this.sprite.setVelocityY(this.speed * 32);
        }
        
        if (time > this.shootCooldown) {
            if (cursors.shoot.isDown) {
                this.shoot();
                this.shootCooldown = time + this.weaponCooldowns[window.playerState.currentWeapon];
            }
        }
        
        if (this.shield) {
            this.shield.setPosition(this.sprite.x, this.sprite.y);
        }
        
        if (window.playerState.isInvincible) {
            this.sprite.setAlpha(this.sprite.alpha === 1 ? 0.5 : 1);
        } else {
            this.sprite.setAlpha(1);
        }
    }
    
    shoot() {
        const weaponIndex = window.playerState.currentWeapon;
        const level = window.gameData.weaponLevels[weaponIndex];
        const x = this.sprite.x;
        const y = this.sprite.y - 20;
        
        window.audioManager.playShoot();
        
        switch(weaponIndex) {
            case 0:
                this.shootScatter(x, y, level);
                break;
            case 1:
                this.shootPierce(x, y, level);
                break;
            case 2:
                this.shootTrack(x, y, level);
                break;
            case 3:
                this.shootFire(x, y, level);
                break;
            case 4:
                this.shootLaser(x, y, level);
                break;
        }
    }
    
    shootScatter(x, y, level) {
        const angles = [0];
        if (level >= 2) angles.push(-15, 15);
        if (level >= 3) angles.push(-30, 30);
        if (level >= 4) angles.push(-45, 45);
        
        angles.forEach(angle => {
            const rad = Phaser.Math.DegToRad(angle);
            const bullet = this.scene.playerBullets.create(x, y, 'bullet_scatter');
            bullet.setVelocity(Math.sin(rad) * 300, -Math.cos(rad) * 500);
            bullet.damage = 1;
            bullet.pierceCount = 1;
        });
    }
    
    shootPierce(x, y, level) {
        const bullet = this.scene.playerBullets.create(x, y, 'bullet_pierce');
        bullet.setVelocity(0, -600);
        bullet.damage = 1 + level * 0.5;
        bullet.pierceCount = level + 1;
    }
    
    shootTrack(x, y, level) {
        const targets = this.scene.enemies.getChildren().slice(0, level + 1);
        targets.forEach((target, i) => {
            const bullet = this.scene.playerBullets.create(x + (i - targets.length/2) * 15, y, 'bullet_track');
            bullet.target = target;
            bullet.setVelocity(0, -400);
            bullet.damage = 1.5;
            bullet.pierceCount = 1;
            bullet.isTracking = true;
        });
        
        if (targets.length === 0) {
            const bullet = this.scene.playerBullets.create(x, y, 'bullet_track');
            bullet.setVelocity(0, -500);
            bullet.damage = 1.5;
            bullet.pierceCount = 1;
        }
    }
    
    shootFire(x, y, level) {
        const width = 20 + level * 10;
        for (let i = -width/2; i <= width/2; i += 10) {
            const bullet = this.scene.playerBullets.create(x + i, y, 'bullet_fire');
            bullet.setVelocity(0, -700);
            bullet.damage = 0.5;
            bullet.pierceCount = 999;
            bullet.setAlpha(0.7);
        }
    }
    
    shootLaser(x, y, level) {
        const bullet = this.scene.playerBullets.create(x, y, 'bullet_laser');
        bullet.setVelocity(0, -800);
        bullet.damage = 2 + level;
        bullet.pierceCount = level + 2;
        bullet.setDisplaySize(6 + level, 50);
    }
    
    useBomb() {
        if (!window.playerState.canUseBomb) return false;
        
        const currentLevel = window.gameData.weaponLevels[window.playerState.currentWeapon];
        let cost = 1;
        if (currentLevel >= 2) cost = 2;
        if (currentLevel >= 3) cost = 3;
        
        if (window.playerState.bombs < cost) return false;
        
        window.playerState.bombs -= cost;
        window.playerState.canUseBomb = false;
        
        window.audioManager.playBomb();
        
        this.scene.cameras.main.shake(500, 0.02);
        
        const bombEffect = this.scene.add.circle(this.sprite.x, this.sprite.y, 10, 0xffff00, 0.8);
        this.scene.tweens.add({
            targets: bombEffect,
            radius: 500,
            alpha: 0,
            duration: 800,
            onComplete: () => bombEffect.destroy()
        });
        
        this.scene.enemies.getChildren().forEach(enemySprite => {
            if (enemySprite.active) {
                const enemy = enemySprite.getData('enemy');
                if (enemy) {
                    enemy.takeDamage(100);
                }
            }
        });
        
        if (this.scene.boss && this.scene.boss.sprite.active) {
            this.scene.boss.takeDamage(50);
        }
        
        this.scene.time.delayedCall(1000, () => {
            window.playerState.canUseBomb = true;
        });
        
        return true;
    }
    
    switchWeapon() {
        window.playerState.currentWeapon = (window.playerState.currentWeapon + 1) % 5;
    }
    
    switchSpeed() {
        window.playerState.speedLevel = window.playerState.speedLevel % 4 + 1;
    }
    
    takeDamage() {
        if (window.playerState.isInvincible) return false;
        
        if (window.playerState.hasShield && this.shield) {
            window.playerState.hasShield = false;
            this.shield.destroy();
            this.shield = null;
            window.audioManager.playHit();
            return false;
        }
        
        window.playerState.health--;
        window.audioManager.playHit();
        
        if (window.playerState.health <= 0) {
            return true;
        }
        
        window.playerState.isInvincible = true;
        this.scene.time.delayedCall(2000, () => {
            window.playerState.isInvincible = false;
        });
        
        return false;
    }
    
    getPosition() {
        return { x: this.sprite.x, y: this.sprite.y };
    }
}