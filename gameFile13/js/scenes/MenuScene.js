class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a1a2e');
        
        this.add.text(GameConfig.width / 2, 100, '网球大师', {
            fontSize: '72px',
            fill: '#00ff88',
            fontStyle: 'bold',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00ff88',
                blur: 30,
                fill: true
            }
        }).setOrigin(0.5);

        this.add.text(GameConfig.width / 2, 180, 'TENNIS MASTER', {
            fontSize: '24px',
            fill: '#888888',
            letterSpacing: 10
        }).setOrigin(0.5);

        const startButton = this.add.text(GameConfig.width / 2, 350, '开始游戏', {
            fontSize: '32px',
            fill: '#ffffff',
            backgroundColor: '#00ff88',
            padding: { x: 60, y: 15 }
        }).setOrigin(0.5).setInteractive();

        startButton.on('pointerover', () => {
            startButton.setFill('#1a1a2e');
        });

        startButton.on('pointerout', () => {
            startButton.setFill('#ffffff');
        });

        startButton.on('pointerdown', () => {
            this.showDifficultySelect();
        });

        const quickMatchButton = this.add.text(GameConfig.width / 2, 430, '快速比赛', {
            fontSize: '24px',
            fill: '#ffffff',
            backgroundColor: '#444466',
            padding: { x: 50, y: 12 }
        }).setOrigin(0.5).setInteractive();

        quickMatchButton.on('pointerover', () => {
            quickMatchButton.setFill('#00ff88');
        });

        quickMatchButton.on('pointerout', () => {
            quickMatchButton.setFill('#ffffff');
        });

        quickMatchButton.on('pointerdown', () => {
            this.game.mode = 'quick';
            this.game.difficulty = 'medium';
            this.startGame();
        });

        const controlsText = this.add.text(GameConfig.width / 2, 550, 
            '移动: 方向键/WASD\n击球: 空格键\n上旋: Q | 下旋: E', {
            fontSize: '16px',
            fill: '#aaaaaa',
            align: 'center'
        }).setOrigin(0.5);

        this.difficultyContainer = this.add.container(GameConfig.width / 2, 500);
        this.difficultyContainer.setVisible(false);

        const difficulties = ['简单', '中等', '困难'];
        const difficultyKeys = ['easy', 'medium', 'hard'];
        
        difficulties.forEach((diff, i) => {
            const btn = this.add.text(0, i * 60, diff, {
                fontSize: '24px',
                fill: '#ffffff',
                backgroundColor: '#336699',
                padding: { x: 40, y: 10 }
            }).setOrigin(0.5).setInteractive();

            btn.on('pointerover', () => btn.setFill('#00ff88'));
            btn.on('pointerout', () => btn.setFill('#ffffff'));
            btn.on('pointerdown', () => {
                this.game.difficulty = difficultyKeys[i];
                this.startGame();
            });

            this.difficultyContainer.add(btn);
        });
    }

    showDifficultySelect() {
        this.difficultyContainer.setVisible(true);
    }

    startGame() {
        try {
            if (!this.game.mode) {
                this.game.mode = 'quick';
            }
            if (!this.game.difficulty) {
                this.game.difficulty = 'medium';
            }
            
            this.scene.start('GameScene');
            this.scene.launch('UIScene');
        } catch(e) {
            console.error('Start game error:', e);
        }
    }
}
