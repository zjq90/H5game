import { PowerUp } from './PowerUp.js';
import { GameConfig } from '../config/GameConfig.js';
import { audioManager } from '../audio/AudioManager.js';

export class PowerUpManager {
    constructor(scene, mapManager) {
        this.scene = scene;
        this.mapManager = mapManager;
        this.powerUps = [];
        this.gameReference = null;
    }

    setGameReference(game) {
        this.gameReference = game;
    }

    update(playerTank) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            if (powerUp.isActive) {
                const collected = powerUp.update(playerTank);
                if (collected && this.gameReference) {
                    powerUp.applyEffect(playerTank, this.gameReference);
                    audioManager.playPowerUp();
                }
            } else {
                this.powerUps.splice(i, 1);
            }
        }
    }

    trySpawnPowerUp(enemyTank) {
        if (Math.random() > GameConfig.POWERUP_SPAWN_CHANCE) return;
        
        const types = ['star', 'clock', 'bomb', 'shovel', 'tank', 'helmet'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const powerUp = new PowerUp(this.scene, enemyTank.x, enemyTank.y, type);
        powerUp.create();
        this.powerUps.push(powerUp);
    }

    clearPowerUps() {
        for (const powerUp of this.powerUps) {
            powerUp.destroy();
        }
        this.powerUps = [];
    }
}
