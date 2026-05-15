const Helpers = {
    lerp: function(start, end, t) {
        return start + (end - start) * t;
    },

    clamp: function(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    randomRange: function(min, max) {
        return Math.random() * (max - min) + min;
    },

    randomInt: function(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    distance: function(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    checkCollision: function(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },

    createParticle: function(scene, x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const particle = scene.add.circle(x, y, this.randomInt(2, 6), color);
            scene.physics.add.existing(particle);
            particle.body.setVelocity(
                this.randomRange(-200, 200),
                this.randomRange(-300, -100)
            );
            particle.body.setGravityY(300);
            scene.tweens.add({
                targets: particle,
                alpha: 0,
                scale: 0,
                duration: 500,
                onComplete: () => particle.destroy()
            });
        }
    },

    screenShake: function(scene, intensity = 5, duration = 200) {
        const originalX = scene.cameras.main.x;
        const originalY = scene.cameras.main.y;
        let elapsed = 0;
        
        const shakeEvent = scene.time.addEvent({
            delay: 16,
            callback: () => {
                elapsed += 16;
                if (elapsed >= duration) {
                    scene.cameras.main.setPosition(originalX, originalY);
                    shakeEvent.remove();
                    return;
                }
                const shakeX = this.randomRange(-intensity, intensity);
                const shakeY = this.randomRange(-intensity, intensity);
                scene.cameras.main.setPosition(originalX + shakeX, originalY + shakeY);
            },
            loop: true
        });
    },

    flashEffect: function(scene, color = 0xffffff, duration = 100) {
        const flash = scene.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            GAME_CONFIG.WIDTH,
            GAME_CONFIG.HEIGHT,
            color
        );
        flash.setAlpha(0.8);
        scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: duration,
            onComplete: () => flash.destroy()
        });
    },

    slowMotion: function(scene, factor = 0.3, duration = 1000) {
        scene.time.timeScale = factor;
        scene.time.delayedCall(duration, () => {
            scene.time.timeScale = 1;
        });
    },

    formatTime: function(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
};
