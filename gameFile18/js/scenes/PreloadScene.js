class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload() {
        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(GameConfig.width / 2 - 160, GameConfig.height / 2 - 30, 320, 50);
        
        const loadingText = this.add.text(GameConfig.width / 2, GameConfig.height / 2 - 50, '加载中...', {
            fontFamily: 'Arial',
            fontSize: '20px',
            fill: '#ffffff'
        });
        loadingText.setOrigin(0.5);
        
        const percentText = this.add.text(GameConfig.width / 2, GameConfig.height / 2 - 5, '0%', {
            fontFamily: 'Arial',
            fontSize: '18px',
            fill: '#ffffff'
        });
        percentText.setOrigin(0.5);
        
        this.load.on('progress', (value) => {
            percentText.setText(parseInt(value * 100) + '%');
            progressBar.clear();
            progressBar.fillStyle(0xFFD700, 1);
            progressBar.fillRect(GameConfig.width / 2 - 150, GameConfig.height / 2 - 20, 300 * value, 30);
        });
        
        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
            percentText.destroy();
        });
    }

    create() {
        this.scene.start('MenuScene');
    }
}