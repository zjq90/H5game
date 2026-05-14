const WaveManager = {
    game: null,
    currentWave: 0,
    totalWaves: 0,
    zombiesRemaining: 0,
    zombiesSpawned: 0,
    zombiesToSpawn: [],
    waveInProgress: false,
    waveStartTime: 0,
    lastSpawnTime: 0,
    bigWaveEvery: CONSTANTS.GAME.BIG_WAVE_EVERY,
    onWaveComplete: null,
    onBigWave: null,
    
    init: function(game, levelConfig) {
        this.game = game;
        this.currentWave = 0;
        this.totalWaves = levelConfig.waves;
        this.zombiesRemaining = 0;
        this.zombiesSpawned = 0;
        this.zombiesToSpawn = [];
        this.waveInProgress = false;
        this.waveStartTime = 0;
        this.lastSpawnTime = 0;
    },
    
    startWave: function() {
        this.currentWave++;
        this.waveInProgress = true;
        this.waveStartTime = Date.now();
        this.lastSpawnTime = Date.now();
        
        const isBigWave = this.currentWave % this.bigWaveEvery === 0;
        
        if (isBigWave && this.onBigWave) {
            this.onBigWave();
        }
        
        const levelConfig = GameConfig.getLevelConfig(this.game.currentLevel);
        this.zombiesToSpawn = GameConfig.getWaveConfig(
            this.game.currentLevel,
            this.currentWave,
            isBigWave
        );
        
        this.zombiesRemaining = this.zombiesToSpawn.length;
        
        console.log(`Wave ${this.currentWave} started, zombies: ${this.zombiesRemaining}`);
    },
    
    update: function() {
        if (!this.waveInProgress) return;
        
        const now = Date.now();
        
        if (this.zombiesToSpawn.length > 0) {
            const zombieConfig = this.zombiesToSpawn[0];
            if (now - this.waveStartTime >= zombieConfig.delay) {
                this.spawnZombie(zombieConfig);
                this.zombiesToSpawn.shift();
            }
        }
        
        const activeZombies = this.game.zombies.filter(z => z.active).length;
        if (this.zombiesToSpawn.length === 0 && activeZombies === 0) {
            this.completeWave();
        }
    },
    
    spawnZombie: function(config) {
        let zombie;
        switch(config.type) {
            case 'CONEHEAD':
                zombie = new ConeheadZombie(config.row);
                break;
            case 'BUCKETHEAD':
                zombie = new BucketheadZombie(config.row);
                break;
            case 'POLEVAULTING':
                zombie = new PolevaultingZombie(config.row);
                break;
            default:
                zombie = new NormalZombie(config.row);
        }
        
        this.game.zombies.push(zombie);
        this.zombiesSpawned++;
        
        if (Math.random() < 0.3) {
            AudioManager.playSound('zombie_groan');
        }
    },
    
    completeWave: function() {
        this.waveInProgress = false;
        console.log(`Wave ${this.currentWave} completed!`);
        
        if (this.currentWave >= this.totalWaves) {
            this.game.gameOver(true);
        } else {
            setTimeout(() => {
                if (this.game.isRunning) {
                    this.startWave();
                }
            }, 5000);
        }
        
        if (this.onWaveComplete) {
            this.onWaveComplete(this.currentWave);
        }
    },
    
    getWaveInfo: function() {
        return {
            current: this.currentWave,
            total: this.totalWaves,
            remaining: this.zombiesRemaining,
            inProgress: this.waveInProgress,
            isNextBig: (this.currentWave + 1) % this.bigWaveEvery === 0
        };
    },
    
    getZombiesRemaining: function() {
        const activeZombies = this.game.zombies.filter(z => z.active).length;
        return activeZombies + this.zombiesToSpawn.length;
    }
};