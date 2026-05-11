class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.PAUSE });
    }
    
    create() {
        this.createBackground();
        this.createTitle();
        this.createButtons();
        
        this.input.keyboard.once('keydown-ESC', () => {
            this.resumeGame();
        });
    }
    
    createBackground() {
        const overlay = this.add.rectangle(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2,
            GameConfig.WIDTH,
            GameConfig.HEIGHT,
            0x000000,
            0.7
        );
    }
    
    createTitle() {
        this.add.text(
            GameConfig.WIDTH / 2,
            100,
            '游戏暂停',
            {
                fontSize: '48px',
                fill: '#ffffff',
                fontStyle: 'bold'
            }
        ).setOrigin(0.5);
    }
    
    createButtons() {
        const centerY = GameConfig.HEIGHT / 2;
        const spacing = 80;
        
        this.resumeButton = this.add.text(
            GameConfig.WIDTH / 2,
            centerY - 40,
            '继续游戏',
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.quitButton = this.add.text(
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
        this.resumeButton.on('pointerdown', () => {
            this.resumeGame();
        });
        
        this.quitButton.on('pointerdown', () => {
            this.quitToMenu();
        });
        
        [this.resumeButton, this.quitButton].forEach(btn => {
            btn.on('pointerover', () => {
                btn.setStyle({ fill: '#ffff00' });
            });
            btn.on('pointerout', () => {
                btn.setStyle({ fill: '#ffffff' });
            });
        });
    }
    
    resumeGame() {
        this.scene.stop();
        this.scene.resume(GameConfig.SCENES.GAME);
    }
    
    quitToMenu() {
        this.scene.stop(GameConfig.SCENES.GAME);
        this.scene.stop();
        this.scene.start(GameConfig.SCENES.MENU);
    }
}
