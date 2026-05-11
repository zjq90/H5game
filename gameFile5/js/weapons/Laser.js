class Laser extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '激光枪',
            type: GameConfig.WEAPONS.LASER,
            damage: 15,
            fireRate: 400,
            speed: 1000,
            color: GameConfig.COLORS.PINK,
            ammo: 50,
            isLaser: true
        });
        
        this.penetration = 1;
    }
    
    getPenetration() {
        return this.penetration + Math.floor((this.level - 1) * 0.5);
    }
    
    _fireImpl(x, y, direction, angle) {
        if (this.scene.audioManager) {
            this.scene.audioManager.play('laser');
        }
        
        const config = {
            damage: this.getDamage(),
            speed: this.speed,
            color: this.color,
            isLaser: true,
            penetration: this.getPenetration()
        };
        
        const bullets = [];
        const bullet = this.bulletPool.fireBullet(x, y, direction, config, angle);
        if (bullet) {
            bullet.penetration = this.getPenetration();
            bullets.push(bullet);
        }
        
        return bullets;
    }
}
