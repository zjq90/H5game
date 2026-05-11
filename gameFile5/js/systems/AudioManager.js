class AudioManager {
    constructor(scene) {
        this.scene = scene;
        this.sounds = {};
        this.bgm = null;
        this.bgmKey = null;
    }
    
    static stopAllBGM() {
        if (window._globalBGM) {
            window._globalBGM.stop();
            window._globalBGM = null;
        }
    }
    
    static setCurrentBGM(bgm, key) {
        AudioManager.stopAllBGM();
        window._globalBGM = bgm;
        window._globalBGMKey = key;
    }
    
    static getCurrentBGM() {
        return window._globalBGM;
    }
    
    loadSounds() {
        if (!this.scene.load) return;
        
        this.createGeneratedAudio();
    }
    
    createGeneratedAudio() {
        this.createShootSound();
        this.createShotgunSound();
        this.createMachineGunSound();
        this.createLaserSound();
        this.createRocketSound();
        this.createExplosionSound();
        this.createPickupSound();
        this.createHurtSound();
        this.createJumpSound();
        this.createBombSound();
    }
    
    createShootSound() {
        this.registerSound('shoot', this.generateTone(440, 0.1, 'square'));
    }
    
    createShotgunSound() {
        this.registerSound('shotgun', this.generateNoise(0.2, 0.8));
    }
    
    createMachineGunSound() {
        this.registerSound('machinegun', this.generateTone(660, 0.05, 'sawtooth'));
    }
    
    createLaserSound() {
        this.registerSound('laser', this.generateSweep(200, 2000, 0.3, 'sine'));
    }
    
    createRocketSound() {
        this.registerSound('rocket', this.generateTone(80, 0.5, 'sawtooth'));
    }
    
    createExplosionSound() {
        this.registerSound('explosion', this.generateNoise(0.3, 1.0));
    }
    
    createPickupSound() {
        this.registerSound('pickup', this.generateChord([523, 659, 784], 0.2, 'sine'));
    }
    
    createHurtSound() {
        this.registerSound('hurt', this.generateSweep(400, 100, 0.2, 'square'));
    }
    
    createJumpSound() {
        this.registerSound('jump', this.generateSweep(200, 400, 0.15, 'triangle'));
    }
    
    createBombSound() {
        this.registerSound('bomb', this.generateNoise(1.0, 1.0));
    }
    
    generateTone(freq, duration, type) {
        return { freq, duration, type, soundType: 'tone' };
    }
    
    generateSweep(startFreq, endFreq, duration, type) {
        return { startFreq, endFreq, duration, type, soundType: 'sweep' };
    }
    
    generateNoise(duration, decay) {
        return { duration, decay, soundType: 'noise' };
    }
    
    generateChord(frequencies, duration, type) {
        return { frequencies, duration, type, soundType: 'chord' };
    }
    
    registerSound(key, data) {
        this.sounds[key] = data;
    }
    
    play(key) {
        if (!GlobalState.soundEnabled) return;
        
        const soundData = this.sounds[key];
        if (!soundData) return;
        
        this.playWebAudio(soundData);
    }
    
    playWebAudio(soundData) {
        const audioCtx = this.getAudioContext();
        if (!audioCtx) return;
        
        const gainNode = audioCtx.createGain();
        gainNode.connect(audioCtx.destination);
        
        switch (soundData.soundType) {
            case 'tone':
                this.playTone(audioCtx, gainNode, soundData);
                break;
            case 'sweep':
                this.playSweep(audioCtx, gainNode, soundData);
                break;
            case 'noise':
                this.playNoise(audioCtx, gainNode, soundData);
                break;
            case 'chord':
                this.playChord(audioCtx, gainNode, soundData);
                break;
        }
    }
    
    playTone(audioCtx, gainNode, data) {
        const oscillator = audioCtx.createOscillator();
        oscillator.type = data.type;
        oscillator.frequency.setValueAtTime(data.freq, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + data.duration);
        
        oscillator.connect(gainNode);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + data.duration);
    }
    
    playSweep(audioCtx, gainNode, data) {
        const oscillator = audioCtx.createOscillator();
        oscillator.type = data.type;
        oscillator.frequency.setValueAtTime(data.startFreq, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(data.endFreq, audioCtx.currentTime + data.duration);
        
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + data.duration);
        
        oscillator.connect(gainNode);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + data.duration);
    }
    
    playNoise(audioCtx, gainNode, data) {
        const bufferSize = audioCtx.sampleRate * data.duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const dataArray = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            dataArray[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, data.decay);
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        
        noise.connect(gainNode);
        noise.start();
    }
    
    playChord(audioCtx, gainNode, data) {
        data.frequencies.forEach(freq => {
            const oscillator = audioCtx.createOscillator();
            oscillator.type = data.type;
            oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            const oscGain = audioCtx.createGain();
            oscGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            oscGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + data.duration);
            
            oscillator.connect(oscGain);
            oscGain.connect(gainNode);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + data.duration);
        });
    }
    
    getAudioContext() {
        if (!window.audioCtx) {
            window.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return window.audioCtx;
    }
    
    playBGM(type) {
        console.log('AudioManager.playBGM:', type);
        
        if (!GlobalState.musicEnabled) return;
        
        this.stopBGM();
        
        const audioCtx = this.getAudioContext();
        if (!audioCtx) return;
        
        this.bgmKey = type;
        this.bgm = this.createBGMGenerator(type);
        AudioManager.setCurrentBGM(this.bgm, type);
        console.log('BGM 设置成功:', type);
    }
    
    createBGMGenerator(type) {
        const melodies = {
            menu: this.createMenuMelody(),
            game: this.createGameMelody(),
            boss: this.createBossMelody(),
            victory: this.createVictoryMelody(),
            gameOver: this.createGameOverMelody()
        };
        
        const melody = melodies[type] || melodies.game;
        return this.loopMelody(melody);
    }
    
    createMenuMelody() {
        return [
            { note: 262, duration: 0.25 },
            { note: 330, duration: 0.25 },
            { note: 392, duration: 0.5 },
            { note: 523, duration: 0.5 },
            { note: 392, duration: 0.25 },
            { note: 330, duration: 0.25 },
            { note: 262, duration: 0.5 },
            { note: 0, duration: 0.5 }
        ];
    }
    
    createGameMelody() {
        return [
            { note: 392, duration: 0.125 },
            { note: 440, duration: 0.125 },
            { note: 494, duration: 0.125 },
            { note: 523, duration: 0.125 },
            { note: 587, duration: 0.125 },
            { note: 523, duration: 0.125 },
            { note: 494, duration: 0.125 },
            { note: 440, duration: 0.125 },
            { note: 392, duration: 0.25 },
            { note: 0, duration: 0.25 }
        ];
    }
    
    createBossMelody() {
        return [
            { note: 220, duration: 0.125 },
            { note: 247, duration: 0.125 },
            { note: 262, duration: 0.125 },
            { note: 247, duration: 0.125 },
            { note: 220, duration: 0.25 },
            { note: 0, duration: 0.125 },
            { note: 262, duration: 0.125 },
            { note: 330, duration: 0.25 },
            { note: 262, duration: 0.25 }
        ];
    }
    
    createVictoryMelody() {
        return [
            { note: 523, duration: 0.25 },
            { note: 587, duration: 0.25 },
            { note: 659, duration: 0.25 },
            { note: 784, duration: 0.5 },
            { note: 659, duration: 0.25 },
            { note: 784, duration: 0.5 },
            { note: 1047, duration: 1.0 }
        ];
    }
    
    createGameOverMelody() {
        return [
            { note: 330, duration: 0.5 },
            { note: 294, duration: 0.5 },
            { note: 262, duration: 1.0 },
            { note: 220, duration: 1.0 },
            { note: 0, duration: 0.5 }
        ];
    }
    
    loopMelody(melody) {
        const audioCtx = this.getAudioContext();
        if (!audioCtx) return null;
        
        let currentIndex = 0;
        let isPlaying = true;
        let timeoutId = null;
        
        const playNext = () => {
            if (!isPlaying || !GlobalState.musicEnabled) {
                console.log('BGM 已停止');
                return;
            }
            
            const note = melody[currentIndex];
            if (note.note > 0) {
                const oscillator = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(note.note, audioCtx.currentTime);
                
                gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + note.duration * 0.9);
                
                oscillator.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                
                oscillator.start();
                oscillator.stop(audioCtx.currentTime + note.duration * 0.9);
            }
            
            currentIndex = (currentIndex + 1) % melody.length;
            
            timeoutId = setTimeout(playNext, note.duration * 1000);
        };
        
        playNext();
        
        return {
            stop: () => { 
                isPlaying = false;
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
            }
        };
    }
    
    stopBGM() {
        if (this.bgm && this.bgm.stop) {
            this.bgm.stop();
            this.bgm = null;
        }
        this.bgmKey = null;
    }
    
    toggleMusic() {
        GlobalState.musicEnabled = !GlobalState.musicEnabled;
        if (GlobalState.musicEnabled) {
            if (this.bgmKey) {
                this.playBGM(this.bgmKey);
            }
        } else {
            this.stopBGM();
        }
        return GlobalState.musicEnabled;
    }
    
    toggleSound() {
        GlobalState.soundEnabled = !GlobalState.soundEnabled;
        return GlobalState.soundEnabled;
    }
    
    destroy() {
        this.stopBGM();
        this.sounds = {};
    }
}
