class MenuScene extends Phaser.Scene {
    constructor() {
        super(SCENE_NAMES.MENU);
    }

    create() {
        const bgColor = LEVEL_THEMES.FOREST.bgColor;
        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x1a1a2e);
        
        this.addParticles();
        
        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            100,
            '淘金者',
            { fontFamily: 'monospace', fontSize: '72px', fill: '#ffd700' }
        ).setOrigin(0.5).setStroke('#000', 10).setDepth(10);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            160,
            'LODE RUNNER',
            { fontFamily: 'monospace', fontSize: '28px', fill: '#ffffff' }
        ).setOrigin(0.5).setStroke('#000', 4).setDepth(10);

        const menuItems = [
            { text: '开始游戏', action: () => this.startGame() },
            { text: '选择关卡', action: () => this.selectLevel() },
            { text: '选择皮肤', action: () => this.selectSkin() },
            { text: '游戏说明', action: () => this.showHelp() },
            { text: '退出游戏', action: () => this.exitGame() }
        ];

        const startY = 250;
        const spacing = 60;

        menuItems.forEach((item, index) => {
            const y = startY + index * spacing;
            
            const button = this.add.text(
                CONFIG.GAME_WIDTH / 2,
                y,
                item.text,
                { fontFamily: 'monospace', fontSize: '28px', fill: '#ffffff' }
            ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

            button.on('pointerover', () => {
                button.setFill('#ffd700');
                button.setFontSize(32);
                audioManager.playSFX('button_click');
            });

            button.on('pointerout', () => {
                button.setFill('#ffffff');
                button.setFontSize(28);
            });

            button.on('pointerdown', () => {
                audioManager.playSFX('button_click');
                item.action();
            });
        });

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT - 80,
            `已解锁关卡: ${gameState.maxUnlockedLevel} / ${LEVELS.length}`,
            { fontFamily: 'monospace', fontSize: '18px', fill: '#aaaaaa' }
        ).setOrigin(0.5).setDepth(10);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT - 50,
            `总收集金条: ${gameState.totalGoldCollected}`,
            { fontFamily: 'monospace', fontSize: '18px', fill: '#ffd700' }
        ).setOrigin(0.5).setDepth(10);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT - 20,
            '版本 1.0 | 按 WASD 移动, J/K 挖洞',
            { fontFamily: 'monospace', fontSize: '14px', fill: '#666666' }
        ).setOrigin(0.5).setDepth(10);
    }

    addParticles() {
        const particles = this.add.particles(0, 0, 'gold', {
            lifespan: 3000,
            speed: { min: 20, max: 50 },
            scale: { start: 0.5, end: 0 },
            quantity: 2,
            frequency: 500,
            x: { min: 0, max: CONFIG.GAME_WIDTH },
            y: { min: 0, max: CONFIG.GAME_HEIGHT },
            emitting: true
        });
        particles.setDepth(1);
    }

    startGame() {
        gameState.startLevel(1);
        this.scene.start(SCENE_NAMES.GAME);
    }

    selectLevel() {
        this.scene.start(SCENE_NAMES.LEVEL_SELECT);
    }

    selectSkin() {
        this.scene.start(SCENE_NAMES.SKIN_SELECT);
    }

    showHelp() {
        const helpText = `
游戏操作:
  WASD - 上下左右移动
  J - 向左挖洞
  K - 向右挖洞
  ESC - 暂停游戏

游戏目标:
  收集所有金条
  通过粉色箭头出口完成关卡
  避开红色僧侣敌人

游戏特色:
  挖洞可以困住敌人
  收集道具获得特殊能力
  50+关卡等你挑战

祝你好运,淘金者!
        `;

        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, 600, 450, 0x000000, 0.9).setDepth(100);
        
        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 - 180,
            '游戏说明',
            { fontFamily: 'monospace', fontSize: '32px', fill: '#ffd700' }
        ).setOrigin(0.5).setDepth(101);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2,
            helpText,
            { fontFamily: 'monospace', fontSize: '18px', fill: '#ffffff', lineSpacing: 10 }
        ).setOrigin(0.5).setDepth(101);

        const closeBtn = this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 + 180,
            '点击关闭',
            { fontFamily: 'monospace', fontSize: '20px', fill: '#ffd700' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(101);

        closeBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            this.scene.restart();
        });
    }

    exitGame() {
        if (confirm('确定要退出游戏吗?')) {
            window.close();
        }
    }
}
