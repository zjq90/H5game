class Effects {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
    }

    screenShake(intensity = 5, duration = 200) {
        const camera = this.scene.cameras.main;
        const originalX = camera.x;
        const originalY = camera.y;
        
        const shakeInterval = setInterval(() => {
            camera.x = originalX + (Math.random() - 0.5) * intensity * 2;
            camera.y = originalY + (Math.random() - 0.5) * intensity * 2;
        }, 20);
        
        this.scene.time.delayedCall(duration, () => {
            clearInterval(shakeInterval);
            camera.x = originalX;
            camera.y = originalY;
        });
    }

    createSparkles(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 2 + Math.random() * 3;
            const particle = this.scene.add.graphics();
            
            particle.fillStyle(Phaser.Display.Color.HexStringToColor(color).color);
            particle.beginPath();
            particle.arc(0, 0, 4 + Math.random() * 3, 0, Math.PI * 2);
            particle.fill();
            
            particle.x = x;
            particle.y = y;
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            particle.life = 1;
            
            this.particles.push(particle);
        }
        
        this.updateParticles();
    }

    createExplosion(x, y, radius = 50) {
        const explosion = this.scene.add.graphics();
        
        explosion.fillStyle(0xFF4500);
        explosion.beginPath();
        explosion.arc(0, 0, radius, 0, Math.PI * 2);
        explosion.fill();
        
        explosion.fillStyle(0xFFD700);
        explosion.beginPath();
        explosion.arc(0, 0, radius * 0.6, 0, Math.PI * 2);
        explosion.fill();
        
        explosion.fillStyle(0xFFFFFF);
        explosion.beginPath();
        explosion.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
        explosion.fill();
        
        explosion.x = x;
        explosion.y = y;
        
        this.scene.tweens.add({
            targets: explosion,
            scale: 2,
            alpha: 0,
            duration: 500,
            ease: 'Cubic.out',
            onComplete: () => {
                explosion.destroy();
            }
        });
        
        this.createSparkles(x, y, '#FF4500', 15);
        this.createSparkles(x, y, '#FFD700', 10);
    }

    updateParticles() {
        if (this.particles.length === 0) return;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1;
            particle.life -= 0.03;
            particle.alpha = particle.life;
            
            if (particle.life <= 0) {
                particle.destroy();
                this.particles.splice(i, 1);
            }
        }
        
        if (this.particles.length > 0) {
            this.scene.time.delayedCall(16, () => this.updateParticles());
        }
    }

    createSandstorm() {
        const sandstorm = this.scene.add.graphics();
        this.sandstorm = sandstorm;
        
        this.scene.time.addEvent({
            delay: 50,
            callback: () => {
                if (!sandstorm.scene) return;
                sandstorm.clear();
                sandstorm.fillStyle(0xD2B48C, 0.5);
                
                for (let i = 0; i < 100; i++) {
                    const x = Math.random() * GameConfig.width;
                    const y = Math.random() * GameConfig.height;
                    const size = 2 + Math.random() * 4;
                    sandstorm.fillRect(x, y, size, size);
                }
            },
            loop: true
        });
        
        return sandstorm;
    }

    removeSandstorm() {
        if (this.sandstorm) {
            this.sandstorm.destroy();
            this.sandstorm = null;
        }
    }

    createScorePopup(x, y, score) {
        const text = this.scene.add.text(x, y, `+${score}`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 3
        });
        
        text.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            ease: 'Power2.out',
            onComplete: () => {
                text.destroy();
            }
        });
    }

    createLevelTransition(level, callback) {
        const overlay = this.scene.add.graphics();
        overlay.fillStyle(0x000000, 1);
        overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
        overlay.depth = 1000;
        
        const levelText = this.scene.add.text(
            GameConfig.width / 2,
            GameConfig.height / 2,
            `第 ${level} 关`,
            {
                fontFamily: 'Arial',
                fontSize: '48px',
                fontWeight: 'bold',
                fill: '#FFD700',
                stroke: '#8B4513',
                strokeThickness: 4
            }
        );
        levelText.setOrigin(0.5);
        levelText.depth = 1001;
        
        const targetText = this.scene.add.text(
            GameConfig.width / 2,
            GameConfig.height / 2 + 60,
            `目标分数: ${GameConfig.levels[level - 1].targetScore}`,
            {
                fontFamily: 'Arial',
                fontSize: '24px',
                fill: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        targetText.setOrigin(0.5);
        targetText.depth = 1001;
        
        this.scene.tweens.add({
            targets: [levelText, targetText],
            scale: [0.5, 1],
            duration: 500,
            ease: 'Back.out'
        });
        
        this.scene.time.delayedCall(2000, () => {
            this.scene.tweens.add({
                targets: [overlay, levelText, targetText],
                alpha: 0,
                duration: 500,
                onComplete: () => {
                    overlay.destroy();
                    levelText.destroy();
                    targetText.destroy();
                    if (callback) callback();
                }
            });
        });
    }

    clearAll() {
        this.particles.forEach(p => p.destroy());
        this.particles = [];
        this.removeSandstorm();
    }
}