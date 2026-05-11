class EnemyBullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, '');
        
        this.scene = scene;
        
        try {
            this.damage = config.damage || 1;
            this.speed = config.speed || 300 * getBulletSpeedMultiplier();
            this.color = config.color || GameConfig.COLORS.RED;
            this.size = config.size || 6;
            this.isHoming = config.isHoming || false;
            this.target = null;
            this.turnSpeed = config.turnSpeed || 2;
            this.bulletType = config.type || 'normal';
            
            this.createBulletGraphics();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            
            this.setActive(false);
            this.setVisible(false);
            
            console.log('EnemyBullet 初始化完成');
        } catch (error) {
            console.error('EnemyBullet 初始化错误:', error);
        }
    }
    
    createBulletGraphics() {
        const textureKey = 'enemyBullet_' + this.color + '_' + this.bulletType;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            console.log(`创建新敌人子弹纹理: ${textureKey}`);
            const graphics = this.scene.add.graphics();
            graphics.fillStyle(this.color, 1);
            
            if (this.bulletType === 'large') {
                graphics.fillCircle(10, 10, this.size);
            } else if (this.bulletType === 'homing') {
                graphics.fillTriangle(10, 4, 6, 16, 14, 16);
            } else {
                graphics.fillCircle(10, 10, this.size / 2);
            }
            
            graphics.generateTexture(textureKey, 20, 20);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    fire(x, y, angle, target = null) {
        this.setActive(true);
        this.setVisible(true);
        this.setPosition(x, y);
        
        this.speed = 300 * getBulletSpeedMultiplier();
        this.target = target;
        
        const rad = angle * Math.PI / 180;
        this.setVelocity(
            Math.cos(rad) * this.speed,
            Math.sin(rad) * this.speed
        );
        
        this.scene.time.delayedCall(5000, () => {
            if (this.active) this.destroyBullet();
        });
    }
    
    update() {
        if (!this.active) return;
        
        if (this.isHoming && this.target && this.target.active) {
            const angleToTarget = Phaser.Math.Angle.Between(
                this.x, this.y,
                this.target.x, this.target.y
            );
            
            const currentAngle = Math.atan2(this.body.velocity.y, this.body.velocity.x);
            const angleDiff = Phaser.Math.Angle.Wrap(angleToTarget - currentAngle);
            const turnAmount = Math.min(Math.abs(angleDiff), this.turnSpeed * 0.05);
            
            const newAngle = currentAngle + (angleDiff > 0 ? turnAmount : -turnAmount);
            
            this.setVelocity(
                Math.cos(newAngle) * this.speed,
                Math.sin(newAngle) * this.speed
            );
            
            this.rotation = newAngle + Math.PI / 2;
        }
    }
    
    destroyBullet() {
        this.setActive(false);
        this.setVisible(false);
        this.setVelocity(0, 0);
        this.disableBody(true, true);
    }
}

class EnemyBulletPool {
    constructor(scene, maxSize = 100) {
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
            bullet = new EnemyBullet(this.scene, 0, 0, config);
            this.bullets.add(bullet);
        }
        return bullet;
    }
    
    fireBullet(x, y, angle, config = {}, target = null) {
        const bullet = this.getBullet(config);
        if (bullet) {
            bullet.damage = config.damage || getEnemyDamage();
            bullet.color = config.color || GameConfig.COLORS.RED;
            bullet.size = config.size || 6;
            bullet.isHoming = config.isHoming || false;
            bullet.target = target;
            bullet.turnSpeed = config.turnSpeed || 2;
            bullet.bulletType = config.type || 'normal';
            bullet.fire(x, y, angle, target);
        }
        return bullet;
    }
    
    fireRadial(x, y, count, startAngle = 0, spreadAngle = 360, config = {}) {
        const angleStep = spreadAngle / count;
        const bullets = [];
        
        for (let i = 0; i < count; i++) {
            const angle = startAngle + (i * angleStep);
            const bullet = this.fireBullet(x, y, angle, config);
            if (bullet) bullets.push(bullet);
        }
        
        return bullets;
    }
    
    fireArc(x, y, count, startAngle, endAngle, config = {}) {
        return this.fireRadial(x, y, count, startAngle, endAngle - startAngle, config);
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
