class Bullet extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'bullet');
        this.scene = scene;
        this.setScale(0.5);
        this.isEnemy = false;
    }

    fire(x, y, velocityX, velocityY, isEnemy = false) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.isEnemy = isEnemy;
        
        this.setTint(isEnemy ? 0xff4444 : 0x00ffff);
        
        this.scene.physics.world.enable(this);
        this.body.setVelocity(velocityX, velocityY);
        this.body.setCollideWorldBounds(false);
    }

    update(time, delta) {
        if (this.y < -50 || this.y > GameConfig.HEIGHT + 50 ||
            this.x < -50 || this.x > GameConfig.WIDTH + 50) {
            this.setActive(false);
            this.setVisible(false);
            if (this.body) {
                this.body.destroy();
            }
        }
    }
}