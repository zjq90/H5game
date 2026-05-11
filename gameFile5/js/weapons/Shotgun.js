class Shotgun extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '霰弹枪',
            type: GameConfig.WEAPONS.SHOTGUN,
            damage: 8,
            fireRate: 600,
            speed: 500,
            color: GameConfig.COLORS.ORANGE,
            ammo: 30
        });
        
        this.pelletCount = 5;
        this.spreadAngle = 30;
    }
    
    getPelletCount() {
        return this.pelletCount + (this.level - 1) * 2;
    }
    
    getSpreadAngle() {
        return this.spreadAngle + (this.level - 1) * 5;
    }
    
    _fireImpl(x, y, direction, angle) {
        if (this.scene.audioManager) {
            this.scene.audioManager.play('shotgun');
        }
        
        const config = {
            damage: this.getDamage(),
            speed: this.speed + (this.level - 1) * 50,
            color: this.color
        };
        
        const bullets = [];
        const pelletCount = this.getPelletCount();
        const spreadAngle = this.getSpreadAngle();
        const angleStep = spreadAngle / (pelletCount - 1);
        const startAngle = angle - spreadAngle / 2;
        
        for (let i = 0; i < pelletCount; i++) {
            const bulletAngle = startAngle + (i * angleStep);
            const bullet = this.bulletPool.fireBullet(x, y, direction, config, bulletAngle);
            if (bullet) bullets.push(bullet);
        }
        
        return bullets;
    }
}
