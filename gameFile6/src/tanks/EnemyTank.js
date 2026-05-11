import { Tank } from './Tank.js';
import { GameConfig } from '../config/GameConfig.js';
import { PhysicsUtils } from '../utils/PhysicsUtils.js';
import { audioManager } from '../audio/AudioManager.js';

export class EnemyTank extends Tank {
    constructor(scene, x, y, type = 'normal') {
        let color, speed, health, maxBullets, fireRate, damage;
        
        switch (type) {
            case 'fast':
                color = GameConfig.COLORS.FAST_ENEMY;
                speed = GameConfig.TANK_SPEED.FAST;
                health = 1;
                maxBullets = 1;
                fireRate = 400;
                damage = 1;
                break;
            case 'heavy':
                color = GameConfig.COLORS.HEAVY_ENEMY;
                speed = GameConfig.TANK_SPEED.HEAVY;
                health = 3;
                maxBullets = 1;
                fireRate = 600;
                damage = 2;
                break;
            case 'armor':
                color = GameConfig.COLORS.ARMOR_ENEMY;
                speed = GameConfig.TANK_SPEED.ARMOR;
                health = 4;
                maxBullets = 2;
                fireRate = 500;
                damage = 2;
                break;
            default:
                color = GameConfig.COLORS.NORMAL_ENEMY;
                speed = GameConfig.TANK_SPEED.NORMAL;
                health = 1;
                maxBullets = 1;
                fireRate = 500;
                damage = 1;
                break;
        }
        
        super(scene, x, y, color);
        this.type = type;
        this.baseSpeed = speed;
        this.speed = speed;
        this.health = health;
        this.maxHealth = health;
        this.maxBullets = maxBullets;
        this.fireRate = fireRate;
        this.damage = damage;
        
        this.aiState = 'patrol';
        this.changeDirectionTimer = 0;
        this.patrolDuration = 2000 + Math.random() * 2000;
        this.target = null;
        this.lastFireTime = 0;
    }

    create() {
        super.create();
        return this;
    }

    update(deltaTime, mapManager, playerTank, otherTanks = []) {
        if (!this.isAlive) return;
        
        this.target = playerTank;
        this.updateAI(deltaTime, mapManager);
        super.update(deltaTime, mapManager, otherTanks);
    }

    updateAI(deltaTime, mapManager) {
        this.changeDirectionTimer += deltaTime;
        
        switch (this.aiState) {
            case 'patrol':
                this.patrol(deltaTime, mapManager);
                break;
            case 'chase':
                this.chase(deltaTime, mapManager);
                break;
            case 'evade':
                this.evade(deltaTime, mapManager);
                break;
        }
        
        this.tryFire();
    }

    patrol(deltaTime, mapManager) {
        if (this.changeDirectionTimer > this.patrolDuration) {
            this.changeDirection();
            this.changeDirectionTimer = 0;
            this.patrolDuration = 2000 + Math.random() * 2000;
        }
        
        this.isMoving = true;
        
        if (this.target && this.type !== 'heavy') {
            const distance = PhysicsUtils.distance(this.x, this.y, this.target.x, this.target.y);
            if (distance < GameConfig.TILE_SIZE * 8 && Math.random() < 0.01) {
                this.aiState = 'chase';
            }
        }
    }

    chase(deltaTime, mapManager) {
        if (!this.target || !this.target.isAlive) {
            this.aiState = 'patrol';
            return;
        }
        
        const directionToTarget = PhysicsUtils.getDirectionToTarget(
            this.x, this.y, this.target.x, this.target.y
        );
        
        if (this.changeDirectionTimer > 1000) {
            const randomFactor = Math.random();
            if (randomFactor < 0.6) {
                this.setDirection(directionToTarget);
            } else if (randomFactor < 0.8) {
                this.setDirection((directionToTarget + 1) % 4);
            } else {
                this.setDirection((directionToTarget + 3) % 4);
            }
            this.changeDirectionTimer = 0;
        }
        
        this.isMoving = true;
        
        const distance = PhysicsUtils.distance(this.x, this.y, this.target.x, this.target.y);
        if (distance > GameConfig.TILE_SIZE * 12) {
            this.aiState = 'patrol';
        }
    }

    evade(deltaTime, mapManager) {
        if (this.changeDirectionTimer > 500) {
            this.setDirection(PhysicsUtils.getRandomDirection());
            this.changeDirectionTimer = 0;
        }
        
        this.isMoving = true;
        
        if (this.changeDirectionTimer > 2000) {
            this.aiState = 'patrol';
        }
    }

    changeDirection() {
        const directions = [0, 1, 2, 3];
        const filtered = directions.filter(d => d !== this.direction);
        const newDirection = filtered[Math.floor(Math.random() * filtered.length)];
        this.setDirection(newDirection);
    }

    tryFire() {
        const now = Date.now();
        if (now - this.lastFireTime < this.fireRate) return;
        
        const activeBullets = this.bullets.filter(b => b.isActive).length;
        if (activeBullets >= this.maxBullets) return;
        
        let shouldFire = false;
        
        if (this.target && this.target.isAlive) {
            const directionToTarget = PhysicsUtils.getDirectionToTarget(
                this.x, this.y, this.target.x, this.target.y
            );
            
            if (this.direction === directionToTarget) {
                const distance = PhysicsUtils.distance(this.x, this.y, this.target.x, this.target.y);
                shouldFire = distance < GameConfig.TILE_SIZE * 10 && Math.random() < 0.3;
            }
        }
        
        if (!shouldFire && Math.random() < 0.02) {
            shouldFire = true;
        }
        
        if (shouldFire) {
            return true;
        }
        return false;
    }

    takeDamage(amount = 1) {
        this.health -= amount;
        audioManager.playHit();
        
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        
        this.aiState = 'evade';
        this.changeDirectionTimer = 0;
        
        return false;
    }

    destroy() {
        super.destroy();
        audioManager.playExplosion();
    }

    getScore() {
        switch (this.type) {
            case 'fast': return 200;
            case 'heavy': return 300;
            case 'armor': return 400;
            default: return 100;
        }
    }
}
