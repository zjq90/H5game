class Gunner extends Enemy {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, {
            health: 40,
            speed: 0,
            damage: getEnemyDamage(),
            scoreValue: 200,
            attackCooldown: 1500,
            isPatrol: false,
            ...config
        });
        
        this.enemyType = GameConfig.ENEMY_TYPES.GUNNER;
        this.createGraphics(0x884488);
        this.setSize(24, 28);
        
        this.cover = null;
        this.isCovered = false;
        this.shootCount = 0;
        this.maxShots = 3;
        this.hideTime = 2000;
        this.lastHideTime = 0;
    }
    
    update() {
        if (!this.active) return;
        
        const now = this.scene.time.now;
        
        if (this.isCovered) {
            if (now - this.lastHideTime > this.hideTime) {
                this.emerge();
            }
            return;
        }
        
        if (this.attackCooldown <= 0) {
            this.checkAttack();
        } else {
            super.update();
        }
    }
    
    attack(player) {
        if (this.isCovered) return;
        
        const direction = player.x < this.x ? -1 : 1;
        this.facingRight = direction > 0;
        this.flipX = !this.facingRight;
        
        const baseAngle = direction === -1 ? 180 : 0;
        const bulletCount = Math.ceil(3 * getBulletDensity());
        
        for (let i = 0; i < bulletCount; i++) {
            const angleOffset = Phaser.Math.Between(-15, 15);
            const angle = baseAngle + angleOffset;
            
            if (this.scene.enemyBulletPool) {
                this.scene.enemyBulletPool.fireBullet(
                    this.x + (direction * 15),
                    this.y - 15,
                    angle,
                    {
                        damage: this.damage,
                        speed: 300,
                        color: GameConfig.COLORS.PINK
                    }
                );
            }
        }
        
        this.shootCount++;
        
        if (this.shootCount >= this.maxShots) {
            this.hide();
        }
    }
    
    hide() {
        this.isCovered = true;
        this.shootCount = 0;
        this.lastHideTime = this.scene.time.now;
        this.setAlpha(0.3);
    }
    
    emerge() {
        this.isCovered = false;
        this.setAlpha(1);
    }
    
    takeDamage(amount) {
        if (this.isCovered) {
            amount *= 0.2;
        }
        super.takeDamage(amount);
    }
}
