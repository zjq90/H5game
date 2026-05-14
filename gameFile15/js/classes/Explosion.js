class Explosion {
    constructor(scene, x, y, size = 1) {
        this.scene = scene;
        this.sprite = scene.add.sprite(x, y, 'explosion');
        this.sprite.setScale(size);
        this.sprite.setAlpha(1);
        
        scene.tweens.add({
            targets: this.sprite,
            alpha: 0,
            scale: size * 2,
            duration: 300,
            onComplete: () => {
                this.sprite.destroy();
            }
        });
        
        audioManager.play('explosion');
    }

    destroy() {
        this.sprite.destroy();
    }
}

class ExplosionManager {
    constructor(scene) {
        this.scene = scene;
        this.explosions = [];
    }

    createExplosion(x, y, size = 1) {
        const explosion = new Explosion(this.scene, x, y, size);
        this.explosions.push(explosion);
    }

    destroy() {
        this.explosions.forEach(exp => exp.destroy());
        this.explosions = [];
    }
}