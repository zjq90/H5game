import { TileType, TileProperties } from './TileType.js';
import { levelGenerator } from './LevelGenerator.js';
import { GameConfig } from '../config/GameConfig.js';

export class MapManager {
    constructor(scene) {
        this.scene = scene;
        this.tiles = [];
        this.tileSprites = {};
        this.baseDestroyed = false;
        this.baseTiles = [];
        this.protectionTiles = [];
    }

    loadMap(level, useRandom = true) {
        this.tiles = useRandom ? levelGenerator.generateRandomMap(level) : levelGenerator.generateRandomMap(level);
        this.baseDestroyed = false;
        this.baseTiles = [];
        this.protectionTiles = [];
        this.createTileSprites();
    }

    createTileSprites() {
        for (const key in this.tileSprites) {
            if (this.tileSprites[key]) {
                this.tileSprites[key].destroy();
            }
        }
        this.tileSprites = {};
        
        for (let y = 0; y < GameConfig.MAP_HEIGHT; y++) {
            for (let x = 0; x < GameConfig.MAP_WIDTH; x++) {
                const tileType = this.tiles[y][x];
                if (tileType !== TileType.EMPTY) {
                    this.createTileSprite(x, y, tileType);
                }
            }
        }
    }

    createTileSprite(tileX, tileY, tileType) {
        const x = tileX * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2;
        const y = tileY * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2;
        const key = `${tileX}-${tileY}`;
        
        let depth = 1;
        if (tileType === TileType.GRASS) {
            depth = 10;
        } else if (tileType === TileType.BASE) {
            depth = 2;
        }
        
        const sprite = this.scene.add.rectangle(x, y, GameConfig.TILE_SIZE, GameConfig.TILE_SIZE, this.getTileColor(tileType));
        sprite.setDepth(depth);
        sprite.setOrigin(0.5, 0.5);
        
        if (tileType === TileType.BRICK) {
            this.addBrickPattern(sprite);
        } else if (tileType === TileType.STEEL) {
            this.addSteelPattern(sprite);
        } else if (tileType === TileType.GRASS) {
            sprite.setAlpha(0.7);
        } else if (tileType === TileType.WATER) {
            sprite.setAlpha(0.8);
        } else if (tileType === TileType.BASE) {
            this.baseTiles.push({ x: tileX, y: tileY, sprite });
        }
        
        this.tileSprites[key] = sprite;
        return sprite;
    }

    addBrickPattern(sprite) {
        const graphics = this.scene.add.graphics();
        graphics.lineStyle(1, 0x5c3317, 1);
        const x = sprite.x - GameConfig.TILE_SIZE / 2;
        const y = sprite.y - GameConfig.TILE_SIZE / 2;
        
        graphics.strokeRect(x, y, GameConfig.TILE_SIZE / 2 - 1, GameConfig.TILE_SIZE / 2 - 1);
        graphics.strokeRect(x + GameConfig.TILE_SIZE / 2, y, GameConfig.TILE_SIZE / 2 - 1, GameConfig.TILE_SIZE / 2 - 1);
        graphics.strokeRect(x, y + GameConfig.TILE_SIZE / 2, GameConfig.TILE_SIZE / 2 - 1, GameConfig.TILE_SIZE / 2 - 1);
        graphics.strokeRect(x + GameConfig.TILE_SIZE / 2, y + GameConfig.TILE_SIZE / 2, GameConfig.TILE_SIZE / 2 - 1, GameConfig.TILE_SIZE / 2 - 1);
        
        graphics.setDepth(sprite.depth);
    }

    addSteelPattern(sprite) {
        const graphics = this.scene.add.graphics();
        graphics.lineStyle(2, 0x9ca3af, 1);
        const x = sprite.x - GameConfig.TILE_SIZE / 2;
        const y = sprite.y - GameConfig.TILE_SIZE / 2;
        
        graphics.lineBetween(x + 4, y + 4, x + GameConfig.TILE_SIZE - 4, y + GameConfig.TILE_SIZE - 4);
        graphics.lineBetween(x + GameConfig.TILE_SIZE - 4, y + 4, x + 4, y + GameConfig.TILE_SIZE - 4);
        
        graphics.setDepth(sprite.depth);
    }

