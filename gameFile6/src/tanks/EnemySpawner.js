import { EnemyTank } from './EnemyTank.js';
import { GameConfig } from '../config/GameConfig.js';
import { gameState } from '../state/GameState.js';

export class EnemySpawner {
    constructor(scene, mapManager, powerUpManager = null) {
        this.scene = scene;
        this.mapManager = mapManager;
        this.powerUpManager = powerUpManager;
        this.enemies = [];
        this.spawnPositions = [];
        this.lastSpawnTime = 0;
        this.spawnInterval = GameConfig.ENEMY_SPAWN_INTERVAL;
        this.maxEnemiesOnScreen = GameConfig.MAX_ENEMIES_ON_SCREEN;
        this.totalEnemiesToSpawn = GameConfig.TOTAL_ENEMIES_PER_LEVEL;
        this.enemiesSpawned = 0;
        this.spawnIndex = 0;
    }

    setPowerUpManager(powerUpManager) {
        this.powerUpManager = powerUpManager;
    }

    init() {
        for (const enemy of this.enemies) {
            if (enemy.isAlive) {
                enemy.destroy();
            }
        }
        this.enemies = [];
        
        this.spawnPositions = this.mapManager.getEnemySpawnPositions();
        this.enemiesSpawned = 0;
        this.lastSpawnTime = 0;
        this.spawnIndex = 0;
        
        const level = gameState.level;
        this.totalEnemiesToSpawn = GameConfig.TOTAL_ENEMIES_PER_LEVEL + (level - 1) * 5;
        this.spawnInterval = Math.max(1500, GameConfig.ENEMY_SPAWN_INTERVAL - (level - 1) * 100);
    }

    update(currentTime, playerTank, bulletManager) {
        if (this.enemiesSpawned < this.totalEnemiesToSpawn) {
            const aliveEnemies = this.enemies.filter(e => e.isAlive).length;
            
            if (aliveEnemies < this.maxEnemiesOnScreen && 
                currentTime - this.lastSpawnTime > this.spawnInterval) {
                this.spawnEnemy();
                this.lastSpawnTime = currentTime;
            }
        }
        
        const allTanks = this.getAllTanks(playerTank);
        for (const enemy of this.enemies) {
            if (enemy.isAlive) {
                enemy.update(16, this.mapManager, playerTank, allTanks);
                
                if (enemy.tryFire()) {
                    enemy.fire(bulletManager);
                }
            }
        }
        
        this.cleanupDeadEnemies();
    }

    spawnEnemy() {
        if (this.spawnPositions.length === 0) return;
        
        const position = this.spawnPositions[this.spawnIndex % this.spawnPositions.length];
        this.spawnIndex++;
        
        const enemyType = this.getRandomEnemyType();
        const enemy = new EnemyTank(this.scene, position.x, position.y, enemyType);
        enemy.create();
        
        this.enemies.push(enemy);
        this.enemiesSpawned++;
    }

    getRandomEnemyType() {
        const level = gameState.level;
        const rand = Math.random();
        
        if (level >= 5 && rand < 0.15) {
            return 'armor';
        } else if (level >= 3 && rand < 0.25) {
            return 'heavy';
        } else if (level >= 2 && rand < 0.35) {
            return 'fast';
        }
        return 'normal';
    }

    cleanupDeadEnemies() {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            if (!this.enemies[i].isAlive) {
                const enemy = this.enemies[i];
                gameState.addScore(enemy.getScore());
                gameState.enemyKilled();
                
                if (this.powerUpManager) {
                    this.powerUpManager.trySpawnPowerUp(enemy);
                }
                
                this.enemies.splice(i, 1);
            }
        }
    }

    getEnemies() {
        return this.enemies;
    }

    getAllTanks(playerTank) {
        const tanks = this.enemies.filter(e => e.isAlive);
        if (playerTank && playerTank.isAlive) {
            tanks.push(playerTank);
        }
        return tanks;
    }

    isWaveComplete() {
        return this.enemiesSpawned >= this.totalEnemiesToSpawn && 
               this.enemies.filter(e => e.isAlive).length === 0;
    }

    destroyAllEnemies() {
        for (const enemy of this.enemies) {
            if (enemy.isAlive) {
                enemy.destroy();
                gameState.addScore(enemy.getScore());
                gameState.enemyKilled();
            }
        }
        this.enemies = [];
    }

    freezeEnemies(duration) {
        for (const enemy of this.enemies) {
            if (enemy.isAlive) {
                enemy.speed = 0;
                enemy.fireRate = 999999;
            }
        }
        
        setTimeout(() => {
            for (const enemy of this.enemies) {
                if (enemy.isAlive) {
                    enemy.speed = enemy.baseSpeed;
                    enemy.fireRate = this.getOriginalFireRate(enemy.type);
                }
            }
        }, duration);
    }

    getOriginalFireRate(type) {
        switch (type) {
            case 'fast': return 400;
            case 'heavy': return 600;
            case 'armor': return 500;
            default: return 500;
        }
    }
}
