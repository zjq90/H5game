class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        this.load.image('miner_hat', 'assets/images/miner_hat.png');
    }

    create() {
        this.scene.start('PreloadScene');
    }
}