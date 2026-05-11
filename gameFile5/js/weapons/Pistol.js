class Pistol extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '手枪',
            type: GameConfig.WEAPONS.PISTOL,
            damage: 10,
            fireRate: 250,
            speed: 600,
            color: GameConfig.COLORS.YELLOW,
            ammo: -1
        });
    }
    
    _fireImpl(x, y, direction, angle) {
        if (this.scene.audioManager) {
            this.scene.audioManager.play('shoot');
        }
        return super._fireImpl(x, y, direction, angle);
    }
}
