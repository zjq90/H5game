import { GameConfig } from '../config/GameConfig.js';
import { PhysicsUtils } from '../utils/PhysicsUtils.js';

export class Bullet {
    constructor(scene, x, y, direction, damage = 1, owner = null) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.damage = damage;
        this.owner = owner;
        this.speed = GameConfig.BULLET_SPEED.NORMAL;
        this.isActive = true;
        this.sprite = null;
    }

    create() {
        this.sprite = this.scene.add.rectangle(this.x, this.y, 6, 6, GameConfig.COLORS.BULLET);
        this.sprite.setDepth(8);
        return this;
    }

    update(deltaTime, mapManager, tanks) {
        if (!this.isActive) return;
        
        this.move(deltaTime);
        this.checkMapCollision(mapManager);
        this.checkTankCollision(tanks);
        this.checkBounds();
    }

    move(deltaTime) {
        const moveAmount = (this.speed * deltaTime) / 1000;
        const vector = GameConfig.DIRECTION_VECTORS[this.direction];
        
        this.x += vector.x * moveAmount;
        this.y += vector.y * moveAmount;
        
        this.sprite.setPosition(this.x, this.y);
    }

    checkMapCollision(mapManager) {
        const tile = mapManager.getTileAtPosition(this.x, this.y);
        
        if (!tile.properties.bulletPassable) {
            const tileX = Math.floor(this.x / GameConfig.TILE_SIZE);
            const tileY = Math.floor(this.y / GameConfig.TILE_SIZE);
            
            mapManager.destroyTile(tileX, tileY);
            this.destroy();
            return true;
        }
        return false;
    }

    checkTankCollision(tanks) {
        for (const tank of tanks) {
            if (!tank.isAlive || tank === this.owner) continue;
            
            const bounds = tank.getBounds();
            if (this.x >= bounds.left && this.x <= bounds.right &&
                this.y >= bounds.top && this.y <= bounds.bottom) {
                
                const destroyed = tank.takeDamage(this.damage);
                this.destroy();
                return { tank, destroyed };
            }
        }
        return null;
    }

    checkBounds() {
        if (this.x < 0 || this.x > GameConfig.GAME_WIDTH ||
            this.y < 0 || this.y > GameConfig.GAME_HEIGHT) {
            this.destroy();
        }
    }

    destroy() {
        this.isActive = false;
        if (this.sprite) {
            this.sprite.destroy();
        }
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }
}
