class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.VICTORY });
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
        graphics.fillStyle(0x001a00, 1);
        graphics.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);
        
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * GameConfig.WIDTH;
            const y = Math.random() * GameConfig.HEIGHT;
            const size = Math.random() * 3 + 1;
            graphics.fillStyle(0x004400, Math.random() * 0.5 + 0.2);
            graphics.fillCircle(x, y, size);
        }
        
        this.createFireworks();
    }
    
    createFireworks() {
        for (let i = 0; i < 5; i++) {
            this.time.delayedCall(i * 800, () => {
                const x = Math.random() * GameConfig.WIDTH;
                const y = Math.random() * GameConfig.HEIGHT * 0.6;
                
                const particles = this.add.particles(x, y, {
                    x: 0,
                    y: 0,
                    speed: { min: 100, max: 200 },
                    angle: { min: 0, max: 360 },
                    scale: { start: 1, end: 0 },
                    lifespan: 1000,
                    tint: [0xff4444, 0x44ff44, 0x4444ff, 0xffff44, 0xff44ff],
                    quantity: 30,
                    gravityY: 100
                });
                
                this.time.delayedCall(1500, () => particles.destroy());
            });
        }
    }
    
    createTitle() {
        const title = this.add.text(
            GameConfig.WIDTH / 2,
            120,
            '胜利!',
            {
                fontSize: '72px',
                fill: '#44ff44',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scale: 1.1,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.add.text(
            GameConfig.WIDTH / 2,
            220,
            'MISSION COMPLETE',
            {
                fontSize: '24px',
                fill: '#44aa44'
            }
        ).setOrigin(0.5);
    }
    
    createStats() {
        const centerY = GameConfig.HEIGHT / 2 + 20;
        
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
        
        if (GlobalState.lives > 0) {
            this.add.text(
                GameConfig.WIDTH / 2,
                centerY + 110,
                `剩余生命: ${GlobalState.lives}`,
                {
                    fontSize: '18px',
                    fill: '#ff4444'
                }
            ).setOrigin(0.5);
        }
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
        const centerY = GameConfig.HEIGHT - 120;
        const spacing = 90;
        
        this.nextLevelButton = this.add.text(
            GameConfig.WIDTH / 2,
            centerY - 60,
            '再玩一次',
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.menuButton = this.add.text(
            GameConfig.WIDTH / 2,
            centerY + spacing - 60,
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
        this.nextLevelButton.on('pointerdown', () => {
            this.playAgain();
        });
        
        this.menuButton.on('pointerdown', () => {
            this.goToMenu();
        });
        
        [this.nextLevelButton, this.menuButton].forEach(btn => {
            btn.on('pointerover', () => {
                btn.setStyle({ fill: '#44ff44' });
            });
            btn.on('pointerout', () => {
                btn.setStyle({ fill: '#ffffff' });
            });
        });
    }
    
    playAgain() {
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
