class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(
            GameConfig.GAME_WIDTH / 2 - 160,
            GameConfig.GAME_HEIGHT / 2 - 25,
            320,
            50
        );

        const loadingText = this.make.text({
            x: GameConfig.GAME_WIDTH / 2,
            y: GameConfig.GAME_HEIGHT / 2 - 50,
            text: '加载中...',
            style: {
                font: '20px Arial',
                fill: '#ffffff'
            }
        });
        loadingText.setOrigin(0.5);

        const percentText = this.make.text({
            x: GameConfig.GAME_WIDTH / 2,
            y: GameConfig.GAME_HEIGHT / 2,
            text: '0%',
            style: {
                font: '18px Arial',
                fill: '#ffffff'
            }
        });
        percentText.setOrigin(0.5);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x4a90d9, 1);
            progressBar.fillRect(
                GameConfig.GAME_WIDTH / 2 - 150,
                GameConfig.GAME_HEIGHT / 2 - 15,
                300 * value,
                30
            );
            percentText.setText(Math.floor(value * 100) + '%');
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
            percentText.destroy();
        });
    }

    create() {
        console.log('PreloadScene: 资源预加载完成');
        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            '🎴 斗牛游戏',
            {
                font: 'bold 48px Arial',
                fill: '#ffd700',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 + 60,
            '点击下方"开始游戏"按钮开始',
            {
                font: '20px Arial',
                fill: '#ffffff'
            }
        ).setOrigin(0.5);

        audioManager.resume();
        this.scene.start('GameScene');
        console.log('PreloadScene: 已自动跳转到GameScene');
    }
}