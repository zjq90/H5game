class Game {
    constructor(canvas, audio) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.audio = audio;
        
        this.map = null;
        this.waveManager = null;
        this.enemies = [];
        
        this.gold = CONFIG.INITIAL_GOLD;
        this.lives = CONFIG.INITIAL_LIVES;
        this.score = 0;
        this.enemiesKilled = 0;
        
        this.selectedTowerType = null;
        this.selectedTower = null;
        this.hoveredTile = null;
        
        this.paused = false;
        this.gameOver = false;
        this.victory = false;
        
        this.animationId = null;
        this.lastTime = 0;
        
        this.init();
    }

    init() {
        this.canvas.width = CONFIG.MAP_COLS * CONFIG.TILE_SIZE;
        this.canvas.height = CONFIG.MAP_ROWS * CONFIG.TILE_SIZE;
        
        this.map = new GameMap(CONFIG.MAP_COLS, CONFIG.MAP_ROWS, CONFIG.TILE_SIZE);
        this.waveManager = new WaveManager(this);
        
        this.bindEvents();
    }

    bindEvents() {
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.onClick(e));
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.cancelPlacement();
        });
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    onMouseMove(e) {
        const pos = this.getMousePos(e);
        const grid = this.map.pixelToGrid(pos.x, pos.y);
        this.hoveredTile = grid;
    }

    onClick(e) {
        if (this.gameOver) return;

        const pos = this.getMousePos(e);
        const grid = this.map.pixelToGrid(pos.x, pos.y);

        if (this.selectedTowerType) {
            this.tryPlaceTower(grid.x, grid.y);
        } else {
            const tower = this.map.getTowerAt(grid.x, grid.y);
            if (tower) {
                this.selectTower(tower);
            } else {
                this.deselectTower();
            }
        }
    }

    selectTowerType(type) {
        this.selectedTowerType = type;
        this.deselectTower();
    }

    cancelPlacement() {
        this.selectedTowerType = null;
        this.deselectTower();
    }

    selectTower(tower) {
        this.selectedTower = tower;
        this.selectedTowerType = null;
        this.audio.playSound('select');
    }

    deselectTower() {
        this.selectedTower = null;
    }

    tryPlaceTower(gridX, gridY) {
        if (!this.selectedTowerType) return false;

        const towerType = TOWER_TYPES[this.selectedTowerType];
        if (!towerType) return false;

        if (this.gold < towerType.cost) {
            this.audio.playSound('error');
            return false;
        }

        if (!this.map.canPlaceTowerWithoutBlocking(gridX, gridY)) {
            this.audio.playSound('error');
            return false;
        }

        const tower = new Tower(this.selectedTowerType, gridX, gridY, this.map);
        this.map.addTower(tower);
        this.gold -= towerType.cost;
        this.audio.playSound('build');

        return true;
    }

    upgradeSelectedTower() {
        if (!this.selectedTower) return false;
        if (!this.selectedTower.canUpgrade()) return false;

        const stats = this.selectedTower.getStats();
        if (this.gold < stats.upgradeCost) {
            this.audio.playSound('error');
            return false;
        }

        this.gold -= stats.upgradeCost;
        this.selectedTower.upgrade();
        this.audio.playSound('upgrade');
        
        return true;
    }

    sellSelectedTower() {
        if (!this.selectedTower) return false;

        const stats = this.selectedTower.getStats();
        this.gold += stats.sellValue;
        this.map.removeTower(this.selectedTower);
        this.deselectTower();
        this.audio.playSound('sell');

        return true;
    }

    addGold(amount) {
        this.gold += amount;
    }

    onEnemyKilled(enemy) {
        this.gold += enemy.reward;
        this.score += enemy.reward;
        this.enemiesKilled++;
        this.audio.playSound('kill');
        
        const index = this.enemies.indexOf(enemy);
        if (index !== -1) {
            this.enemies.splice(index, 1);
        }
    }

    onEnemyReachEnd(enemy) {
        this.lives--;
        this.audio.playSound('damage');
        
        const index = this.enemies.indexOf(enemy);
        if (index !== -1) {
            this.enemies.splice(index, 1);
        }

        if (this.lives <= 0) {
            this.endGame(false);
        }
    }

    onWaveComplete() {
        if (this.waveManager.isComplete()) {
            this.endGame(true);
        }
    }

    startNextWave() {
        if (this.waveManager.startWave()) {
            this.audio.playSound('waveStart');
        }
    }

    togglePause() {
        this.paused = !this.paused;
    }

    endGame(victory) {
        this.gameOver = true;
        this.victory = victory;
        if (victory) {
            this.audio.playSound('victory');
        } else {
            this.audio.playSound('defeat');
        }
    }

    restart() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        this.waveManager.reset();
        this.enemies = [];
        this.gold = CONFIG.INITIAL_GOLD;
        this.lives = CONFIG.INITIAL_LIVES;
        this.score = 0;
        this.enemiesKilled = 0;
        this.selectedTowerType = null;
        this.selectedTower = null;
        this.paused = false;
        this.gameOver = false;
        this.victory = false;

        this.map = new GameMap(CONFIG.MAP_COLS, CONFIG.MAP_ROWS, CONFIG.TILE_SIZE);

        this.start();
    }

    update(currentTime) {
        if (this.paused || this.gameOver) return;

        this.waveManager.update(this.enemies);

        const currentTimeMs = Date.now();
        
        this.enemies.forEach(enemy => {
            enemy.update(currentTimeMs, this);
        });

        this.map.towers.forEach(tower => {
            tower.update(currentTimeMs, this.enemies, this);
        });
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.map.render(this.ctx);

        if (this.hoveredTile && this.selectedTowerType) {
            const { x, y } = this.hoveredTile;
            const px = x * CONFIG.TILE_SIZE;
            const py = y * CONFIG.TILE_SIZE;
            const canPlace = this.map.canPlaceTowerWithoutBlocking(x, y);
            const hasEnoughGold = this.gold >= TOWER_TYPES[this.selectedTowerType].cost;
            
            this.ctx.fillStyle = canPlace && hasEnoughGold ? COLORS.HOVER : COLORS.HOVER_INVALID;
            this.ctx.fillRect(px, py, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);

            if (canPlace && hasEnoughGold) {
                const towerType = TOWER_TYPES[this.selectedTowerType];
                const centerX = px + CONFIG.TILE_SIZE / 2;
                const centerY = py + CONFIG.TILE_SIZE / 2;
                
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY, towerType.range, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(0, 206, 201, 0.1)';
                this.ctx.fill();
                this.ctx.strokeStyle = '#00cec9';
                this.ctx.setLineDash([5, 5]);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        }

        if (this.selectedTower) {
            const px = this.selectedTower.gridX * CONFIG.TILE_SIZE;
            const py = this.selectedTower.gridY * CONFIG.TILE_SIZE;
            
            this.ctx.fillStyle = COLORS.SELECTED;
            this.ctx.fillRect(px, py, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
        }

        this.map.towers.forEach(tower => {
            tower.render(this.ctx, tower === this.selectedTower);
        });

        this.enemies.forEach(enemy => {
            enemy.render(this.ctx);
        });

        if (this.paused && !this.gameOver) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('已暂停', this.canvas.width / 2, this.canvas.height / 2);
        }
    }

    gameLoop(timestamp) {
        this.update(timestamp);
        this.render();
        
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    start() {
        this.lastTime = performance.now();
        this.gameLoop(this.lastTime);
    }

    getState() {
        return {
            gold: this.gold,
            lives: this.lives,
            wave: this.waveManager.currentWave,
            totalWaves: this.waveManager.totalWaves,
            waveInProgress: this.waveManager.waveInProgress,
            enemiesCount: this.enemies.length,
            canStartWave: this.waveManager.canStartWave(),
            selectedTower: this.selectedTower,
            selectedTowerType: this.selectedTowerType,
            paused: this.paused,
            gameOver: this.gameOver,
            victory: this.victory,
            score: this.score,
            enemiesKilled: this.enemiesKilled,
        };
    }
}
