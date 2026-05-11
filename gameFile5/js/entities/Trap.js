class Trap extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.trapType = config.type || 'spike';
            this.damage = config.damage || 1;
            this.width = config.width || 40;
            this.height = config.height || 20;
            this.active = true;
            this.animTween = null;
            
            this.createTexture();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setImmovable(true);
            this.setAllowGravity(false);
            
            this.setSize(this.width, this.height);
            console.log('Trap 初始化完成');
        } catch (error) {
            console.error('Trap 初始化错误:', error);
        }
    }
    
    createTexture() {
        const textureKey = 'trap_' + this.trapType + '_' + this.width;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            if (this.trapType === 'spike') {
                graphics.fillStyle(0x888888, 1);
                graphics.fillRect(0, this.height - 8, this.width, 8);
                graphics.fillStyle(0xaaaaaa, 1);
                
                const spikeCount = Math.floor(this.width / 10);
                for (let i = 0; i < spikeCount; i++) {
                    const baseX = i * 10;
                    graphics.fillTriangle(
                        baseX, this.height - 8,
                        baseX + 5, this.height - 20,
                        baseX + 10, this.height - 8
                    );
                }
            } else if (this.trapType === 'fire') {
                graphics.fillStyle(0xff4400, 1);
                graphics.fillRect(0, 0, this.width, this.height);
                graphics.fillStyle(0xffaa00, 1);
                graphics.fillRect(5, 5, this.width - 10, this.height - 10);
            }
            
            graphics.generateTexture(textureKey, this.width, this.height);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
        
        if (this.trapType === 'fire') {
            this.animTween = this.scene.tweens.add({
                targets: this,
                alpha: 0.7,
                duration: 200,
                yoyo: true,
                repeat: -1
            });
        }
    }
    
    getDamage() {
        return this.damage;
    }
    
    destroy() {
        if (this.animTween) {
            this.animTween.remove();
        }
        super.destroy();
    }
}

class TrapManager {
    constructor(scene) {
        this.scene = scene;
        this.traps = this.scene.physics.add.group({
            immovable: true,
            allowGravity: false
        });
    }
    
    create(x, y, config = {}) {
        try {
            const trap = new Trap(this.scene, x, y, config);
            this.traps.add(trap);
            return trap;
        } catch (error) {
            console.error('创建陷阱失败:', error);
            return null;
        }
    }
    
    getGroup() {
        return this.traps;
    }
    
    clearAll() {
        this.traps.clear(true, true);
    }
}
