class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.sounds = {};
        this.initialized = false;
        this.bgmPlaying = false;
        this.bgmTimeout = null;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3;
            this.initialized = true;
            
            this.generateSounds();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    generateSounds() {
        this.sounds.shoot = this.generateShootSound();
        this.sounds.hit = this.generateHitSound();
        this.sounds.explosion = this.generateExplosionSound();
        this.sounds.playerMove = this.generatePlayerMoveSound();
        this.sounds.enemyMove = this.generateEnemyMoveSound();
        this.sounds.gameOver = this.generateGameOverSound();
        this.sounds.powerUp = this.generatePowerUpSound();
        this.sounds.bgm = this.generateBGM();
    }

    generateShootSound() {
        return () => {
            if (!this.initialized) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
            
            gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.1);
        };
    }

    generateHitSound() {
        return () => {
            if (!this.initialized) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, this.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.05);
            
            gain.gain.setValueAtTime(0.4, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.05);
        };
    }

    generateExplosionSound() {
        return () => {
            if (!this.initialized) return;
            const bufferSize = this.audioContext.sampleRate * 0.5;
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
            }
            
            const noise = this.audioContext.createBufferSource();
            noise.buffer = buffer;
            
            const filter = this.audioContext.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 1000;
            
            const gain = this.audioContext.createGain();
            gain.gain.setValueAtTime(0.5, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);
            
            noise.start();
        };
    }

    generatePlayerMoveSound() {
        return () => {
            if (!this.initialized) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'sine';
            osc.frequency.value = 150;
            
            gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.05);
        };
    }

    generateEnemyMoveSound() {
        return () => {
            if (!this.initialized) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'triangle';
            osc.frequency.value = 100;
            
            gain.gain.setValueAtTime(0.08, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.1);
        };
    }

    generateGameOverSound() {
        return () => {
            if (!this.initialized) return;
            const notes = [400, 350, 300, 250, 200];
            notes.forEach((freq, i) => {
                setTimeout(() => {
                    const osc = this.audioContext.createOscillator();
                    const gain = this.audioContext.createGain();
                    
                    osc.connect(gain);
                    gain.connect(this.masterGain);
                    
                    osc.type = 'sawtooth';
                    osc.frequency.value = freq;
                    
                    gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                    
                    osc.start();
                    osc.stop(this.audioContext.currentTime + 0.3);
                }, i * 200);
            });
        };
    }

    generatePowerUpSound() {
        return () => {
            if (!this.initialized) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.2);
            
            gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.2);
        };
    }

    generateBGM() {
        return () => {
            if (!this.initialized || this.bgmPlaying) return;
            this.bgmPlaying = true;
            this.playBGMNote();
        };
    }

    playBGMNote() {
        if (!this.initialized || !this.bgmPlaying) return;
        
        const notes = [262, 294, 330, 349, 392, 440, 494, 523];
        const note = notes[Math.floor(Math.random() * notes.length)];
        
        try {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'triangle';
            osc.frequency.value = note;
            
            gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.5);
        } catch (e) {
            console.log('BGM play error');
        }
        
        this.bgmTimeout = setTimeout(() => this.playBGMNote(), 600);
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmTimeout) {
            clearTimeout(this.bgmTimeout);
            this.bgmTimeout = null;
        }
    }

    play(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }
}

const audioManager = new AudioManager();