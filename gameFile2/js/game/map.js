class GameMap {
    constructor(columns, rows, tileSize) {
        this.columns = columns;
        this.rows = rows;
        this.tileSize = tileSize;
        this.tiles = [];
        this.startPoint = null;
        this.endPoint = null;
        this.pathfinding = null;
        this.currentPath = null;
        this.originalPath = null;
        this.towers = [];
        this.generateMap();
    }

    generateMap() {
        this.tiles = [];
        for (let y = 0; y < this.rows; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.columns; x++) {
                this.tiles[y][x] = TILE_TYPE.BUILDABLE;
            }
        }

        const path = this.generatePath();
        this.originalPath = path;
        
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.columns; x++) {
                const isPath = path.some(p => p.x === x && p.y === y);
                if (isPath) {
                    this.tiles[y][x] = TILE_TYPE.PATH;
                }
            }
        }

        this.startPoint = path[0];
        this.endPoint = path[path.length - 1];
        this.tiles[this.startPoint.y][this.startPoint.x] = TILE_TYPE.START;
        this.tiles[this.endPoint.y][this.endPoint.x] = TILE_TYPE.END;

        this.initPathfinding();
        this.currentPath = [...this.originalPath];
    }

    generatePath() {
        const path = [];
        let x = 0;
        let y = Math.floor(this.rows / 2);
        const targetX = this.columns - 1;
        const targetY = Math.floor(this.rows / 2);
        
        path.push({ x, y });
        
        while (x < targetX) {
            const rand = Math.random();
            
            if (rand < 0.6) {
                x++;
            } else if (rand < 0.8 && y > 2) {
                y--;
            } else if (y < this.rows - 3) {
                y++;
            } else {
                x++;
            }
            
            const last = path[path.length - 1];
            if (last.x !== x || last.y !== y) {
                path.push({ x, y });
            }
        }
        
        while (y < targetY) { y++; path.push({ x, y }); }
        while (y > targetY) { y--; path.push({ x, y }); }
        
        return path;
    }

    initPathfinding() {
        this.pathfinding = new AStar(
            this.columns,
            this.rows,
            (x, y) => this.isTileWalkableForPathfinding(x, y)
        );
    }

    isTileWalkableForPathfinding(x, y) {
        if (x < 0 || x >= this.columns || y < 0 || y >= this.rows) {
            return false;
        }
        const tile = this.tiles[y][x];
        const hasTower = this.towers.some(t => t.gridX === x && t.gridY === y);
        if (hasTower) return false;
        return tile === TILE_TYPE.PATH || tile === TILE_TYPE.START || tile === TILE_TYPE.END;
    }

    canBuildAt(x, y) {
        if (x < 0 || x >= this.columns || y < 0 || y >= this.rows) {
            return false;
        }
        const tile = this.tiles[y][x];
        if (tile !== TILE_TYPE.BUILDABLE) return false;
        if (this.towers.some(t => t.gridX === x && t.gridY === y)) {
            return false;
        }
        return true;
    }

    canPlaceTowerWithoutBlocking(x, y) {
        if (!this.canBuildAt(x, y)) {
            return false;
        }
        
        const originalTile = this.tiles[y][x];
        this.tiles[y][x] = TILE_TYPE.OBSTACLE;
        this.pathfinding.updateGrid();
        
        const pathExists = this.pathfinding.pathExists(
            this.startPoint.x, this.startPoint.y,
            this.endPoint.x, this.endPoint.y
        );
        
        this.tiles[y][x] = originalTile;
        this.pathfinding.updateGrid();
        
        return pathExists;
    }

    addTower(tower) {
        this.towers.push(tower);
        this.pathfinding.updateGrid();
    }

    removeTower(tower) {
        const index = this.towers.indexOf(tower);
        if (index !== -1) {
            this.towers.splice(index, 1);
            this.pathfinding.updateGrid();
        }
    }

    getTowerAt(x, y) {
        return this.towers.find(t => t.gridX === x && t.gridY === y);
    }

    recalculatePath() {
        this.pathfinding.updateGrid();
        return this.pathfinding.findPath(
            this.startPoint.x, this.startPoint.y,
            this.endPoint.x, this.endPoint.y
        );
    }

    getPath() {
        return this.currentPath;
    }

    getOriginalPath() {
        return this.originalPath;
    }

    getTileCenter(gridX, gridY) {
        return {
            x: gridX * this.tileSize + this.tileSize / 2,
            y: gridY * this.tileSize + this.tileSize / 2
        };
    }

    gridToPixel(gridX, gridY) {
        return {
            x: gridX * this.tileSize,
            y: gridY * this.tileSize
        };
    }

    pixelToGrid(pixelX, pixelY) {
        return {
            x: Math.floor(pixelX / this.tileSize),
            y: Math.floor(pixelY / this.tileSize)
        };
    }

    render(ctx) {
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.columns; x++) {
                const tile = this.tiles[y][x];
                const px = x * this.tileSize;
                const py = y * this.tileSize;
                
                let color;
                switch (tile) {
                    case TILE_TYPE.PATH:
                        color = (x + y) % 2 === 0 ? COLORS.PATH : COLORS.PATH_ALT;
                        break;
                    case TILE_TYPE.START:
                        color = COLORS.START;
                        break;
                    case TILE_TYPE.END:
                        color = COLORS.END;
                        break;
                    case TILE_TYPE.OBSTACLE:
                        color = COLORS.OBSTACLE;
                        break;
                    case TILE_TYPE.BUILDABLE:
                    case TILE_TYPE.GRASS:
                    default:
                        color = (x + y) % 2 === 0 ? COLORS.GRASS : COLORS.GRASS_ALT;
                        break;
                }
                
                ctx.fillStyle = color;
                ctx.fillRect(px, py, this.tileSize, this.tileSize);
                
                ctx.strokeStyle = COLORS.GRID;
                ctx.lineWidth = 1;
                ctx.strokeRect(px, py, this.tileSize, this.tileSize);
            }
        }
        
        if (this.startPoint) {
            const center = this.getTileCenter(this.startPoint.x, this.startPoint.y);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('S', center.x, center.y);
        }
        
        if (this.endPoint) {
            const center = this.getTileCenter(this.endPoint.x, this.endPoint.y);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('E', center.x, center.y);
        }
    }
}
