class SokobanGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.currentLevel = 0;
        this.map = [];
        this.playerPos = { x: 0, y: 0 };
        this.moves = 0;
        this.pushes = 0;
        this.history = [];
        this.tileSize = 48;
        
        this.init();
    }

    init() {
        this.loadLevel(this.currentLevel);
        this.setupEventListeners();
        this.loadProgress();
        audioManager.startBackground();
    }

    loadLevel(levelIndex) {
        const level = LEVELS[levelIndex];
        this.map = level.map.map(row => row.split(''));
        this.moves = 0;
        this.pushes = 0;
        this.history = [];
        
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === TILE.PLAYER || this.map[y][x] === TILE.PLAYER_ON_TARGET) {
                    this.playerPos = { x, y };
                }
            }
        }
        
        this.updateUI();
        this.render();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('levelSelect').addEventListener('change', (e) => {
            this.currentLevel = parseInt(e.target.value);
            this.loadLevel(this.currentLevel);
        });
        
        document.getElementById('soundBtn').addEventListener('click', () => {
            const enabled = audioManager.toggle();
            document.getElementById('soundBtn').textContent = enabled ? '🔊 音效' : '🔇 静音';
        });
        
        document.getElementById('nextLevelBtn').addEventListener('click', () => {
            this.hideWinModal();
            if (this.currentLevel < LEVELS.length - 1) {
                this.currentLevel++;
                this.loadLevel(this.currentLevel);
            }
        });
        
        document.getElementById('replayBtn').addEventListener('click', () => {
            this.hideWinModal();
            this.reset();
        });
    }

    handleKeyPress(e) {
        let dx = 0, dy = 0;
        
        switch (e.key) {
            case 'ArrowUp':
                dy = -1;
                break;
            case 'ArrowDown':
                dy = 1;
                break;
            case 'ArrowLeft':
                dx = -1;
                break;
            case 'ArrowRight':
                dx = 1;
                break;
            default:
                return;
        }
        
        e.preventDefault();
        this.movePlayer(dx, dy);
    }

    movePlayer(dx, dy) {
        const newX = this.playerPos.x + dx;
        const newY = this.playerPos.y + dy;
        
        if (!this.isValidPosition(newX, newY)) return;
        
        const targetTile = this.map[newY][newX];
        
        if (targetTile === TILE.WALL) return;
        
        if (targetTile === TILE.BOX || targetTile === TILE.BOX_ON_TARGET) {
            const boxNewX = newX + dx;
            const boxNewY = newY + dy;
            
            if (!this.isValidPosition(boxNewX, boxNewY)) return;
            
            const boxTargetTile = this.map[boxNewY][boxNewX];
            if (boxTargetTile === TILE.WALL || 
                boxTargetTile === TILE.BOX || 
                boxTargetTile === TILE.BOX_ON_TARGET) {
                return;
            }
            
            this.saveState();
            
            this.map[boxNewY][boxNewX] = boxTargetTile === TILE.TARGET ? TILE.BOX_ON_TARGET : TILE.BOX;
            this.map[newY][newX] = targetTile === TILE.BOX_ON_TARGET ? TILE.TARGET : TILE.EMPTY;
            
            this.pushes++;
            audioManager.playPush();
        } else {
            this.saveState();
            audioManager.playMove();
        }
        
        const currentTile = this.map[this.playerPos.y][this.playerPos.x];
        this.map[this.playerPos.y][this.playerPos.x] = 
            currentTile === TILE.PLAYER_ON_TARGET ? TILE.TARGET : TILE.EMPTY;
        
        this.map[newY][newX] = 
            this.map[newY][newX] === TILE.TARGET ? TILE.PLAYER_ON_TARGET : TILE.PLAYER;
        
        this.playerPos = { x: newX, y: newY };
        this.moves++;
        
        this.updateUI();
        this.render();
        this.saveProgress();
        
        if (this.checkWin()) {
            setTimeout(() => this.showWinModal(), 300);
        }
    }

    isValidPosition(x, y) {
        return y >= 0 && y < this.map.length && x >= 0 && x < this.map[y].length;
    }

    saveState() {
        this.history.push({
            map: this.map.map(row => [...row]),
            playerPos: { ...this.playerPos },
            moves: this.moves,
            pushes: this.pushes
        });
    }

    undo() {
        if (this.history.length === 0) return;
        
        const prevState = this.history.pop();
        this.map = prevState.map;
        this.playerPos = prevState.playerPos;
        this.moves = prevState.moves;
        this.pushes = prevState.pushes;
        
        audioManager.playUndo();
        this.updateUI();
        this.render();
        this.saveProgress();
    }

    reset() {
        audioManager.playReset();
        this.loadLevel(this.currentLevel);
        this.saveProgress();
    }

    checkWin() {
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === TILE.BOX) {
                    return false;
                }
            }
        }
        
        audioManager.playWin();
        return true;
    }

    showWinModal() {
        document.getElementById('winStats').textContent = 
            `步数: ${this.moves} | 推箱: ${this.pushes}`;
        document.getElementById('winModal').classList.add('show');
        
        if (this.currentLevel < LEVELS.length - 1) {
            document.getElementById('nextLevelBtn').style.display = 'inline-block';
        } else {
            document.getElementById('nextLevelBtn').style.display = 'none';
        }
    }

    hideWinModal() {
        document.getElementById('winModal').classList.remove('show');
    }

    updateUI() {
        document.getElementById('level-display').textContent = `关卡: ${this.currentLevel + 1}`;
        document.getElementById('moves-display').textContent = `步数: ${this.moves}`;
        document.getElementById('pushes-display').textContent = `推箱: ${this.pushes}`;
        document.getElementById('levelSelect').value = this.currentLevel;
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const offsetX = (this.canvas.width - this.map[0].length * this.tileSize) / 2;
        const offsetY = (this.canvas.height - this.map.length * this.tileSize) / 2;
        
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                const tile = this.map[y][x];
                const px = offsetX + x * this.tileSize;
                const py = offsetY + y * this.tileSize;
                
                this.drawTile(ctx, tile, px, py);
            }
        }
    }

    drawTile(ctx, tile, x, y) {
        const size = this.tileSize;
        const padding = 2;
        
        ctx.fillStyle = '#f7fafc';
        ctx.fillRect(x, y, size, size);
        
        switch (tile) {
            case TILE.WALL:
                ctx.fillStyle = '#4a5568';
                ctx.fillRect(x + padding, y + padding, size - padding * 2, size - padding * 2);
                ctx.fillStyle = '#2d3748';
                ctx.fillRect(x + padding, y + padding, size - padding * 2, 4);
                ctx.fillRect(x + padding, y + size - padding - 4, size - padding * 2, 4);
                break;
                
            case TILE.TARGET:
                ctx.fillStyle = '#f6e05e';
                ctx.beginPath();
                ctx.arc(x + size / 2, y + size / 2, size / 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#d69e2e';
                ctx.lineWidth = 3;
                ctx.stroke();
                break;
                
            case TILE.BOX:
                ctx.fillStyle = '#ed8936';
                ctx.fillRect(x + padding + 4, y + padding + 4, size - padding * 2 - 8, size - padding * 2 - 8);
                ctx.strokeStyle = '#c05621';
                ctx.lineWidth = 3;
                ctx.strokeRect(x + padding + 4, y + padding + 4, size - padding * 2 - 8, size - padding * 2 - 8);
                ctx.beginPath();
                ctx.moveTo(x + size / 2, y + padding + 8);
                ctx.lineTo(x + size / 2, y + size - padding - 8);
                ctx.moveTo(x + padding + 8, y + size / 2);
                ctx.lineTo(x + size - padding - 8, y + size / 2);
                ctx.stroke();
                break;
                
            case TILE.BOX_ON_TARGET:
                ctx.fillStyle = '#48bb78';
                ctx.fillRect(x + padding + 4, y + padding + 4, size - padding * 2 - 8, size - padding * 2 - 8);
                ctx.strokeStyle = '#276749';
                ctx.lineWidth = 3;
                ctx.strokeRect(x + padding + 4, y + padding + 4, size - padding * 2 - 8, size - padding * 2 - 8);
                ctx.fillStyle = 'white';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('✓', x + size / 2, y + size / 2);
                break;
                
            case TILE.PLAYER:
            case TILE.PLAYER_ON_TARGET:
                if (tile === TILE.PLAYER_ON_TARGET) {
                    ctx.fillStyle = '#f6e05e';
                    ctx.beginPath();
                    ctx.arc(x + size / 2, y + size / 2, size / 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                ctx.fillStyle = '#667eea';
                ctx.beginPath();
                ctx.arc(x + size / 2, y + size / 2 - 5, size / 3 - 2, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#fbd38d';
                ctx.beginPath();
                ctx.arc(x + size / 2, y + size / 2 - 8, size / 4, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#2d3748';
                ctx.beginPath();
                ctx.arc(x + size / 2 - 5, y + size / 2 - 10, 3, 0, Math.PI * 2);
                ctx.arc(x + size / 2 + 5, y + size / 2 - 10, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    }

    saveProgress() {
        const progress = {
            currentLevel: this.currentLevel,
            moves: this.moves,
            pushes: this.pushes
        };
        localStorage.setItem('sokoban_progress', JSON.stringify(progress));
    }

    loadProgress() {
        const saved = localStorage.getItem('sokoban_progress');
        if (saved) {
            const progress = JSON.parse(saved);
            this.currentLevel = progress.currentLevel || 0;
            this.loadLevel(this.currentLevel);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SokobanGame();
});