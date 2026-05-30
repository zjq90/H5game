export class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.masterVolume = 0.5;
        this.sounds = {};
        this.musicPlaying = false;
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(volume * this.masterVolume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playShoot() {
        this.playTone(800, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(600, 0.05, 'sine', 0.15), 50);
    }

    playBounce() {
        this.playTone(300, 0.1, 'square', 0.1);
    }

    playPop() {
        this.playTone(523, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.25), 50);
        setTimeout(() => this.playTone(784, 0.15, 'sine', 0.2), 100);
    }

    playMatch(chainLength = 3) {
        const baseFreq = 440;
        const intervals = [0, 4, 7, 12, 16];
        
        for (let i = 0; i < Math.min(chainLength, intervals.length); i++) {
            const freq = baseFreq * Math.pow(2, intervals[i] / 12);
            setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.3 - i * 0.05), i * 80);
        }
    }

    playCombo(comboCount) {
        const baseFreq = 523;
        const multiplier = Math.min(comboCount, 8);
        
        for (let i = 0; i < multiplier; i++) {
            const freq = baseFreq * Math.pow(2, i / 12);
            setTimeout(() => this.playTone(freq, 0.15, 'triangle', 0.25), i * 60);
        }
    }

    playPowerup() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.3), i * 100);
        });
    }

    playGameOver() {
        const notes = [392, 349, 330, 262];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.4, 'sawtooth', 0.25), i * 300);
        });
    }

    playLevelComplete() {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.3), i * 150);
        });
        setTimeout(() => {
            [784, 1047, 1319].forEach((freq, i) => {
                setTimeout(() => this.playTone(freq, 0.4, 'sine', 0.35), i * 200);
            });
        }, 750);
    }

    playWarning() {
        this.playTone(200, 0.3, 'sawtooth', 0.4);
        setTimeout(() => this.playTone(150, 0.3, 'sawtooth', 0.4), 350);
    }

    playDrop() {
        this.playTone(200, 0.2, 'square', 0.3);
        setTimeout(() => this.playTone(150, 0.3, 'square', 0.25), 100);
    }

    playAttack() {
        const notes = [400, 500, 600, 800];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.15, 'square', 0.3), i * 80);
        });
    }

    playDefend() {
        const notes = [800, 600, 500, 400];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.15, 'triangle', 0.3), i * 80);
        });
    }

    playClick() {
        this.playTone(600, 0.05, 'sine', 0.2);
    }

    toggleSound() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    setVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }

    resumeContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

export const soundManager = new SoundManager();
export default soundManager;
