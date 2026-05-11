class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.isEnabled = false;
        this.volume = 0.7;
        this.synthPresets = this.createSynthPresets();
        this.activeOscillators = [];
    }

    createSynthPresets() {
        return {
            planetAdd: {
                oscillatorType: 'sine',
                frequency: 523.25,
                duration: 0.3,
                envelope: { attack: 0.05, decay: 0.1, sustain: 0.3, release: 0.15 }
            },
            planetRemove: {
                oscillatorType: 'sawtooth',
                frequency: 261.63,
                duration: 0.2,
                envelope: { attack: 0.02, decay: 0.1, sustain: 0.2, release: 0.08 }
            },
            collision: {
                oscillatorType: 'square',
                frequency: 80,
                duration: 0.8,
                envelope: { attack: 0.01, decay: 0.4, sustain: 0.2, release: 0.39 }
            },
            orbit: {
                oscillatorType: 'triangle',
                frequency: 440,
                duration: 0.15,
                envelope: { attack: 0.01, decay: 0.05, sustain: 0.1, release: 0.05 }
            },
            click: {
                oscillatorType: 'sine',
                frequency: 880,
                duration: 0.05,
                envelope: { attack: 0.005, decay: 0.02, sustain: 0, release: 0.025 }
            },
            stableOrbit: {
                oscillatorType: 'sine',
                frequency: 659.25,
                duration: 0.5,
                envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.38 }
            },
            unstableOrbit: {
                oscillatorType: 'sawtooth',
                frequency: 196,
                duration: 0.4,
                envelope: { attack: 0.03, decay: 0.15, sustain: 0.1, release: 0.22 }
            }
        };
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.audioContext.destination);
            this.isEnabled = true;
            return true;
        } catch (e) {
            console.warn('Web Audio API 不可用:', e);
            return false;
        }
    }

    toggle() {
        if (!this.audioContext) {
            return this.init();
        }

        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
            this.isEnabled = true;
        } else if (this.audioContext.state === 'running') {
            this.audioContext.suspend();
            this.isEnabled = false;
        }

        return this.isEnabled;
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));
        if (this.masterGain) {
            this.masterGain.gain.value = this.volume;
        }
    }

    playSound(presetName, customParams = {}) {
        if (!this.isEnabled || !this.audioContext) return;

        const preset = this.synthPresets[presetName];
        if (!preset) {
            console.warn(`未知的音色预设: ${presetName}`);
            return;
        }

        const params = { ...preset, ...customParams };
        this.playSynthesizedSound(params);
    }

    playSynthesizedSound(params) {
        const ctx = this.audioContext;
        const now = ctx.currentTime;

        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();

        oscillator.type = params.oscillatorType || 'sine';
        oscillator.frequency.setValueAtTime(params.frequency, now);

        if (params.frequencyVariation) {
            oscillator.frequency.exponentialRampToValueAtTime(
                params.frequency * params.frequencyVariation,
                now + params.duration
            );
        }

        filterNode.type = params.filterType || 'lowpass';
        filterNode.frequency.value = params.filterFreq || 2000;
        filterNode.Q.value = params.filterQ || 1;

        const env = params.envelope || { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.1 };
        const duration = params.duration || 0.3;

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.5, now + env.attack);
        gainNode.gain.linearRampToValueAtTime(
            0.5 * env.sustain,
            now + env.attack + env.decay
        );
        gainNode.gain.linearRampToValueAtTime(
            0.001,
            now + duration
        );

        oscillator.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(now);
        oscillator.stop(now + duration + 0.1);

        this.activeOscillators.push(oscillator);
        oscillator.onended = () => {
            const index = this.activeOscillators.indexOf(oscillator);
            if (index !== -1) {
                this.activeOscillators.splice(index, 1);
            }
        };
    }

    playPlanetSound(planet, action) {
        const baseFreq = 100 + (planet.mass * 5);
        const modulatedFreq = baseFreq * (1 + (planet.velocity.mag() * 0.01));

        switch (action) {
            case 'add':
                this.playSound('planetAdd', {
                    frequency: modulatedFreq,
                    oscillatorType: this.getOscillatorTypeForPlanet(planet)
                });
                break;
            case 'remove':
                this.playSound('planetRemove', {
                    frequency: modulatedFreq * 0.5
                });
                break;
            case 'collide':
                this.playSound('collision', {
                    frequency: Math.min(200, baseFreq * 0.3),
                    oscillatorType: 'square'
                });
                break;
        }
    }

    getOscillatorTypeForPlanet(planet) {
        const massRatio = planet.mass / 100;
        if (massRatio < 0.3) return 'sine';
        if (massRatio < 0.6) return 'triangle';
        if (massRatio < 0.85) return 'sawtooth';
        return 'square';
    }

    playOrbitSound(frequency, isStable) {
        if (isStable) {
            this.playSound('stableOrbit', {
                frequency,
                oscillatorType: 'sine'
            });
        } else {
            this.playSound('unstableOrbit', {
                frequency: frequency * 0.75,
                oscillatorType: 'sawtooth'
            });
        }
    }

    playHarmonicChord(baseFreq, isStable) {
        if (!this.isEnabled || !this.audioContext) return;

        const ratios = isStable ? [1, 1.25, 1.5] : [1, 1.05, 1.1];
        const ctx = this.audioContext;
        const now = ctx.currentTime;

        ratios.forEach((ratio, i) => {
            setTimeout(() => {
                this.playSound(isStable ? 'stableOrbit' : 'unstableOrbit', {
                    frequency: baseFreq * ratio,
                    duration: 0.3
                });
            }, i * 100);
        });
    }

    playClick() {
        this.playSound('click');
    }

    stopAllSounds() {
        this.activeOscillators.forEach(osc => {
            try {
                osc.stop();
            } catch (e) {
            }
        });
        this.activeOscillators = [];
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}