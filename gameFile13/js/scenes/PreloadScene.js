class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    create() {
        this.add.text(GameConfig.width / 2, GameConfig.height / 2 - 50, '网球大师', {
            fontSize: '48px',
            fill: '#00ff88',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        const loadingText = this.add.text(GameConfig.width / 2, GameConfig.height / 2 + 50, '加载中...', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);

        this.time.delayedCall(1000, () => {
            loadingText.setText('点击开始');
            loadingText.setInteractive();
            loadingText.on('pointerdown', () => {
                this.scene.start('MenuScene');
            });
        });
    }
}
