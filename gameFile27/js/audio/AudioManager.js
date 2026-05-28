window.CircuitGame = window.CircuitGame || {};

CircuitGame.AudioManager = {
    context: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    settings: null,
    musicOscillator: null,
    musicInterval: null,
    initialized: false,

    init: function () {
        if (this.initialized) return;
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.musicGain = this.context.createGain();
            this.sfxGain = this.context.createGain();

            this.masterGain.connect(this.context.destination);
            this.musicGain.connect(this.masterGain);
            this.sfxGain.connect(this.masterGain);

            this.settings = CircuitGame.SaveManager.getSettings();
            this.setMusicVolume(this.settings.musicVolume);
            this.setSfxVolume(this.settings.sfxVolume);

            this.initialized = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    },

    ensureContext: function () {
        if (!this.context) return;
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
    },

    setMusicVolume: function (vol) {
        if (this.musicGain) {
            this.musicGain.gain.value = this.settings.musicEnabled ? vol : 0;
        }
        this.settings.musicVolume = vol;
    },

    setSfxVolume: function (vol) {
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.settings.sfxEnabled ? vol : 0;
        }
        this.settings.sfxVolume = vol;
    },

    toggleMusic: function () {
        this.settings.musicEnabled = !this.settings.musicEnabled;
        if (this.musicGain) {
            this.musicGain.gain.value = this.settings.musicEnabled ? this.settings.musicVolume : 0;
        }
        if (this.settings.musicEnabled) {
            this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        CircuitGame.SaveManager.saveSettings(this.settings);
        return this.settings.musicEnabled;
    },

    toggleSfx: function () {
        this.settings.sfxEnabled = !this.settings.sfxEnabled;
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
        }
        CircuitGame.SaveManager.saveSettings(this.settings);
        return this.settings.sfxEnabled;
    },

    playTone: function (frequency, duration, type, volume) {
        if (!this.initialized || !this.context) return;
        this.ensureContext();

        type = type || 'sine';
        volume = volume || 0.3;
        duration = duration || 0.15;

        var osc = this.context.createOscillator();
        var gain = this.context.createGain();

        osc.type = type;
        osc.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start();
        osc.stop(this.context.currentTime + duration);
    },

    playConnect: function () {
        this.playTone(880, 0.12, 'sine', 0.25);
        setTimeout(function () {
            if (CircuitGame.AudioManager.initialized) {
                CircuitGame.AudioManager.playTone(1320, 0.08, 'sine', 0.2);
            }
        }, 80);
    },

    playDisconnect: function () {
        this.playTone(440, 0.1, 'sine', 0.2);
    },

    playSuccess: function () {
        this.playTone(523, 0.15, 'sine', 0.3);
        setTimeout(function () { CircuitGame.AudioManager.playTone(659, 0.15, 'sine', 0.3); }, 120);
        setTimeout(function () { CircuitGame.AudioManager.playTone(784, 0.2, 'sine', 0.3); }, 240);
        setTimeout(function () { CircuitGame.AudioManager.playTone(1047, 0.3, 'sine', 0.3); }, 360);
    },

    playFailure: function () {
        this.playTone(220, 0.2, 'sawtooth', 0.2);
        setTimeout(function () { CircuitGame.AudioManager.playTone(165, 0.3, 'sawtooth', 0.2); }, 150);
    },

    playShortCircuit: function () {
        this.playTone(110, 0.4, 'sawtooth', 0.3);
        this.playTone(80, 0.5, 'square', 0.15);
    },

    playOverload: function () {
        this.playTone(150, 0.3, 'sawtooth', 0.25);
    },

    playSwitch: function () {
        this.playTone(600, 0.05, 'square', 0.15);
    },

    playRotate: function () {
        this.playTone(700, 0.08, 'triangle', 0.15);
    },

    playBackgroundMusic: function () {
        if (!this.initialized || !this.context || !this.settings.musicEnabled) return;
        this.ensureContext();
        this.stopBackgroundMusic();

        var notes = [262, 294, 330, 349, 392, 330, 294, 262];
        var index = 0;

        this.musicInterval = setInterval(function () {
            if (!CircuitGame.AudioManager.settings.musicEnabled) return;
            if (CircuitGame.AudioManager.context.state === 'suspended') return;

            var osc = CircuitGame.AudioManager.context.createOscillator();
            var gain = CircuitGame.AudioManager.context.createGain();

            osc.type = 'sine';
            osc.frequency.value = notes[index % notes.length];

            gain.gain.setValueAtTime(0, CircuitGame.AudioManager.context.currentTime);
            gain.gain.linearRampToValueAtTime(0.08, CircuitGame.AudioManager.context.currentTime + 0.05);
            gain.gain.linearRampToValueAtTime(0, CircuitGame.AudioManager.context.currentTime + 0.4);

            osc.connect(gain);
            gain.connect(CircuitGame.AudioManager.musicGain);

            osc.start();
            osc.stop(CircuitGame.AudioManager.context.currentTime + 0.5);

            index++;
        }, 500);
    },

    stopBackgroundMusic: function () {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    },

    saveSettings: function () {
        CircuitGame.SaveManager.saveSettings(this.settings);
    }
};
