class Explosion {
    constructor(scene, x, y, scale = 1) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.scale = scale;
        
        this.createParticles();
    }
    
    createParticles() {
        const particles = this.scene.add.particles(this.x, this.y, {
            x: 0,
            y: 0,
            speed: { min: 100 * this.scale, max: 200 * this.scale },
            angle: { min: 0, max: 360 },
            scale: { start: 1 * this.scale, end: 0 },
            lifespan: 400,
            tint: [GameConfig.COLORS.RED, GameConfig.COLORS.ORANGE, GameConfig.COLORS.YELLOW],
            quantity: 15 * this.scale,
            gravityY: 100
        });
        
        this.scene.time.delayedCall(500, () => {
            particles.destroy();
        });
        
        const light = this.scene.add.circle(this.x, this.y, 30 * this.scale, 0xffffff, 0.8);
        this.scene.tweens.add({
            targets: light,
            alpha: 0,
            scale: 2 * this.scale,
            duration: 200,
            onComplete: () => light.destroy()
        });
    }
}

function createExplosion(scene, x, y, scale = 1) {
    return new Explosion(scene, x, y, scale);
}
