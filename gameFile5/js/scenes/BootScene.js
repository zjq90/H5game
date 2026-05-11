class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.BOOT });
    }
    
    preload() {
        const loadingText = this.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2,
            '加载中...',
            {
                fontSize: '32px',
                fill: '#ffffff'
            }
        ).setOrigin(0.5);
        
        const progressBar = this.add.graphics();
        progressBar.fillStyle(0x222222, 1);
        progressBar.fillRect(150, GameConfig.HEIGHT / 2 + 40, 500, 20);
        
        const progress = this.add.graphics();
        
        this.load.on('progress', (value) => {
            progress.clear();
            progress.fillStyle(0x0088ff, 1);
            progress.fillRect(150, GameConfig.HEIGHT / 2 + 40, 500 * value, 20);
        });
        
        this.load.on('complete', () => {
            progress.destroy();
            progressBar.destroy();
            loadingText.destroy();
        });
    }
    
    create() {
        this.audioManager = new AudioManager(this);
        this.audioManager.loadSounds();
        
        this.scene.start(GameConfig.SCENES.MENU);
    }
}
