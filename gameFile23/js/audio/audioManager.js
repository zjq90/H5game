class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.bgmOscillators = [];
        this.bgmInterval = null;
        this.bgmPlaying = false;
        this.currentBgmTheme = null;
        this.enabled = true;
    }

    init() {
        if (this.audioContext) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = AUDIO_CONFIG.MASTER_VOLUME;
            this.masterGain.connect(this.audioContext.destination);
            
            this.bgmGain = this.audioContext.createGain();
            this.bgmGain.gain.value = AUDIO_CONFIG.BGM_VOLUME;
            this.bgmGain.connect(this.masterGain);
            
            this.sfxGain = this.audioContext.createGain();
            this.sfxGain.gain.value = AUDIO_CONFIG.SFX_VOLUME;
            this.sfxGain.connect(this.masterGain);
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

    playTone(frequency, duration, type = 'sine', volume = 0.5) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playSFX(sfxType) {
        if (!this.enabled || !this.audioContext) return;
        
        this.resume();
        
        switch (sfxType) {
            case 'move':
                this.playTone(200, 0.05, 'square', 0.2);
                break;
            case 'jump':
                this.playTone(400, 0.1, 'square', 0.3);
                setTimeout(() => this.playTone(600, 0.1, 'square', 0.3), 50);
                break;
            case 'collect_gold':
                this.playTone(800, 0.1, 'sine', 0.4);
                setTimeout(() => this.playTone(1000, 0.1, 'sine', 0.4), 50);
                setTimeout(() => this.playTone(1200, 0.15, 'sine', 0.4), 100);
                break;
            case 'collect_item':
                this.playTone(600, 0.1, 'sine', 0.3);
                setTimeout(() => this.playTone(900, 0.1, 'sine', 0.3), 80);
                break;
            case 'dig':
                this.playTone(150, 0.15, 'sawtooth', 0.4);
                setTimeout(() => this.playTone(100, 0.1, 'sawtooth', 0.3), 100);
                break;
            case 'enemy_trapped':
                this.playTone(300, 0.2, 'square', 0.4);
                setTimeout(() => this.playTone(200, 0.2, 'square', 0.3), 100);
                break;
            case 'enemy_escape':
                this.playTone(400, 0.15, 'square', 0.3);
                setTimeout(() => this.playTone(500, 0.15, 'square', 0.3), 75);
                break;
            case 'player_die':
                this.playTone(400, 0.2, 'sawtooth', 0.4);
                setTimeout(() => this.playTone(300, 0.2, 'sawtooth', 0.4), 150);
                setTimeout(() => this.playTone(200, 0.3, 'sawtooth', 0.4), 300);
                break;
            case 'level_complete':
                const notes = [523, 659, 784, 1047];
                notes.forEach((freq, i) => {
                    setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.4), i * 150);
                });
                break;
            case 'game_over':
                this.playTone(400, 0.3, 'sawtooth', 0.4);
                setTimeout(() => this.playTone(300, 0.3, 'sawtooth', 0.4), 200);
                setTimeout(() => this.playTone(200, 0.5, 'sawtooth', 0.4), 400);
                break;
            case 'button_click':
                this.playTone(800, 0.05, 'square', 0.2);
                break;
            case 'speed_boost':
                this.playTone(400, 0.1, 'sine', 0.3);
                setTimeout(() => this.playTone(600, 0.1, 'sine', 0.3), 50);
                setTimeout(() => this.playTone(800, 0.1, 'sine', 0.3), 100);
                break;
            case 'invisibility':
                this.playTone(600, 0.2, 'sine', 0.3);
                setTimeout(() => this.playTone(800, 0.2, 'sine', 0.2), 100);
                break;
        }
    }

    playBGM(theme = 'forest') {
        if (!this.enabled || !this.audioContext) return;
        if (this.currentBgmTheme === theme && this.bgmPlaying) return;
        
        this.stopBGM();
        this.currentBgmTheme = theme;
        this.bgmPlaying = true;
        
        const tempo = AUDIO_CONFIG.BGM_TEMPO[theme] || 100;
        const noteDuration = 60 / tempo / 2;
        
        const melodies = {
            forest: {
                notes: [523, 587, 659, 698, 784, 698, 659, 587, 523, 494, 523, 587, 659, 587, 523, 494],
                bass: [131, 131, 165, 165, 196, 196, 165, 165]
            },
            desert: {
                notes: [440, 466, 523, 587, 659, 587, 523, 466, 440, 392, 440, 466, 523, 466, 440, 392],
                bass: [110, 110, 147, 147, 175, 175, 147, 147]
            },
            castle: {
                notes: [392, 440, 494, 523, 494, 440, 392, 349, 392, 440, 494, 523, 587, 523, 494, 440],
                bass: [98, 98, 131, 131, 165, 165, 131, 131]
            },
            ice: {
                notes: [523, 587, 659, 784, 880, 784, 659, 587, 523, 494, 523, 587, 659, 587, 523, 494],
                bass: [131, 131, 165, 165, 196, 196, 165, 165]
            },
            lava: {
                notes: [349, 392, 440, 466, 523, 466, 440, 392, 349, 330, 349, 392, 440, 392, 349, 330],
                bass: [87, 87, 110, 110, 131, 131, 110, 110]
            },
            space: {
                notes: [440, 523, 659, 587, 523, 440, 392, 523, 440, 523, 659, 784, 659, 523, 440, 392],
                bass: [110, 110, 147, 147, 175, 175, 147, 147]
            }
        };
        
        const melody = melodies[theme] || melodies.forest;
        let noteIndex = 0;
        let bassIndex = 0;
        
        const playNote = () => {
            if (!this.bgmPlaying) return;
            
            const freq = melody.notes[noteIndex % melody.notes.length];
            this.playMelodyNote(freq, noteDuration * 0.9);
            
            if (noteIndex % 2 === 0) {
                const bassFreq = melody.bass[bassIndex % melody.bass.length];
                this.playBassNote(bassFreq, noteDuration * 1.8);
                bassIndex++;
            }
            
            noteIndex++;
        };
        
        playNote();
        this.bgmInterval = setInterval(playNote, noteDuration * 1000);
    }

    playMelodyNote(frequency, duration) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.bgmGain);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        this.bgmOscillators.push(oscillator);
    }

    playBassNote(frequency, duration) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.bgmGain);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        this.bgmOscillators.push(oscillator);
    }

    stopBGM() {
        this.bgmPlaying = false;
        this.currentBgmTheme = null;
        
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
        
        this.bgmOscillators.forEach(osc => {
            try {
                osc.stop();
            } catch (e) {}
        });
        this.bgmOscillators = [];
    }

    setMasterVolume(volume) {
        if (this.masterGain) {
            this.masterGain.gain.value = volume;
        }
    }

    setBGMVolume(volume) {
        if (this.bgmGain) {
            this.bgmGain.gain.value = volume;
        }
    }

    setSFXVolume(volume) {
        if (this.sfxGain) {
            this.sfxGain.gain.value = volume;
        }
    }

    toggleMute() {
        if (this.masterGain) {
            this.masterGain.gain.value = this.masterGain.gain.value > 0 ? 0 : AUDIO_CONFIG.MASTER_VOLUME;
        }
    }

    destroy() {
        this.stopBGM();
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

const audioManager = new AudioManager();
