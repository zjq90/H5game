class MovingPlatform extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.width = config.width || 100;
            this.height = config.height || 20;
            
            this.createTexture();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setImmovable(true);
            this.setAllowGravity(false);
            this.setCollideWorldBounds(true);
            
            this.moveType = config.moveType || 'horizontal';
            this.speed = config.speed || 60;
            this.range = config.range || 100;
            this.startX = x;
            this.startY = y;
            
            this.direction = 1;
            this.playerOnPlatform = false;
            
            this.setSize(this.width, this.height);
            console.log('MovingPlatform 初始化完成');
        } catch (error) {
            console.error('MovingPlatform 初始化错误:', error);
        }
    }
    
    createTexture() {
        const textureKey = 'movingPlatform_' + this.width + '_' + this.height;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            
            graphics.fillStyle(0x8B4513, 1);
            graphics.fillRect(0, 0, this.width, this.height);
            
            graphics.fillStyle(0x654321, 1);
            graphics.fillRect(0, this.height - 4, this.width, 4);
            
            graphics.fillStyle(0xA0522D, 1);
            for (let i = 0; i < this.width; i += 20) {
                graphics.fillRect(i + 2, 2, 16, 4);
            }
            
            graphics.generateTexture(textureKey, this.width, this.height);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    update() {
        if (this.moveType === 'horizontal') {
            if (Math.abs(this.x - this.startX) > this.range) {
                this.direction *= -1;
            }
            this.setVelocityX(this.direction * this.speed);
        } else if (this.moveType === 'vertical') {
            if (Math.abs(this.y - this.startY) > this.range) {
                this.direction *= -1;
            }
            this.setVelocityY(this.direction * this.speed);
        }
    }
}

class MovingPlatformManager {
    constructor(scene) {
        this.scene = scene;
        this.platforms = this.scene.physics.add.group({
            runChildUpdate: true,
            immovable: true,
            allowGravity: false
        });
    }
    
    create(x, y, config = {}) {
        try {
            const platform = new MovingPlatform(this.scene, x, y, config);
            this.platforms.add(platform);
            return platform;
        } catch (error) {
            console.error('创建移动平台失败:', error);
            return null;
        }
    }
    
    getGroup() {
        return this.platforms;
    }
    
    clearAll() {
        this.platforms.clear(true, true);
    }
}
