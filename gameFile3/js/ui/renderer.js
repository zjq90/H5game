import { BOARD_SIZE, PLAYER } from '../game/board.js';

export class Renderer {
    constructor(canvas, config = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = config.cellSize || 30;
        this.margin = config.margin || 15;
        this.lineColor = config.lineColor || '#8b4513';
        this.boardColor = config.boardColor || '#deb887';
        this.blackColor = config.blackColor || '#000000';
        this.whiteColor = config.whiteColor || '#ffffff';
        this.highlightColor = config.highlightColor || '#ffd700';
        
        this.animations = [];
        this.animating = false;
        
        this.resize();
    }

    resize() {
        const boardPixelSize = (BOARD_SIZE - 1) * this.cellSize + this.margin * 2;
        this.canvas.width = boardPixelSize;
        this.canvas.height = boardPixelSize;
    }

    setScale(scale) {
        const baseCellSize = 30;
        this.cellSize = Math.round(baseCellSize * scale);
        this.resize();
    }

    getCellSize() {
        return this.cellSize;
    }

    getPosition(x, y) {
        const rect = this.canvas.getBoundingClientRect();
        const relX = x - rect.left;
        const relY = y - rect.top;
        
        const col = Math.round((relX - this.margin) / this.cellSize);
        const row = Math.round((relY - this.margin) / this.cellSize);
        
        if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
            return null;
        }
        
        return { row, col };
    }

    getPixelPosition(row, col) {
        return {
            x: this.margin + col * this.cellSize,
            y: this.margin + row * this.cellSize
        };
    }

    drawBoard() {
        this.ctx.fillStyle = this.boardColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.strokeStyle = this.lineColor;
        this.ctx.lineWidth = 1;

        for (let i = 0; i < BOARD_SIZE; i++) {
            const startPos = this.getPixelPosition(0, i);
            const endPos = this.getPixelPosition(BOARD_SIZE - 1, i);

            this.ctx.beginPath();
            this.ctx.moveTo(startPos.x, startPos.y);
            this.ctx.lineTo(startPos.x, endPos.y);
            this.ctx.stroke();

            const hStartPos = this.getPixelPosition(i, 0);
            const hEndPos = this.getPixelPosition(i, BOARD_SIZE - 1);

            this.ctx.beginPath();
            this.ctx.moveTo(hStartPos.x, hStartPos.y);
            this.ctx.lineTo(hEndPos.x, hEndPos.y);
            this.ctx.stroke();
        }

        this.drawStarPoints();
    }

    drawStarPoints() {
        const points = [
            [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]
        ];

        this.ctx.fillStyle = this.lineColor;
        const radius = Math.max(3, this.cellSize / 10);

        for (const [row, col] of points) {
            const pos = this.getPixelPosition(row, col);
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawStone(row, col, player, animate = false) {
        const pos = this.getPixelPosition(row, col);
        const radius = this.cellSize / 2 - 2;

        if (animate) {
            this.addAnimation({
                type: 'stone',
                row,
                col,
                player,
                progress: 0,
                duration: 200,
                pos,
                radius
            });
            this.startAnimationLoop();
        } else {
            this.drawStoneAtPosition(pos, player, radius);
        }
    }

    drawStoneAtPosition(pos, player, radius, scale = 1) {
        const actualRadius = radius * scale;
        
        const gradient = this.ctx.createRadialGradient(
            pos.x - actualRadius / 3,
            pos.y - actualRadius / 3,
            0,
            pos.x,
            pos.y,
            actualRadius
        );

        if (player === PLAYER.BLACK) {
            gradient.addColorStop(0, '#555555');
            gradient.addColorStop(1, this.blackColor);
        } else {
            gradient.addColorStop(0, this.whiteColor);
            gradient.addColorStop(1, '#cccccc');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, actualRadius, 0, Math.PI * 2);
        this.ctx.fill();

        if (player === PLAYER.WHITE) {
            this.ctx.strokeStyle = '#999999';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }

    highlightLastMove(row, col) {
        const pos = this.getPixelPosition(row, col);
        const radius = this.cellSize / 6;

        this.ctx.fillStyle = this.highlightColor;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    highlightWinningLine(line) {
        if (!line || line.length < 2) return;

        this.ctx.strokeStyle = this.highlightColor;
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        const startPos = this.getPixelPosition(line[0].row, line[0].col);
        const endPos = this.getPixelPosition(line[line.length - 1].row, line[line.length - 1].col);

        this.ctx.beginPath();
        this.ctx.moveTo(startPos.x, startPos.y);
        this.ctx.lineTo(endPos.x, endPos.y);
        this.ctx.stroke();
    }

    render(board, gameState) {
        this.drawBoard();

        const history = board.getMoveHistory();
        for (let i = 0; i < history.length; i++) {
            const move = history[i];
            this.drawStone(move.row, move.col, move.player, false);
        }

        if (board.lastMove && !gameState.isGameOver()) {
            this.highlightLastMove(board.lastMove.row, board.lastMove.col);
        }

        if (gameState.winningLine) {
            this.highlightWinningLine(gameState.winningLine);
        }
    }

    addAnimation(anim) {
        this.animations.push(anim);
    }

    startAnimationLoop() {
        if (this.animating) return;
        this.animating = true;

        const animate = (timestamp) => {
            let hasActive = false;

            for (const anim of this.animations) {
                if (anim.progress < 1) {
                    hasActive = true;
                    anim.progress = Math.min(1, (performance.now() - (anim.startTime || timestamp)) / anim.duration);
                    if (!anim.startTime) anim.startTime = timestamp;
                }
            }

            if (hasActive) {
                requestAnimationFrame(animate);
            } else {
                this.animating = false;
                this.animations = [];
            }
        };

        requestAnimationFrame(animate);
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}
