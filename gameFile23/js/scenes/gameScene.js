class GameScene extends Phaser.Scene {
    constructor() {
        super(SCENE_NAMES.GAME);
    }

    create() {
        this.levelData = LEVELS[gameState.currentLevel - 1];
        if (!this.levelData) {
            this.scene.start(SCENE_NAMES.MENU);
            return;
        }

        this.initLevel();
        this.createMap();
        this.createEntities();
        this.createHUD();
        this.setupInput();
        this.setupCamera();

        this.isPaused = false;
        this.isGameOver = false;
        this.isLevelComplete = false;

        audioManager.playBGM(this.levelData.theme || 'forest');
    }

    initLevel() {
        this.goldCollected = 0;
        this.totalGold = 0;
        this.enemies = [];
        this.items = [];
        this.holes = [];
        this.startTime = Date.now();
        this.exitOpen = false;

        this.cursors = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            digLeft: Phaser.Input.Keyboard.KeyCodes.J,
            digRight: Phaser.Input.Keyboard.KeyCodes.K,
            pause: Phaser.Input.Keyboard.KeyCodes.ESC
        });
    }

    createMap() {
        const theme = LEVEL_THEMES[this.levelData.theme] || LEVEL_THEMES.FOREST;
        
        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, theme.bgColor);

        const map = this.make.tilemap({ 
            tileWidth: CONFIG.TILE_SIZE, 
            tileHeight: CONFIG.TILE_SIZE,
            width: CONFIG.MAP_WIDTH,
            height: CONFIG.MAP_HEIGHT
        });

        const tiles = map.addTilesetImage('tiles');
        this.layer = map.createBlankLayer('layer', tiles, 0, 0);

        const mapData = this.levelData.map;
        this.startPos = { x: 1, y: 1 };
        this.exitPos = { x: 1, y: 1 };
        this.totalGold = 0;

        for (let y = 0; y < mapData.length; y++) {
            for (let x = 0; x < mapData[y].length; x++) {
                const char = mapData[y][x];
                const tileType = this.getTileTypeFromChar(char);
                const tile = this.layer.putTileAt(tileType, x, y);
                
                if (tile) {
                    tile.properties = { type: tileType };
                }

                if (char === 'P') this.startPos = { x, y };
                if (char === 'E') this.exitPos = { x, y };
                if (char === 'G') this.totalGold++;
            }
        }
    }

    getTileTypeFromChar(char) {
        switch (char) {
            case 'W': return TILE_TYPE.WALL;
            case 'S': return TILE_TYPE.SOLID;
            case 'L': return TILE_TYPE.LADDER;
            case 'R': return TILE_TYPE.ROPE;
            case 'E': return TILE_TYPE.EXIT;
            case 'G': return TILE_TYPE.GOLD;
            case 'B': return TILE_TYPE.BREAKABLE;
            default: return TILE_TYPE.EMPTY;
        }
    }

    createEntities() {
        this.player = new Player(this, this.startPos.x, this.startPos.y, gameState.selectedSkin);
        
        this.playerFallHandler = () => {
            if (!this.isGameOver && !this.isLevelComplete) {
                this.player.die();
                this.gameOver('掉进陷阱了!');
            }
        };
        
        this.events.on('playerFallInHole', this.playerFallHandler, this);

        const enemyData = this.levelData.enemies || [];
        enemyData.forEach(enemy => {
            this.enemies.push(new Enemy(this, enemy.x, enemy.y));
        });

        const itemData = this.levelData.items || [];
        itemData.forEach(item => {
            this.items.push(new Item(this, item.x, item.y, item.type));
        });

        this.exitSprite = this.add.image(
            this.exitPos.x * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
            this.exitPos.y * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
            'exit'
        ).setScale(2).setDepth(5).setAlpha(0.5);
    }

    createHUD() {
        const hudStyle = { fontFamily: 'monospace', fontSize: '20px', fill: '#ffffff' };
        
        this.levelText = this.add.text(20, 20, `关卡: ${gameState.currentLevel}`, hudStyle).setDepth(100);
        this.goldText = this.add.text(20, 50, `金条: ${this.goldCollected} / ${this.totalGold}`, hudStyle).setDepth(100);
        this.scoreText = this.add.text(20, 80, `分数: ${gameState.score}`, hudStyle).setDepth(100);
        this.timeText = this.add.text(CONFIG.GAME_WIDTH - 150, 20, `时间: 0`, hudStyle).setDepth(100);

        if (this.levelData.timeLimit) {
            this.timeLimit = this.levelData.timeLimit;
            this.timeText.setText(`剩余: ${this.timeLimit}`);
        }

        this.pauseOverlay = this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x000000, 0.8).setDepth(999).setVisible(false);
        this.pauseText = this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, '暂停中\n按 ESC 继续', { fontFamily: 'monospace', fontSize: '48px', fill: '#ffd700', align: 'center' }).setOrigin(0.5).setDepth(1000).setVisible(false);
    }

    setupInput() {
        this.cursors.pause.on('down', () => this.togglePause());
        
        this.input.keyboard.on('keydown-T', () => {
            if (!this.isGameOver && !this.isLevelComplete) {
                this.player.gridY = CONFIG.MAP_HEIGHT - 1;
                this.player.sprite.y = (CONFIG.MAP_HEIGHT - 1) * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
            }
        });
    }

    setupCamera() {
        this.cameras.main.setBackgroundColor('#1a1a2e');
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver || this.isLevelComplete) return;

        this.updateTime();
        this.handleInput();
        this.updateEntities(time, delta);
        this.checkCollisions();
        this.updateHUD();
        this.checkLevelComplete();
    }

    updateTime() {
        if (this.timeLimit !== undefined) {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const remaining = Math.max(0, this.timeLimit - elapsed);
            this.timeText.setText(`剩余: ${remaining}`);
            
            if (remaining === 0) {
                this.gameOver('时间到!');
            }
        } else {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            this.timeText.setText(`时间: ${elapsed}`);
        }
    }

    handleInput() {
        if (this.player.isMoving) return;

        if (Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            this.player.tryMove(DIRECTION.UP, this.layer);
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
            this.player.tryMove(DIRECTION.DOWN, this.layer);
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.left)) {
            this.player.tryMove(DIRECTION.LEFT, this.layer);
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.right)) {
            this.player.tryMove(DIRECTION.RIGHT, this.layer);
        }

        if (Phaser.Input.Keyboard.JustDown(this.cursors.digLeft)) {
            this.player.dig(DIRECTION.LEFT, this.layer);
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.digRight)) {
            this.player.dig(DIRECTION.RIGHT, this.layer);
        }
    }

    updateEntities(time, delta) {
        this.player.update(time, delta, this.layer);
        
        this.enemies.forEach(enemy => {
            enemy.update(time, delta, this.player, this.layer);
        });

        this.items.forEach(item => {
            item.update(time, delta);
        });
    }

    checkCollisions() {
        this.checkGoldCollection();
        this.checkItemCollection();
        this.checkEnemyCollision();
        this.checkHoleCollisions();
    }

    checkGoldCollection() {
        const tile = this.layer.getTileAt(this.player.gridX, this.player.gridY);
        if (tile && tile.properties.type === TILE_TYPE.GOLD) {
            this.layer.putTileAt(TILE_TYPE.EMPTY, this.player.gridX, this.player.gridY);
            this.layer.getTileAt(this.player.gridX, this.player.gridY).properties = { type: TILE_TYPE.EMPTY };
            this.goldCollected++;
            gameState.collectGold();
            audioManager.playSFX('collect_gold');
            this.checkExitOpen();
        }
    }

    checkItemCollection() {
        this.items.forEach(item => {
            if (item.checkCollision(this.player)) {
                this.player.collectItem(item.type);
                item.collect();
            }
        });
        this.items = this.items.filter(item => !item.collected);
    }

    checkEnemyCollision() {
        this.enemies.forEach(enemy => {
            if (enemy.checkCollisionWithPlayer(this.player)) {
                this.player.die();
                this.gameOver('被敌人抓住了!');
            }
        });
    }

    checkHoleCollisions() {
    }

    checkExitOpen() {
        if (this.goldCollected >= this.totalGold && !this.exitOpen) {
            this.exitOpen = true;
            this.exitSprite.setAlpha(1);
            audioManager.playSFX('exit_open');
            
            this.tweens.add({
                targets: this.exitSprite,
                scale: 2.5,
                duration: 300,
                yoyo: true,
                repeat: -1
            });
        }
    }

    checkLevelComplete() {
        if (this.exitOpen && this.player.gridX === this.exitPos.x && this.player.gridY === this.exitPos.y) {
            this.completeLevel();
        }
    }

    completeLevel() {
        this.isLevelComplete = true;
        audioManager.playSFX('level_complete');
        audioManager.stopBGM();

        const timeBonus = this.levelData.timeLimit ? 
            Math.max(0, this.timeLimit - Math.floor((Date.now() - this.startTime) / 1000)) * 10 : 0;
        gameState.addScore(timeBonus);

        gameState.completeLevel(gameState.currentLevel);
        gameState.unlockNextLevel();

        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x000000, 0.8).setDepth(999);
        
        this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 - 100, '关卡完成!', { 
            fontFamily: 'monospace', fontSize: '64px', fill: '#ffd700' 
        }).setOrigin(0.5).setDepth(1000).setStroke('#000', 8);

        this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 - 30, 
            `分数: ${gameState.score}`, { fontFamily: 'monospace', fontSize: '28px', fill: '#ffffff' }
        ).setOrigin(0.5).setDepth(1000);

        if (timeBonus > 0) {
            this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 + 10, 
                `时间奖励: +${timeBonus}`, { fontFamily: 'monospace', fontSize: '24px', fill: '#00ff00' }
            ).setOrigin(0.5).setDepth(1000);
        }

        const nextBtn = this.add.text(CONFIG.GAME_WIDTH / 2 - 100, CONFIG.GAME_HEIGHT / 2 + 80, 
            '下一关', { fontFamily: 'monospace', fontSize: '28px', fill: '#00ff00' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(1000);

        const menuBtn = this.add.text(CONFIG.GAME_WIDTH / 2 + 100, CONFIG.GAME_HEIGHT / 2 + 80, 
            '返回菜单', { fontFamily: 'monospace', fontSize: '28px', fill: '#ffd700' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(1000);

        nextBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            if (gameState.currentLevel < LEVELS.length) {
                gameState.startLevel(gameState.currentLevel + 1);
                this.scene.restart();
            } else {
                this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 + 130, 
                    '恭喜通关所有关卡!', { fontFamily: 'monospace', fontSize: '24px', fill: '#ffd700' }
                ).setOrigin(0.5).setDepth(1000);
            }
        });

        menuBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });
    }

    gameOver(message) {
        this.isGameOver = true;
        audioManager.playSFX('game_over');
        audioManager.stopBGM();

        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x000000, 0.8).setDepth(999);
        
        this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 - 80, '游戏结束', { 
            fontFamily: 'monospace', fontSize: '64px', fill: '#ff4444' 
        }).setOrigin(0.5).setDepth(1000).setStroke('#000', 8);

        this.add.text(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2 - 20, message, { 
            fontFamily: 'monospace', fontSize: '28px', fill: '#ffffff' 
        }).setOrigin(0.5).setDepth(1000);

        const retryBtn = this.add.text(CONFIG.GAME_WIDTH / 2 - 100, CONFIG.GAME_HEIGHT / 2 + 60, 
            '重试', { fontFamily: 'monospace', fontSize: '28px', fill: '#00ff00' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(1000);

        const menuBtn = this.add.text(CONFIG.GAME_WIDTH / 2 + 100, CONFIG.GAME_HEIGHT / 2 + 60, 
            '返回菜单', { fontFamily: 'monospace', fontSize: '28px', fill: '#ffd700' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(1000);

        retryBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            gameState.startLevel(gameState.currentLevel);
            this.scene.restart();
        });

        menuBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseOverlay.setVisible(this.isPaused);
        this.pauseText.setVisible(this.isPaused);
        
        if (this.isPaused) {
            audioManager.pauseBGM();
        } else {
            audioManager.resumeBGM();
        }
    }

    updateHUD() {
        this.goldText.setText(`金条: ${this.goldCollected} / ${this.totalGold}`);
        this.scoreText.setText(`分数: ${gameState.score}`);
    }
}
