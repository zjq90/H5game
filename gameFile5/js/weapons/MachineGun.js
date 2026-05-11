class MachineGun extends Weapon {
    constructor(scene) {
        super(scene, {
            name: '机枪',
            type: GameConfig.WEAPONS.MACHINE_GUN,
            damage: 6,
            fireRate: 80,
            speed: 700,
            color: GameConfig.COLORS.CYAN,
            ammo: 100
        });
    }
    
    getFireRate() {
        return Math.max(40, this.fireRate - (this.level - 1) * 8);
    }
    
    _fireImpl(x, y, direction, angle) {
        if (this.scene.audioManager) {
            this.scene.audioManager.play('machinegun');
        }
        
        const randomAngle = Phaser.Math.Between(-5, 5) * (1 - this.level * 0.1);
        return super._fireImpl(x, y, direction, angle + randomAngle);
    }
}