    getTileColor(tileType) {
        switch (tileType) {
            case TileType.BRICK: return 0x92400e;
            case TileType.STEEL: return 0x6b7280;
            case TileType.GRASS: return 0x166534;
            case TileType.WATER: return 0x3b82f6;
            case TileType.ICE: return 0xcffafe;
            case TileType.BASE: return 0xfbbf24;
            default: return 0x000000;
        }
    }

    getTileAt(tileX, tileY) {
        if (tileX < 0 || tileX >= GameConfig.MAP_WIDTH || tileY < 0 || tileY >= GameConfig.MAP_HEIGHT) {
            return { type: TileType.STEEL, properties: TileProperties[TileType.STEEL] };
        }
        const type = this.tiles[tileY][tileX];
        return { type, properties: TileProperties[type] };
    }

    getTileAtPosition(x, y) {
        const tileX = Math.floor(x / GameConfig.TILE_SIZE);
        const tileY = Math.floor(y / GameConfig.TILE_SIZE);
        return this.getTileAt(tileX, tileY);
    }

    destroyTile(tileX, tileY) {
        const tile = this.getTileAt(tileX, tileY);
        
        if (tile.type === TileType.BASE) {
            this.baseDestroyed = true;
            this.destroyBaseTiles();
            return true;
        }
        
        if (!tile.properties.destructible) {
            return false;
        }
        
        if (tile.type === TileType.BRICK) {
            this.tiles[tileY][tileX] = TileType.EMPTY;
            const key = `${tileX}-${tileY}`;
            if (this.tileSprites[key]) {
                this.tileSprites[key].destroy();
                delete this.tileSprites[key];
            }
            return true;
        }
        
        return false;
    }

    destroyBaseTiles() {
        for (const baseTile of this.baseTiles) {
            this.tiles[baseTile.y][baseTile.x] = TileType.EMPTY;
            if (baseTile.sprite) {
                baseTile.sprite.destroy();
            }
        }
        this.baseTiles = [];
    }

    upgradeBaseProtection() {
        this.protectionTiles = [];
        const baseX = Math.floor(GameConfig.MAP_WIDTH / 2) - 1;
        const baseY = GameConfig.MAP_HEIGHT - 2;
        
        const protectionPositions = [
            [baseX - 1, baseY],
            [baseX - 1, baseY - 1],
            [baseX - 1, baseY + 1],
            [baseX, baseY - 1],
            [baseX + 1, baseY - 1],
            [baseX + 2, baseY],
            [baseX + 2, baseY - 1],
            [baseX + 2, baseY + 1]
        ];
        
        for (const [x, y] of protectionPositions) {
            if (x >= 0 && x < GameConfig.MAP_WIDTH && y >= 0 && y < GameConfig.MAP_HEIGHT) {
                const currentType = this.tiles[y][x];
                if (currentType === TileType.BRICK || currentType === TileType.EMPTY) {
                    this.tiles[y][x] = TileType.STEEL;
                    const key = `${x}-${y}`;
                    if (this.tileSprites[key]) {
                        this.tileSprites[key].destroy();
                    }
                    const sprite = this.createTileSprite(x, y, TileType.STEEL);
                    this.protectionTiles.push({ x, y, previousType: currentType, sprite });
                }
            }
        }
    }

    revertBaseProtection() {
        for (const tile of this.protectionTiles) {
            this.tiles[tile.y][tile.x] = tile.previousType;
            if (tile.sprite) {
                tile.sprite.destroy();
            }
            if (tile.previousType !== TileType.EMPTY) {
                this.createTileSprite(tile.x, tile.y, tile.previousType);
            }
        }
        this.protectionTiles = [];
    }

    isBaseDestroyed() {
        return this.baseDestroyed;
    }

    getPlayerSpawnPositions() {
        const positions = [];
        for (let y = 0; y < GameConfig.MAP_HEIGHT; y++) {
            for (let x = 0; x < GameConfig.MAP_WIDTH; x++) {
                if (this.tiles[y][x] === TileType.PLAYER_SPAWN) {
                    positions.push({
                        x: x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
                        y: y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2
                    });
                }
            }
        }
        return positions;
    }

    getEnemySpawnPositions() {
        const positions = [];
        for (let y = 0; y < GameConfig.MAP_HEIGHT; y++) {
            for (let x = 0; x < GameConfig.MAP_WIDTH; x++) {
                if (this.tiles[y][x] === TileType.ENEMY_SPAWN) {
                    positions.push({
                        x: x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
                        y: y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2
                    });
                }
            }
        }
        return positions;
    }
}
