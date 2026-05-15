class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        const progressBar = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            400, 30, 0x333333
        );
        progressBar.setStrokeStyle(2, 0xffffff);

        const progress = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2 - 195,
            GAME_CONFIG.HEIGHT / 2,
            0, 26, 0xe74c3c
        );
        progress.setOrigin(0, 0.5);

        const loadingText = this.add.text(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2 - 50,
            'LOADING...', {
                fontFamily: 'Arial',
                fontSize: '24px',
                fill: '#ffffff',
                fontWeight: 'bold'
            }
        );
        loadingText.setOrigin(0.5);

        this.load.on('progress', (value) => {
            progress.width = 390 * value;
        });

        this.load.on('complete', () => {
            this.scene.start('MenuScene');
        });
    }

    create() {
    }
}
