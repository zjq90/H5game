class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameArea = document.getElementById('game-area');
        
        this.fruits = [];
        this.currentFruit = null;
        this.nextFruitLevel = 0;
        
        this.score = 0;
        this.highScore = this.loadHighScore();
        
        this.physics = new PhysicsEngine();
        this.sound = new SoundManager();
        
        this.state = GAME_STATES.MENU;
        this.timedMode = false;
        this.timer = null;
        this.timeLeft = CONFIG.TIMED_MODE_DURATION;
        
        this.gameOverCheckCount = 0;
        this.gameOverThreshold = CONFIG.CHECK_INTERVAL;
        
        this.animationId = null;
        this.lastTime = 0;
        this.settleTimer = 0;
        this.maxSettleTime = 300;
        
        this.init();
    }

    init() {
        this.sound.init();
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        this.updateScoreDisplay();
        this.updateHighScoreDisplay();
        this.updateNextFruitDisplay();
        
        this.bindEvents();
        
        window.gameInstance = this;
    }

    resizeCanvas() {
        const rect = this.gameArea.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        this.deadLineY = 100;
    }

    bindEvents() {
        const canvas = this.canvas;
        
        canvas.addEventListener('click', (e) => this.handleInput(e));
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleInput(e.touches[0]);
        });
        
        canvas.addEventListener('mousemove', (e) => this.handleMove(e));
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.handleMove(e.touches[0]);
        });
        
        document.getElementById('play-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('mode-toggle').addEventListener('click', () => this.toggleMode());
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
    }

    handleInput(e) {
        if (this.state !== GAME_STATES.WAITING || !this.currentFruit) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        
        const clampedX = Math.max(this.currentFruit.radius, 
                                   Math.min(this.canvas.width - this.currentFruit.radius, x));
        
        this.currentFruit.x = clampedX;
        this.dropCurrentFruit();
    }

    handleMove(e) {
        if (this.state !== GAME_STATES.WAITING || !this.currentFruit) return;
        
        const rect = this.canvas.getBoundingClientRect();
        let x;
        
        if (e.touches) {
            x = e.touches[0].clientX - rect.left;
        } else {
            x = e.clientX - rect.left;
        }
        
        const clampedX = Math.max(this.currentFruit.radius, 
                                   Math.min(this.canvas.width - this.currentFruit.radius, x));
        
        this.currentFruit.x = clampedX;
    }

    startGame() {
        this.sound.playClick();
        
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-over-screen').classList.add('hidden');
        
        this.resetGame();
        this.state = GAME_STATES.WAITING;
        this.spawnCurrentFruit();
        this.spawnNextFruit();
        
        if (this.timedMode) {
            this.startTimer();
        }
        
        this.gameLoop();
    }

    resetGame() {
        this.fruits = [];
        this.currentFruit = null;
        this.score = 0;
        this.gameOverCheckCount = 0;
        this.settleTimer = 0;
        this.timeLeft = CONFIG.TIMED_MODE_DURATION;
        
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        this.updateScoreDisplay();
        this.removeTimerDisplay();
    }

    restartGame() {
        this.startGame();
    }

    toggleMode() {
        this.sound.playClick();
        this.timedMode = !this.timedMode;
        
        const btn = document.getElementById('mode-toggle');
        btn.classList.toggle('active', this.timedMode);
        btn.textContent = this.timedMode ? '限时模式 ON' : '限时模式';
    }

    toggleSound() {
        const enabled = this.sound.toggle();
        const btn = document.getElementById('sound-toggle');
        btn.textContent = enabled ? '🔊' : '🔇';
    }

    spawnCurrentFruit() {
        const level = getRandomFruitLevel();
        const fruitConfig = FRUITS[level];
        const x = this.canvas.width / 2;
        const y = 50;
        
        this.currentFruit = new Fruit(x, y, level, true);
        this.fruits.push(this.currentFruit);
    }

    spawnNextFruit() {
        this.nextFruitLevel = getRandomFruitLevel();
        this.updateNextFruitDisplay();
    }

    updateNextFruitDisplay() {
        const nextFruitEl = document.getElementById('next-fruit');
        const config = FRUITS[this.nextFruitLevel];
        nextFruitEl.textContent = config.emoji;
    }

    dropCurrentFruit() {
        this.sound.playDrop();
        this.currentFruit.drop();
        this.currentFruit = null;
        this.state = GAME_STATES.PLAYING;
    }

    startTimer() {
        this.createTimerDisplay();
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();
            
            if (this.timeLeft <= 0) {
                this.gameOver();
            }
        }, 1000);
    }

    createTimerDisplay() {
        let timerEl = document.getElementById('game-timer');
        if (!timerEl) {
            timerEl = document.createElement('div');
            timerEl.id = 'game-timer';
            timerEl.className = 'timer-display';
            this.gameArea.appendChild(timerEl);
        }
    }

    removeTimerDisplay() {
        const timerEl = document.getElementById('game-timer');
        if (timerEl) {
            timerEl.remove();
        }
    }

    updateTimerDisplay() {
        const timerEl = document.getElementById('game-timer');
        if (timerEl) {
            const minutes = Math.floor(this.timeLeft / 60);
            const seconds = this.timeLeft % 60;
            timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (this.timeLeft <= 10) {
                timerEl.classList.add('warning');
            } else {
                timerEl.classList.remove('warning');
            }
        }
    }

    gameLoop(timestamp = 0) {
        if (this.state === GAME_STATES.GAME_OVER) {
            return;
        }

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update();
        this.render();

        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    update() {
        if (this.state !== GAME_STATES.PLAYING && this.state !== GAME_STATES.WAITING) {
            return;
        }

        this.physics.update(this.fruits, this.canvas.width, this.canvas.height);

        const merges = this.checkForMerges();
        if (merges.length > 0) {
            this.processMerges(merges);
            this.settleTimer = 0;
        }

        this.fruits = this.fruits.filter(f => !f.toRemove);

        if (this.state === GAME_STATES.PLAYING && this.currentFruit === null) {
            const isSettled = this.physics.isSettled(this.fruits);
            
            if (isSettled) {
                this.settleTimer = 0;
                if (!this.isGameOver()) {
                    this.spawnNextCurrentFruit();
                }
            } else {
                this.settleTimer++;
                if (this.settleTimer > this.maxSettleTime) {
                    this.forceStabilize();
                    this.settleTimer = 0;
                    if (!this.isGameOver()) {
                        this.spawnNextCurrentFruit();
                    }
                }
            }
        }

        if (this.state === GAME_STATES.PLAYING) {
            this.checkGameOverConditions();
        }
    }

    forceStabilize() {
        for (const fruit of this.fruits) {
            if (fruit.currentFruit || fruit.toRemove) continue;
            fruit.vx = 0;
            fruit.vy = 0;
        }
    }

    checkForMerges() {
        return this.physics.checkMerges(this.fruits);
    }

    processMerges(merges) {
        for (const merge of merges) {
            const { fruit1, fruit2 } = merge;
            const newLevel = fruit1.level + 1;
            const newX = (fruit1.x + fruit2.x) / 2;
            const newY = (fruit1.y + fruit2.y) / 2;

            fruit1.toRemove = true;
            fruit2.toRemove = true;

            const newFruit = new Fruit(newX, newY, newLevel, false);
            newFruit.vx = (fruit1.vx + fruit2.vx) / 2 * 0.5;
            newFruit.vy = (fruit1.vy + fruit2.vy) / 2 * 0.5;
            newFruit.mergeAnimation = 1;

            this.fruits.push(newFruit);

            const points = this.calculateMergeScore(newLevel);
            this.addScore(points);

            this.sound.playMerge();
            this.showMergeEffect(newX, newY, newFruit.color, newFruit.radius);
            this.showScorePopup(newX, newY, points);

            if (newLevel === 9) {
                this.addScore(CONFIG.WATERMELON_SCORE);
                this.sound.playWatermelon();
                this.showWatermelonEffect(newX, newY);
            }
        }
    }

    calculateMergeScore(level) {
        return CONFIG.BASE_SCORES[level] || 1;
    }

    addScore(points) {
        this.score += points;
        this.updateScoreDisplay();
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.updateHighScoreDisplay();
        }
    }

    updateScoreDisplay() {
        document.getElementById('current-score').textContent = this.score;
    }

    updateHighScoreDisplay() {
        document.getElementById('high-score').textContent = this.highScore;
    }

    spawnNextCurrentFruit() {
        const x = this.canvas.width / 2;
        const y = 50;
        
        this.currentFruit = new Fruit(x, y, this.nextFruitLevel, true);
        this.fruits.push(this.currentFruit);
        
        this.spawnNextFruit();
        this.state = GAME_STATES.WAITING;
    }

    checkGameOverConditions() {
        if (this.physics.checkGameOver(this.fruits, this.deadLineY)) {
            this.gameOverCheckCount++;
            if (this.gameOverCheckCount >= this.gameOverThreshold) {
                this.gameOver();
            }
        } else {
            this.gameOverCheckCount = 0;
        }
    }

    isGameOver() {
        for (const fruit of this.fruits) {
            if (fruit.currentFruit || fruit.toRemove) continue;
            
            if (fruit.y - fruit.radius <= this.deadLineY) {
                return true;
            }
        }
        return false;
    }

    gameOver() {
        this.state = GAME_STATES.GAME_OVER;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }

        setTimeout(() => {
            this.sound.playGameOver();
            this.saveHighScore();
            this.showGameOverScreen();
        }, CONFIG.GAME_OVER_DELAY);
    }

    showGameOverScreen() {
        const isNewRecord = this.score >= this.highScore && this.score > 0;
        
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-high-score').textContent = this.highScore;
        
        const newRecordEl = document.getElementById('new-record');
        if (isNewRecord) {
            newRecordEl.classList.remove('hidden');
        } else {
            newRecordEl.classList.add('hidden');
        }
        
        document.getElementById('game-over-screen').classList.remove('hidden');
    }

    showMergeEffect(x, y, color, radius) {
        const container = document.getElementById('effects-container');
        const rect = this.canvas.getBoundingClientRect();
        
        const effect = document.createElement('div');
        effect.className = 'merge-effect';
        effect.style.left = (x - radius) + 'px';
        effect.style.top = (y - radius) + 'px';
        effect.style.width = (radius * 2) + 'px';
        effect.style.height = (radius * 2) + 'px';
        effect.style.background = color;
        effect.style.boxShadow = `0 0 30px ${color}`;
        
        container.appendChild(effect);
        
        setTimeout(() => effect.remove(), 500);
    }

    showScorePopup(x, y, points) {
        const container = document.getElementById('effects-container');
        const rect = this.canvas.getBoundingClientRect();
        
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${points}`;
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        
        container.appendChild(popup);
        
        setTimeout(() => popup.remove(), 1000);
    }

    showWatermelonEffect(x, y) {
        const container = document.getElementById('effects-container');
        
        for (let i = 0; i < 8; i++) {
            const effect = document.createElement('div');
            effect.className = 'watermelon-effect';
            effect.textContent = '🍉';
            
            const angle = (Math.PI * 2 * i) / 8;
            const offsetX = Math.cos(angle) * 50;
            const offsetY = Math.sin(angle) * 50;
            
            effect.style.left = (x + offsetX) + 'px';
            effect.style.top = (y + offsetY) + 'px';
            effect.style.animationDelay = (i * 0.05) + 's';
            
            container.appendChild(effect);
            
            setTimeout(() => effect.remove(), 1500);
        }
        
        const bigEffect = document.createElement('div');
        bigEffect.className = 'watermelon-effect';
        bigEffect.textContent = '🍉';
        bigEffect.style.left = x + 'px';
        bigEffect.style.top = y + 'px';
        bigEffect.style.fontSize = '100px';
        container.appendChild(bigEffect);
        setTimeout(() => bigEffect.remove(), 1500);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawContainer();
        this.drawGuideLine();
        
        for (const fruit of this.fruits) {
            if (!fruit.toRemove) {
                fruit.draw(this.ctx);
            }
        }
        
        if (this.currentFruit && this.state === GAME_STATES.WAITING) {
            this.drawDropPreview();
        }
    }

    drawContainer() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        ctx.fillStyle = COLORS.CONTAINER_FILL;
        ctx.fillRect(0, 0, width, height);
        
        ctx.strokeStyle = COLORS.CONTAINER_BORDER;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, height);
        ctx.lineTo(width, height);
        ctx.lineTo(width, 0);
        ctx.stroke();
    }

    drawGuideLine() {
        if (!this.currentFruit || this.state !== GAME_STATES.WAITING) return;
        
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        
        ctx.beginPath();
        ctx.moveTo(this.currentFruit.x, this.currentFruit.y + this.currentFruit.radius);
        ctx.lineTo(this.currentFruit.x, this.canvas.height);
        ctx.stroke();
        
        ctx.setLineDash([]);
    }

    drawDropPreview() {
        if (!this.currentFruit) return;
        
        const ctx = this.ctx;
        const x = this.currentFruit.x;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(x, this.canvas.height - this.currentFruit.radius, 
                this.currentFruit.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    loadHighScore() {
        try {
            return parseInt(localStorage.getItem('fruitGameHighScore') || '0');
        } catch (e) {
            return 0;
        }
    }

    saveHighScore() {
        try {
            localStorage.setItem('fruitGameHighScore', this.highScore.toString());
        } catch (e) {
            console.log('Failed to save high score:', e);
        }
    }
}
