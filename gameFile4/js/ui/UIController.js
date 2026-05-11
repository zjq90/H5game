class UIController {
    constructor(game, audioSystem) {
        this.game = game;
        this.audioSystem = audioSystem;
        this.elements = {};
        this.planetParams = {
            mass: 30,
            velocity: 50,
            inclination: 0
        };
        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.updateDisplay();
    }

    cacheElements() {
        this.elements = {
            massSlider: document.getElementById('mass-slider'),
            massValue: document.getElementById('mass-value'),
            velocitySlider: document.getElementById('velocity-slider'),
            velocityValue: document.getElementById('velocity-value'),
            inclinationSlider: document.getElementById('inclination-slider'),
            inclinationValue: document.getElementById('inclination-value'),
            timeSlider: document.getElementById('time-slider'),
            timeValue: document.getElementById('time-value'),
            volumeSlider: document.getElementById('volume-slider'),
            volumeValue: document.getElementById('volume-value'),
            btnAdd: document.getElementById('btn-add'),
            btnClear: document.getElementById('btn-clear'),
            btnPause: document.getElementById('btn-pause'),
            btnReset: document.getElementById('btn-reset'),
            btnSound: document.getElementById('btn-sound'),
            btnRestart: document.getElementById('btn-restart'),
            planetCount: document.getElementById('planet-count'),
            totalKE: document.getElementById('total-ke'),
            keplerStatus: document.getElementById('kepler-status'),
            collisionOverlay: document.getElementById('collision-overlay')
        };
    }

    bindEvents() {
        this.elements.massSlider.addEventListener('input', (e) => {
            this.planetParams.mass = parseFloat(e.target.value);
            this.elements.massValue.textContent = this.planetParams.mass;
            this.audioSystem.playClick();
        });

        this.elements.velocitySlider.addEventListener('input', (e) => {
            this.planetParams.velocity = parseFloat(e.target.value);
            this.elements.velocityValue.textContent = this.planetParams.velocity;
            this.audioSystem.playClick();
        });

        this.elements.inclinationSlider.addEventListener('input', (e) => {
            this.planetParams.inclination = parseFloat(e.target.value);
            this.elements.inclinationValue.textContent = this.planetParams.inclination + '°';
            this.audioSystem.playClick();
        });

        this.elements.timeSlider.addEventListener('input', (e) => {
            const timeScale = parseFloat(e.target.value);
            this.game.gameState.setTimeScale(timeScale);
            this.elements.timeValue.textContent = timeScale.toFixed(1) + 'x';
        });

        this.elements.volumeSlider.addEventListener('input', (e) => {
            const volume = parseFloat(e.target.value) / 100;
            this.audioSystem.setVolume(volume);
            this.elements.volumeValue.textContent = e.target.value + '%';
        });

        this.elements.btnAdd.addEventListener('click', () => {
            this.audioSystem.playClick();
            this.game.addPlanetFromParams();
        });

        this.elements.btnClear.addEventListener('click', () => {
            this.audioSystem.playClick();
            this.game.clearTrails();
        });

        this.elements.btnPause.addEventListener('click', () => {
            this.audioSystem.playClick();
            const isPaused = this.game.togglePause();
            this.elements.btnPause.textContent = isPaused ? '继续' : '暂停';
            this.elements.btnPause.classList.toggle('btn-info', isPaused);
            this.elements.btnPause.classList.toggle('btn-secondary', !isPaused);
        });

        this.elements.btnReset.addEventListener('click', () => {
            this.audioSystem.playClick();
            this.game.reset();
            this.elements.btnPause.textContent = '暂停';
            this.elements.btnPause.classList.remove('btn-info');
            this.elements.btnPause.classList.add('btn-secondary');
            this.hideCollisionOverlay();
        });

        this.elements.btnSound.addEventListener('click', () => {
            const enabled = this.audioSystem.toggle();
            this.elements.btnSound.textContent = enabled ? '禁用音效' : '启用音效';
            if (enabled) {
                this.audioSystem.playClick();
            }
        });

        this.elements.btnRestart.addEventListener('click', () => {
            this.audioSystem.playClick();
            this.game.reset();
            this.elements.btnPause.textContent = '暂停';
            this.elements.btnPause.classList.remove('btn-info');
            this.elements.btnPause.classList.add('btn-secondary');
            this.hideCollisionOverlay();
        });
    }

    getPlanetParams() {
        return { ...this.planetParams };
    }

    updateDisplay() {
        const state = this.game.gameState;
        const stats = state.calculateStats();

        this.elements.planetCount.textContent = state.getPlanetCount();
        this.elements.totalKE.textContent = stats.totalKineticEnergy.toFixed(2);
        this.elements.keplerStatus.textContent = stats.keplerStatus;
    }

    setKeplerStatus(message) {
        this.elements.keplerStatus.textContent = message;
        this.game.gameState.stats.keplerStatus = message;
    }

    showCollisionOverlay() {
        this.elements.collisionOverlay.classList.remove('hidden');
        this.audioSystem.playSound('collision');
    }

    hideCollisionOverlay() {
        this.elements.collisionOverlay.classList.add('hidden');
    }

    resetTimeSlider() {
        this.elements.timeSlider.value = 1;
        this.elements.timeValue.textContent = '1.0x';
    }
}