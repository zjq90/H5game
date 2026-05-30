import { GameConfig } from '../config/GameConfig.js';
import { Utils } from '../utils/Utils.js';
import { Bubble } from '../objects/Bubble.js';
import { soundManager } from '../utils/SoundManager.js';

export class BubbleGrid {
    constructor(scene, offsetX = 0, offsetY = 50, isPlayer2 = false) {
        this.scene = scene;
        this.initialOffsetX = offsetX;
        this.initialOffsetY = offsetY;
        this.offsetX = offsetX;
        this.offsetY = offsetY;
        this.radius = GameConfig.BUBBLE_RADIUS;
        this.grid = {};
        this.bubbles = [];
        this.cols = GameConfig.GRID_COLS;
        this.rows = GameConfig.GRID_ROWS;
        this.availableColors = [];
        this.pressInterval = 5000;
        this.lastPressTime = 0;
        this.isPressing = false;
        this.pressAnim = 0;
        this.warningTriggered = false;
        this.gameOverTriggered = false;
        this.isPlayer2 = isPlayer2;
    }

    init(levelConfig) {
        this.grid = {};
        this.bubbles = [];
        this.offsetX = this.initialOffsetX;
        this.offsetY = this.initialOffsetY;
        this.availableColors = levelConfig.colors;
        this.pressInterval = levelConfig.pressInterval;
        this.lastPressTime = Date.now();
        this.warningTriggered = false;
        this.gameOverTriggered = false;

        for (let row = 0; row < levelConfig.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (Math.random() < 0.7) {
                    const colorKey = Utils.randomChoice(this.availableColors);
                    this.addBubble(col, row, colorKey);
                }
            }
        }

