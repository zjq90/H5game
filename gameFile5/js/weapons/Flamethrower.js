class Flamethrower extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '火焰枪',
            type: GameConfig.WEAPONS.FLAMETHROWER,
            damage: 4,
            fireRate: 50,
            speed: 300,
            color: GameConfig.COLORS.ORANGE,
            ammo: 200
        });
        
        this.isTemporary = true;
        this.duration = 10000;
        this.active = false;
        this.particles = null;
        this.burnDamage = 2;
    }
    
    activate() {
        this.active = true;
        this.ammo = 200;
    }
    
    deactivate() {
        this.active = false;
        if (this.particles) {
            this.particles.stop();
        }
    }
    
    getDamage() {
        return this.damage * getPlayerDamageMultiplier();
    }
    
    _fireImpl(x, y, direction, angle) {
        const config = {
            damage: this.getDamage(),
            speed: this.speed + Phaser.Math.Between(-50, 50),
            color: [GameConfig.COLORS.ORANGE, GameConfig.COLORS.YELLOW, GameConfig.COLORS.RED][Phaser.Math.Between(0, 2)],
            size: 10 + Phaser.Math.Between(0, 6)
        };
        
        const bullets = [];
        const randomAngle = Phaser.Math.Between(-20, 20);
        const bullet = this.bulletPool.fireBullet(x, y, direction, config, angle + randomAngle);
        if (bullet) {
            bullet.isFlame = true;
            bullet.setCollideWorldBounds(false);
            
            this.scene.time.delayedCall(300, () => {
                if (bullet.active) {
                    bullet.destroyBullet();
                }
            });
            
            bullets.push(bullet);
        }
        
        return bullets;
    }
}
