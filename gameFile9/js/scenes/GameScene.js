class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.currentLevel = 1;
        this.isPaused = false;
        this.isGameOver = false;
    }

    init(data) {
        if (data.level) {
            this.currentLevel = data.level;
        }
    }

    create() {
        audioManager.init();
        audioManager.resume();
        audioManager.startBGM(Math.min((this.currentLevel - 1) * 0.1, 1));
        
        this.tileMap = this.add.group();
        this.bombs = this.add.group();
        this.enemies = this.add.group();
        this.powerups = this.add.group();
        this.explosions = this.add.group();
        
        this.createMap();
        this.createPlayer();
        this.createEnemies();
        this.createParticles();
        this.setupUI();
        this.setupCollisions();
        
        this.events.on('updateUI', this.updateUI, this);
        this.input.keyboard.on('keydown-R', () => this.restartLevel());
        this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    }

    createMap() {
        const mapGenerator = new MapGenerator();
        const mapData = mapGenerator.generate(this.currentLevel);
        
        this.map = mapData.map;
        this.spawnPos = mapData.spawn;
        this.exitPos = mapData.exit;
        this.exitOpen = false;
        
        for (let y = 0; y < GameConfig.MAP_HEIGHT; y++) {
            for (let x = 0; x < GameConfig.MAP_WIDTH; x++) {
                const tileType = this.map[y][x];
                const px = x * GameConfig.TILE_SIZE;
                const py = y * GameConfig.TILE_SIZE;
                
                const floor = this.add.rectangle(
                    px + GameConfig.TILE_SIZE / 2,
                    py + GameConfig.TILE_SIZE / 2,
                    GameConfig.TILE_SIZE - 2,
                    GameConfig.TILE_SIZE - 2,
                    0x1a202c
                );
                floor.setStrokeStyle(1, 0x2d3748);
                
                if (tileType === GameConfig.TILE.WALL) {
                    const wall = this.add.rectangle(
                        px + GameConfig.TILE_SIZE / 2,
                        py + GameConfig.TILE_SIZE / 2,
                        GameConfig.TILE_SIZE - 2,
                        GameConfig.TILE_SIZE - 2,
                        GameConfig.COLORS.WALL
                    );
                    wall.setStrokeStyle(2, 0x2d3748);
                    this.tileMap.add(wall);
                } else if (tileType === GameConfig.TILE.BRICK) {
                    const brick = this.add.rectangle(
                        px + GameConfig.TILE_SIZE / 2,
                        py + GameConfig.TILE_SIZE / 2,
                        GameConfig.TILE_SIZE - 4,
                        GameConfig.TILE_SIZE - 4,
                        GameConfig.COLORS.BRICK
                    );
                    brick.setStrokeStyle(2, 0xb7950f);
                    this.tileMap.add(brick);
                } else if (tileType === GameConfig.TILE.EXIT) {
                    this.exitSprite = this.add.rectangle(
                        px + GameConfig.TILE_SIZE / 2,
                        py + GameConfig.TILE_SIZE / 2,
                        GameConfig.TILE_SIZE - 4,
                        GameConfig.TILE_SIZE - 4,
                        0x2d3748
                    );
                    this.exitSprite.setStrokeStyle(2, 0x4a5568);
                }
            }
        }
    }

    createPlayer() {
        this.player = new Player(this, this.spawnPos.x, this.spawnPos.y);
    }

    createEnemies() {
        const enemyData = [
            { x: this.exitPos.x, y: this.exitPos.y, type: GameConfig.ENEMY.TYPES.PATROL }
        ];
        
        const patrolCount = 2 + Math.floor(this.currentLevel / 2);
        const chaseCount = Math.floor(this.currentLevel / 3);
        const eliteCount = Math.floor(this.currentLevel / 5);
        
        for (let i = 0; i < patrolCount; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) enemyData.push({ ...pos, type: GameConfig.ENEMY.TYPES.PATROL });
        }
        
        for (let i = 0; i < chaseCount; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) enemyData.push({ ...pos, type: GameConfig.ENEMY.TYPES.CHASE });
        }
        
        for (let i = 0; i < eliteCount; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) enemyData.push({ ...pos, type: GameConfig.ENEMY.TYPES.ELITE });
        }
        
        enemyData.forEach(data => {
            if (!(data.x === this.spawnPos.x && data.y === this.spawnPos.y)) {
                this.enemies.add(new Enemy(this, data.x, data.y, data.type));
            }
        });
    }

    getRandomEmptyPosition() {
        const emptyTiles = [];
        for (let y = 1; y < GameConfig.MAP_HEIGHT - 1; y++) {
            for (let x = 1; x < GameConfig.MAP_WIDTH - 1; x++) {
                if (this.map[y][x] === GameConfig.TILE.EMPTY) {
                    const dist = Math.abs(x - this.spawnPos.x) + Math.abs(y - this.spawnPos.y);
                    if (dist > 4) {
                        emptyTiles.push({ x, y });
                    }
                }
            }
        }
        
        if (emptyTiles.length > 0) {
            return emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
        }
        return null;
    }

    createParticles() {
        this.particles = this.add.particles(0, 0, {
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.3, end: 0 },
            lifespan: 500,
            quantity: 8,
            tint: [0xe67e22, 0xd35400, 0xf39c12],
            on: false
        });
    }

    setupUI() {
        this.updateUI();
    }

    setupCollisions() {
        this.physics.add.overlap(this.player, this.powerups, (player, powerup) => {
            powerup.collect(player);
        });
        
        this.physics.add.overlap(this.player, this.enemies, () => {
            this.player.takeDamage();
        });
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver || !this.player || !this.player.active) return;
        
        this.player.update(time, delta);
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) enemy.update(time, delta);
        });
    }

    checkEnemies() {
        const aliveEnemies = this.enemies.getChildren().filter(e => e.active);
        if (aliveEnemies.length === 0 && !this.exitOpen) {
            this.openExit();
        }
    }

    openExit() {
        this.exitOpen = true;
        this.tweens.add({
            targets: this.exitSprite,
            fillColor: GameConfig.COLORS.EXIT,
            strokeColor: 0x4ade80,
            duration: 500,
            ease: 'Power2'
        });
    }

    levelComplete() {
        audioManager.playVictory();
        this.isPaused = true;
        
        const overlay = this.add.rectangle(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            GameConfig.GAME_WIDTH,
            GameConfig.GAME_HEIGHT,
            0x000000,
            0.7
        );
        
        const text = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 - 30,
            '🎉 关卡完成！',
            { fontSize: '32px', fill: '#4ade80', fontStyle: 'bold' }
        ).setOrigin(0.5);
        
        const levelText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 + 10,
            `第 ${this.currentLevel} 关`,
            { fontSize: '20px', fill: '#a0a0a0' }
        ).setOrigin(0.5);
        
        const nextBtn = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 + 50,
            '下一关 →',
            { fontSize: '24px', fill: '#fff', backgroundColor: '#4ade80', padding: { x: 20, y: 10 } }
        ).setOrigin(0.5).setInteractive();
        
        nextBtn.on('pointerdown', () => {
            this.currentLevel++;
            this.restartLevel();
        });
    }

    gameOver() {
        this.isPaused = true;
        this.isGameOver = true;
        audioManager.stopBGM();
        
        const overlay = this.add.rectangle(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            GameConfig.GAME_WIDTH,
            GameConfig.GAME_HEIGHT,
            0x000000,
            0.8
        );
        
        const text = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 - 30,
            '💀 游戏结束',
            { fontSize: '32px', fill: '#ef4444', fontStyle: 'bold' }
        ).setOrigin(0.5);
        
        const restartBtn = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 + 30,
            '重新开始',
            { fontSize: '24px', fill: '#fff', backgroundColor: '#ef4444', padding: { x: 20, y: 10 } }
        ).setOrigin(0.5).setInteractive();
        
        restartBtn.on('pointerdown', () => {
            this.restartLevel();
        });
    }

    restartLevel() {
        audioManager.stopBGM();
        this.isGameOver = false;
        this.isPaused = false;
        this.scene.restart({ level: this.currentLevel });
    }

    togglePause() {
        this.isPaused = !this.isPaused;
    }

    shakeScreen() {
        this.cameras.main.shake(100, 0.02);
    }

    updateUI() {
        const event = new CustomEvent('updateGameUI', {
            detail: {
                level: this.currentLevel,
                lives: this.player ? this.player.lives : 3,
                bombs: this.player ? this.player.maxBombs : 1,
                range: this.player ? this.player.fireRange : 1,
                score: this.player ? this.player.score : 0
            }
        });
        window.dispatchEvent(event);
    }
}