        if (levelConfig.specialBubbles && levelConfig.specialBubbles.length > 0) {
            levelConfig.specialBubbles.forEach(special => {
                if (special.col < this.cols && special.row < this.rows) {
                    this.addSpecialBubble(special.col, special.row, special.color, special.type);
                }
            });
        }
    }

    addBubble(col, row, colorKey) {
        const pos = Utils.gridToPixel(col, row, this.radius, this.offsetX, this.offsetY);
        const bubble = new Bubble(this.scene, pos.x, pos.y, colorKey, this.radius);
        bubble.setGridPosition(col, row);
        this.grid[`${col},${row}`] = bubble;
        this.bubbles.push(bubble);
        return bubble;
    }

    addSpecialBubble(col, row, colorKey, specialType) {
        const bubble = this.addBubble(col, row, colorKey);
        bubble.setSpecial(specialType);
        return bubble;
    }

    getBubble(col, row) {
        return this.grid[`${col},${row}`];
    }

    removeBubble(col, row) {
        const key = `${col},${row}`;
        const bubble = this.grid[key];
        if (bubble) {
            delete this.grid[key];
            const index = this.bubbles.indexOf(bubble);
            if (index > -1) {
                this.bubbles.splice(index, 1);
            }
        }
        return bubble;
    }

    findAttachPosition(bubble) {
        let bestCol = -1;
        let bestRow = -1;
        let bestDist = Infinity;

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const pos = Utils.gridToPixel(col, row, this.radius, this.offsetX, this.offsetY);
                const dist = Utils.distance(bubble.x, bubble.y, pos.x, pos.y);
                
                if (dist < this.radius * 2 && dist < bestDist) {
                    if (!this.getBubble(col, row)) {
                        const neighbors = Utils.getNeighbors(col, row);
                        const hasAttachedNeighbor = neighbors.some(n => {
                            const neighborBubble = this.getBubble(n.col, n.row);
                            return neighborBubble && neighborBubble.attached;
                        });
                        
                        if (hasAttachedNeighbor || row === 0) {
                            bestDist = dist;
                            bestCol = col;
                            bestRow = row;
                        }
                    }
                }
            }
        }

        if (bestCol === -1 || bestRow === -1) {
            const gridPos = Utils.pixelToGrid(bubble.x, bubble.y, this.radius, this.offsetX, this.offsetY);
            bestCol = Utils.clamp(gridPos.col, 0, this.cols - 1);
            bestRow = Utils.clamp(gridPos.row, 0, this.rows - 1);
            
            while (this.getBubble(bestCol, bestRow) && bestRow < this.rows - 1) {
                bestRow++;
            }
        }

        return { col: bestCol, row: bestRow };
    }

    attachBubble(bubble) {
        const { col, row } = this.findAttachPosition(bubble);
        
        if (col < 0 || col >= this.cols || row < 0) {
            return null;
        }

        const pos = Utils.gridToPixel(col, row, this.radius, this.offsetX, this.offsetY);
        bubble.x = pos.x;
        bubble.y = pos.y;
        bubble.setGridPosition(col, row);
        this.grid[`${col},${row}`] = bubble;
        this.bubbles.push(bubble);

        this.checkMatches(col, row, bubble.colorKey);

        this.checkWarningLine();

        return { col, row };
    }

    checkMatches(startCol, startRow, colorKey) {
        const matches = this.findConnected(startCol, startRow, colorKey);
        
        if (matches.length >= GameConfig.MIN_MATCH) {
            this.processMatches(matches);
            return matches;
        }
        
        return [];
    }

    findConnected(startCol, startRow, colorKey) {
        const visited = new Set();
        const connected = [];
        const queue = [{ col: startCol, row: startRow }];

        while (queue.length > 0) {
            const { col, row } = queue.shift();
            const key = `${col},${row}`;
            
            if (visited.has(key)) continue;
            visited.add(key);

            const bubble = this.getBubble(col, row);
            if (!bubble || bubble.colorKey !== colorKey) continue;

            connected.push({ col, row, bubble });

            const neighbors = Utils.getNeighbors(col, row);
            neighbors.forEach(n => {
                const nKey = `${n.col},${n.row}`;
                if (!visited.has(nKey) && n.col >= 0 && n.col < this.cols && n.row >= 0) {
                    queue.push(n);
                }
            });
        }

        return connected;
    }

    processMatches(matches) {
        const chainLength = matches.length;
        soundManager.playMatch(chainLength);

        matches.forEach(match => {
            const bubble = match.bubble;
            if (bubble) {
                if (bubble.isSpecial) {
                    this.handleSpecialBubble(bubble);
                }
                bubble.pop();
                this.removeBubble(match.col, match.row);
            }
        });

        const score = chainLength * GameConfig.SCORE_PER_BUBBLE;
        let centerX = 0;
        let centerY = 0;
        matches.forEach(match => {
            centerX += match.bubble.x;
            centerY += match.bubble.y;
        });
        centerX /= matches.length;
        centerY /= matches.length;

        this.scene.onBubblesPopped(chainLength, score, centerX, centerY);

        this.checkFloatingBubbles();

        if (chainLength > 3 && Math.random() < GameConfig.POWERUP_CHANCE) {
            this.scene.spawnPowerup(centerX, centerY);
        }
    }

    handleSpecialBubble(bubble) {
        if (!bubble.isSpecial) return;

        switch (bubble.specialType) {
            case 'bomb':
                this.explodeBomb(bubble.gridCol, bubble.gridRow);
                break;
            case 'lightning':
                this.clearRow(bubble.gridRow);
                break;
            case 'crown':
                this.scene.onCrownPopped();
                break;
            case 'mystery':
                this.activateMystery(bubble.gridCol, bubble.gridRow);
                break;
        }
    }

    explodeBomb(col, row, radius = 2) {
        const affected = [];
        for (let r = -radius; r <= radius; r++) {
            for (let c = -radius; c <= radius; c++) {
                const targetCol = col + c;
                const targetRow = row + r;
                if (targetCol >= 0 && targetCol < this.cols && targetRow >= 0) {
                    const bubble = this.getBubble(targetCol, targetRow);
                    if (bubble && !bubble.isPopping) {
                        affected.push({ col: targetCol, row: targetRow, bubble });
                    }
                }
            }
        }

        affected.forEach(a => {
            a.bubble.pop();
            this.removeBubble(a.col, a.row);
        });

        soundManager.playPowerup();
    }

    clearRow(row) {
        for (let col = 0; col < this.cols; col++) {
            const bubble = this.getBubble(col, row);
            if (bubble && !bubble.isPopping) {
                bubble.pop();
                this.removeBubble(col, row);
            }
        }
        soundManager.playPowerup();
    }

    activateMystery(col, row) {
        const effects = ['bomb', 'lightning', 'clear_color'];
        const effect = Utils.randomChoice(effects);

        switch (effect) {
            case 'bomb':
                this.explodeBomb(col, row, 3);
                break;
            case 'lightning':
                this.clearRow(row);
                break;
            case 'clear_color':
                const colors = [...new Set(this.bubbles.filter(b => b.attached).map(b => b.colorKey))];
                if (colors.length > 0) {
                    const targetColor = Utils.randomChoice(colors);
                    this.clearColor(targetColor);
                }
                break;
        }
    }

    clearColor(colorKey) {
        const toRemove = this.bubbles.filter(b => 
            b.attached && b.colorKey === colorKey && !b.isPopping
        );
        
        toRemove.forEach(bubble => {
            bubble.pop();
            this.removeBubble(bubble.gridCol, bubble.gridRow);
        });

        soundManager.playPowerup();
    }

    checkFloatingBubbles() {
        const rootVisited = new Set();
        const queue = [];

        if (this.isPlayer2) {
            const maxRow = this.rows - 1;
            for (let col = 0; col < this.cols; col++) {
                const bubble = this.getBubble(col, maxRow);
                if (bubble && bubble.attached) {
                    queue.push({ col, row: maxRow });
                    rootVisited.add(`${col},${maxRow}`);
                }
            }
        } else {
            for (let col = 0; col < this.cols; col++) {
                const bubble = this.getBubble(col, 0);
                if (bubble && bubble.attached) {
                    queue.push({ col, row: 0 });
                    rootVisited.add(`${col},0`);
                }
            }
        }

        while (queue.length > 0) {
            const { col, row } = queue.shift();
            const neighbors = Utils.getNeighbors(col, row);
            
            neighbors.forEach(n => {
                const key = `${n.col},${n.row}`;
                if (!rootVisited.has(key) && n.col >= 0 && n.col < this.cols && n.row >= 0 && n.row < this.rows) {
                    const bubble = this.getBubble(n.col, n.row);
                    if (bubble && bubble.attached) {
                        rootVisited.add(key);
                        queue.push(n);
                    }
                }
            });
        }

        const floating = [];
        this.bubbles.forEach(bubble => {
            if (bubble.attached && !bubble.isPopping) {
                const key = `${bubble.gridCol},${bubble.gridRow}`;
                if (!rootVisited.has(key)) {
                    floating.push(bubble);
                }
            }
        });

        if (floating.length > 0) {
            soundManager.playDrop();
            floating.forEach(bubble => {
                bubble.drop();
                this.removeBubble(bubble.gridCol, bubble.gridRow);
            });

            const dropScore = floating.length * GameConfig.SCORE_PER_BUBBLE * 2;
            this.scene.onBubblesDropped(floating.length, dropScore);
        }
    }

    pressDown() {
        if (this.gameOverTriggered) return;
        
        const now = Date.now();
        if (now - this.lastPressTime < this.pressInterval) return;

        this.lastPressTime = now;
        this.pressAnim = 500;

        if (this.isPlayer2) {
            this.offsetY -= this.radius * Math.sqrt(3);
        } else {
            this.offsetY += this.radius * Math.sqrt(3);
        }

        this.bubbles.forEach(bubble => {
            if (bubble.attached) {
                if (this.isPlayer2) {
                    bubble.gridRow--;
                } else {
                    bubble.gridRow++;
                }
                const pos = Utils.gridToPixel(bubble.gridCol, bubble.gridRow, this.radius, this.offsetX, this.offsetY);
                bubble.y = pos.y;
                bubble.shake(300);
            }
        });

        if (this.isPlayer2) {
            for (let row = 0; row < this.rows; row++) {
                for (let col = 0; col < this.cols; col++) {
                    const bubble = this.getBubble(col, row);
                    if (bubble) {
                        this.grid[`${col},${row - 1}`] = bubble;
                        delete this.grid[`${col},${row}`];
                    }
                }
            }
        } else {
            for (let row = this.rows - 1; row >= 0; row--) {
                for (let col = 0; col < this.cols; col++) {
                    const bubble = this.getBubble(col, row);
                    if (bubble) {
                        this.grid[`${col},${row + 1}`] = bubble;
                        delete this.grid[`${col},${row}`];
                    }
                }
            }
        }

        for (let col = 0; col < this.cols; col++) {
            if (Math.random() < 0.6) {
                const colorKey = Utils.randomChoice(this.availableColors);
                const newRow = this.isPlayer2 ? this.rows - 1 : 0;
                this.addBubble(col, newRow, colorKey);
            }
        }

        soundManager.playWarning();
        this.checkWarningLine();
    }

    checkWarningLine() {
        if (this.gameOverTriggered) return false;

        const warningY = this.isPlayer2 ? 
            (GameConfig.CANVAS_HEIGHT - GameConfig.WARNING_LINE_Y) : 
            GameConfig.WARNING_LINE_Y;
        
        let hasWarning = false;
        let gameOver = false;

        this.bubbles.forEach(bubble => {
            if (bubble.attached) {
                if (this.isPlayer2) {
                    if (bubble.y - this.radius <= warningY) {
                        hasWarning = true;
                        gameOver = true;
                    }
                } else {
                    if (bubble.y + this.radius >= warningY) {
                        hasWarning = true;
                        gameOver = true;
                    }
                }
            }
        });

        if (hasWarning && !this.warningTriggered) {
            this.warningTriggered = true;
            this.scene.onWarning();
        }

        if (gameOver) {
            this.gameOverTriggered = true;
            this.scene.onGameOver(this.isPlayer2 ? 2 : 1);
        }

        return hasWarning;
    }

    update(deltaTime) {
        this.pressDown();

        if (this.pressAnim > 0) {
            this.pressAnim -= deltaTime;
        }

        this.bubbles.forEach(bubble => {
            bubble.update(deltaTime);
        });

        this.bubbles = this.bubbles.filter(b => b.active);
    }

    render(ctx) {
        this.bubbles.forEach(bubble => {
            bubble.render(ctx);
        });

        this.bubbles.forEach(bubble => {
            bubble.renderParticles(ctx);
        });

        if (this.pressAnim > 0) {
            ctx.save();
            ctx.globalAlpha = this.pressAnim / 500 * 0.3;
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
            ctx.restore();
        }
    }

    checkCollision(bubble) {
        for (const attached of this.bubbles) {
            if (attached.attached && !attached.isPopping && !attached.isDropping) {
                if (bubble.collidesWith(attached)) {
                    return attached;
                }
            }
        }
        return null;
    }

    getBubbleCount() {
        return this.bubbles.filter(b => b.attached).length;
    }

    isEmpty() {
        return this.getBubbleCount() === 0;
    }

    addRow(rowData) {
        this.offsetY -= this.radius * Math.sqrt(3);
        
        this.bubbles.forEach(bubble => {
            if (bubble.attached) {
                bubble.gridRow++;
                const pos = Utils.gridToPixel(bubble.gridCol, bubble.gridRow, this.radius, this.offsetX, this.offsetY);
                bubble.y = pos.y;
            }
        });

        for (let row = this.rows - 1; row >= 0; row--) {
            for (let col = 0; col < this.cols; col++) {
                const bubble = this.getBubble(col, row);
                if (bubble) {
                    this.grid[`${col},${row + 1}`] = bubble;
                    delete this.grid[`${col},${row}`];
                }
            }
        }

        rowData.forEach((colorKey, col) => {
            if (colorKey) {
                this.addBubble(col, 0, colorKey);
            }
        });

        this.checkWarningLine();
    }

    removeRandomBubbles(count) {
        const attached = this.bubbles.filter(b => b.attached && !bubble.isPopping);
        const toRemove = Utils.shuffleArray(attached).slice(0, count);
        
        toRemove.forEach(bubble => {
            bubble.pop();
            this.removeBubble(bubble.gridCol, bubble.gridRow);
        });

        this.checkFloatingBubbles();
        return toRemove.length;
    }

    getBottomRow() {
        let maxRow = -1;
        this.bubbles.forEach(bubble => {
            if (bubble.attached && bubble.gridRow > maxRow) {
                maxRow = bubble.gridRow;
            }
        });
        return maxRow;
    }
}

export default BubbleGrid;
