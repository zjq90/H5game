class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.backgroundOscillator = null;
        this.backgroundGain = null;
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playMove() {
        if (!this.enabled) return;
        this.init();
        this.playTone(440, 0.1, 'sine', 0.1);
    }

    playPush() {
        if (!this.enabled) return;
        this.init();
        this.playTone(523, 0.15, 'square', 0.15);
    }

    playWin() {
        if (!this.enabled) return;
        this.init();
        
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 0.3, 'sine', 0.2);
            }, index * 150);
        });
    }

    playUndo() {
        if (!this.enabled) return;
        this.init();
        this.playTone(330, 0.1, 'triangle', 0.1);
    }

    playReset() {
        if (!this.enabled) return;
        this.init();
        this.playTone(294, 0.2, 'sawtooth', 0.15);
    }

    playTone(frequency, duration, type, volume) {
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

    startBackground() {
        if (!this.enabled || this.backgroundOscillator) return;
        this.init();

        this.backgroundGain = this.audioContext.createGain();
        this.backgroundGain.gain.value = 0.05;
        this.backgroundGain.connect(this.audioContext.destination);

        this.playBackgroundMelody();
    }

    playBackgroundMelody() {
        if (!this.enabled) return;

        const melody = [262, 294, 330, 349, 392, 440, 494, 523];
        let noteIndex = 0;

        const playNextNote = () => {
            if (!this.enabled) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = melody[noteIndex];
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.03, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.4);

            noteIndex = (noteIndex + 1) % melody.length;

            setTimeout(() => {
                if (this.enabled) {
                    playNextNote();
                }
            }, 500);
        };

        playNextNote();
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

const audioManager = new AudioManager();