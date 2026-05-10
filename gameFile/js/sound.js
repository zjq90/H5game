class SoundManager {
    constructor() {
        this.enabled = true;
        this.audioContext = null;
        this.sounds = {};
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;

        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playDrop() {
        this.playTone(440, 0.1, 'sine', 0.2);
    }

    playMerge() {
        if (!this.enabled || !this.audioContext) return;

        this.playTone(523.25, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(659.25, 0.15, 'sine', 0.3), 50);
        setTimeout(() => this.playTone(783.99, 0.2, 'sine', 0.3), 100);
    }

    playWatermelon() {
        if (!this.enabled || !this.audioContext) return;

        const frequencies = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        frequencies.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'triangle', 0.4), i * 80);
        });
    }

    playGameOver() {
        if (!this.enabled || !this.audioContext) return;

        this.playTone(300, 0.2, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(250, 0.2, 'sawtooth', 0.3), 150);
        setTimeout(() => this.playTone(200, 0.4, 'sawtooth', 0.3), 300);
    }

    playClick() {
        this.playTone(800, 0.05, 'sine', 0.1);
    }
}
