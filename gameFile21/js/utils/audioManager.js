class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.volume = 0.7;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 1) {
        if (!this.initialized) this.init();
        if (!this.audioContext) return;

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

    playShoot() {
        this.playTone(800, 0.1, 'square', 0.3);
        setTimeout(() => this.playTone(400, 0.1, 'sine', 0.2), 50);
    }

    playHit() {
        this.playTone(200, 0.15, 'sawtooth', 0.4);
        this.playTone(150, 0.2, 'square', 0.2);
    }

    playSkill() {
        this.playTone(600, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(800, 0.1, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(1000, 0.15, 'sine', 0.4), 200);
    }

    playExplosion() {
        this.playTone(100, 0.3, 'sawtooth', 0.5);
        this.playTone(80, 0.4, 'square', 0.3);
    }

    playVictory() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.2, 'sine', 0.3), i * 150);
        });
    }

    playDefeat() {
        const notes = [400, 350, 300, 250];
        notes.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.3, 'sine', 0.2), i * 200);
        });
    }

    playItem() {
        this.playTone(880, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(1100, 0.1, 'sine', 0.3), 80);
    }

    playCoin() {
        this.playTone(1200, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(1500, 0.1, 'sine', 0.2), 50);
    }

    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
    }
}

export const audioManager = new AudioManager();
