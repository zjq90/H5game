class Powerup extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type) {
        super(scene, x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2, 
              y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2);
        
        this.tileX = x;
        this.tileY = y;
        this.type = type;
        
        this.createGraphics();
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setSize(20, 20);
        this.body.setOffset(-10, -10);
        
        scene.tweens.add({
            targets: this,
            scale: { from: 1, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    createGraphics() {
        const bg = this.scene.add.circle(0, 0, 14, 0x2d3748);
        bg.setStrokeStyle(2, 0x4a5568);
        
        let icon;
        let iconColor;
        
        switch (this.type) {
            case GameConfig.POWERUP.BOMB:
                iconColor = 0x3498db;
                icon = this.scene.add.text(0, 0, '💣', { fontSize: '16px' }).setOrigin(0.5);
                break;
            case GameConfig.POWERUP.FIRE:
                iconColor = 0xe74c3c;
                icon = this.scene.add.text(0, 0, '🔥', { fontSize: '16px' }).setOrigin(0.5);
                break;
            case GameConfig.POWERUP.SPEED:
                iconColor = 0x2ecc71;
                icon = this.scene.add.text(0, 0, '⚡', { fontSize: '16px' }).setOrigin(0.5);
                break;
            case GameConfig.POWERUP.WALLPASS:
                iconColor = 0x9b59b6;
                icon = this.scene.add.text(0, 0, '🚪', { fontSize: '16px' }).setOrigin(0.5);
                break;
            case GameConfig.POWERUP.REMOTE:
                iconColor = 0xf39c12;
                icon = this.scene.add.text(0, 0, '📱', { fontSize: '16px' }).setOrigin(0.5);
                break;
            default:
                icon = this.scene.add.circle(0, 0, 8, 0xffffff);
        }
        
        const glow = this.scene.add.circle(0, 0, 18, iconColor || 0xffffff).setAlpha(0.2);
        
        this.add([glow, bg, icon]);
    }

    collect(player) {
        player.pickupPowerup(this.type);
        this.destroy();
    }
}
