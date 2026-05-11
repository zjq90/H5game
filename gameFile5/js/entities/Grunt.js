class Grunt extends Enemy {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, {
            health: 20,
            speed: 60,
            damage: getEnemyDamage(),
            scoreValue: 100,
            attackCooldown: 2000,
            patrolRange: 80,
            ...config
        });
        
        this.enemyType = GameConfig.ENEMY_TYPES.GRUNT;
        this.createGraphics(0xff4444);
        this.setSize(24, 28);
    }
    
    attack(player) {
        const direction = player.x < this.x ? -1 : 1;
        const angle = direction === -1 ? 180 : 0;
        
        if (this.scene.enemyBulletPool) {
            this.scene.enemyBulletPool.fireBullet(
                this.x,
                this.y - 10,
                angle,
                {
                    damage: this.damage,
                    speed: 250,
                    color: GameConfig.COLORS.RED
                }
            );
        }
    }
}
