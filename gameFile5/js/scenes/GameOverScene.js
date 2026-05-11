class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.GAME_OVER });
    }
    
    create() {
        this.audioManager = new AudioManager(this);
        this.audioManager.loadSounds();
        
        this.createBackground();
        this.createTitle();
        this.createStats();
        this.createButtons();
    }
    
    createBackground() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0x1a0000, 1);
        graphics.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);
        
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * GameConfig.WIDTH;
            const y = Math.random() * GameConfig.HEIGHT;
            const size = Math.random() * 3 + 1;
            graphics.fillStyle(0x440000, Math.random() * 0.5 + 0.2);
            graphics.fillCircle(x, y, size);
        }
    }
    
    createTitle() {
        this.add.text(
            GameConfig.WIDTH / 2,
            120,
            '游戏结束',
            {
                fontSize: '64px',
                fill: '#ff4444',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        this.add.text(
            GameConfig.WIDTH / 2,
            200,
            'GAME OVER',
            {
                fontSize: '24px',
                fill: '#aa0000'
            }
        ).setOrigin(0.5);
    }
    
    createStats() {
        const centerY = GameConfig.HEIGHT / 2 - 20;
        
        this.add.text(
            GameConfig.WIDTH / 2,
            centerY - 40,
            `最终分数`,
            {
                fontSize: '28px',
                fill: '#aaaaaa'
            }
        ).setOrigin(0.5);
        
        this.add.text(
            GameConfig.WIDTH / 2,
            centerY + 10,
            GlobalState.score.toString(),
            {
                fontSize: '56px',
                fill: '#ffff00',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 3
            }
        ).setOrigin(0.5);
        
        this.add.text(
            GameConfig.WIDTH / 2,
            centerY + 80,
            `难度: ${this.getDifficultyText()}`,
            {
                fontSize: '20px',
                fill: '#888888'
            }
        ).setOrigin(0.5);
    }
    
    getDifficultyText() {
        switch (GlobalState.difficulty) {
            case GameConfig.DIFFICULTIES.EASY:
                return '简单';
            case GameConfig.DIFFICULTIES.NORMAL:
                return '普通';
            case GameConfig.DIFFICULTIES.HARD:
                return '困难';
            default:
                return '普通';
        }
    }
    
    createButtons() {
        const centerY = GameConfig.HEIGHT / 2 + 150;
        const spacing = 90;
        
        this.retryButton = this.add.text(
            GameConfig.WIDTH / 2,
            centerY - 40,
            '重新开始',
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.menuButton = this.add.text(
            GameConfig.WIDTH / 2,
            centerY + spacing - 40,
            '返回主菜单',
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.setupEvents();
    }
    
    setupEvents() {
        this.retryButton.on('pointerdown', () => {
            this.retryGame();
        });
        
        this.menuButton.on('pointerdown', () => {
            this.goToMenu();
        });
        
        [this.retryButton, this.menuButton].forEach(btn => {
            btn.on('pointerover', () => {
                btn.setStyle({ fill: '#ffff00' });
            });
            btn.on('pointerout', () => {
                btn.setStyle({ fill: '#ffffff' });
            });
        });
    }
    
    retryGame() {
        GlobalState.lives = GameConfig.MAX_LIVES;
        GlobalState.score = 0;
        GlobalState.currentLevel = 1;
        GlobalState.checkpoint = null;
        
        this.audioManager.stopBGM();
        this.scene.stop(GameConfig.SCENES.GAME);
        this.scene.stop();
        this.scene.start(GameConfig.SCENES.GAME);
    }
    
    goToMenu() {
        this.audioManager.stopBGM();
        this.scene.stop(GameConfig.SCENES.GAME);
        this.scene.stop();
        this.scene.start(GameConfig.SCENES.MENU);
    }
}
