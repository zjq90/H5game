class EffectManager {
    constructor(scene) {
        this.scene = scene;
        this.particlePool = new ParticlePool(scene);
        this.comboTexts = [];
        this.screenShakeIntensity = 0;
        this.screenShakeDuration = 0;
        this.audioContext = null;
        this.audioInitialized = false;
    }

    initAudio() {
        if (this.audioInitialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.audioInitialized = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    playHitSound() {
        this.initAudio();
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.1);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    playPunchSound() {
        this.initAudio();
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.15);
            
            gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.15);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    playComboSound() {
        this.initAudio();
        if (!this.audioContext) return;
        
        try {
            const notes = [440, 550, 660];
            notes.forEach((freq, i) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime + i * 0.05);
                
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime + i * 0.05);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + i * 0.05 + 0.1);
                
                oscillator.start(this.audioContext.currentTime + i * 0.05);
                oscillator.stop(this.audioContext.currentTime + i * 0.05 + 0.1);
            });
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    spawnHitParticles(x, y) {
        this.particlePool.emit(x, y, {
            count: 8,
            color: 0xffff00,
            size: 5,
            speed: 150,
            life: 400
        });
    }

    spawnDustParticles(x, y) {
        this.particlePool.emit(x, y, {
            count: 5,
            color: 0x8B4513,
            size: 6,
            speed: 80,
            life: 600
        });
    }

    spawnSparkParticles(x, y) {
        this.particlePool.emit(x, y, {
            count: 10,
            color: 0xff4400,
            size: 3,
            speed: 200,
            life: 300
        });
    }

    showComboText(x, y, combo) {
        const text = this.scene.add.text(x, y, `${combo} HIT!`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#ffff00',
            stroke: '#000000',
            strokeThickness: 4
        });
        
        text.setOrigin(0.5);
        text.setScale(0);
        
        this.scene.tweens.add({
            targets: text,
            scale: 1.5,
            alpha: 0,
            y: y - 50,
            duration: 800,
            ease: 'Power2',
            onComplete: () => {
                text.destroy();
            }
        });
        
        this.scene.tweens.add({
            targets: text,
            scaleX: 1.2,
            scaleY: 0.8,
            duration: 100,
            yoyo: true
        });
    }

    screenShake(intensity = 0.02, duration = 200) {
        this.screenShakeIntensity = intensity;
        this.screenShakeDuration = duration;
    }

    update(delta) {
        this.particlePool.update(delta);
        
        if (this.screenShakeDuration > 0) {
            this.screenShakeDuration -= delta;
            
            const shakeX = (Math.random() - 0.5) * this.screenShakeIntensity * this.scene.game.config.width;
            const shakeY = (Math.random() - 0.5) * this.screenShakeIntensity * this.scene.game.config.height;
            
            this.scene.cameras.main.setScroll(
                this.scene.cameras.main.scrollX + shakeX,
                this.scene.cameras.main.scrollY + shakeY
            );
            
            if (this.screenShakeDuration <= 0) {
                this.screenShakeDuration = 0;
                this.screenShakeIntensity = 0;
            }
        }
    }

    destroy() {
        this.particlePool.destroy();
    }
}