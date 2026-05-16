class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.currentLevel = data.level || 1;
        this.playerData = data.playerData || {};
        this.isPaused = false;
        this.isGameOver = false;
        this.magnetActive = false;
        this.magnetTimeRemaining = 0;
    }

    create() {
        this.createBackground();
        this.createPlayer();
        this.createHook();
        this.createItemFactory();
        this.createHUD();
        this.createEffects();
        this.createInput();
        this.createTimers();
        
        this.showGuide = this.playerData.isNewPlayer !== false;
        if (this.showGuide) {
            this.hud.showGuide();
        }
        
        this.events.emit('levelStarted', this.currentLevel);
    }

    createBackground() {
        const levelConfig = GameConfig.levels[this.currentLevel - 1];
        this.isNight = levelConfig.isNight;
        
        const bg = this.add.graphics();
        
        if (this.isNight) {
            bg.fillGradientStyle(0x0a0a2e, 0x1a1a4e, 0x2a2a6e, 0x3a3a8e, 1);
        } else {
            bg.fillGradientStyle(0x87CEEB, 0x5F9EA0, 0x4a7c23, 0x8B4513, 1);
        }
        bg.fillRect(0, 0, GameConfig.width, GameConfig.height);
        
        const layers = this.add.graphics();
        for (let i = 0; i < 8; i++) {
            const y = 100 + i * 70;
            const darkness = this.isNight ? 0.3 + i * 0.08 : 0.1 + i * 0.05;
            layers.fillStyle(0x8B4513, 1 - darkness);
            layers.fillRect(0, y, GameConfig.width, 70);
            
            layers.lineStyle(2, 0x654321, 0.5);
            layers.beginPath();
            layers.moveTo(0, y);
            for (let x = 0; x < GameConfig.width; x += 20) {
                layers.lineTo(x, y + Math.sin(x * 0.1 + i) * 5);
            }
            layers.stroke();
        }
        
        if (this.isNight) {
            for (let i = 0; i < 30; i++) {
                const star = this.add.text(
                    Math.random() * GameConfig.width,
                    Math.random() * 150,
                    '✨',
                    { fontSize: 10 + Math.random() * 10 }
                );
                star.setAlpha(0.3 + Math.random() * 0.7);
            }
        }
        
        const surface = this.add.graphics();
        surface.fillStyle(0x654321);
        surface.fillRect(0, 80, GameConfig.width, 20);
        
        for (let i = 0; i < 40; i++) {
            const grass = this.add.text(i * 20, 70, '🌿', { fontSize: 16 });
            grass.setAlpha(0.7);
        }
    }

    createPlayer() {
        this.player = new Player(this, GameConfig.width / 2, 50);
        this.player.load(this.playerData);
        this.player.reset();
        
        this.events.on('scoreUpdated', (score) => {
            this.hud.updateScore(score);
        });
        
        this.events.on('livesUpdated', (lives) => {
            this.hud.updateLives(lives);
            if (lives <= 0) {
                this.gameOver();
            }
        });
    }

    createHook() {
        this.hook = new GrapplingHook(this, this.player, GameConfig.width / 2, 80);
    }

    createItemFactory() {
        this.itemFactory = new ItemFactory(this);
        this.itemFactory.generateLevelItems(this.currentLevel);
    }

    createHUD() {
        this.hud = new HUD(this);
        this.hud.updateLevel(this.currentLevel);
        this.hud.updateTargetScore(GameConfig.levels[this.currentLevel - 1].targetScore);
    }

    createEffects() {
        this.effects = new Effects(this);
        
        this.effects.createLevelTransition(this.currentLevel, () => {
            this.gameStarted = true;
        });
    }

    createInput() {
        this.input.keyboard.on('keydown-SPACE', () => {
            this.fireHook();
        });
        
        this.input.on('pointerdown', (pointer) => {
            if (pointer.y > 80) {
                this.fireHook();
            }
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.pauseGame();
        });
    }

    createTimers() {
        this.timeRemaining = GameConfig.game.timeLimit;
        
        this.gameTimer = this.time.addEvent({
            delay: 100,
            callback: () => {
                if (this.isPaused || this.isGameOver || !this.gameStarted) return;
                
                this.timeRemaining -= 0.1;
                this.hud.updateTime(this.timeRemaining);
                
                if (this.timeRemaining <= 0) {
                    this.checkLevelComplete();
                }
                
                if (this.magnetActive) {
                    this.magnetTimeRemaining -= 0.1;
                    this.hud.showMagnetTimer(this.magnetTimeRemaining);
                    if (this.magnetTimeRemaining <= 0) {
                        this.deactivateMagnet();
                    }
                }
                
                if (Math.random() < 0.002) {
                    this.triggerSandstorm();
                }
            },
            loop: true
        });
    }

    fireHook() {
        if (this.isPaused || this.isGameOver || !this.gameStarted) return;
        
        this.hook.shoot();
        
        if (this.showGuide) {
            this.showGuide = false;
            this.hud.hideGuide();
        }
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver || !this.gameStarted) return;
        
        this.hook.update(time, delta);
        this.itemFactory.update(time, delta);
        
        const caughtItem = this.itemFactory.checkCollisions(this.hook);
        if (caughtItem && this.hook.state === HookState.SHOOTING) {
            this.hook.catchItem(caughtItem);
        }
    }

    activateMagnet() {
        this.magnetActive = true;
        this.magnetTimeRemaining = 5;
        this.itemFactory.applyMagnetEffect(GameConfig.width / 2, GameConfig.height / 2, 300);
    }

    deactivateMagnet() {
        this.magnetActive = false;
        this.itemFactory.removeMagnetEffect();
        this.hud.hideMagnetTimer();
    }

    triggerSandstorm() {
        if (this.sandstormActive) return;
        
        this.sandstormActive = true;
        this.effects.createSandstorm();
        
        this.time.delayedCall(3000, () => {
            this.effects.removeSandstorm();
            this.sandstormActive = false;
        });
    }

    checkLevelComplete() {
        const targetScore = GameConfig.levels[this.currentLevel - 1].targetScore;
        if (this.player.score >= targetScore) {
            this.levelComplete();
        } else {
            this.gameOver();
        }
    }

    levelComplete() {
        this.isGameOver = true;
        this.deactivateMagnet();
        
        const coinsEarned = Math.floor(this.player.score / 10);
        this.player.addCoins(coinsEarned);
        
        this.saveProgress();
        
        this.scene.start('LevelCompleteScene', {
            level: this.currentLevel,
            score: this.player.score,
            coins: coinsEarned,
            totalCoins: this.player.coins,
            playerData: this.player.save()
        });
    }

    gameOver() {
        this.isGameOver = true;
        this.deactivateMagnet();
        
        const coinsEarned = Math.floor(this.player.score / 20);
        this.player.addCoins(coinsEarned);
        
        this.saveProgress();
        
        this.scene.start('GameOverScene', {
            level: this.currentLevel,
            score: this.player.score,
            coins: coinsEarned,
            totalCoins: this.player.coins,
            playerData: this.player.save()
        });
    }

    pauseGame() {
        if (this.isGameOver) return;
        
        this.isPaused = true;
        
        this.pauseMenu = new PauseMenu(
            this,
            () => this.resumeGame(),
            () => this.openShop(),
            () => this.quitToMenu()
        );
    }

    resumeGame() {
        this.isPaused = false;
    }

    openShop() {
        const shop = new UpgradeShop(this, this.player, () => {
            shop.destroy();
            this.pauseGame();
        });
    }

    quitToMenu() {
        this.saveProgress();
        this.scene.start('MenuScene');
    }

    saveProgress() {
        const saved = localStorage.getItem('goldMinerSave');
        const data = saved ? JSON.parse(saved) : {};
        
        data.coins = this.player.coins;
        data.upgrades = this.player.upgrades;
        
        if (!data.maxUnlockedLevel || this.currentLevel + 1 > data.maxUnlockedLevel) {
            data.maxUnlockedLevel = Math.min(this.currentLevel + 1, GameConfig.game.totalLevels);
        }
        
        if (!data.maxCompletedLevel || this.currentLevel > data.maxCompletedLevel) {
            data.maxCompletedLevel = Math.min(this.currentLevel, GameConfig.game.totalLevels);
        }
        
        localStorage.setItem('goldMinerSave', JSON.stringify(data));
    }
}