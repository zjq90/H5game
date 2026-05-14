const UIManager = {
    game: null,
    sunDisplay: null,
    plantCardsContainer: null,
    waveIndicator: null,
    levelDisplay: null,
    zombiesLeftDisplay: null,
    selectedPlant: null,
    plantCooldowns: {},
    
    init: function(game) {
        this.game = game;
        this.sunDisplay = document.getElementById('sun-count');
        this.plantCardsContainer = document.getElementById('plant-cards');
        this.waveIndicator = document.getElementById('wave-indicator');
        this.levelDisplay = document.getElementById('level-display');
        this.zombiesLeftDisplay = document.getElementById('zombies-left');
        this.plantCooldowns = {};
        
        this.createPlantCards();
        this.setupEventListeners();
    },
    
    createPlantCards: function() {
        this.plantCardsContainer.innerHTML = '';
        
        this.game.selectedPlants.forEach((plantType, index) => {
            const config = CONSTANTS.PLANTS[plantType];
            
            const card = document.createElement('div');
            card.className = 'plant-card';
            card.dataset.plantType = plantType;
            card.dataset.index = index;
            
            card.innerHTML = `
                <span class="plant-icon">${config.icon}</span>
                <span class="plant-cost">${config.cost}</span>
                <span class="cooldown-timer" style="display: none;"></span>
            `;
            
            card.addEventListener('click', () => this.selectPlant(plantType, card));
            
            this.plantCardsContainer.appendChild(card);
        });
    },
    
    selectPlant: function(plantType, card) {
        if (card.classList.contains('cooldown')) return;
        
        const config = CONSTANTS.PLANTS[plantType];
        if (this.game.sun < config.cost) {
            card.style.animation = 'shake 0.3s';
            setTimeout(() => card.style.animation = '', 300);
            return;
        }
        
        document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
        
        if (this.selectedPlant === plantType) {
            this.selectedPlant = null;
        } else {
            this.selectedPlant = plantType;
            card.classList.add('selected');
        }
    },
    
    updateSun: function(amount) {
        this.sunDisplay.textContent = amount;
    },
    
    updatePlantCards: function() {
        const cards = this.plantCardsContainer.querySelectorAll('.plant-card');
        cards.forEach(card => {
            const plantType = card.dataset.plantType;
            const config = CONSTANTS.PLANTS[plantType];
            const cooldownTimer = card.querySelector('.cooldown-timer');
            
            if (this.plantCooldowns[plantType]) {
                const remaining = Math.max(0, this.plantCooldowns[plantType] - Date.now());
                if (remaining > 0) {
                    card.classList.add('cooldown');
                    card.classList.add('disabled');
                    cooldownTimer.style.display = 'block';
                    cooldownTimer.textContent = Math.ceil(remaining / 1000);
                } else {
                    card.classList.remove('cooldown');
                    if (this.game.sun >= config.cost) {
                        card.classList.remove('disabled');
                    }
                    cooldownTimer.style.display = 'none';
                    delete this.plantCooldowns[plantType];
                }
            } else {
                if (this.game.sun < config.cost) {
                    card.classList.add('disabled');
                } else {
                    card.classList.remove('disabled');
                }
            }
        });
    },
    
    startPlantCooldown: function(plantType) {
        const config = CONSTANTS.PLANTS[plantType];
        this.plantCooldowns[plantType] = Date.now() + config.cooldown;
        this.selectedPlant = null;
        
        document.querySelectorAll('.plant-card').forEach(card => {
            if (card.dataset.plantType === plantType) {
                card.classList.remove('selected');
            }
        });
    },
    
    showWaveIndicator: function() {
        this.waveIndicator.classList.remove('hidden');
        setTimeout(() => {
            this.waveIndicator.classList.add('hidden');
        }, 3000);
    },
    
    updateLevelDisplay: function(level) {
        this.levelDisplay.textContent = level;
    },
    
    updateZombiesLeft: function(count) {
        this.zombiesLeftDisplay.textContent = count;
    },
    
    setupEventListeners: function() {
        document.getElementById('pause-btn').addEventListener('click', () => {
            this.game.pause();
        });
        
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.game.resume();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.game.restart();
        });
        
        document.getElementById('quit-btn').addEventListener('click', () => {
            this.game.quit();
        });
        
        document.getElementById('victory-restart-btn').addEventListener('click', () => {
            this.game.restart();
        });
        
        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.game.nextLevel();
        });
        
        document.getElementById('victory-quit-btn').addEventListener('click', () => {
            this.game.quit();
        });
        
        document.getElementById('try-again-btn').addEventListener('click', () => {
            this.game.restart();
        });
        
        document.getElementById('defeat-quit-btn').addEventListener('click', () => {
            this.game.quit();
        });
    },
    
    getSelectedPlant: function() {
        return this.selectedPlant;
    },
    
    reset: function() {
        this.selectedPlant = null;
        this.plantCooldowns = {};
        document.querySelectorAll('.plant-card').forEach(card => {
            card.classList.remove('selected', 'cooldown', 'disabled');
            const timer = card.querySelector('.cooldown-timer');
            if (timer) timer.style.display = 'none';
        });
    }
};