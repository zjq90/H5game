import { gameState } from '../GameState.js';

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.musicOscillators = [];
        this.isInitialized = false;
        this.currentMusic = null;
        this.musicInterval = null;
    }

    init() {
        if (this.isInitialized) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.musicGain = this.audioContext.createGain();
            this.sfxGain = this.audioContext.createGain();
            this.musicGain.connect(this.audioContext.destination);
            this.sfxGain.connect(this.audioContext.destination);
            this.musicGain.gain.value = gameState.isMuted ? 0 : gameState.musicVolume;
            this.sfxGain.gain.value = gameState.isMuted ? 0 : gameState.sfxVolume;
            this.isInitialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setMuted(muted) {
        gameState.isMuted = muted;
        if (this.musicGain) {
            this.musicGain.gain.value = muted ? 0 : gameState.musicVolume;
        }
        if (this.sfxGain) {
            this.sfxGain.gain.value = muted ? 0 : gameState.sfxVolume;
        }
    }

    setMusicVolume(vol) {
        gameState.musicVolume = vol;
        if (this.musicGain && !gameState.isMuted) {
            this.musicGain.gain.value = vol;
        }
    }

    setSfxVolume(vol) {
        gameState.sfxVolume = vol;
        if (this.sfxGain && !gameState.isMuted) {
            this.sfxGain.gain.value = vol;
        }
    }

    stopMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
        this.musicOscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
        });
        this.musicOscillators = [];
        this.currentMusic = null;
    }

    playMenuMusic() {
        this.stopMusic();
        this.currentMusic = 'menu';
        if (!this.isInitialized) return;

        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
        const pattern = [0, 2, 4, 2, 0, 2, 5, 4, 0, 2, 4, 2];
        let step = 0;
        const tempo = 300;

        const playNote = () => {
            const freq = notes[pattern[step % pattern.length]];
            this.playTone(freq, 0.15, 'triangle', 0.15, true);

            if (step % 2 === 0) {
                this.playDrum(0.08, 0.1);
            }
            step++;
        };

        playNote();
        this.musicInterval = setInterval(playNote, tempo);
    }

    playLevelMusic(levelId) {
        this.stopMusic();
        this.currentMusic = 'level_' + levelId;
        if (!this.isInitialized) return;

        const baseFreq = 220;
        const intensity = 1 + levelId * 0.15;
        const playNote = () => {
            const freq = baseFreq + Math.random() * 100 * intensity;
            this.playTone(freq, 0.3, 'sawtooth', 0.08, true);
        };

        const interval = Math.max(200, 400 - levelId * 30);
        this.musicInterval = setInterval(playNote, interval);
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3, isMusic = false) {
        if (!this.isInitialized || !this.audioContext) return;

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0, this.audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
        gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);
        osc.connect(gain);
        gain.connect(isMusic ? this.musicGain : this.sfxGain);
        osc.start();
        osc.stop(this.audioContext.currentTime + duration);

        if (isMusic) {
            this.musicOscillators.push(osc);
            setTimeout(() => {
                const idx = this.musicOscillators.indexOf(osc);
                if (idx > -1) this.musicOscillators.splice(idx, 1);
            }, duration * 1000 + 100);
        }
    }

    playDrum(intensity = 0.5, duration = 0.1) {
        if (!this.isInitialized || !this.audioContext) return;

        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * intensity;
        }
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        const gain = this.audioContext.createGain();
        gain.gain.value = 0.5;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        source.start();
    }

    playSuccess() {
        if (!this.isInitialized) return;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 0.2, 'sine', 0.25);
            }, i * 100);
        });
        setTimeout(() => {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => this.playDrum(0.3, 0.08), i * 50);
            }
        }, 400);
    }

    playFailure() {
        if (!this.isInitialized) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, this.audioContext.currentTime + 0.5);
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.5);
    }

    playJump() {
        this.playTone(440, 0.1, 'square', 0.15);
        setTimeout(() => this.playTone(660, 0.08, 'square', 0.12), 50);
    }

    playCharge() {
        this.playTone(200, 0.05, 'sawtooth', 0.1);
    }

    playHit() {
        if (!this.isInitialized) return;
        const bufferSize = this.audioContext.sampleRate * 0.1;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        const gain = this.audioContext.createGain();
        gain.gain.value = 0.3;
        source.connect(gain);
        gain.connect(this.sfxGain);
        source.start();
    }

    playCollect() {
        this.playTone(880, 0.08, 'sine', 0.2);
        setTimeout(() => this.playTone(1320, 0.08, 'sine', 0.18), 60);
    }

    playClick() {
        this.playTone(600, 0.05, 'square', 0.15);
    }
}

export const audioManager = new AudioManager();
