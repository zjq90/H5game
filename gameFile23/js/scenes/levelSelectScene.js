class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super(SCENE_NAMES.LEVEL_SELECT);
    }

    create() {
        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x1a1a2e);
        
        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            60,
            '选择关卡',
            { fontFamily: 'monospace', fontSize: '48px', fill: '#ffd700' }
        ).setOrigin(0.5).setStroke('#000', 6).setDepth(10);

        const levelsPerPage = 25;
        const totalPages = Math.ceil(LEVELS.length / levelsPerPage);
        this.currentPage = 0;

        this.levelContainer = this.add.container(0, 0);
        this.createLevelGrid(this.currentPage, levelsPerPage);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT - 80,
            `第 ${this.currentPage + 1} / ${totalPages} 页`,
            { fontFamily: 'monospace', fontSize: '20px', fill: '#ffffff' }
).setOrigin(0.5).setDepth(10).setName('pageText');

        const prevBtn = this.add.text(
            80,
            CONFIG.GAME_HEIGHT - 80,
            '上一页',
            { fontFamily: 'monospace', fontSize: '20px', fill: '#ffd700' }
).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

        const nextBtn = this.add.text(
            CONFIG.GAME_WIDTH - 80,
            CONFIG.GAME_HEIGHT - 80,
            '下一页',
            { fontFamily: 'monospace', fontSize: '20px', fill: '#ffd700' }
).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

        prevBtn.on('pointerdown', () => {
            if (this.currentPage > 0) {
                audioManager.playSFX('button_click');
                this.currentPage--;
                this.levelContainer.removeAll(true);
                this.createLevelGrid(this.currentPage, levelsPerPage);
                const pageText = this.children.getByName('pageText');
                if (pageText) {
                    pageText.setText(`第 ${this.currentPage + 1} / ${totalPages} 页`);
                }
            }
        });

        nextBtn.on('pointerdown', () => {
            if (this.currentPage < totalPages - 1) {
                audioManager.playSFX('button_click');
                this.currentPage++;
                this.levelContainer.removeAll(true);
                this.createLevelGrid(this.currentPage, levelsPerPage);
                const pageText = this.children.getByName('pageText');
                if (pageText) {
                    pageText.setText(`第 ${this.currentPage + 1} / ${totalPages} 页`);
                }
            }
        });

        const backBtn = this.add.text(
            100,
            60,
            '返回',
            { fontFamily: 'monospace', fontSize: '24px', fill: '#ffffff' }
).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

        backBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });

        const randomBtn = this.add.text(
            CONFIG.GAME_WIDTH - 120,
            60,
            '随机关卡',
            { fontFamily: 'monospace', fontSize: '24px', fill: '#00ff00' }
).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

        randomBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            const randomLevel = Math.floor(Math.random() * LEVELS.length) + 1;
            gameState.maxUnlockedLevel = Math.max(gameState.maxUnlockedLevel, randomLevel);
            gameState.startLevel(randomLevel);
            this.scene.start(SCENE_NAMES.GAME);
        });

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT - 40,
            '所有关卡已解锁，可自由选择挑战',
            { fontFamily: 'monospace', fontSize: '14px', fill: '#888888' }
).setOrigin(0.5).setDepth(10);
    }

    createLevelGrid(page, levelsPerPage) {
        const startX = 80;
        const startY = 130;
        const spacingX = 60;
        const spacingY = 50;
        const levelsPerRow = 10;

        const startLevel = page * levelsPerPage;
        const endLevel = Math.min(startLevel + levelsPerPage, LEVELS.length);

        for (let i = startLevel; i < endLevel; i++) {
            const level = LEVELS[i];
            const levelNum = i + 1;
            const isCompleted = levelNum <= gameState.levelsCompleted.length && gameState.levelsCompleted[levelNum - 1];
            
            const col = (i - startLevel) % levelsPerRow;
            const row = Math.floor((i - startLevel) / levelsPerRow);
            
            const x = startX + col * spacingX;
            const y = startY + row * spacingY;
            
            const bgColor = 0x333366;
            const textColor = '#ffffff';
            const borderColor = isCompleted ? 0x00ff00 : 0xffd700;

            const bg = this.add.rectangle(x, y, 50, 40, bgColor).setStrokeStyle(2, borderColor);

            const text = this.add.text(x, y, levelNum.toString(), {
                fontFamily: 'monospace',
                fontSize: '20px',
                fill: textColor
            }).setOrigin(0.5);

            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerover', () => bg.setFillStyle(0x444488));
            bg.on('pointerout', () => bg.setFillStyle(0x333366));
            bg.on('pointerdown', () => {
                audioManager.playSFX('button_click');
                gameState.maxUnlockedLevel = Math.max(gameState.maxUnlockedLevel, levelNum);
                gameState.startLevel(levelNum);
                this.scene.start(SCENE_NAMES.GAME);
            });

            this.levelContainer.add([bg, text]);

            if (isCompleted) {
                this.add.image(x + 15, y - 15, 'star')
                    .setScale(0.8)
                    .setDepth(5);
            }
        }
    }
}
