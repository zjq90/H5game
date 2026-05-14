class PowerUp extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'powerup');
        this.scene = scene;
        this.setScale(0.6);
    }

    spawn(x, y) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        
        this.scene.physics.world.enable(this);
        this.body.setVelocity(0, 100);
        this.body.setCollideWorldBounds(false);
        
        this.scene.tweens.add({
            targets: this,
            alpha: 0.5,
            duration: 200,
            yoyo: true,
            repeat: -1
        });
    }

    update(time, delta) {
        if (this.y > GameConfig.HEIGHT + 50) {
            this.setActive(false);
            this.setVisible(false);
            if (this.body) {
                this.body.destroy();
            }
        }
    }
}

class PowerUpManager {
    constructor(scene) {
        this.scene = scene;
        this.powerUps = scene.physics.add.group({
            classType: PowerUp,
            maxSize: 5,
            runChildUpdate: true
        });
    }

    spawnPowerUp(x, y) {
        if (Math.random() < 0.2) {
            const powerUp = this.powerUps.get();
            if (powerUp) {
                powerUp.spawn(x, y);
            }
        }
    }

    getPowerUps() {
        return this.powerUps;
    }

    destroy() {
        this.powerUps.clear(true, true);
    }
}