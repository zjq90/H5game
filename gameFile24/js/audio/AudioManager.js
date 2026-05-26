export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.currentMusic = null;
        this.currentMusicSource = null;
        this.enabled = true;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 1.0;
            this.masterGain.connect(this.audioContext.destination);

            this.musicGain = this.audioContext.createGain();
            this.musicGain.gain.value = this.musicVolume;
            this.musicGain.connect(this.masterGain);

            this.sfxGain = this.audioContext.createGain();
            this.sfxGain.gain.value = this.sfxVolume;
            this.sfxGain.connect(this.masterGain);

            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
            this.enabled = false;
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.musicGain) {
            this.musicGain.gain.value = this.musicVolume;
        }
    }

    setSfxVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.sfxVolume;
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.connect(gain);
        gain.connect(this.sfxGain);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playSlash() {
        this.playTone(800, 0.1, 'sawtooth', 0.2);
        setTimeout(() => this.playTone(600, 0.15, 'sawtooth', 0.15), 50);
    }

    playHeavySlash() {
        this.playTone(1200, 0.15, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(400, 0.2, 'square', 0.2), 100);
    }

    playWhirlwind() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.playTone(500 + i * 100, 0.1, 'sawtooth', 0.15), i * 80);
        }
    }

    playDragonSlash() {
        this.playTone(200, 0.3, 'sawtooth', 0.4);
        setTimeout(() => this.playTone(400, 0.2, 'square', 0.3), 200);
        setTimeout(() => this.playTone(600, 0.3, 'sine', 0.3), 400);
    }

    playFireBall() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => this.playTone(300 + i * 50, 0.1, 'square', 0.2), i * 100);
        }
    }

    playThunder() {
        this.playTone(150, 0.4, 'sawtooth', 0.4);
        setTimeout(() => this.playTone(100, 0.3, 'square', 0.3), 100);
    }

    playMeteor() {
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                this.playTone(200 + Math.random() * 400, 0.15, 'sawtooth', 0.3);
            }, i * 80);
        }
    }

    playHeal() {
        this.playTone(523, 0.15, 'sine', 0.3);
        setTimeout(() => this.playTone(659, 0.15, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(784, 0.2, 'sine', 0.3), 200);
    }

    playHolyLight() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.playTone(400 + i * 100, 0.2, 'sine', 0.3), i * 100);
        }
    }

    playPoison() {
        this.playTone(200, 0.3, 'sine', 0.2);
        setTimeout(() => this.playTone(150, 0.3, 'sine', 0.2), 150);
    }

    playHit() {
        this.playTone(200, 0.1, 'square', 0.25);
    }

    playCrit() {
        this.playTone(150, 0.15, 'square', 0.35);
        setTimeout(() => this.playTone(300, 0.2, 'sawtooth', 0.3), 100);
    }

    playDodge() {
        this.playTone(600, 0.1, 'sine', 0.15);
    }

    playVictory() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.4), i * 200);
        });
    }

    playDefeat() {
        const notes = [400, 350, 300, 200];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.4, 'sine', 0.3), i * 250);
        });
    }

    playLevelUp() {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.15, 'sine', 0.35), i * 100);
        });
    }

    playButtonClick() {
        this.playTone(1000, 0.05, 'square', 0.2);
    }

    playMenuSelect() {
        this.playTone(600, 0.08, 'sine', 0.25);
    }

    playBattleMusic() {
        if (!this.enabled || !this.audioContext) return;
        this.stopMusic();

        const musicInterval = setInterval(() => {
            if (!this.enabled) {
                clearInterval(musicInterval);
                return;
            }
            const notes = [392, 440, 494, 523, 494, 440, 392, 349];
            const noteIndex = (Date.now() / 300) % notes.length | 0;
            this.playTone(notes[noteIndex], 0.2, 'triangle', this.musicVolume * 0.3);
        }, 300);

        this.currentMusic = { interval: musicInterval };
    }

    playMenuMusic() {
        if (!this.enabled || !this.audioContext) return;
        this.stopMusic();

        const musicInterval = setInterval(() => {
            if (!this.enabled) {
                clearInterval(musicInterval);
                return;
            }
            const notes = [262, 294, 330, 349, 330, 294, 262, 196];
            const noteIndex = (Date.now() / 400) % notes.length | 0;
            this.playTone(notes[noteIndex], 0.3, 'sine', this.musicVolume * 0.2);
        }, 400);

        this.currentMusic = { interval: musicInterval };
    }

    playVictoryMusic() {
        if (!this.enabled || !this.audioContext) return;
        this.stopMusic();

        const melody = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1047];
        melody.forEach((freq, i) => {
            setTimeout(() => {
                if (this.enabled) {
                    this.playTone(freq, 0.3, 'sine', this.musicVolume * 0.4);
                }
            }, i * 200);
        });
    }

    stopMusic() {
        if (this.currentMusic) {
            clearInterval(this.currentMusic.interval);
            this.currentMusic = null;
        }
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.stopMusic();
        }
    }

    playSkillEffect(effectName) {
        const effects = {
            'slash': () => this.playSlash(),
            'heavy_slash': () => this.playHeavySlash(),
            'whirlwind': () => this.playWhirlwind(),
            'dragon_slash': () => this.playDragonSlash(),
            'qi_ball': () => this.playTone(500, 0.1, 'sine', 0.2),
            'fire_ball': () => this.playFireBall(),
            'thunder': () => this.playThunder(),
            'meteor': () => this.playMeteor(),
            'needle': () => this.playTone(800, 0.05, 'sine', 0.15),
            'heal_light': () => this.playHeal(),
            'poison_needle': () => this.playPoison(),
            'holy_light': () => this.playHolyLight()
        };

        if (effects[effectName]) {
            effects[effectName]();
        }
    }
}

export default AudioManager;
