class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.isEnemy = true;
            this.health = config.health || 30;
            this.maxHealth = config.health || 30;
            this.damage = config.damage || getEnemyDamage();
            this.speed = config.speed || 50;
            this.scoreValue = config.scoreValue || 100;
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setBounce(0);
            this.setCollideWorldBounds(true);
            this.setGravityY(GameConfig.GRAVITY);
            
            this.facingRight = config.facingRight || false;
            this.isActive = true;
            this.isPatrol = config.isPatrol || true;
            this.patrolStart = x;
            this.patrolRange = config.patrolRange || 100;
            this.patrolDirection = 1;
            
            this.lastAttackTime = 0;
            this.attackCooldown = config.attackCooldown || 2000;
            
            console.log('Enemy 初始化完成');
        } catch (error) {
            console.error('Enemy 初始化错误:', error);
        }
    }
    
    createGraphics(color = 0xff4444) {
        const textureKey = 'enemy_' + color;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            graphics.fillStyle(color, 1);
            graphics.fillRect(2, 6, 28, 28);
            
            graphics.fillStyle(0xffcccc, 1);
            graphics.fillRect(6, 0, 20, 10);
            
            graphics.fillStyle(0x000000, 1);
            graphics.fillRect(14, 3, 4, 4);
            
            graphics.generateTexture(textureKey, 32, 40);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    update() {
        if (!this.active) return;
        
        if (this.isPatrol) {
            this.patrol();
        }
        
        this.checkAttack();
    }
    
    patrol() {
        if (Math.abs(this.x - this.patrolStart) > this.patrolRange) {
            this.patrolDirection *= -1;
            this.facingRight = this.patrolDirection > 0;
            this.flipX = !this.facingRight;
        }
        
        this.setVelocityX(this.patrolDirection * this.speed);
    }
    
    checkAttack() {
        const now = this.scene.time.now;
        if (now - this.lastAttackTime < this.attackCooldown) return;
        
        const player = this.scene.player;
        if (!player || !player.active) return;
        
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            player.x, player.y
        );
        
        if (distance < 400) {
            this.attack(player);
            this.lastAttackTime = now;
        }
    }
    
    attack(player) {
    }
    
    takeDamage(amount) {
        this.health -= amount;
        
        if (this.health <= 0) {
            this.die();
        } else {
            this.setTint(0xffffff);
            this.scene.tint = 0xffffff;
            this.scene.time.delayedCall(100, () => {
                if (this.active) this.clearTint();
            });
        }
    }
    
    die() {
        GlobalState.score += this.scoreValue;
        this.scene.updateHUD();
        
        this.spawnPowerUp();
        this.scene.createExplosion(this.x, this.y);
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('explosion');
        }
        
        this.destroy();
    }
    
    spawnPowerUp() {
        if (this.scene.powerUpSpawner) {
            this.scene.powerUpSpawner.spawn(this.x, this.y);
        }
    }
    
    destroy() {
        super.destroy();
    }
}
