const MazeGenerator = {
    generate(complexity = 0.7, theme = 'FOREST') {
        const width = GameConfig.MAP_WIDTH;
        const height = GameConfig.MAP_HEIGHT;
        
        let maze = this.createEmptyMaze(width, height);
        maze = this.addOuterWalls(maze);
        maze = this.generateMazeStructure(maze, complexity);
        maze = this.ensureConnectivity(maze);
        maze = this.addSpecialRooms(maze);
        
        return {
            tiles: maze,
            width: width,
            height: height,
            theme: theme,
            playerStart: this.findPlayerStart(maze),
            enemyStarts: this.findEnemyStarts(maze),
            dotPositions: this.calculateDotPositions(maze)
        };
    },
    
    createEmptyMaze(width, height) {
        const maze = [];
        for (let y = 0; y < height; y++) {
            maze[y] = [];
            for (let x = 0; x < width; x++) {
                maze[y][x] = 0;
            }
        }
        return maze;
    },
    
    addOuterWalls(maze) {
        const height = maze.length;
        const width = maze[0].length;
        
        for (let x = 0; x < width; x++) {
            maze[0][x] = 1;
            maze[height - 1][x] = 1;
        }
        for (let y = 0; y < height; y++) {
            maze[y][0] = 1;
            maze[y][width - 1] = 1;
        }
        return maze;
    },
    
    generateMazeStructure(maze, complexity) {
        const height = maze.length;
        const width = maze[0].length;
        
        const wallCount = Math.floor(width * height * complexity * 0.3);
        
        for (let i = 0; i < wallCount; i++) {
            const isHorizontal = Math.random() > 0.5;
            const length = Math.floor(Math.random() * 6) + 3;
            const startX = Math.floor(Math.random() * (width - length - 2)) + 1;
            const startY = Math.floor(Math.random() * (height - 2)) + 1;
            
            if (isHorizontal) {
                for (let x = startX; x < Math.min(startX + length, width - 1); x++) {
                    if (maze[startY][x] === 0 && this.isValidWallPlacement(maze, x, startY)) {
                        maze[startY][x] = 1;
                    }
                }
            } else {
                const startXVer = Math.floor(Math.random() * (width - 2)) + 1;
                const startYVer = Math.floor(Math.random() * (height - length - 2)) + 1;
                for (let y = startYVer; y < Math.min(startYVer + length, height - 1); y++) {
                    if (maze[y][startXVer] === 0 && this.isValidWallPlacement(maze, startXVer, y)) {
                        maze[y][startXVer] = 1;
                    }
                }
            }
        }
        
        return maze;
    },
    
    isValidWallPlacement(maze, x, y) {
        const directions = [
            [0, -1], [0, 1], [-1, 0], [1, 0]
        ];
        
        let openCount = 0;
        for (const [dx, dy] of directions) {
            const nx = x + dx;
            const ny = y + dy;
            if (ny >= 0 && ny < maze.length && nx >= 0 && nx < maze[0].length) {
                if (maze[ny][nx] === 0) {
                    openCount++;
                }
            }
        }
        
        return openCount >= 2;
    },
    
    ensureConnectivity(maze) {
        const height = maze.length;
        const width = maze[0].length;
        
        const visited = Array(height).fill(null).map(() => Array(width).fill(false));
        const queue = [];
        
        let startX = -1, startY = -1;
        for (let y = 1; y < height - 1 && startX === -1; y++) {
            for (let x = 1; x < width - 1 && startX === -1; x++) {
                if (maze[y][x] === 0) {
                    startX = x;
                    startY = y;
                }
            }
        }
        
        if (startX === -1) return maze;
        
        queue.push([startX, startY]);
        visited[startY][startX] = true;
        
        while (queue.length > 0) {
            const [x, y] = queue.shift();
            const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
            
            for (const [dx, dy] of directions) {
                const nx = x + dx;
                const ny = y + dy;
                
                if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1 && 
                    !visited[ny][nx] && maze[ny][nx] === 0) {
                    visited[ny][nx] = true;
                    queue.push([nx, ny]);
                }
            }
        }
        
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                if (maze[y][x] === 0 && !visited[y][x]) {
                    const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
                    for (const [dx, dy] of directions) {
                        const nx = x + dx;
                        const ny = y + dy;
                        if (ny >= 0 && ny < height && nx >= 0 && nx < width && maze[ny][nx] === 1) {
                            maze[ny][nx] = 0;
                            break;
                        }
                    }
                }
            }
        }
        
        return maze;
    },
    
    addSpecialRooms(maze) {
        const height = maze.length;
        const width = maze[0].length;
        
        const centerX = Math.floor(width / 2);
        const centerY = Math.floor(height / 2);
        
        for (let y = centerY - 1; y <= centerY + 1; y++) {
            for (let x = centerX - 2; x <= centerX + 2; x++) {
                if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
                    maze[y][x] = 0;
                }
            }
        }
        
        maze[centerY][centerX - 3] = 1;
        maze[centerY][centerX + 3] = 1;
        
        return maze;
    },
    
    findPlayerStart(maze) {
        const height = maze.length;
        const width = maze[0].length;
        
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width / 2; x++) {
                if (maze[y][x] === 0 && this.isOpenArea(maze, x, y)) {
                    return { x: x, y: y };
                }
            }
        }
        
        return { x: 1, y: 1 };
    },
    
    findEnemyStarts(maze) {
        const height = maze.length;
        const width = maze[0].length;
        const starts = [];
        
        const centerX = Math.floor(width / 2);
        const centerY = Math.floor(height / 2);
        
        const positions = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX + 1, y: centerY },
            { x: centerX, y: centerY - 1 },
            { x: centerX, y: centerY + 1 }
        ];
        
        for (const pos of positions) {
            if (pos.y > 0 && pos.y < height - 1 && pos.x > 0 && pos.x < width - 1) {
                if (maze[pos.y][pos.x] === 0) {
                    starts.push(pos);
                }
            }
        }
        
        return starts;
    },
    
    calculateDotPositions(maze) {
        const positions = [];
        const height = maze.length;
        const width = maze[0].length;
        
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                if (maze[y][x] === 0) {
                    const isLargeDot = Math.random() < 0.03;
                    positions.push({
                        x: x,
                        y: y,
                        isLarge: isLargeDot,
                        collected: false
                    });
                }
            }
        }
        
        return positions;
    },
    
    isOpenArea(maze, x, y) {
        const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
        let count = 0;
        
        for (const [dx, dy] of directions) {
            const nx = x + dx;
            const ny = y + dy;
            if (ny >= 0 && ny < maze.length && nx >= 0 && nx < maze[0].length) {
                if (maze[ny][nx] === 0) {
                    count++;
                }
            }
        }
        
        return count >= 2;
    },
    
    getAvailableDirections(maze, x, y) {
        const directions = [];
        const dirs = [
            { dx: 0, dy: -1, name: 'up' },
            { dx: 0, dy: 1, name: 'down' },
            { dx: -1, dy: 0, name: 'left' },
            { dx: 1, dy: 0, name: 'right' }
        ];
        
        for (const dir of dirs) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (ny >= 0 && ny < maze.length && nx >= 0 && nx < maze[0].length) {
                if (maze[ny][nx] === 0) {
                    directions.push(dir);
                }
            }
        }
        
        return directions;
    },
    
    isWalkable(maze, x, y) {
        const tileX = Math.floor(x);
        const tileY = Math.floor(y);
        
        if (tileY < 0 || tileY >= maze.length || tileX < 0 || tileX >= maze[0].length) {
            return false;
        }
        
        return maze[tileY][tileX] === 0;
    }
};