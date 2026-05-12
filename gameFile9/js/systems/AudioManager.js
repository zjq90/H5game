class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.bgmOscillator = null;
        this.bgmGain = null;
    }

    init() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = 0.5;
        this.masterGain.connect(this.audioContext.destination);
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    playPlaceBomb() {
        if (!this.audioContext) this.init();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
    }

    playExplosion() {
        if (!this.audioContext) this.init();
        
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
        
        const osc = this.audioContext.createOscillator();
        const oscGain = this.audioContext.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.3);
        
        oscGain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        oscGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        osc.connect(oscGain);
        oscGain.connect(this.masterGain);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.3);
    }

    playDeath() {
        if (!this.audioContext) this.init();
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);
        
        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.5);
    }

    playPickup() {
        if (!this.audioContext) this.init();
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, this.audioContext.currentTime);
        osc.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1);
        osc.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2);
        
        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.3);
    }

    playVictory() {
        if (!this.audioContext) this.init();
        
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            gain.gain.setValueAtTime(0, this.audioContext.currentTime + i * 0.15);
            gain.gain.linearRampToValueAtTime(0.2, this.audioContext.currentTime + i * 0.15 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + i * 0.15 + 0.3);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(this.audioContext.currentTime + i * 0.15);
            osc.stop(this.audioContext.currentTime + i * 0.15 + 0.3);
        });
    }

    startBGM(tension = 0) {
        if (!this.audioContext) this.init();
        this.stopBGM();
        
        this.bgmGain = this.audioContext.createGain();
        this.bgmGain.gain.value = 0.1;
        this.bgmGain.connect(this.masterGain);
        
        const baseFreq = 110 + tension * 20;
        const lfo = this.audioContext.createOscillator();
        lfo.frequency.value = 2 + tension * 0.5;
        
        const lfoGain = this.audioContext.createGain();
        lfoGain.gain.value = 5;
        
        this.bgmOscillator = this.audioContext.createOscillator();
        this.bgmOscillator.type = 'sawtooth';
        this.bgmOscillator.frequency.value = baseFreq;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800 + tension * 100;
        
        lfo.connect(lfoGain);
        lfoGain.connect(this.bgmOscillator.frequency);
        this.bgmOscillator.connect(filter);
        filter.connect(this.bgmGain);
        
        this.bgmOscillator.start();
        lfo.start();
    }

    stopBGM() {
        if (this.bgmOscillator) {
            this.bgmOscillator.stop();
            this.bgmOscillator = null;
        }
    }
}

const audioManager = new AudioManager();
