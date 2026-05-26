class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.GAME });
    }
    
    init(data) {
        this.levelId = data.levelId || 1;
        this.levelData = LevelData.getLevelById(this.levelId);
        this.theme = GameConfig.THEMES[this.levelData.theme];
    }
    
    create() {
        try {
            window.gameScene = this;
            
            this.cameras.main.setBackgroundColor('rgba(0, 0, 0, 0)');
            
            this.mazeData = MazeGenerator.generate(
                this.levelData.mazeComplexity, 
                this.levelData.theme
            );
            
            this.player = null;
            this.enemies = [];
            this.dots = [];
            this.powerUps = [];
            this.isPaused = false;
            this.isGameOver = false;
            this.doubleScore = false;
            this.doubleScoreTimer = null;
            this.powerUpSpawnTimer = 0;
            
            this.createGameCanvas();
            this.createGameObjects();
            this.createHUD();
            this.createInput();
            this.createParticles();
            
            try {
                AudioManager.playMusic(this.levelData.theme.toLowerCase());
            } catch (e) {
                console.warn('播放音乐失败:', e);
            }
            
            this.scale.on('resize', this.resize, this);
        } catch (error) {
            console.error('GameScene create error:', error);
            
            const errorText = this.add.text(this.scale.width / 2, this.scale.height / 2, 
                '游戏加载失败\n请刷新页面重试', {
                fontFamily: 'Arial',
                fontSize: '24px',
                color: '#ff0000',
                align: 'center'
            });
            errorText.setOrigin(0.5);
        }
    }
    
    createGameObjects() {
        const start = this.mazeData.playerStart;
        this.player = new Player(this, start.x + 0.5, start.y + 0.5);
        
        const enemyTypes = ['blinky', 'pinky', 'inky', 'clyde'];
        const enemyStarts = this.mazeData.enemyStarts;
        
        for (let i = 0; i < this.levelData.enemyCount; i++) {
            const enemyStart = enemyStarts[i % enemyStarts.length];
            const enemy = new Enemy(
                this, 
                enemyStart.x + 0.5, 
                enemyStart.y + 0.5, 
                enemyTypes[i % enemyTypes.length]
            );
            enemy.baseSpeed = this.levelData.enemySpeed;
            this.enemies.push(enemy);
        }
        
        this.mazeData.dotPositions.forEach(dotPos => {
            if (dotPos.x !== start.x || dotPos.y !== start.y) {
                const isEnemyStart = enemyStarts.some(
                    s => s.x === dotPos.x && s.y === dotPos.y
                );
                if (!isEnemyStart) {
                    this.dots.push(new Dot(dotPos.x, dotPos.y, dotPos.isLarge));
                }
            }
        });
        
        this.totalDots = this.dots.length;
        this.collectedDots = 0;
        
        this.calculateCameraOffset();
    }
    
    createGameCanvas() {
        this.gameCanvas = document.createElement('canvas');
        this.gameCanvas.width = this.scale.width;
        this.gameCanvas.height = this.scale.height;
        this.gameCanvas.style.position = 'absolute';
        this.gameCanvas.style.left = '0';
        this.gameCanvas.style.top = '0';
        this.gameCanvas.style.pointerEvents = 'none';
        this.gameCanvas.style.zIndex = '10';
        
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.appendChild(this.gameCanvas);
        }
        
        this.gameCtx = this.gameCanvas.getContext('2d');
    }
    
    calculateCameraOffset() {
        const mazeWidth = this.mazeData.width * GameConfig.TILE_SIZE;
        const mazeHeight = this.mazeData.height * GameConfig.TILE_SIZE;
        const { width, height } = this.scale;
        
        this.offsetX = (width - mazeWidth) / 2;
        this.offsetY = (height - mazeHeight) / 2 + 30;
    }
    
    createHUD() {
        const { width } = this.scale;
        
        this.hudContainer = this.add.container(0, 0);
        
        const bg = this.add.rectangle(width / 2, 25, width, 50, 0x000000, 0.7);
        this.hudContainer.add(bg);
        
        this.scoreText = this.add.text(20, 25, '分数: 0', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffd700'
        });
        this.scoreText.setOrigin(0, 0.5);
        
        this.levelText = this.add.text(width / 2, 25, `${this.levelData.name}`, {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff'
        });
        this.levelText.setOrigin(0.5);
        
        this.livesText = this.add.text(width - 20, 25, '❤❤❤', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ff6b6b'
        });
        this.livesText.setOrigin(1, 0.5);
        
        this.dotsText = this.add.text(width / 2, 55, `豆子: 0/${this.totalDots}`, {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#4ecdc4'
        });
        this.dotsText.setOrigin(0.5);
        
        this.powerUpIndicator = this.add.text(width / 2, 85, '', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#9370db'
        });
        this.powerUpIndicator.setOrigin(0.5);
        
        this.hudContainer.add([
            this.scoreText, 
            this.levelText, 
            this.livesText, 
            this.dotsText,
            this.powerUpIndicator
        ]);
        
        this.highScore = LevelData.getHighScore(this.levelId);
    }
    
    createInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });
        
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
        
        this.input.keyboard.on('keydown', (event) => {
            if (this.isPaused || this.isGameOver || !this.player) return;
            
            let direction = null;
            switch (event.key.toLowerCase()) {
                case 'arrowup':
                case 'w':
                    direction = GameConfig.DIRECTIONS.UP;
                    break;
                case 'arrowdown':
                case 's':
                    direction = GameConfig.DIRECTIONS.DOWN;
                    break;
                case 'arrowleft':
                case 'a':
                    direction = GameConfig.DIRECTIONS.LEFT;
                    break;
                case 'arrowright':
                case 'd':
                    direction = GameConfig.DIRECTIONS.RIGHT;
                    break;
            }
            
            if (direction) {
                this.player.setDirection(direction);
            }
        });
    }
    
    createParticles() {
        this.particles = [];
    }
    
    update(time, delta) {
        if (this.isPaused || this.isGameOver) return;
        
        const deltaTime = delta / 1000;
        
        this.handleInput();
        this.updateGameObjects(deltaTime);
        this.checkCollisions();
        this.updateHUD();
        this.spawnPowerUps(deltaTime);
        this.renderGameObjects();
        
        if (this.collectedDots >= this.totalDots) {
            this.levelComplete();
        }
    }
    
    handleInput() {
        if (Phaser.Input.Keyboard.JustDown(this.escKey) || 
            Phaser.Input.Keyboard.JustDown(this.pKey)) {
            this.pauseGame();
            return;
        }
        
        if (!this.player) return;
        
        const upPressed = this.cursors.up.isDown || this.keys.up.isDown;
        const downPressed = this.cursors.down.isDown || this.keys.down.isDown;
        const leftPressed = this.cursors.left.isDown || this.keys.left.isDown;
        const rightPressed = this.cursors.right.isDown || this.keys.right.isDown;
        
        if (upPressed) {
            this.player.setDirection(GameConfig.DIRECTIONS.UP);
        } else if (downPressed) {
            this.player.setDirection(GameConfig.DIRECTIONS.DOWN);
        } else if (leftPressed) {
            this.player.setDirection(GameConfig.DIRECTIONS.LEFT);
        } else if (rightPressed) {
            this.player.setDirection(GameConfig.DIRECTIONS.RIGHT);
        }
    }
    
    updateGameObjects(deltaTime) {
        this.player.update(deltaTime, this.mazeData.tiles);
        
        this.enemies.forEach(enemy => {
            enemy.update(deltaTime, this.mazeData.tiles, this.player);
        });
        
        this.dots.forEach(dot => {
            dot.update(deltaTime);
        });
        
        this.powerUps = this.powerUps.filter(p => !p.collected);
        this.powerUps.forEach(powerUp => {
            powerUp.update(deltaTime);
        });
    }
    
    checkCollisions() {
        this.dots.forEach(dot => {
            if (!dot.collected) {
                const playerBounds = this.player.getBounds();
                const dotBounds = dot.getBounds();
                
                const distance = Math.sqrt(
                    Math.pow(playerBounds.x - dotBounds.x, 2) + 
                    Math.pow(playerBounds.y - dotBounds.y, 2)
                );
                
                if (distance < playerBounds.radius + dotBounds.radius) {
                    const score = dot.collect();
                    const finalScore = this.doubleScore ? score * 2 : score;
                    this.player.addScore(finalScore);
                    this.collectedDots++;
                    
                    if (dot.isLarge) {
                        AudioManager.playSound('collect_large');
                        this.enemies.forEach(enemy => enemy.frighten());
                        this.createParticleEffect(dot.x, dot.y, '#ffd700');
                    } else {
                        AudioManager.playSound('collect');
                    }
                }
            }
        });
        
        this.powerUps.forEach(powerUp => {
            if (!powerUp.collected) {
                const playerBounds = this.player.getBounds();
                const powerUpBounds = powerUp.getBounds();
                
                const distance = Math.sqrt(
                    Math.pow(playerBounds.x - powerUpBounds.x, 2) + 
                    Math.pow(playerBounds.y - powerUpBounds.y, 2)
                );
                
                if (distance < playerBounds.radius + powerUpBounds.radius) {
                    this.applyPowerUp(powerUp);
                    powerUp.collect();
                    this.createParticleEffect(powerUp.x, powerUp.y, powerUp.getColor());
                }
            }
        });
        
        if (!this.player.isInvisible && !this.player.deathAnim) {
            this.enemies.forEach(enemy => {
                if (!enemy.isEaten) {
                    const playerBounds = this.player.getBounds();
                    const enemyBounds = enemy.getBounds();
                    
                    const distance = Math.sqrt(
                        Math.pow(playerBounds.x - enemyBounds.x, 2) + 
                        Math.pow(playerBounds.y - enemyBounds.y, 2)
                    );
                    
                    if (distance < playerBounds.radius + enemyBounds.radius * 0.8) {
                        if (enemy.isFrightened) {
                            enemy.eat();
                            this.player.addScore(200);
                        } else {
                            this.player.die();
                            this.updateLives();
                            
                            if (this.player.lives <= 0) {
                                this.gameOver();
                            }
                        }
                    }
                }
            });
        }
    }
    
    applyPowerUp(powerUp) {
        switch (powerUp.type) {
            case GameConfig.POWERUP.SPEED_BOOTS:
                this.player.activateSpeedBoost();
                this.showPowerUpMessage('⚡ 加速鞋激活！');
                break;
                
            case GameConfig.POWERUP.INVISIBLE_CLOAK:
                this.player.activateInvisible();
                this.showPowerUpMessage('👻 隐形披风激活！');
                break;
                
            case GameConfig.POWERUP.FREEZE_ENEMY:
                this.enemies.forEach(enemy => {
                    if (!enemy.isEaten) {
                        enemy.freeze();
                    }
                });
                this.showPowerUpMessage('❄️ 敌人已冻结！');
                break;
                
            case GameConfig.POWERUP.DOUBLE_SCORE:
                this.doubleScore = true;
                if (this.doubleScoreTimer) {
                    clearTimeout(this.doubleScoreTimer);
                }
                this.doubleScoreTimer = setTimeout(() => {
                    this.doubleScore = false;
                    this.doubleScoreTimer = null;
                }, GameConfig.POWERUP.DURATION);
                this.showPowerUpMessage('✨ 双倍得分激活！');
                break;
        }
    }
    
    showPowerUpMessage(message) {
        this.powerUpIndicator.setText(message);
        setTimeout(() => {
            if (this.powerUpIndicator) {
                this.powerUpIndicator.setText('');
            }
        }, 2000);
    }
    
    createParticleEffect(tileX, tileY, color) {
        const x = tileX * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + this.offsetX;
        const y = tileY * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + this.offsetY;
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const particle = this.add.circle(x, y, 4, Phaser.Display.Color.HexStringToColor(color).color);
            
            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * 30,
                y: y + Math.sin(angle) * 30,
                alpha: 0,
                scale: 0.5,
                duration: 500,
                onComplete: () => particle.destroy()
            });
        }
    }
    
    spawnPowerUps(deltaTime) {
        this.powerUpSpawnTimer += deltaTime;
        
        if (this.powerUpSpawnTimer > 10 && this.powerUps.length < this.levelData.powerUpCount) {
            this.powerUpSpawnTimer = 0;
            
            const uncollectedDots = this.dots.filter(d => !d.collected);
            if (uncollectedDots.length > 0) {
                const randomDot = Phaser.Utils.Array.GetRandom(uncollectedDots);
                
                const powerUpTypes = [
                    GameConfig.POWERUP.SPEED_BOOTS,
                    GameConfig.POWERUP.INVISIBLE_CLOAK,
                    GameConfig.POWERUP.FREEZE_ENEMY,
                    GameConfig.POWERUP.DOUBLE_SCORE
                ];
                
                const type = Phaser.Utils.Array.GetRandom(powerUpTypes);
                this.powerUps.push(new PowerUp(randomDot.x, randomDot.y, type));
            }
        }
    }
    
    updateHUD() {
        this.scoreText.setText(`分数: ${this.player.score}`);
        this.dotsText.setText(`豆子: ${this.collectedDots}/${this.totalDots}`);
        
        let livesStr = '';
        for (let i = 0; i < this.player.lives; i++) {
            livesStr += '❤';
        }
        this.livesText.setText(livesStr || '💔');
    }
    
    updateLives() {
        let livesStr = '';
        for (let i = 0; i < this.player.lives; i++) {
            livesStr += '❤';
        }
        this.livesText.setText(livesStr || '💔');
    }
    
    renderMaze() {
        if (!this.gameCtx) return;
        
        const ctx = this.gameCtx;
        
        for (let y = 0; y < this.mazeData.height; y++) {
            for (let x = 0; x < this.mazeData.width; x++) {
                if (this.mazeData.tiles[y][x] === 1) {
                    const px = x * GameConfig.TILE_SIZE + this.offsetX;
                    const py = y * GameConfig.TILE_SIZE + this.offsetY;
                    
                    ctx.fillStyle = this.theme.wallColor;
                    ctx.fillRect(px, py, GameConfig.TILE_SIZE, GameConfig.TILE_SIZE);
                    
                    ctx.fillStyle = this.theme.wallHighlight;
                    ctx.fillRect(px, py, GameConfig.TILE_SIZE, 4);
                    ctx.fillRect(px, py, 4, GameConfig.TILE_SIZE);
                    
                    ctx.strokeStyle = this.theme.wallHighlight;
                    ctx.globalAlpha = 0.5;
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px, py, GameConfig.TILE_SIZE, GameConfig.TILE_SIZE);
                    ctx.globalAlpha = 1;
                }
            }
        }
    }
    
    renderGameObjects() {
        if (!this.gameCtx) return;
        
        const ctx = this.gameCtx;
        
        ctx.clearRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        this.renderMaze();
        
        this.dots.forEach(dot => dot.render(ctx, this.offsetX, this.offsetY, this.theme));
        this.powerUps.forEach(powerUp => powerUp.render(ctx, this.offsetX, this.offsetY));
        this.enemies.forEach(enemy => enemy.render(ctx, this.offsetX, this.offsetY));
        
        if (this.player) {
            this.player.render(ctx, this.offsetX, this.offsetY);
        }
    }
    
    pauseGame() {
        this.isPaused = true;
        document.getElementById('pause-overlay').classList.remove('hidden');
    }
    
    resumeGame() {
        this.isPaused = false;
        document.getElementById('pause-overlay').classList.add('hidden');
    }
    
    restartLevel() {
        this.scene.restart({ levelId: this.levelId });
    }
    
    goToMenu() {
        this.scene.start(GameConfig.SCENES.MENU);
    }
    
    levelComplete() {
        this.isGameOver = true;
        
        const bonus = GameConfig.DOT.TOTAL_DOTS_BONUS;
        this.player.addScore(bonus);
        
        LevelData.setHighScore(this.levelId, this.player.score);
        
        if (this.levelId < LevelData.getTotalLevels()) {
            LevelData.unlockLevel(this.levelId + 1);
        }
        
        AudioManager.playSound('level_complete');
        AudioManager.stopMusic();
        
        setTimeout(() => {
            this.scene.start(GameConfig.SCENES.VICTORY, {
                levelId: this.levelId,
                score: this.player.score,
                bonus: bonus
            });
        }, 1000);
    }
    
    gameOver() {
        this.isGameOver = true;
        
        AudioManager.playSound('game_over');
        AudioManager.stopMusic();
        
        setTimeout(() => {
            this.scene.start(GameConfig.SCENES.GAME_OVER, {
                levelId: this.levelId,
                score: this.player.score
            });
        }, 1000);
    }
    
    resize(gameSize, baseSize, displaySize, resolution) {
        this.calculateCameraOffset();
        if (this.gameCanvas) {
            this.gameCanvas.width = this.scale.width;
            this.gameCanvas.height = this.scale.height;
        }
    }
    
    shutdown() {
        if (this.player) {
            this.player.destroy();
        }
        
        this.enemies.forEach(enemy => enemy.destroy());
        
        if (this.doubleScoreTimer) {
            clearTimeout(this.doubleScoreTimer);
        }
        
        if (this.gameCanvas && this.gameCanvas.parentNode) {
            this.gameCanvas.parentNode.removeChild(this.gameCanvas);
        }
        
        window.gameScene = null;
    }
}