class Rocket extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '火箭筒',
            type: GameConfig.WEAPONS.ROCKET,
            damage: 40,
            fireRate: 800,
            speed: 400,
            color: GameConfig.COLORS.RED,
            ammo: 15,
            isRocket: true,
            explosive: true
        });
        
        this.explosionRadius = 60;
    }
    
    getExplosionRadius() {
        return this.explosionRadius + (this.level - 1) * 15;
    }
    
    getDamage() {
        return this.damage * (1 + (this.level - 1) * 0.3) * getPlayerDamageMultiplier();
    }
    
    _fireImpl(x, y, direction, angle) {
        if (this.scene.audioManager) {
            this.scene.audioManager.play('rocket');
        }
        
        const config = {
            damage: this.getDamage(),
            speed: this.speed,
            color: this.color,
            isRocket: true,
            explosive: true,
            explosionRadius: this.getExplosionRadius()
        };
        
        const bullets = [];
        const bullet = this.bulletPool.fireBullet(x, y, direction, config, angle);
        if (bullet) {
            bullet.explosionRadius = this.getExplosionRadius();
            bullets.push(bullet);
        }
        
        return bullets;
    }
}
