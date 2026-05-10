class PriorityQueue {
    constructor() {
        this.elements = [];
    }

    enqueue(element, priority) {
        this.elements.push({ element, priority });
        this.elements.sort((a, b) => a.priority - b.priority);
    }

    dequeue() {
        return this.elements.shift().element;
    }

    isEmpty() {
        return this.elements.length === 0;
    }
}

class Node {
    constructor(x, y, walkable = true) {
        this.x = x;
        this.y = y;
        this.walkable = walkable;
        this.g = 0;
        this.h = 0;
        this.f = 0;
        this.parent = null;
    }
}

class AStar {
    constructor(columns, rows, isWalkable) {
        this.columns = columns;
        this.rows = rows;
        this.isWalkable = isWalkable;
        this.grid = [];
        this.initGrid();
    }

    initGrid() {
        this.grid = [];
        for (let y = 0; y < this.rows; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.columns; x++) {
                const walkable = this.isWalkable ? this.isWalkable(x, y) : true;
                this.grid[y][x] = new Node(x, y, walkable);
            }
        }
    }

    updateGrid() {
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.columns; x++) {
                if (this.grid[y] && this.grid[y][x]) {
                    this.grid[y][x].walkable = this.isWalkable ? this.isWalkable(x, y) : true;
                }
            }
        }
    }

    heuristic(x1, y1, x2, y2) {
        const dx = Math.abs(x1 - x2);
        const dy = Math.abs(y1 - y2);
        if (dx > dy) {
            return 14 * dy + 10 * (dx - dy);
        }
        return 14 * dx + 10 * (dy - dx);
    }

    getNeighbors(node) {
        const neighbors = [];
        const { x, y } = node;
        const directions = [
            { dx: 0, dy: -1, cost: 10 },
            { dx: 0, dy: 1, cost: 10 },
            { dx: -1, dy: 0, cost: 10 },
            { dx: 1, dy: 0, cost: 10 },
        ];

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (this.isValidNode(nx, ny)) {
                const neighbor = this.grid[ny][nx];
                if (neighbor && neighbor.walkable) {
                    neighbors.push({ node: neighbor, cost: dir.cost });
                }
            }
        }
        return neighbors;
    }

    isValidNode(x, y) {
        return x >= 0 && x < this.columns && y >= 0 && y < this.rows;
    }

    findPath(startX, startY, endX, endY) {
        if (!this.isValidNode(startX, startY) || !this.isValidNode(endX, endY)) {
            return null;
        }

        const openSet = new PriorityQueue();
        const closedSet = new Set();
        const startNode = this.grid[startY][startX];
        const endNode = this.grid[endY][endX];

        if (!startNode.walkable || !endNode.walkable) {
            return null;
        }

        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.columns; x++) {
                if (this.grid[y][x]) {
                    this.grid[y][x].g = Infinity;
                    this.grid[y][x].f = Infinity;
                    this.grid[y][x].parent = null;
                }
            }
        }

        startNode.g = 0;
        startNode.h = this.heuristic(startX, startY, endX, endY);
        startNode.f = startNode.g + startNode.h;

        openSet.enqueue(startNode, startNode.f);

        while (!openSet.isEmpty()) {
            const current = openSet.dequeue();

            if (current.x === endX && current.y === endY) {
                return this.reconstructPath(current);
            }

            closedSet.add(`${current.x},${current.y}`);

            for (const { node: neighbor, cost } of this.getNeighbors(current)) {
                const key = `${neighbor.x},${neighbor.y}`;
                if (closedSet.has(key)) continue;

                const tentativeG = current.g + cost;

                if (tentativeG < neighbor.g) {
                    neighbor.parent = current;
                    neighbor.g = tentativeG;
                    neighbor.h = this.heuristic(neighbor.x, neighbor.y, endX, endY);
                    neighbor.f = neighbor.g + neighbor.h;
                    openSet.enqueue(neighbor, neighbor.f);
                }
            }
        }

        return null;
    }

    reconstructPath(endNode) {
        const path = [];
        let current = endNode;
        while (current) {
            path.unshift({ x: current.x, y: current.y });
            current = current.parent;
        }
        return path;
    }

    pathExists(startX, startY, endX, endY) {
        return this.findPath(startX, startY, endX, endY) !== null;
    }
}
