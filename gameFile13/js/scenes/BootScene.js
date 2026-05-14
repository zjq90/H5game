class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    init() {
        this.gameState = GameState.MENU;
    }

    create() {
        this.scene.start('PreloadScene');
    }
}
