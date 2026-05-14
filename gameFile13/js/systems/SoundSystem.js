class SoundSystem {
    constructor(scene) {
        this.scene = scene;
        this.audioContext = null;
        this.enabled = GameConfig.sounds.enabled;
        this.volume = GameConfig.sounds.volume;
        
        this.initAudio();
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 1) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(volume * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

        oscillator.start(now);
        oscillator.stop(now + duration);
    }

    playHit() {
        this.playTone(800, 0.1, 'sine', 0.3);
        this.playTone(1200, 0.05, 'sine', 0.2);
        
        setTimeout(() => {
            this.playTone(600, 0.08, 'square', 0.1);
        }, 10);
    }

    playBounce() {
        this.playTone(400, 0.08, 'sine', 0.2);
        this.playTone(300, 0.06, 'sine', 0.15);
    }

    playSwing() {
        this.playTone(200, 0.15, 'sawtooth', 0.1);
        setTimeout(() => {
            this.playTone(300, 0.1, 'sawtooth', 0.08);
        }, 50);
    }

    playNet() {
        this.playTone(150, 0.2, 'square', 0.25);
        this.playTone(100, 0.15, 'square', 0.2);
    }

    playPoint() {
        this.playTone(523, 0.15, 'sine', 0.3);
        setTimeout(() => this.playTone(659, 0.15, 'sine', 0.3), 150);
        setTimeout(() => this.playTone(784, 0.2, 'sine', 0.3), 300);
    }

    playScore() {
        this.playTone(440, 0.1, 'sine', 0.25);
        setTimeout(() => this.playTone(554, 0.1, 'sine', 0.25), 100);
        setTimeout(() => this.playTone(659, 0.15, 'sine', 0.25), 200);
    }

    playWin() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((note, i) => {
            setTimeout(() => {
                this.playTone(note, 0.3, 'sine', 0.3);
            }, i * 200);
        });
        
        setTimeout(() => {
            this.playTone(1047, 0.5, 'sine', 0.35);
        }, 800);
    }

    playMiss() {
        this.playTone(200, 0.3, 'sawtooth', 0.2);
        setTimeout(() => {
            this.playTone(150, 0.25, 'sawtooth', 0.15);
        }, 100);
    }

    playServe() {
        this.playTone(300, 0.1, 'sine', 0.2);
        setTimeout(() => {
            this.playTone(500, 0.08, 'sine', 0.25);
        }, 50);
    }

    toggle(enabled) {
        this.enabled = enabled;
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}
