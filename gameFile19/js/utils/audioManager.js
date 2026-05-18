class AudioManager {
    constructor() {
        this.audioContext = null;
        this.soundEnabled = true;
        this.sounds = {};
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setEnabled(enabled) {
        this.soundEnabled = enabled;
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.soundEnabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playCardDeal() {
        this.playTone(800, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(600, 0.1, 'sine', 0.15), 50);
    }

    playCardFlip() {
        this.playTone(1000, 0.08, 'square', 0.1);
    }

    playBet() {
        this.playTone(500, 0.1, 'triangle', 0.2);
    }

    playRaise() {
        this.playTone(600, 0.1, 'triangle', 0.2);
        setTimeout(() => this.playTone(800, 0.15, 'triangle', 0.25), 100);
    }

    playFold() {
        this.playTone(300, 0.2, 'sawtooth', 0.15);
    }

    playWin() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.25), i * 150);
        });
    }

    playLose() {
        const notes = [400, 350, 300];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sawtooth', 0.15), i * 200);
        });
    }

    playNiuNiu() {
        const notes = [523, 659, 784, 880, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.25, 'sine', 0.3), i * 120);
        });
        setTimeout(() => {
            this.playTone(1047, 0.5, 'sine', 0.35);
        }, notes.length * 120);
    }

    playTick() {
        this.playTone(1200, 0.05, 'sine', 0.1);
    }

    playClick() {
        this.playTone(700, 0.05, 'square', 0.1);
    }
}

const audioManager = new AudioManager();