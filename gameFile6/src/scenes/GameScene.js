import { GameConfig } from '../config/GameConfig.js';
import { gameState } from '../state/GameState.js';
import { MapManager } from '../map/MapManager.js';
import { PlayerTank } from '../tanks/PlayerTank.js';
import { EnemySpawner } from '../tanks/EnemySpawner.js';
import { BulletManager } from '../bullets/BulletManager.js';
import { InputManager } from '../input/InputManager.js';
import { PowerUpManager } from '../powerups/PowerUpManager.js';
import { UIManager } from '../ui/UIManager.js';
import { audioManager } from '../audio/AudioManager.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.mapManager = null;
        this.playerTank = null;
        this.enemySpawner = null;
        this.bulletManager = null;
        this.inputManager = null;
        this.powerUpManager = null;
        this.uiManager = null;
        this.gameStarted = false;
        this.currentTime = 0;
    }

    create() {
        audioManager.init();
        
        this.mapManager = new MapManager(this);
        this.mapManager.loadMap(gameState.level, true);
        
        this.bulletManager = new BulletManager(this);
        this.inputManager = new InputManager(this);
        this.inputManager.init();
        
        this.powerUpManager = new PowerUpManager(this, this.mapManager);
        this.powerUpManager.setGameReference(this);
        
        this.enemySpawner = new EnemySpawner(this, this.mapManager, this.powerUpManager);
        this.enemySpawner.init();
        
        this.uiManager = new UIManager(this);
        this.uiManager.create();
        
        this.spawnPlayer();
        
        this.gameStarted = true;
    }

    update(time, delta) {
        if (!this.gameStarted || gameState.isGameOver || gameState.isLevelComplete) {
            return;
        }
        
        if (gameState.isPaused) {
            return;
        }
        
        this.currentTime = time;
        
        const allTanks = this.enemySpawner.getAllTanks(this.playerTank);
        
        if (this.playerTank && this.playerTank.isAlive) {
            this.playerTank.update(delta, this.mapManager, this.inputManager, allTanks);
            
            if (this.inputManager.isFirePressed()) {
                if (gameState.fireMode === 'single') {
                    if (Phaser.Input.Keyboard.JustDown(this.inputManager.spaceBar) ||
                        Phaser.Input.Keyboard.JustDown(this.inputManager.jKey)) {
                        this.playerTank.fire(this.bulletManager);
                        audioManager.playShoot();
                    }
                } else {
                    if (this.playerTank.fire(this.bulletManager)) {
                        audioManager.playShoot();
                    }
                }
            }
        }
        
        if (this.inputManager.isModeToggleJustPressed()) {
            gameState.toggleFireMode();
        }
        
        if (this.inputManager.isPauseJustPressed()) {
            gameState.isPaused = !gameState.isPaused;
            if (gameState.isPaused) {
                this.uiManager.showPause();
            } else {
                this.uiManager.hidePause();
            }
        }
        
        this.enemySpawner.update(time, this.playerTank, this.bulletManager);
        
        this.bulletManager.update(delta, this.mapManager, allTanks);
        
        if (this.playerTank && this.playerTank.isAlive) {
            this.powerUpManager.update(this.playerTank);
        }
        
        this.uiManager.update(gameState);
        
        this.checkGameState();
    }

    spawnPlayer() {
        if (this.playerTank && this.playerTank.isAlive) {
            this.playerTank.destroy();
        }
        
        const spawnPositions = this.mapManager.getPlayerSpawnPositions();
        if (spawnPositions.length > 0) {
            const pos = spawnPositions[0];
            this.playerTank = new PlayerTank(this, pos.x, pos.y);
            this.playerTank.create();
            this.playerTank.setPowerLevel(gameState.powerLevel);
        }
    }

    checkGameState() {
        if (this.mapManager.isBaseDestroyed()) {
            this.endGame(false);
            return;
        }
        
        if (!this.playerTank || !this.playerTank.isAlive) {
            if (gameState.lives > 0) {
                gameState.lives--;
                this.time.delayedCall(1000, () => {
                    if (gameState.lives > 0) {
                        this.spawnPlayer();
                    } else {
                        this.endGame(false);
                    }
                });
            } else {
                this.endGame(false);
            }
            return;
        }
        
        if (this.enemySpawner.isWaveComplete()) {
            this.completeLevel();
        }
    }

    endGame(victory) {
        gameState.isGameOver = true;
        audioManager.playGameOver();
        
        this.events.emit('gameEnd', {
            victory: victory,
            score: gameState.score,
            level: gameState.level
        });
    }

    completeLevel() {
        gameState.completeLevel();
        audioManager.playLevelComplete();
        
        this.events.emit('levelComplete', {
            score: gameState.score,
            level: gameState.level
        });
    }

    freezeEnemies() {
        if (this.enemySpawner) {
            this.enemySpawner.freezeEnemies(GameConfig.POWERUP_DURATION.CLOCK);
        }
    }

    destroyAllEnemies() {
        if (this.enemySpawner) {
            this.enemySpawner.destroyAllEnemies();
        }
    }

    upgradeBaseProtection() {
        if (this.mapManager) {
            this.mapManager.upgradeBaseProtection();
            
            this.time.delayedCall(GameConfig.POWERUP_DURATION.SHOVEL, () => {
                this.mapManager.revertBaseProtection();
            });
        }
    }

    addLife() {
        gameState.addLife();
    }

    restartLevel() {
        if (this.playerTank) {
            this.playerTank.destroy();
            this.playerTank = null;
        }
        
        this.bulletManager.clearBullets();
        this.powerUpManager.clearPowerUps();
        
        gameState.enemiesKilled = 0;
        gameState.isPaused = false;
        gameState.isGameOver = false;
        gameState.isLevelComplete = false;
        
        this.mapManager.loadMap(gameState.level, true);
        this.enemySpawner.init();
        this.spawnPlayer();
        
        this.uiManager.hidePause();
    }

    nextLevel() {
        if (this.playerTank) {
            this.playerTank.destroy();
            this.playerTank = null;
        }
        
        gameState.nextLevel();
        gameState.enemiesKilled = 0;
        gameState.isPaused = false;
        gameState.isGameOver = false;
        gameState.isLevelComplete = false;
        
        this.bulletManager.clearBullets();
        this.powerUpManager.clearPowerUps();
        
        this.mapManager.loadMap(gameState.level, true);
        this.enemySpawner.init();
        this.spawnPlayer();
        
        this.uiManager.hidePause();
    }
}
