import { GameConfig } from '../config/GameConfig.js';

export const PhysicsUtils = {
    getTileAtPosition(x, y) {
        return {
            tileX: Math.floor(x / GameConfig.TILE_SIZE),
            tileY: Math.floor(y / GameConfig.TILE_SIZE)
        };
    },

    getPositionFromTile(tileX, tileY) {
        return {
            x: tileX * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            y: tileY * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2
        };
    },

    isWithinBounds(tileX, tileY) {
        return tileX >= 0 && tileX < GameConfig.MAP_WIDTH && 
               tileY >= 0 && tileY < GameConfig.MAP_HEIGHT;
    },

    getDirectionVector(direction) {
        return GameConfig.DIRECTION_VECTORS[direction];
    },

    getOppositeDirection(direction) {
        return (direction + 2) % 4;
    },

    getRandomDirection() {
        return Math.floor(Math.random() * 4);
    },

    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    getDirectionToTarget(fromX, fromY, toX, toY) {
        const dx = toX - fromX;
        const dy = toY - fromY;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            return dx > 0 ? GameConfig.DIRECTIONS.RIGHT : GameConfig.DIRECTIONS.LEFT;
        } else {
            return dy > 0 ? GameConfig.DIRECTIONS.DOWN : GameConfig.DIRECTIONS.UP;
        }
    },

    snapToGrid(x, y) {
        return {
            x: Math.round(x / GameConfig.TILE_SIZE) * GameConfig.TILE_SIZE,
            y: Math.round(y / GameConfig.TILE_SIZE) * GameConfig.TILE_SIZE
        };
    },

    isAtGridCenter(x, y, tolerance = 4) {
        const gridX = Math.round(x / GameConfig.TILE_SIZE) * GameConfig.TILE_SIZE;
        const gridY = Math.round(y / GameConfig.TILE_SIZE) * GameConfig.TILE_SIZE;
        return Math.abs(x - gridX) < tolerance && Math.abs(y - gridY) < tolerance;
    }
};
