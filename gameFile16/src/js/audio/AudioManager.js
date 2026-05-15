class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.enabled = true;
        this.volume = 0.5;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
            this.generateTiles();
        } catch (e) {
            console.log('Web Audio API not supported:', e);
        }
    }

    ensureContext() {
        if (!this.audioContext) {
            this.init();
        }
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    generateTiles() {
        this.sounds.shuffle = this.createShuffleSound();
        this.sounds.discard = this.createDiscardSound();
        this.sounds.peng = this.createPengSound();
        this.sounds.gang = this.createGangSound();
        this.sounds.hu = this.createHuSound();
        this.sounds.chi = this.createChiSound();
        this.sounds.draw = this.createDrawSound();
    }

    createShuffleSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            const duration = 1.5;
            
            for (let i = 0; i < 20; i++) {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = 800 + Math.random() * 400;
                
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(
                    this.volume * 0.1, 
                    now + i * 0.05
                );
                gain.gain.exponentialRampToValueAtTime(
                    0.001, 
                    now + i * 0.05 + 0.1
                );
                
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.start(now + i * 0.05);
                osc.stop(now + i * 0.05 + 0.15);
            }
        };
    }

    createDiscardSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(1200, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            
            gain.gain.setValueAtTime(this.volume * 0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.start(now);
            osc.stop(now + 0.15);
        };
    }

    createDrawSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            
            gain.gain.setValueAtTime(this.volume * 0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.start(now);
            osc.stop(now + 0.15);
        };
    }

    createPengSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const osc1 = this.audioContext.createOscillator();
            const osc2 = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc1.type = 'square';
            osc1.frequency.value = 440;
            
            osc2.type = 'square';
            osc2.frequency.value = 550;
            
            gain.gain.setValueAtTime(this.volume * 0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.25);
            osc2.stop(now + 0.25);
        };
    }

    createGangSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const freqs = [330, 440, 550];
            freqs.forEach((freq, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'square';
                osc.frequency.value = freq;
                
                gain.gain.setValueAtTime(this.volume * 0.2, now + i * 0.05);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.2);
                
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.start(now + i * 0.05);
                osc.stop(now + i * 0.05 + 0.25);
            });
        };
    }

    createHuSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const melody = [523, 659, 784, 1047];
            melody.forEach((freq, i) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                gain.gain.setValueAtTime(0, now + i * 0.1);
                gain.gain.linearRampToValueAtTime(
                    this.volume * 0.3, 
                    now + i * 0.1 + 0.05
                );
                gain.gain.exponentialRampToValueAtTime(
                    0.001, 
                    now + i * 0.1 + 0.3
                );
                
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.start(now + i * 0.1);
                osc.stop(now + i * 0.1 + 0.35);
            });
        };
    }

    createChiSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const now = this.audioContext.currentTime;
            
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(262, now);
            osc.frequency.linearRampToValueAtTime(330, now + 0.1);
            osc.frequency.linearRampToValueAtTime(392, now + 0.2);
            
            gain.gain.setValueAtTime(this.volume * 0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.start(now);
            osc.stop(now + 0.3);
        };
    }

    play(name) {
        this.ensureContext();
        if (this.sounds[name]) {
            this.sounds[name]();
        }
    }

    playShuffle() {
        this.play('shuffle');
    }

    playDiscard() {
        this.play('discard');
    }

    playDraw() {
        this.play('draw');
    }

    playPeng() {
        this.play('peng');
    }

    playGang() {
        this.play('gang');
    }

    playHu() {
        this.play('hu');
    }

    playChi() {
        this.play('chi');
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

const audioManager = new AudioManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AudioManager, audioManager };
}