class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.createTexture();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setBounce(0.2);
            this.setCollideWorldBounds(true);
            this.setGravityY(GameConfig.GRAVITY);
            
            this.setSize(24, 32);
            this.setOffset(4, 4);
            
            this.health = 3;
            this.maxHealth = 3;
            this.bombs = 2;
            this.isInvincible = false;
            this.invincibleTimer = 0;
            this.facingRight = true;
            this.isCrouching = false;
            this.isMoving = false;
            this.onGround = false;
            
            this.weaponManager = new WeaponManager(scene);
            
            this.invincibleFlashTween = null;
            
            console.log('Player 初始化完成');
        } catch (error) {
            console.error('Player 初始化错误:', error);
            console.error(error.stack);
        }
    }
    
    createTexture() {
        const existingTexture = this.scene.textures.get('player_texture');
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            graphics.fillStyle(0x0088ff, 1);
            graphics.fillRect(4, 8, 24, 32);
            
            graphics.fillStyle(0xffcc88, 1);
            graphics.fillRect(8, 0, 16, 12);
            
            graphics.fillStyle(0x000000, 1);
            graphics.fillRect(16, 4, 4, 4);
            
            graphics.generateTexture('player_texture', 32, 40);
            graphics.destroy();
        }
        
        this.setTexture('player_texture');
    }
    
    update(input) {
        this.isMoving = false;
        const directionX = input.getDirectionX();
        const directionY = input.getDirectionY();
        
        this.onGround = this.body.blocked.down || this.body.touching.down;
        
        if (directionX !== 0) {
            this.setVelocityX(directionX * GameConfig.PLAYER_SPEED);
            this.facingRight = directionX > 0;
            this.flipX = !this.facingRight;
            this.isMoving = true;
        } else {
            this.setVelocityX(0);
        }
        
        this.isCrouching = directionY > 0 && this.onGround;
        if (this.isCrouching) {
            this.setSize(24, 20);
            this.setOffset(4, 16);
        } else {
            this.setSize(24, 32);
            this.setOffset(4, 4);
        }
        
        if (input.jump && this.onGround) {
            this.setVelocityY(GameConfig.PLAYER_JUMP_FORCE);
            if (this.scene.audioManager) {
                this.scene.audioManager.play('jump');
            }
        }
        
        if (input.shoot) {
            this.shoot();
        }
        
        if (this.isInvincible) {
            this.invincibleTimer -= this.scene.game.loop.delta;
            if (this.invincibleTimer <= 0) {
                this.endInvincibility();
            }
        }
    }
    
    shoot() {
        const direction = this.facingRight ? 1 : -1;
        let shootAngle = 0;
        
        if (!this.onGround && !this.isCrouching) {
            if (this.scene.inputManager.up) {
                shootAngle = -45;
            }
        }
        
        const bulletOffsetX = this.facingRight ? 20 : -20;
        const bulletOffsetY = this.isCrouching ? 0 : -10;
        
        this.weaponManager.fire(
            this.x + bulletOffsetX,
            this.y + bulletOffsetY,
            direction,
            shootAngle
        );
    }
    
    useBomb() {
        if (this.bombs <= 0) return false;
        
        this.bombs--;
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('bomb');
        }
        
        if (this.scene.enemies) {
            this.scene.enemies.getChildren().forEach(enemy => {
                if (enemy.active && enemy.isEnemy) {
                    enemy.takeDamage(100);
                }
            });
        }
        
        if (this.scene.enemyBulletPool) {
            this.scene.enemyBulletPool.clearAll();
        }
        
        const camera = this.scene.cameras.main;
        this.scene.cameras.main.flash(500, 255, 255, 255);
        this.scene.cameras.main.shake(200, 0.02);
        
        return true;
    }
    
    takeDamage(amount = 1) {
        if (this.isInvincible) return false;
        
        this.health -= amount;
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('hurt');
        }
        
        if (this.health <= 0) {
            this.die();
        } else {
            this.startInvincibility();
            this.updateHealthUI();
        }
        
        this.scene.cameras.main.shake(100, 0.01);
        
        return true;
    }
    
    startInvincibility() {
        this.isInvincible = true;
        this.invincibleTimer = GameConfig.INVINCIBLE_TIME;
        
        this.invincibleFlashTween = this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: -1,
            useFrames: false
        });
    }
    
    endInvincibility() {
        this.isInvincible = false;
        this.alpha = 1;
        
        if (this.invincibleFlashTween) {
            this.invincibleFlashTween.remove();
            this.invincibleFlashTween = null;
        }
    }
    
    die() {
        GlobalState.lives--;
        
        if (GlobalState.lives > 0) {
            this.scene.respawnPlayer();
        } else {
            this.scene.gameOver();
        }
    }
    
    updateHealthUI() {
        if (this.scene.updateHUD) {
            this.scene.updateHUD();
        }
    }
    
    respawn(x, y) {
        this.setPosition(x, y);
        this.health = this.maxHealth;
        this.startInvincibility();
        this.updateHealthUI();
        this.setVelocity(0, 0);
    }
    
    destroy() {
        if (this.weaponManager) {
            this.weaponManager.destroy();
        }
        if (this.invincibleFlashTween) {
            this.invincibleFlashTween.remove();
        }
        super.destroy();
    }
}
