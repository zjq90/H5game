const AudioManager = {
    audioContext: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    currentMusic: null,
    isMuted: false,
    musicVolume: 0.5,
    sfxVolume: 0.7,
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            
            this.musicGain = this.audioContext.createGain();
            this.musicGain.gain.value = this.musicVolume;
            this.musicGain.connect(this.masterGain);
            
            this.sfxGain = this.audioContext.createGain();
            this.sfxGain.gain.value = this.sfxVolume;
            this.sfxGain.connect(this.masterGain);
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    },
    
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    },
    
    playTone(frequency, duration, type = 'sine', volume = 1, attack = 0.01, release = 0.1) {
        if (!this.audioContext || this.isMuted) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(volume, now + attack);
        gainNode.gain.linearRampToValueAtTime(0, now + duration + release);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);
        
        oscillator.start(now);
        oscillator.stop(now + duration + release);
    },
    
    playSound(type) {
        if (!this.audioContext || this.isMuted) return;
        
        switch (type) {
            case 'collect':
                this.playTone(800, 0.1, 'square', 0.3);
                setTimeout(() => this.playTone(1000, 0.1, 'square', 0.3), 50);
                break;
                
            case 'collect_large':
                this.playTone(600, 0.15, 'square', 0.4);
                setTimeout(() => this.playTone(800, 0.15, 'square', 0.4), 75);
                setTimeout(() => this.playTone(1000, 0.15, 'square', 0.4), 150);
                break;
                
            case 'powerup':
                this.playTone(523, 0.1, 'sine', 0.4);
                setTimeout(() => this.playTone(659, 0.1, 'sine', 0.4), 100);
                setTimeout(() => this.playTone(784, 0.15, 'sine', 0.4), 200);
                break;
                
            case 'enemy_defeat':
                this.playTone(200, 0.2, 'sawtooth', 0.3);
                setTimeout(() => this.playTone(150, 0.3, 'sawtooth', 0.3), 100);
                break;
                
            case 'player_death':
                this.playTone(400, 0.2, 'square', 0.4);
                setTimeout(() => this.playTone(300, 0.2, 'square', 0.4), 100);
                setTimeout(() => this.playTone(200, 0.3, 'square', 0.4), 200);
                setTimeout(() => this.playTone(100, 0.4, 'square', 0.4), 300);
                break;
                
            case 'level_complete':
                const notes = [523, 659, 784, 1047];
                notes.forEach((freq, i) => {
                    setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.4), i * 150);
                });
                break;
                
            case 'game_over':
                this.playTone(392, 0.3, 'square', 0.4);
                setTimeout(() => this.playTone(349, 0.3, 'square', 0.4), 200);
                setTimeout(() => this.playTone(330, 0.5, 'square', 0.4), 400);
                break;
                
            case 'menu_click':
                this.playTone(600, 0.05, 'sine', 0.3);
                break;
                
            case 'move':
                this.playTone(200, 0.05, 'sine', 0.1);
                break;
        }
    },
    
    playMusic(type) {
        if (!this.audioContext || this.isMuted) return;
        
        this.stopMusic();
        
        const musicGenerators = {
            forest: () => this.createForestMusic(),
            desert: () => this.createDesertMusic(),
            castle: () => this.createCastleMusic(),
            menu: () => this.createMenuMusic()
        };
        
        const generator = musicGenerators[type] || musicGenerators.menu;
        this.currentMusic = generator();
    },
    
    createForestMusic() {
        const scheduleMusic = (startTime) => {
            const notes = [
                { freq: 262, time: 0, duration: 0.4 },
                { freq: 330, time: 0.4, duration: 0.4 },
                { freq: 392, time: 0.8, duration: 0.4 },
                { freq: 523, time: 1.2, duration: 0.8 },
                { freq: 392, time: 2.0, duration: 0.4 },
                { freq: 330, time: 2.4, duration: 0.4 },
                { freq: 294, time: 2.8, duration: 0.4 },
                { freq: 262, time: 3.2, duration: 0.8 }
            ];
            
            notes.forEach(note => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = note.freq;
                
                const t = startTime + note.time;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(0.15, t + 0.05);
                gain.gain.linearRampToValueAtTime(0, t + note.duration);
                
                osc.connect(gain);
                gain.connect(this.musicGain);
                osc.start(t);
                osc.stop(t + note.duration);
            });
            
            if (!this.stopped) {
                setTimeout(() => scheduleMusic(this.audioContext.currentTime + 4), 3800);
            }
        };
        
        this.stopped = false;
        scheduleMusic(this.audioContext.currentTime);
        
        return { stop: () => { this.stopped = true; } };
    },
    
    createDesertMusic() {
        const scheduleMusic = (startTime) => {
            const notes = [
                { freq: 220, time: 0, duration: 0.5 },
                { freq: 262, time: 0.5, duration: 0.5 },
                { freq: 294, time: 1.0, duration: 0.3 },
                { freq: 330, time: 1.3, duration: 0.3 },
                { freq: 294, time: 1.6, duration: 0.4 },
                { freq: 262, time: 2.0, duration: 0.5 },
                { freq: 220, time: 2.5, duration: 0.5 },
                { freq: 196, time: 3.0, duration: 1.0 }
            ];
            
            notes.forEach(note => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'triangle';
                osc.frequency.value = note.freq;
                
                const t = startTime + note.time;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(0.12, t + 0.05);
                gain.gain.linearRampToValueAtTime(0, t + note.duration);
                
                osc.connect(gain);
                gain.connect(this.musicGain);
                osc.start(t);
                osc.stop(t + note.duration);
            });
            
            if (!this.stopped) {
                setTimeout(() => scheduleMusic(this.audioContext.currentTime + 4), 3800);
            }
        };
        
        this.stopped = false;
        scheduleMusic(this.audioContext.currentTime);
        
        return { stop: () => { this.stopped = true; } };
    },
    
    createCastleMusic() {
        const scheduleMusic = (startTime) => {
            const bassNotes = [
                { freq: 131, time: 0, duration: 0.5 },
                { freq: 131, time: 0.5, duration: 0.5 },
                { freq: 165, time: 1.0, duration: 0.5 },
                { freq: 147, time: 1.5, duration: 0.5 },
                { freq: 131, time: 2.0, duration: 0.5 },
                { freq: 131, time: 2.5, duration: 0.5 },
                { freq: 165, time: 3.0, duration: 0.5 },
                { freq: 147, time: 3.5, duration: 0.5 }
            ];
            
            const melodyNotes = [
                { freq: 392, time: 0, duration: 0.3 },
                { freq: 466, time: 0.3, duration: 0.3 },
                { freq: 523, time: 0.6, duration: 0.4 },
                { freq: 466, time: 1.0, duration: 0.3 },
                { freq: 392, time: 1.3, duration: 0.3 },
                { freq: 349, time: 1.6, duration: 0.4 },
                { freq: 330, time: 2.0, duration: 0.3 },
                { freq: 392, time: 2.3, duration: 0.3 },
                { freq: 466, time: 2.6, duration: 0.4 },
                { freq: 523, time: 3.0, duration: 0.5 },
                { freq: 466, time: 3.5, duration: 0.5 }
            ];
            
            [...bassNotes, ...melodyNotes].forEach(note => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = note.freq < 200 ? 'sawtooth' : 'square';
                osc.frequency.value = note.freq;
                
                const t = startTime + note.time;
                const vol = note.freq < 200 ? 0.08 : 0.1;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(vol, t + 0.03);
                gain.gain.linearRampToValueAtTime(0, t + note.duration);
                
                osc.connect(gain);
                gain.connect(this.musicGain);
                osc.start(t);
                osc.stop(t + note.duration);
            });
            
            if (!this.stopped) {
                setTimeout(() => scheduleMusic(this.audioContext.currentTime + 4), 3800);
            }
        };
        
        this.stopped = false;
        scheduleMusic(this.audioContext.currentTime);
        
        return { stop: () => { this.stopped = true; } };
    },
    
    createMenuMusic() {
        const scheduleMusic = (startTime) => {
            const notes = [
                { freq: 523, time: 0, duration: 0.3 },
                { freq: 659, time: 0.3, duration: 0.3 },
                { freq: 784, time: 0.6, duration: 0.3 },
                { freq: 1047, time: 0.9, duration: 0.6 },
                { freq: 784, time: 1.5, duration: 0.3 },
                { freq: 659, time: 1.8, duration: 0.3 },
                { freq: 523, time: 2.1, duration: 0.6 }
            ];
            
            notes.forEach(note => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = note.freq;
                
                const t = startTime + note.time;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(0.1, t + 0.05);
                gain.gain.linearRampToValueAtTime(0, t + note.duration);
                
                osc.connect(gain);
                gain.connect(this.musicGain);
                osc.start(t);
                osc.stop(t + note.duration);
            });
            
            if (!this.stopped) {
                setTimeout(() => scheduleMusic(this.audioContext.currentTime + 3), 2800);
            }
        };
        
        this.stopped = false;
        scheduleMusic(this.audioContext.currentTime);
        
        return { stop: () => { this.stopped = true; } };
    },
    
    stopMusic() {
        if (this.currentMusic && this.currentMusic.stop) {
            this.stopped = true;
            this.currentMusic.stop();
        }
    },
    
    setMusicVolume(volume) {
        this.musicVolume = volume;
        if (this.musicGain) {
            this.musicGain.gain.value = volume;
        }
    },
    
    setSfxVolume(volume) {
        this.sfxVolume = volume;
        if (this.sfxGain) {
            this.sfxGain.gain.value = volume;
        }
    },
    
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : 1;
        }
        return this.isMuted;
    }
};