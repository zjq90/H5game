const PlantSelector = {
    availablePlants: [],
    selectedPlants: [],
    currentLevel: 1,
    
    init: function(level) {
        this.currentLevel = level;
        this.selectedPlants = [];
        this.availablePlants = GameConfig.getUnlockedPlantsForLevel(level);
        
        document.getElementById('current-level-num').textContent = level;
        this.render();
        this.setupEventListeners();
    },
    
    render: function() {
        const availableContainer = document.getElementById('available-plants');
        const selectedContainer = document.getElementById('selected-plants');
        
        availableContainer.innerHTML = '';
        selectedContainer.innerHTML = '';
        
        this.availablePlants.forEach(plantType => {
            const isSelected = this.selectedPlants.includes(plantType);
            const card = this.createPlantCard(plantType, isSelected, false);
            availableContainer.appendChild(card);
        });
        
        this.selectedPlants.forEach(plantType => {
            const card = this.createPlantCard(plantType, true, true);
            selectedContainer.appendChild(card);
        });
    },
    
    createPlantCard: function(plantType, isSelected, isRemoveMode) {
        const config = CONSTANTS.PLANTS[plantType];
        
        const card = document.createElement('div');
        card.className = `plant-card-select ${isSelected ? 'selected' : ''}`;
        card.dataset.plantType = plantType;
        
        card.innerHTML = `
            <span class="plant-icon">${config.icon}</span>
            <span class="plant-name">${config.name}</span>
            <span class="plant-cost">${config.cost}</span>
        `;
        
        card.addEventListener('click', () => {
            if (isRemoveMode) {
                this.removePlant(plantType);
            } else if (!isSelected) {
                this.addPlant(plantType);
            }
        });
        
        return card;
    },
    
    addPlant: function(plantType) {
        if (this.selectedPlants.length < 6 && !this.selectedPlants.includes(plantType)) {
            this.selectedPlants.push(plantType);
            this.render();
        }
    },
    
    removePlant: function(plantType) {
        const index = this.selectedPlants.indexOf(plantType);
        if (index > -1) {
            this.selectedPlants.splice(index, 1);
            this.render();
        }
    },
    
    getSelectedPlants: function() {
        if (this.selectedPlants.length === 0) {
            return this.availablePlants.slice(0, Math.min(4, this.availablePlants.length));
        }
        return [...this.selectedPlants];
    },
    
    setupEventListeners: function() {
        document.getElementById('back-to-levels-btn').onclick = () => {
            showScreen('level-select-screen');
        };
        
        document.getElementById('start-battle-btn').onclick = () => {
            const plants = this.getSelectedPlants();
            if (plants.length === 0) {
                alert('请至少选择一种植物！');
                return;
            }
            startGameWithPlants(this.currentLevel, plants);
        };
    }
};