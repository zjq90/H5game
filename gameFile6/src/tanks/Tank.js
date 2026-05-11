import { GameConfig } from '../config/GameConfig.js';
import { PhysicsUtils } from '../utils/PhysicsUtils.js';

export class Tank {
    constructor(scene, x, y, color) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.direction = GameConfig.DIRECTIONS.UP;
        this.speed = 0;
        this.baseSpeed = 0;
        this.color = color;
        this.sprite = null;
        this.isMoving = false;
        this.velocityX = 0;
        this.velocityY = 0;
        this.hasInertia = false;
        this.inertiaFactor = 0.9;
        this.isAlive = true;
        this.damage = 1;
        this.fireRate = 500;
        this.lastFireTime = 0;
        this.maxBullets = 1;
        this.bullets = [];
    }

    create() {
        const size = GameConfig.TILE_SIZE - 4;
        this.sprite = this.scene.add.rectangle(this.x, this.y, size, size, this.color);
        this.sprite.setDepth(5);
        
        this.updateRotation();
        
        return this;
    }

    update(deltaTime, mapManager, otherTanks = []) {
        if (!this.isAlive) return;
        
        this.checkIceSurface(mapManager);
        
        if (this.isMoving) {
            this.move(deltaTime, mapManager, otherTanks);
        } else if (this.hasInertia) {
            this.applyInertia(deltaTime, mapManager, otherTanks);
        }
    }

    move(deltaTime, mapManager, otherTanks = []) {
        const moveAmount = (this.speed * deltaTime) / 1000;
        const vector = GameConfig.DIRECTION_VECTORS[this.direction];
        
        let newX = this.x + vector.x * moveAmount;
        let newY = this.y + vector.y * moveAmount;
        
        const actualMove = this.handleCollision(newX, newY, mapManager, otherTanks);
        this.x = actualMove.x;
        this.y = actualMove.y;
        
        this.sprite.setPosition(this.x, this.y);
        
        if (this.hasInertia) {
            this.velocityX = vector.x * this.speed;
            this.velocityY = vector.y * this.speed;
        }
    }

    applyInertia(deltaTime, mapManager, otherTanks = []) {
        if (Math.abs(this.velocityX) < 1 && Math.abs(this.velocityY) < 1) {
            this.velocityX = 0;
            this.velocityY = 0;
            return;
        }
        
        const moveX = (this.velocityX * deltaTime) / 1000;
        const moveY = (this.velocityY * deltaTime) / 1000;
        
        let newX = this.x + moveX;
        let newY = this.y + moveY;
        
        const actualMove = this.handleCollision(newX, newY, mapManager, otherTanks);
        this.x = actualMove.x;
        this.y = actualMove.y;
        
        this.sprite.setPosition(this.x, this.y);
        
        this.velocityX *= this.inertiaFactor;
        this.velocityY *= this.inertiaFactor;
    }

    checkIceSurface(mapManager) {
        const tile = mapManager.getTileAtPosition(this.x, this.y);
        this.hasInertia = tile.properties.hasInertia;
    }

    checkTankCollision(newX, newY, otherTanks) {
        const halfSize = (GameConfig.TILE_SIZE - 4) / 2;
        const newBounds = {
            left: newX - halfSize,
            right: newX + halfSize,
            top: newY - halfSize,
            bottom: newY + halfSize
        };
        
        for (const otherTank of otherTanks) {
            if (otherTank === this || !otherTank.isAlive) continue;
            
            const otherBounds = otherTank.getBounds();
            
            if (newBounds.right > otherBounds.left &&
                newBounds.left < otherBounds.right &&
                newBounds.bottom > otherBounds.top &&
                newBounds.top < otherBounds.bottom) {
                return true;
            }
        }
        return false;
    }

    handleCollision(newX, newY, mapManager, otherTanks = []) {
        const halfSize = (GameConfig.TILE_SIZE - 4) / 2;
        
        const checkPoints = [
            { x: newX - halfSize, y: newY - halfSize },
            { x: newX + halfSize, y: newY - halfSize },
            { x: newX - halfSize, y: newY + halfSize },
            { x: newX + halfSize, y: newY + halfSize }
        ];
        
        let canMoveX = true;
        let canMoveY = true;
        
        for (const point of checkPoints) {
            const tileX = mapManager.getTileAtPosition(point.x, this.y);
            const tileY = mapManager.getTileAtPosition(this.x, point.y);
            
            if (!tileX.properties.passable) {
                canMoveX = false;
            }
            if (!tileY.properties.passable) {
                canMoveY = false;
            }
        }
        
        if (canMoveX) {
            if (this.checkTankCollision(newX, this.y, otherTanks)) {
                canMoveX = false;
            }
        }
        if (canMoveY) {
            if (this.checkTankCollision(this.x, newY, otherTanks)) {
                canMoveY = false;
            }
        }
        
        const bounds = {
            min: halfSize,
            max: GameConfig.GAME_WIDTH - halfSize
        };
        
        return {
            x: canMoveX && newX >= bounds.min && newX <= bounds.max ? newX : this.x,
            y: canMoveY && newY >= bounds.min && newY <= bounds.max ? newY : this.y
        };
    }

    setDirection(direction) {
        if (this.direction !== direction) {
            this.direction = direction;
            this.updateRotation();
        }
    }

    updateRotation() {
        const angles = {
            [GameConfig.DIRECTIONS.UP]: 0,
            [GameConfig.DIRECTIONS.RIGHT]: 90,
            [GameConfig.DIRECTIONS.DOWN]: 180,
            [GameConfig.DIRECTIONS.LEFT]: 270
        };
        this.sprite.setAngle(angles[this.direction]);
    }

    fire(bulletManager) {
        const now = Date.now();
        if (now - this.lastFireTime < this.fireRate) {
            return null;
        }
        
        if (this.bullets.filter(b => b.isActive).length >= this.maxBullets) {
            return null;
        }
        
        this.lastFireTime = now;
        
        const vector = GameConfig.DIRECTION_VECTORS[this.direction];
        const bulletX = this.x + vector.x * GameConfig.TILE_SIZE / 2;
        const bulletY = this.y + vector.y * GameConfig.TILE_SIZE / 2;
        
        const bullet = bulletManager.createBullet(bulletX, bulletY, this.direction, this.damage, this);
        this.bullets.push(bullet);
        
        return bullet;
    }

    takeDamage(amount = 1) {
        return false;
    }

    destroy() {
        this.isAlive = false;
        if (this.sprite) {
            this.sprite.destroy();
        }
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    getBounds() {
        const halfSize = (GameConfig.TILE_SIZE - 4) / 2;
        return {
            left: this.x - halfSize,
            right: this.x + halfSize,
            top: this.y - halfSize,
            bottom: this.y + halfSize
        };
    }
}
