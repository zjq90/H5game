import { Tank } from './Tank.js';
import { GameConfig } from '../config/GameConfig.js';
import { gameState } from '../state/GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class PlayerTank extends Tank {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.COLORS.PLAYER);
        this.baseSpeed = GameConfig.TANK_SPEED.PLAYER;
        this.speed = this.baseSpeed;
        this.health = 1;
        this.isInvincible = false;
        this.invincibilityTimer = null;
        this.powerLevel = 1;
        this.spawnTime = Date.now();
        this.isSpawning = true;
    }

    create() {
        super.create();
        
        const size = GameConfig.TILE_SIZE - 4;
        this.barrel = this.scene.add.rectangle(this.x, this.y - size / 2, 6, size / 2, 0x22c55e);
        this.barrel.setDepth(6);
        
        this.updateBarrelPosition();
        
        this.setInvincible(true, 3000);
        
        return this;
    }

    update(deltaTime, mapManager, inputManager, otherTanks = []) {
        if (!this.isAlive) return;
        
        if (this.isSpawning) {
            this.spawnAnimation();
        }
        
        this.handleInput(inputManager, mapManager);
        super.update(deltaTime, mapManager, otherTanks);
        this.updateBarrelPosition();
        
        if (this.invincibleSprite) {
            this.invincibleSprite.setPosition(this.x, this.y);
        }
    }

    spawnAnimation() {
        const elapsed = Date.now() - this.spawnTime;
        if (elapsed > 500) {
            this.isSpawning = false;
        }
    }

    handleInput(inputManager, mapManager) {
        if (inputManager.isUpPressed()) {
            this.setDirection(GameConfig.DIRECTIONS.UP);
            this.isMoving = true;
        } else if (inputManager.isDownPressed()) {
            this.setDirection(GameConfig.DIRECTIONS.DOWN);
            this.isMoving = true;
        } else if (inputManager.isLeftPressed()) {
            this.setDirection(GameConfig.DIRECTIONS.LEFT);
            this.isMoving = true;
        } else if (inputManager.isRightPressed()) {
            this.setDirection(GameConfig.DIRECTIONS.RIGHT);
            this.isMoving = true;
        } else {
            this.isMoving = false;
        }
    }

    updateBarrelPosition() {
        const size = GameConfig.TILE_SIZE - 4;
        const vector = GameConfig.DIRECTION_VECTORS[this.direction];
        
        this.barrel.setPosition(
            this.x + vector.x * size / 2,
            this.y + vector.y * size / 2
        );
        
        const angles = {
            [GameConfig.DIRECTIONS.UP]: 0,
            [GameConfig.DIRECTIONS.RIGHT]: 90,
            [GameConfig.DIRECTIONS.DOWN]: 180,
            [GameConfig.DIRECTIONS.LEFT]: 270
        };
        this.barrel.setAngle(angles[this.direction]);
    }

    setPowerLevel(level) {
        this.powerLevel = Math.min(level, 4);
        
        switch (this.powerLevel) {
            case 1:
                this.maxBullets = 1;
                this.damage = 1;
                this.fireRate = 500;
                break;
            case 2:
                this.maxBullets = 2;
                this.damage = 1;
                this.fireRate = 400;
                break;
            case 3:
                this.maxBullets = 2;
                this.damage = 2;
                this.fireRate = 350;
                break;
            case 4:
                this.maxBullets = 3;
                this.damage = 2;
                this.fireRate = 300;
                break;
        }
    }

    upgradePower() {
        this.setPowerLevel(this.powerLevel + 1);
    }

    setInvincible(active, duration = 0) {
        this.isInvincible = active;
        
        if (active) {
            const size = GameConfig.TILE_SIZE;
            this.invincibleSprite = this.scene.add.rectangle(this.x, this.y, size, size, 0x60a5fa);
            this.invincibleSprite.setDepth(7);
            this.invincibleSprite.setAlpha(0.5);
            
            this.invincibleSprite.blink = this.scene.tweens.add({
                targets: this.invincibleSprite,
                alpha: 0.2,
                duration: 100,
                yoyo: true,
                repeat: -1
            });
        } else if (this.invincibleSprite) {
            if (this.invincibleSprite.blink) {
                this.invincibleSprite.blink.remove();
            }
            this.invincibleSprite.destroy();
            this.invincibleSprite = null;
        }
        
        if (active && duration > 0) {
            if (this.invincibilityTimer) {
                clearTimeout(this.invincibilityTimer);
            }
            this.invincibilityTimer = setTimeout(() => {
                this.setInvincible(false);
            }, duration);
        }
    }

    takeDamage(amount = 1) {
        if (this.isInvincible) return false;
        
        this.health -= amount;
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }

    destroy() {
        super.destroy();
        if (this.barrel) {
            this.barrel.destroy();
        }
        if (this.invincibleSprite) {
            this.setInvincible(false);
        }
        audioManager.playExplosion();
    }
}
