class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        this.load.on('complete', () => {
            console.log('BootScene: 资源加载完成');
        });
    }

    create() {
        console.log('BootScene: 启动游戏');
        audioManager.init();
        this.scene.start('PreloadScene');
    }
}