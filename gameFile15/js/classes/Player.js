class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'player');
        this.sprite.setCollideWorldBounds(true);
        this.sprite.setScale(0.8);
        
        this.lives = GameConfig.PLAYER.INITIAL_LIVES;
        this.score = 0;
        this.weaponLevel = 1;
        this.lastShootTime = 0;
        this.isInvincible = false;
        this.invincibleTimer = null;
        this.lastClearTime = 0;
        this.nextExtraLifeScore = GameConfig.SCORE.EXTRA_LIFE;
        
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.keyA = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.spaceBar = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        
        this.bullets = scene.physics.add.group({
            classType: Bullet,
            maxSize: 20,
            runChildUpdate: true
        });
    }

    update(time, delta) {
        this.handleMovement(time);
        this.handleShooting(time);
    }

    handleMovement(time) {
        let moving = false;
        
        if (this.cursors.left.isDown || this.keyA.isDown) {
            this.sprite.setVelocityX(-GameConfig.PLAYER.SPEED);
            moving = true;
        } else if (this.cursors.right.isDown || this.keyD.isDown) {
            this.sprite.setVelocityX(GameConfig.PLAYER.SPEED);
            moving = true;
        } else {
            this.sprite.setVelocityX(0);
        }
        
        if (moving && !this.lastMoveSoundTime || time - this.lastMoveSoundTime > 100) {
            audioManager.play('playerMove');
            this.lastMoveSoundTime = time;
        }
    }

    handleShooting(time) {
        if (this.spaceBar.isDown && time - this.lastShootTime > GameConfig.PLAYER.SHOOT_COOLDOWN) {
            this.shoot();
            this.lastShootTime = time;
        }
    }

    shoot() {
        audioManager.play('shoot');
        
        const bulletSpeed = -500;
        
        if (this.weaponLevel >= GameConfig.WEAPON.LEVELS.TRIPLE) {
            this.createBullet(this.sprite.x, this.sprite.y - 20, bulletSpeed, 0);
            this.createBullet(this.sprite.x - 15, this.sprite.y - 20, bulletSpeed, -100);
            this.createBullet(this.sprite.x + 15, this.sprite.y - 20, bulletSpeed, 100);
        } else if (this.weaponLevel >= GameConfig.WEAPON.LEVELS.DOUBLE) {
            this.createBullet(this.sprite.x - 10, this.sprite.y - 20, bulletSpeed, 0);
            this.createBullet(this.sprite.x + 10, this.sprite.y - 20, bulletSpeed, 0);
        } else {
            this.createBullet(this.sprite.x, this.sprite.y - 20, bulletSpeed, 0);
        }
    }

    createBullet(x, y, velocityY, velocityX) {
        const bullet = this.bullets.get();
        if (bullet) {
            bullet.fire(x, y, velocityX, velocityY);
        }
    }

    clearScreen(time) {
        if (this.weaponLevel >= GameConfig.WEAPON.LEVELS.CLEAR && 
            time - this.lastClearTime >= GameConfig.WEAPON.CLEAR_COOLDOWN) {
            this.lastClearTime = time;
            return true;
        }
        return false;
    }

    takeDamage() {
        if (this.isInvincible) return false;
        
        this.lives--;
        this.setInvincible();
        
        if (this.lives <= 0) {
            return true;
        }
        return false;
    }

    setInvincible() {
        this.isInvincible = true;
        this.sprite.setAlpha(0.5);
        
        if (this.invincibleTimer) {
            this.invincibleTimer.remove();
        }
        
        this.invincibleTimer = this.scene.time.delayedCall(
            GameConfig.PLAYER.INVINCIBLE_TIME,
            () => {
                this.isInvincible = false;
                this.sprite.setAlpha(1);
            }
        );
    }

    addScore(points) {
        this.score += points;
        
        if (this.score >= this.nextExtraLifeScore && this.lives < GameConfig.PLAYER.MAX_LIVES) {
            this.lives++;
            this.nextExtraLifeScore += GameConfig.SCORE.EXTRA_LIFE;
            audioManager.play('powerUp');
        }
    }

    powerUp() {
        if (this.weaponLevel < GameConfig.WEAPON.MAX_LEVEL) {
            this.weaponLevel++;
            audioManager.play('powerUp');
        }
    }

    getBullets() {
        return this.bullets;
    }

    getSprite() {
        return this.sprite;
    }

    destroy() {
        this.sprite.destroy();
        this.bullets.clear(true, true);
    }
}