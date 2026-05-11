class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.damage = config.damage || 10;
            this.speed = config.speed || 500;
            this.color = config.color || GameConfig.COLORS.YELLOW;
            this.size = config.size || 8;
            this.angleOffset = config.angleOffset || 0;
            this.direction = 1;
            this.isLaser = config.isLaser || false;
            this.isRocket = config.isRocket || false;
            this.explosive = config.explosive || false;
            
            this.createBulletGraphics();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setActive(false);
            this.setVisible(false);
            
            console.log('Bullet 初始化完成');
        } catch (error) {
            console.error('Bullet 初始化错误:', error);
        }
    }
    
    createBulletGraphics() {
        let textureKey = 'bullet_' + this.color;
        
        if (this.isLaser) {
            textureKey += '_laser';
        } else if (this.isRocket) {
            textureKey += '_rocket';
        }
        
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            console.log(`创建新纹理: ${textureKey}`);
            const graphics = this.scene.add.graphics();
            graphics.fillStyle(this.color, 1);
            
            if (this.isLaser) {
                graphics.fillRect(10, 8, 20, 4);
            } else if (this.isRocket) {
                graphics.fillRect(12, 6, 16, 8);
                graphics.fillStyle(GameConfig.COLORS.ORANGE, 1);
                graphics.fillRect(4, 8, 8, 4);
            } else {
                graphics.fillCircle(20, 10, this.size / 2);
            }
            
            graphics.generateTexture(textureKey, 40, 20);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    fire(x, y, direction, angle = 0) {
        this.setActive(true);
        this.setVisible(true);
        this.setPosition(x, y);
        this.direction = direction;
        
        const finalAngle = angle + this.angleOffset;
        const velocityX = Math.cos(finalAngle * Math.PI / 180) * this.speed * direction;
        const velocityY = Math.sin(finalAngle * Math.PI / 180) * this.speed;
        
        this.setVelocity(velocityX, velocityY);
        
        if (this.isRocket) {
            this.setAccelerationX(direction * 200);
        }
        
        this.flipX = direction < 0;
        
        this.scene.time.delayedCall(3000, () => {
            if (this.active) this.destroyBullet();
        });
    }
    
    update() {
        if (!this.active) return;
        
        if (this.isRocket && Math.random() < 0.3) {
            this.scene.add.particles(this.x, this.y, {
                x: 0,
                y: 0,
                speed: { min: 50, max: 100 },
                angle: { min: 150, max: 210 },
                scale: { start: 0.5, end: 0 },
                lifespan: 300,
                tint: GameConfig.COLORS.ORANGE,
                quantity: 1
            });
        }
    }
    
    hit(target) {
        if (this.explosive || this.isRocket) {
            this.explode();
        }
        this.destroyBullet();
    }
    
    explode() {
        const explosion = this.scene.add.particles(this.x, this.y, {
            x: 0,
            y: 0,
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 500,
            tint: [GameConfig.COLORS.RED, GameConfig.COLORS.ORANGE, GameConfig.COLORS.YELLOW],
            quantity: 20
        });
        
        this.scene.time.delayedCall(600, () => explosion.destroy());
        
        this.scene.physics.overlapCirc(this.x, this.y, 80, (body) => {
            const obj = body.gameObject;
            if (obj && obj !== this && (obj.isEnemy || obj.isDestructible)) {
                obj.takeDamage(this.damage * 0.5);
            }
            return true;
        });
    }
    
    destroyBullet() {
        this.setActive(false);
        this.setVisible(false);
        this.setVelocity(0, 0);
        this.setAcceleration(0, 0);
        this.disableBody(true, true);
    }
}

class BulletPool {
    constructor(scene, maxSize = 50) {
        this.scene = scene;
        this.bullets = this.scene.physics.add.group({
            runChildUpdate: true,
            allowGravity: false
        });
        this.maxSize = maxSize;
    }
    
    getBullet(config) {
        let bullet = this.bullets.getFirstDead();
        if (!bullet && this.bullets.getChildren().length < this.maxSize) {
            bullet = new Bullet(this.scene, 0, 0, config);
            this.bullets.add(bullet);
        }
        return bullet;
    }
    
    fireBullet(x, y, direction, config = {}, angle = 0) {
        const bullet = this.getBullet(config);
        if (bullet) {
            bullet.damage = config.damage || 10;
            bullet.speed = config.speed || 500;
            bullet.color = config.color || GameConfig.COLORS.YELLOW;
            bullet.size = config.size || 8;
            bullet.isLaser = config.isLaser || false;
            bullet.isRocket = config.isRocket || false;
            bullet.explosive = config.explosive || false;
            bullet.fire(x, y, direction, angle);
        }
        return bullet;
    }
    
    getGroup() {
        return this.bullets;
    }
    
    clearAll() {
        this.bullets.getChildren().forEach(bullet => {
            if (bullet.active) {
                bullet.destroyBullet();
            }
        });
    }
}
