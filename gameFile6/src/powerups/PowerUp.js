import { GameConfig } from '../config/GameConfig.js';

export class PowerUp {
    constructor(scene, x, y, type) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.type = type;
        this.sprite = null;
        this.isActive = true;
        this.collected = false;
    }

    create() {
        const colors = {
            'star': 0xfbbf24,
            'clock': 0x60a5fa,
            'bomb': 0xef4444,
            'shovel': 0x92400e,
            'tank': 0x22c55e,
            'helmet': 0x8b5cf6
        };
        
        this.sprite = this.scene.add.rectangle(this.x, this.y, 24, 24, colors[this.type] || 0xffffff);
        this.sprite.setDepth(9);
        
        this.sprite.blink = this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0.5,
            duration: 200,
            yoyo: true,
            repeat: -1
        });
        
        return this;
    }

    update(playerTank) {
        if (!this.isActive || this.collected) return;
        
        const distance = Math.sqrt(
            Math.pow(this.x - playerTank.x, 2) + 
            Math.pow(this.y - playerTank.y, 2)
        );
        
        if (distance < GameConfig.TILE_SIZE / 2) {
            this.collect();
            return true;
        }
        return false;
    }

    collect() {
        this.collected = true;
        this.destroy();
    }

    destroy() {
        this.isActive = false;
        if (this.sprite) {
            if (this.sprite.blink) {
                this.sprite.blink.remove();
            }
            this.sprite.destroy();
        }
    }

    applyEffect(playerTank, game) {
        switch (this.type) {
            case 'star':
                playerTank.upgradePower();
                break;
            case 'clock':
                game.freezeEnemies();
                break;
            case 'bomb':
                game.destroyAllEnemies();
                break;
            case 'shovel':
                game.upgradeBaseProtection();
                break;
            case 'tank':
                game.addLife();
                break;
            case 'helmet':
                playerTank.setInvincible(true, GameConfig.POWERUP_DURATION.HELMET);
                break;
        }
    }
}
