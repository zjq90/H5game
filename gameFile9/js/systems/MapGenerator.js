class MapGenerator {
    constructor(seed = null) {
        this.seed = seed || Date.now();
        this.rng = this.seededRandom(this.seed);
    }

    seededRandom(seed) {
        return function() {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    generate(level = 1) {
        const width = GameConfig.MAP_WIDTH;
        const height = GameConfig.MAP_HEIGHT;
        const map = [];

        for (let y = 0; y < height; y++) {
            map[y] = [];
            for (let x = 0; x < width; x++) {
                map[y][x] = GameConfig.TILE.WALL;
            }
        }

        this.generateMaze(map, width, height);
        this.addBricks(map, width, height, level);
        this.ensurePlayerArea(map);
        const spawn = this.findSpawnPoint(map);
        const exit = this.placeExit(map);
        const enemies = this.placeEnemies(map, level, spawn);

        return {
            map: map,
            spawn: spawn,
            exit: exit,
            enemies: enemies,
            seed: this.seed
        };
    }

    generateMaze(map, width, height) {
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                map[y][x] = GameConfig.TILE.EMPTY;
            }
        }

        for (let y = 2; y < height - 2; y += 2) {
            for (let x = 2; x < width - 2; x += 2) {
                map[y][x] = GameConfig.TILE.WALL;
                const directions = [];
                if (x > 2) directions.push([0, -2]);
                if (x < width - 3) directions.push([0, 2]);
                if (y > 2) directions.push([-2, 0]);
                if (y < height - 3) directions.push([2, 0]);
                
                if (directions.length > 0) {
                    const [dy, dx] = directions[Math.floor(this.rng() * directions.length)];
                    map[y + dy / 2][x + dx / 2] = GameConfig.TILE.WALL;
                }
            }
        }
    }

    addBricks(map, width, height, level) {
        const brickDensity = 0.2 + level * 0.03;
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                if (map[y][x] === GameConfig.TILE.EMPTY && this.rng() < brickDensity) {
                    map[y][x] = GameConfig.TILE.BRICK;
                }
            }
        }
    }

    ensurePlayerArea(map) {
        for (let y = 1; y <= 3; y++) {
            for (let x = 1; x <= 3; x++) {
                map[y][x] = GameConfig.TILE.EMPTY;
            }
        }
        map[1][1] = GameConfig.TILE.SPAWN;
    }

    findSpawnPoint(map) {
        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                if (map[y][x] === GameConfig.TILE.SPAWN) {
                    return { x: x, y: y };
                }
            }
        }
        return { x: 1, y: 1 };
    }

    placeExit(map) {
        const candidates = [];
        for (let y = map.length - 3; y >= 1; y--) {
            for (let x = map[y].length - 3; x >= 1; x--) {
                if (map[y][x] === GameConfig.TILE.BRICK) {
                    candidates.push({ x, y, dist: x + y });
                }
            }
        }
        
        if (candidates.length > 0) {
            candidates.sort((a, b) => b.dist - a.dist);
            const exitPos = candidates[0];
            map[exitPos.y][exitPos.x] = GameConfig.TILE.EXIT;
            return { x: exitPos.x, y: exitPos.y };
        }
        
        return { x: map[0].length - 2, y: map.length - 2 };
    }

    placeEnemies(map, level, spawn) {
        const enemies = [];
        const enemyCount = Math.min(3 + level, 10);
        const patrolCount = Math.floor(enemyCount * 0.5);
        const chaseCount = Math.floor(enemyCount * 0.3);
        const eliteCount = enemyCount - patrolCount - chaseCount;

        const candidates = [];
        for (let y = 1; y < map.length - 1; y++) {
            for (let x = 1; x < map[y].length - 1; x++) {
                if (map[y][x] === GameConfig.TILE.EMPTY) {
                    const dist = Math.abs(x - spawn.x) + Math.abs(y - spawn.y);
                    if (dist > 5) {
                        candidates.push({ x, y });
                    }
                }
            }
        }

        this.shuffleArray(candidates);
        let index = 0;

        for (let i = 0; i < patrolCount && index < candidates.length; i++, index++) {
            enemies.push({
                x: candidates[index].x,
                y: candidates[index].y,
                type: GameConfig.ENEMY.TYPES.PATROL
            });
        }

        for (let i = 0; i < chaseCount && index < candidates.length; i++, index++) {
            enemies.push({
                x: candidates[index].x,
                y: candidates[index].y,
                type: GameConfig.ENEMY.TYPES.CHASE
            });
        }

        for (let i = 0; i < eliteCount && index < candidates.length; i++, index++) {
            enemies.push({
                x: candidates[index].x,
                y: candidates[index].y,
                type: GameConfig.ENEMY.TYPES.ELITE
            });
        }

        return enemies;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(this.rng() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}
