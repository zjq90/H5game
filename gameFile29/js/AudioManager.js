class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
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
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playCardDeal() {
        this.playTone(800, 0.1, 'sine', 0.2);
    }

    playCardPlay() {
        this.playTone(600, 0.15, 'square', 0.15);
    }

    playPair() {
        this.playTone(523, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(784, 0.2, 'sine', 0.3), 200);
    }

    playTractor() {
        const notes = [523, 587, 659, 784, 880];
        notes.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.15, 'sine', 0.3), i * 80);
        });
    }

    playTrump() {
        this.playTone(440, 0.1, 'sawtooth', 0.2);
        setTimeout(() => this.playTone(550, 0.1, 'sawtooth', 0.2), 100);
        setTimeout(() => this.playTone(660, 0.3, 'sawtooth', 0.2), 200);
    }

    playScore(score) {
        if (score >= 50) {
            this.playTone(880, 0.2, 'triangle', 0.3);
        } else if (score >= 20) {
            this.playTone(660, 0.15, 'triangle', 0.25);
        }
    }

    playLevelUp() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.3, 'sine', 0.4), i * 150);
        });
    }

    playWin() {
        const melody = [523, 587, 659, 698, 784, 880, 988, 1047];
        melody.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.2, 'sine', 0.3), i * 100);
        });
    }

    playError() {
        this.playTone(200, 0.3, 'sawtooth', 0.2);
    }
}
