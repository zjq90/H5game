class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.sounds = {};
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    playHit(volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);

        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.15);
    }

    playCueHit(volume = 0.4) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.2);

        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.25);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.25);
    }

    playPocket(volume = 0.5) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, this.audioContext.currentTime + 0.3);

        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.4);
    }

    playWallHit(volume = 0.2) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'square';
        osc.frequency.setValueAtTime(300, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.08);

        gain.gain.setValueAtTime(volume * 0.5, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
    }

    playGoal(volume = 0.6) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const frequencies = [523.25, 659.25, 783.99, 1046.50];
        const startTime = this.audioContext.currentTime;

        frequencies.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.type = 'sine';
            osc.frequency.value = freq;

            gain.gain.setValueAtTime(0, startTime + i * 0.15);
            gain.gain.linearRampToValueAtTime(volume * 0.3, startTime + i * 0.15 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.15 + 0.5);

            osc.start(startTime + i * 0.15);
            osc.stop(startTime + i * 0.15 + 0.5);
        });
    }

    playWin(volume = 0.5) {
        if (!this.enabled || !this.audioContext) return;
        this.resume();

        const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
        const startTime = this.audioContext.currentTime;

        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.type = 'triangle';
            osc.frequency.value = freq;

            gain.gain.setValueAtTime(0, startTime + i * 0.2);
            gain.gain.linearRampToValueAtTime(volume * 0.4, startTime + i * 0.2 + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.2 + 0.35);

            osc.start(startTime + i * 0.2);
            osc.stop(startTime + i * 0.2 + 0.35);
        });
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

const audioManager = new AudioManager();
