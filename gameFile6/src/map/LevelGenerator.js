import { TileType } from './TileType.js';
import { GameConfig } from '../config/GameConfig.js';

export class LevelGenerator {
    constructor() {
        this.width = GameConfig.MAP_WIDTH;
        this.height = GameConfig.MAP_HEIGHT;
    }

    generateEmptyMap() {
        const map = [];
        for (let y = 0; y < this.height; y++) {
            map[y] = [];
            for (let x = 0; x < this.width; x++) {
                map[y][x] = TileType.EMPTY;
            }
        }
        return map;
    }

    generateRandomMap(level) {
        const map = this.generateEmptyMap();
        
        this.addBaseAndProtection(map);
        
        const complexity = Math.min(level * 2, 30);
        
        this.addRandomBrickWalls(map, 40 + complexity * 2);
        this.addRandomSteelWalls(map, 5 + Math.floor(complexity / 2));
        this.addRandomGrass(map, 15 + complexity);
        this.addRandomWater(map, 3 + Math.floor(complexity / 3));
        this.addRandomIce(map, 3 + Math.floor(complexity / 4));
        
        this.addSpawnPoints(map);
        
        return map;
    }

    addBaseAndProtection(map) {
        const baseX = Math.floor(this.width / 2) - 1;
        const baseY = this.height - 2;
        
        map[baseY][baseX] = TileType.BASE;
        map[baseY][baseX + 1] = TileType.BASE;
        map[baseY + 1][baseX] = TileType.BASE;
        map[baseY + 1][baseX + 1] = TileType.BASE;
        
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
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                map[y][x] = TileType.BRICK;
            }
        }
    }

    addRandomBrickWalls(map, count) {
        let placed = 0;
        let attempts = 0;
        
        while (placed < count && attempts < count * 10) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * (this.height - 4));
            
            if (map[y][x] === TileType.EMPTY) {
                map[y][x] = TileType.BRICK;
                placed++;
            }
            attempts++;
        }
        
        this.addBrickStructures(map);
    }

    addBrickStructures(map) {
        const structureCount = 5 + Math.floor(Math.random() * 5);
        
        for (let i = 0; i < structureCount; i++) {
            const startX = Math.floor(Math.random() * (this.width - 4)) + 2;
            const startY = Math.floor(Math.random() * (this.height - 8)) + 2;
            const width = 2 + Math.floor(Math.random() * 3);
            const height = 2 + Math.floor(Math.random() * 3);
            const isHollow = Math.random() > 0.5;
            
            for (let y = startY; y < startY + height && y < this.height - 4; y++) {
                for (let x = startX; x < startX + width && x < this.width - 2; x++) {
                    if (isHollow) {
                        if (y === startY || y === startY + height - 1 || x === startX || x === startX + width - 1) {
                            if (map[y][x] === TileType.EMPTY) {
                                map[y][x] = TileType.BRICK;
                            }
                        }
                    } else {
                        if (map[y][x] === TileType.EMPTY) {
                            map[y][x] = TileType.BRICK;
                        }
                    }
                }
            }
        }
    }

    addRandomSteelWalls(map, count) {
        let placed = 0;
        let attempts = 0;
        
        while (placed < count && attempts < count * 20) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * (this.height - 4));
            
            if (map[y][x] === TileType.EMPTY) {
                map[y][x] = TileType.STEEL;
                placed++;
            }
            attempts++;
        }
    }

    addRandomGrass(map, count) {
        let placed = 0;
        let attempts = 0;
        
        while (placed < count && attempts < count * 10) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * (this.height - 4));
            
            if (map[y][x] === TileType.EMPTY) {
                map[y][x] = TileType.GRASS;
                placed++;
            }
            attempts++;
        }
    }

    addRandomWater(map, count) {
        let placed = 0;
        let attempts = 0;
        
        while (placed < count && attempts < count * 20) {
            const startX = Math.floor(Math.random() * (this.width - 3)) + 1;
            const startY = Math.floor(Math.random() * (this.height - 8)) + 2;
            const width = 2 + Math.floor(Math.random() * 2);
            const height = 2 + Math.floor(Math.random() * 2);
            
            let canPlace = true;
            for (let y = startY; y < startY + height && y < this.height - 4; y++) {
                for (let x = startX; x < startX + width && x < this.width - 2; x++) {
                    if (map[y][x] !== TileType.EMPTY) {
                        canPlace = false;
                    }
                }
            }
            
            if (canPlace) {
                for (let y = startY; y < startY + height && y < this.height - 4; y++) {
                    for (let x = startX; x < startX + width && x < this.width - 2; x++) {
                        map[y][x] = TileType.WATER;
                    }
                }
                placed++;
            }
            attempts++;
        }
    }

    addRandomIce(map, count) {
        let placed = 0;
        let attempts = 0;
        
        while (placed < count && attempts < count * 20) {
            const startX = Math.floor(Math.random() * (this.width - 3)) + 1;
            const startY = Math.floor(Math.random() * (this.height - 8)) + 2;
            const size = 2 + Math.floor(Math.random() * 3);
            
            let canPlace = true;
            for (let y = startY; y < startY + size && y < this.height - 4; y++) {
                for (let x = startX; x < startX + size && x < this.width - 2; x++) {
                    if (map[y][x] !== TileType.EMPTY) {
                        canPlace = false;
                    }
                }
            }
            
            if (canPlace) {
                for (let y = startY; y < startY + size && y < this.height - 4; y++) {
                    for (let x = startX; x < startX + size && x < this.width - 2; x++) {
                        map[y][x] = TileType.ICE;
                    }
                }
                placed++;
            }
            attempts++;
        }
    }

    addSpawnPoints(map) {
        const playerSpawnY = this.height - 3;
        const playerSpawnX1 = 4;
        const playerSpawnX2 = this.width - 5;
        
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const nx = playerSpawnX1 + dx;
                const ny = playerSpawnY + dy;
                if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                    if (map[ny][nx] === TileType.BRICK) {
                        map[ny][nx] = TileType.EMPTY;
                    }
                }
            }
        }
        map[playerSpawnY][playerSpawnX1] = TileType.PLAYER_SPAWN;
        map[playerSpawnY][playerSpawnX2] = TileType.PLAYER_SPAWN;
        
        const enemySpawns = [
            { x: 0, y: 0 },
            { x: Math.floor(this.width / 2) - 1, y: 0 },
            { x: this.width - 2, y: 0 }
        ];
        
        for (const spawn of enemySpawns) {
            for (let dy = 0; dy <= 1; dy++) {
                for (let dx = 0; dx <= 1; dx++) {
                    const nx = spawn.x + dx;
                    const ny = spawn.y + dy;
                    if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                        map[ny][nx] = TileType.EMPTY;
                    }
                }
            }
            map[spawn.y][spawn.x] = TileType.ENEMY_SPAWN;
        }
    }
}

export const levelGenerator = new LevelGenerator();
