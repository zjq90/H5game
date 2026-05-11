class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.MENU });
    }
    
    create() {
        this.audioManager = new AudioManager(this);
        this.audioManager.loadSounds();
        this.audioManager.playBGM('menu');
        
        this.createBackground();
        this.createTitle();
        this.createMenu();
        this.createInstructions();
    }
    
    createBackground() {
        const graphics = this.add.graphics();
        
        graphics.fillStyle(0x1a1a2e, 1);
        graphics.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);
        
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * GameConfig.WIDTH;
            const y = Math.random() * GameConfig.HEIGHT;
            const size = Math.random() * 2 + 1;
            graphics.fillStyle(0xffffff, Math.random() * 0.5 + 0.3);
            graphics.fillCircle(x, y, size);
        }
        
        this.stars = graphics;
    }
    
    createTitle() {
        const title = this.add.text(
            GameConfig.WIDTH / 2,
            100,
            'METAL STORM',
            {
                fontSize: '64px',
                fontFamily: 'Arial',
                fill: '#ff4444',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        this.add.text(
            GameConfig.WIDTH / 2,
            160,
            '经典横版射击游戏',
            {
                fontSize: '24px',
                fill: '#cccccc'
            }
        ).setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            y: 105,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    createMenu() {
        const menuY = 250;
        const spacing = 70;
        
        this.startButton = this.add.text(
            GameConfig.WIDTH / 2,
            menuY,
            '开始游戏',
            {
                fontSize: '32px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.difficultyButton = this.add.text(
            GameConfig.WIDTH / 2,
            menuY + spacing,
            '难度选择: ' + this.getDifficultyText(),
            {
                fontSize: '24px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.optionsButton = this.add.text(
            GameConfig.WIDTH / 2,
            menuY + spacing * 2,
            '音效设置',
            {
                fontSize: '24px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        this.setupButtonEvents();
    }
    
    setupButtonEvents() {
        this.input.setDefaultCursor('pointer');
        
        this.startButton.on('pointerdown', (pointer) => {
            console.log('开始游戏按钮被点击');
            try {
                this.startGame();
            } catch (error) {
                console.error('开始游戏时出错:', error);
            }
        });
        
        this.difficultyButton.on('pointerdown', () => {
            console.log('难度按钮被点击');
            this.cycleDifficulty();
        });
        
        this.optionsButton.on('pointerdown', () => {
            console.log('设置按钮被点击');
            this.scene.start(GameConfig.SCENES.OPTIONS);
        });
        
        const buttons = [this.startButton, this.difficultyButton, this.optionsButton];
        
        buttons.forEach(btn => {
            btn.on('pointerover', () => {
                btn.setStyle({ fill: '#ffff00' });
            });
            btn.on('pointerout', () => {
                btn.setStyle({ fill: '#ffffff' });
            });
            btn.setInteractive(new Phaser.Geom.Rectangle(
                -btn.width / 2, 
                -btn.height / 2, 
                btn.width, 
                btn.height
            ), Phaser.Geom.Rectangle.Contains);
        });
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
    
    cycleDifficulty() {
        const difficulties = [
            GameConfig.DIFFICULTIES.EASY,
            GameConfig.DIFFICULTIES.NORMAL,
            GameConfig.DIFFICULTIES.HARD
        ];
        
        const currentIndex = difficulties.indexOf(GlobalState.difficulty);
        const nextIndex = (currentIndex + 1) % difficulties.length;
        GlobalState.difficulty = difficulties[nextIndex];
        
        this.difficultyButton.setText('难度选择: ' + this.getDifficultyText());
    }
    
    createInstructions() {
        const instructions = [
            '方向键: 移动 / 蹲下',
            'Z: 射击',
            'X: 跳跃',
            'C: 使用炸弹',
            'ESC: 暂停'
        ];
        
        instructions.forEach((text, index) => {
            this.add.text(
                50,
                GameConfig.HEIGHT - 150 + index * 25,
                text,
                {
                    fontSize: '16px',
                    fill: '#aaaaaa'
                }
            );
        });
        
        this.add.text(
            GameConfig.WIDTH - 50,
            GameConfig.HEIGHT - 50,
            '版本 1.0.0',
            {
                fontSize: '14px',
                fill: '#666666'
            }
        ).setOrigin(1, 0.5);
    }
    
    startGame() {
        console.log('开始游戏...');
        
        try {
            GlobalState.score = 0;
            GlobalState.lives = GameConfig.MAX_LIVES;
            GlobalState.currentWeapon = GameConfig.WEAPONS.PISTOL;
            GlobalState.weaponLevel = 1;
            GlobalState.currentLevel = 1;
            GlobalState.checkpoint = null;
            GlobalState.hasFlamethrower = false;
            
            console.log('停止所有背景音乐...');
            AudioManager.stopAllBGM();
            
            console.log('切换到 GameScene...');
            
            this.time.delayedCall(100, () => {
                try {
                    this.scene.start(GameConfig.SCENES.GAME);
                    console.log('场景切换成功');
                } catch (error) {
                    console.error('场景切换时出错:', error);
                }
            });
        } catch (error) {
            console.error('startGame 出错:', error);
        }
    }
}
