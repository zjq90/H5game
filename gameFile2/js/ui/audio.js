class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.sounds = {};
        this.masterVolume = 0.5;
        
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported', e);
            this.enabled = false;
        }
    }

    playSound(name) {
        if (!this.enabled || !this.audioContext) return;

        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        switch (name) {
            case 'shoot':
                this.playShoot();
                break;
            case 'explosion':
                this.playExplosion();
                break;
            case 'build':
                this.playBuild();
                break;
            case 'upgrade':
                this.playUpgrade();
                break;
            case 'sell':
                this.playSell();
                break;
            case 'kill':
                this.playKill();
                break;
            case 'damage':
                this.playDamage();
                break;
            case 'select':
                this.playSelect();
                break;
            case 'error':
                this.playError();
                break;
            case 'waveStart':
                this.playWaveStart();
                break;
            case 'waveComplete':
                this.playWaveComplete();
                break;
            case 'enemySpawn':
                this.playEnemySpawn();
                break;
            case 'victory':
                this.playVictory();
                break;
            case 'defeat':
                this.playDefeat();
                break;
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(volume * this.masterVolume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playNoise(duration, volume = 0.3) {
        if (!this.audioContext) return;

        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();

        source.buffer = buffer;
        filter.type = 'lowpass';
        filter.frequency.value = 800;

        gainNode.gain.setValueAtTime(volume * this.masterVolume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        source.start(this.audioContext.currentTime);
    }

    playShoot() {
        this.playTone(800, 0.05, 'square', 0.1);
        this.playTone(600, 0.03, 'sawtooth', 0.08);
    }

    playExplosion() {
        this.playNoise(0.3, 0.3);
        this.playTone(100, 0.2, 'sawtooth', 0.2);
    }

    playBuild() {
        this.playTone(400, 0.1, 'square', 0.2);
        setTimeout(() => this.playTone(600, 0.1, 'square', 0.2), 50);
        setTimeout(() => this.playTone(800, 0.15, 'square', 0.2), 100);
    }

    playUpgrade() {
        this.playTone(500, 0.1, 'sine', 0.25);
        setTimeout(() => this.playTone(700, 0.1, 'sine', 0.25), 80);
        setTimeout(() => this.playTone(900, 0.1, 'sine', 0.25), 160);
        setTimeout(() => this.playTone(1200, 0.15, 'sine', 0.25), 240);
    }

    playSell() {
        this.playTone(600, 0.1, 'triangle', 0.2);
        setTimeout(() => this.playTone(400, 0.15, 'triangle', 0.2), 80);
    }

    playKill() {
        this.playTone(200, 0.1, 'sawtooth', 0.15);
        this.playNoise(0.1, 0.1);
    }

    playDamage() {
        this.playTone(150, 0.2, 'square', 0.3);
        this.playTone(100, 0.15, 'sawtooth', 0.2);
    }

    playSelect() {
        this.playTone(600, 0.05, 'sine', 0.15);
    }

    playError() {
        this.playTone(200, 0.15, 'square', 0.2);
        setTimeout(() => this.playTone(150, 0.15, 'square', 0.2), 100);
    }

    playWaveStart() {
        this.playTone(300, 0.15, 'square', 0.25);
        setTimeout(() => this.playTone(400, 0.15, 'square', 0.25), 100);
        setTimeout(() => this.playTone(500, 0.2, 'square', 0.25), 200);
    }

    playWaveComplete() {
        this.playTone(500, 0.1, 'sine', 0.25);
        setTimeout(() => this.playTone(650, 0.1, 'sine', 0.25), 80);
        setTimeout(() => this.playTone(800, 0.1, 'sine', 0.25), 160);
        setTimeout(() => this.playTone(1000, 0.2, 'sine', 0.25), 240);
    }

    playEnemySpawn() {
        this.playTone(250, 0.1, 'triangle', 0.1);
    }

    playVictory() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.3), i * 150);
        });
    }

    playDefeat() {
        const notes = [400, 350, 300, 200];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.4, 'sawtooth', 0.25), i * 200);
        });
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }

    setVolume(volume) {
        this.masterVolume = Util.clamp(volume, 0, 1);
    }
}
