const GameConfig = {
    getLevelConfig: function(level) {
        const baseZombies = 5 + Math.floor(level * 0.5);
        const waves = 3 + Math.floor(level / 5);
        const zombieTypes = this.getZombieTypesForLevel(level);
        const unlockedPlants = this.getUnlockedPlantsForLevel(level);
        
        return {
            level: level,
            totalZombies: baseZombies * waves,
            waves: waves,
            zombieTypes: zombieTypes,
            unlockedPlants: unlockedPlants,
            sunStart: Math.min(50 + level * 10, 150),
            difficulty: Math.min(1 + level * 0.1, 3)
        };
    },
    
    getZombieTypesForLevel: function(level) {
        const types = ['NORMAL'];
        if (level >= 3) types.push('CONEHEAD');
        if (level >= 6) types.push('BUCKETHEAD');
        if (level >= 10) types.push('POLEVAULTING');
        return types;
    },
    
    getUnlockedPlantsForLevel: function(level) {
        const plants = ['PEASHOOTER', 'SUNFLOWER'];
        if (level >= 2) plants.push('WALLNUT');
        if (level >= 4) plants.push('CHERRYBOMB');
        if (level >= 7) plants.push('SNOWPEA');
        return plants;
    },
    
    getWaveConfig: function(level, waveNumber, isBigWave) {
        const config = this.getLevelConfig(level);
        let zombieCount = Math.floor(config.totalZombies / config.waves);
        
        if (isBigWave) {
            zombieCount = Math.floor(zombieCount * 2);
        }
        
        const zombies = [];
        for (let i = 0; i < zombieCount; i++) {
            const type = config.zombieTypes[Math.floor(Math.random() * config.zombieTypes.length)];
            zombies.push({
                type: type,
                row: Math.floor(Math.random() * 5),
                delay: i * (1500 + Math.random() * 1000)
            });
        }
        
        return zombies;
    },
    
    getPlantTypes: function() {
        return Object.keys(CONSTANTS.PLANTS);
    },
    
    getZombieTypeKeys: function() {
        return Object.keys(CONSTANTS.ZOMBIES);
    }
};