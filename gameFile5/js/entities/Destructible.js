class Destructible extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.isDestructible = true;
            this.health = config.health || 20;
            this.maxHealth = config.health || 20;
            this.width = config.width || 40;
            this.height = config.height || 40;
            this.scoreValue = config.scoreValue || 50;
            this.dropPowerUp = config.dropPowerUp !== false;
            
            this.createTexture();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setImmovable(true);
            this.setAllowGravity(false);
            
            this.setSize(this.width, this.height);
            console.log('Destructible 初始化完成');
        } catch (error) {
            console.error('Destructible 初始化错误:', error);
        }
    }
    
    createTexture() {
        const textureKey = 'destructible_' + this.width + '_' + this.height;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            graphics.fillStyle(0x8B4513, 1);
            graphics.fillRect(0, 0, this.width, this.height);
            
            graphics.fillStyle(0x654321, 1);
            graphics.fillRect(0, 0, this.width, 4);
            graphics.fillRect(0, this.height - 4, this.width, 4);
            graphics.fillRect(0, 0, 4, this.height);
            graphics.fillRect(this.width - 4, 0, 4, this.height);
            
            graphics.fillStyle(0x5D3A1A, 1);
            graphics.fillRect(this.width / 4, this.height / 4, this.width / 2, this.height / 2);
            
            graphics.generateTexture(textureKey, this.width, this.height);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    takeDamage(amount) {
        this.health -= amount;
        
        if (this.health <= 0) {
            this.destroy();
        } else {
            const healthPercent = this.health / this.maxHealth;
            const tint = Math.floor(0xffffff * healthPercent) + 0x000000;
            this.setTint(0xffffff);
            this.scene.time.delayedCall(100, () => {
                if (this.active) this.clearTint();
            });
        }
    }
    
    destroy() {
        GlobalState.score += this.scoreValue;
        this.scene.updateHUD();
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('explosion');
        }
        
        this.scene.createExplosion(this.x, this.y, 0.5);
        
        if (this.dropPowerUp && this.scene.powerUpSpawner) {
            if (Math.random() < 0.4 * getPowerUpSpawnRate()) {
                this.scene.powerUpSpawner.spawn(this.x, this.y);
            }
        }
        
        super.destroy();
    }
}

class DestructibleManager {
    constructor(scene) {
        this.scene = scene;
        this.destructibles = this.scene.physics.add.group({
            immovable: true,
            allowGravity: false
        });
    }
    
    create(x, y, config = {}) {
        try {
            const destructible = new Destructible(this.scene, x, y, config);
            this.destructibles.add(destructible);
            return destructible;
        } catch (error) {
            console.error('创建可破坏物体失败:', error);
            return null;
        }
    }
    
    getGroup() {
        return this.destructibles;
    }
    
    clearAll() {
        this.destructibles.clear(true, true);
    }
}
