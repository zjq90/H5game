const AudioManager = {
    audioContext: null,
    enabled: true,
    masterVolume: 0.5,

    init() {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContextClass();
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    },

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    },

    playTone(frequency, duration, type = 'sine', volume = 1) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        const currentTime = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(volume * this.masterVolume, currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + duration);

        oscillator.start(currentTime);
        oscillator.stop(currentTime + duration);
    },

    playSelect() {
        this.playTone(523.25, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.3), 50);
    },

    playMatch() {
        this.playTone(523.25, 0.1, 'sine', 0.4);
        setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.4), 80);
        setTimeout(() => this.playTone(783.99, 0.15, 'sine', 0.4), 160);
    },

    playNoMatch() {
        this.playTone(200, 0.2, 'sawtooth', 0.2);
    },

    playCombo(combo) {
        const baseFreq = 523.25;
        const steps = Math.min(combo, 8);
        for (let i = 0; i < steps; i++) {
            setTimeout(() => {
                this.playTone(baseFreq * Math.pow(2, i / 12), 0.15, 'sine', 0.3 + i * 0.05);
            }, i * 60);
        }
    },

    playWin() {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.4), i * 150);
        });
        setTimeout(() => {
            [783.99, 1046.50].forEach((freq, i) => {
                setTimeout(() => this.playTone(freq, 0.4, 'sine', 0.5), i * 200);
            });
        }, 600);
    },

    playLose() {
        this.playTone(400, 0.3, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(350, 0.3, 'sawtooth', 0.3), 200);
        setTimeout(() => this.playTone(300, 0.5, 'sawtooth', 0.3), 400);
    },

    playHint() {
        this.playTone(880, 0.1, 'triangle', 0.3);
        setTimeout(() => this.playTone(1108.73, 0.15, 'triangle', 0.3), 100);
    },

    playShuffle() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.playTone(400 + Math.random() * 400, 0.08, 'sine', 0.2);
            }, i * 60);
        }
    },

    playAddTime() {
        this.playTone(600, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(800, 0.2, 'sine', 0.4), 100);
    },

    playClick() {
        this.playTone(800, 0.05, 'sine', 0.2);
    },

    playGameStart() {
        const notes = [261.63, 329.63, 392, 523.25];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.3), i * 100);
        });
    },

    setVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    },

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
};