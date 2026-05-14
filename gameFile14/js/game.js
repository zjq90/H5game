class Game {
    constructor(level, selectedPlants) {
        this.currentLevel = level;
        this.selectedPlants = selectedPlants;
        this.levelConfig = GameConfig.getLevelConfig(level);
        
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.plants = [];
        this.zombies = [];
        this.projectiles = [];
        this.sunDrops = [];
        this.explosions = [];
        
        this.sun = this.levelConfig.sunStart;
        this.isRunning = false;
        this.isPaused = false;
        this.lastTime = 0;
        this.lastSunDrop = 0;
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.hoveredCell = { col: -1, row: -1 };
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        GridSystem.init();
        WaveManager.init(this, this.levelConfig);
        WaveManager.onBigWave = () => {
            UIManager.showWaveIndicator();
        };
        
        UIManager.init(this);
        UIManager.updateSun(this.sun);
        UIManager.updateLevelDisplay(this.currentLevel);
        
        this.setupInputEvents();
        
        this.isRunning = true;
        this.lastTime = performance.now();
        this.lastSunDrop = Date.now();
        
        setTimeout(() => {
            if (this.isRunning) {
                WaveManager.startWave();
            }
        }, 3000);
        
        this.gameLoop();
    }
    
    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }
    
    setupInputEvents() {
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.handleMouseMove({
                clientX: touch.clientX,
                clientY: touch.clientY
            });
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.handleClick({
                clientX: touch.clientX,
                clientY: touch.clientY
            });
        });
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        const cell = GridSystem.getCellFromPosition(this.mouseX, this.mouseY);
        
        if (cell.col >= 0 && cell.col < CONSTANTS.GRID.COLS && 
            cell.row >= 0 && cell.row < CONSTANTS.GRID.ROWS) {
            this.hoveredCell = cell;
        } else {
            this.hoveredCell = { col: -1, row: -1 };
        }
    }
    
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        for (const sunDrop of this.sunDrops) {
            if (sunDrop.isHit(x, y) && sunDrop.active) {
                sunDrop.collect(this);
                return;
            }
        }
        
        const { col, row } = GridSystem.getCellFromPosition(x, y);
        const selectedPlant = UIManager.getSelectedPlant();
        
        if (selectedPlant && 
            col >= 0 && col < CONSTANTS.GRID.COLS && 
            row >= 0 && row < CONSTANTS.GRID.ROWS && 
            GridSystem.canPlant(col, row)) {
            const config = CONSTANTS.PLANTS[selectedPlant];
            if (this.sun >= config.cost) {
                this.tryPlant(selectedPlant, col, row);
            }
        }
    }
    
    tryPlant(plantType, col, row) {
        const config = CONSTANTS.PLANTS[plantType];
        if (this.sun < config.cost) return false;
        if (!GridSystem.canPlant(col, row)) return false;
        
        let plant;
        switch(plantType) {
            case 'PEASHOOTER':
                plant = new Peashooter(col, row);
                break;
            case 'SUNFLOWER':
                plant = new Sunflower(col, row);
                break;
            case 'WALLNUT':
                plant = new Wallnut(col, row);
                break;
            case 'CHERRYBOMB':
                plant = new Cherrybomb(col, row);
                break;
            case 'SNOWPEA':
                plant = new Snowpea(col, row);
                break;
            default:
                return false;
        }
        
        this.plants.push(plant);
        GridSystem.plant(plant, col, row);
        this.sun -= config.cost;
        UIManager.updateSun(this.sun);
        UIManager.startPlantCooldown(plantType);
        AudioManager.playSound('plant');
        
        return true;
    }
    
    addSun(amount) {
        this.sun = Math.min(this.sun + amount, CONSTANTS.SUN.MAX);
        UIManager.updateSun(this.sun);
    }
    
    spawnSunDrop() {
        const col = Math.floor(Math.random() * CONSTANTS.GRID.COLS);
        const row = Math.floor(Math.random() * CONSTANTS.GRID.ROWS);
        const center = GridSystem.getCellCenter(col, row);
        
        const sunDrop = new SunDrop(center.x, center.y, true);
        this.sunDrops.push(sunDrop);
    }
    
    createExplosion(x, y) {
        this.explosions.push({
            x: x,
            y: y,
            radius: 0,
            maxRadius: 80,
            alpha: 1,
            active: true
        });
    }
    
    update(deltaTime) {
        if (this.isPaused) return;
        
        const now = Date.now();
        
        if (now - this.lastSunDrop >= CONSTANTS.SUN.FALL_INTERVAL) {
            this.spawnSunDrop();
            this.lastSunDrop = now;
        }
        
        this.plants.forEach(plant => plant.update(deltaTime, this));
        this.plants = this.plants.filter(p => p.active);
        
        this.plants.forEach(plant => {
            if (!plant.active) {
                GridSystem.removePlant(plant.col, plant.row);
            }
        });
        
        this.zombies.forEach(zombie => zombie.update(deltaTime, this));
        this.zombies = this.zombies.filter(z => z.active);
        
        this.projectiles.forEach(projectile => projectile.update(deltaTime, this));
        this.projectiles = this.projectiles.filter(p => p.active);
        
        this.sunDrops.forEach(sunDrop => sunDrop.update(deltaTime, this));
        this.sunDrops = this.sunDrops.filter(s => s.active);
        
        this.explosions.forEach(exp => {
            if (exp.radius < exp.maxRadius) {
                exp.radius += deltaTime * 0.3;
                exp.alpha = 1 - (exp.radius / exp.maxRadius);
            } else {
                exp.active = false;
            }
        });
        this.explosions = this.explosions.filter(e => e.active);
        
        WaveManager.update();
        
        UIManager.updatePlantCards();
        UIManager.updateZombiesLeft(WaveManager.getZombiesRemaining());
    }
    
    draw() {
        if (!this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        GridSystem.draw(this.ctx, this.canvas.width, this.canvas.height);
        
        const selectedPlant = UIManager.getSelectedPlant();
        if (selectedPlant && this.hoveredCell.col >= 0 && this.hoveredCell.row >= 0) {
            GridSystem.drawPlantPreview(this.ctx, this.hoveredCell.col, this.hoveredCell.row, selectedPlant);
        }
        
        this.plants.forEach(plant => plant.draw(this.ctx));
        
        this.zombies.forEach(zombie => zombie.draw(this.ctx));
        
        this.projectiles.forEach(projectile => projectile.draw(this.ctx));
        
        this.sunDrops.forEach(sunDrop => sunDrop.draw(this.ctx));
        
        this.explosions.forEach(exp => {
            this.ctx.fillStyle = `rgba(255, 100, 0, ${exp.alpha * 0.5})`;
            this.ctx.beginPath();
            this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = `rgba(255, 255, 0, ${exp.alpha * 0.7})`;
            this.ctx.beginPath();
            this.ctx.arc(exp.x, exp.y, exp.radius * 0.6, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    gameLoop(currentTime = 0) {
        if (!this.isRunning) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (!this.isPaused) {
            this.update(deltaTime);
        }
        this.draw();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    pause() {
        this.isPaused = true;
        showScreen('pause-screen', true);
    }
    
    resume() {
        this.isPaused = false;
        this.lastTime = performance.now();
        hideOverlayScreen();
    }
    
    restart() {
        this.isRunning = false;
        hideOverlayScreen();
        startGameWithPlants(this.currentLevel, this.selectedPlants);
    }
    
    nextLevel() {
        this.isRunning = false;
        hideOverlayScreen();
        const nextLevel = Math.min(this.currentLevel + 1, CONSTANTS.GAME.TOTAL_LEVELS);
        showScreen('level-select-screen');
    }
    
    quit() {
        this.isRunning = false;
        hideOverlayScreen();
        showScreen('start-screen');
    }
    
    gameOver(victory) {
        this.isRunning = false;
        
        if (victory) {
            AudioManager.playSound('victory');
            showScreen('victory-screen', true);
        } else {
            AudioManager.playSound('defeat');
            showScreen('defeat-screen', true);
        }
    }
}