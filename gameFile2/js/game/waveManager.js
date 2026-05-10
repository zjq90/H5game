class WaveManager {
    constructor(game) {
        this.game = game;
        this.currentWave = 0;
        this.totalWaves = WAVE_CONFIG.length;
        this.waveInProgress = false;
        this.spawnQueue = [];
        this.spawnTimer = null;
        this.spawnIndex = 0;
    }

    canStartWave() {
        return !this.waveInProgress && this.currentWave < this.totalWaves;
    }

    getNextWaveInfo() {
        if (this.currentWave >= this.totalWaves) {
            return null;
        }
        const config = WAVE_CONFIG[this.currentWave];
        return {
            waveNumber: this.currentWave + 1,
            totalWaves: this.totalWaves,
            enemies: config.enemies,
            bonus: config.bonus,
        };
    }

    startWave() {
        if (!this.canStartWave()) {
            return false;
        }

        const config = WAVE_CONFIG[this.currentWave];
        this.currentWave++;
        this.waveInProgress = true;
        this.spawnQueue = [];
        this.spawnIndex = 0;

        config.enemies.forEach(e => {
            for (let i = 0; i < e.count; i++) {
                this.spawnQueue.push(e.type);
            }
        });

        this.spawnQueue = Util.shuffle(this.spawnQueue);
        this.spawnNextEnemy();

        return true;
    }

    spawnNextEnemy() {
        if (this.spawnIndex >= this.spawnQueue.length) {
            return;
        }

        const enemyType = this.spawnQueue[this.spawnIndex];
        const path = this.game.map.getPath();
        
        if (path && path.length > 0) {
            const enemy = new Enemy(enemyType, 0, path, this.currentWave);
            this.game.enemies.push(enemy);
            this.game.audio.playSound('enemySpawn');
        }

        this.spawnIndex++;

        if (this.spawnIndex < this.spawnQueue.length) {
            this.spawnTimer = setTimeout(() => {
                this.spawnNextEnemy();
            }, CONFIG.ENEMY_SPAWN_INTERVAL);
        }
    }

    update(enemies) {
        if (this.waveInProgress && 
            this.spawnIndex >= this.spawnQueue.length && 
            enemies.length === 0) {
            this.waveInProgress = false;
            
            const config = WAVE_CONFIG[this.currentWave - 1];
            if (config && config.bonus) {
                this.game.addGold(config.bonus);
            }
            
            this.game.audio.playSound('waveComplete');
            this.game.onWaveComplete();
        }
    }

    isComplete() {
        return this.currentWave >= this.totalWaves && 
               this.waveInProgress === false;
    }

    reset() {
        if (this.spawnTimer) {
            clearTimeout(this.spawnTimer);
            this.spawnTimer = null;
        }
        this.currentWave = 0;
        this.waveInProgress = false;
        this.spawnQueue = [];
        this.spawnIndex = 0;
    }
}
