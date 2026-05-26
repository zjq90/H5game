class BootScene extends Phaser.Scene {
    constructor() {
        super(SCENE_NAMES.BOOT);
    }

    preload() {
        const loadingBar = this.add.graphics();
        const loadingText = this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 - 50,
            'LOADING...',
            { fontFamily: 'monospace', fontSize: '24px', fill: '#ffd700' }
        ).setOrigin(0.5);

        this.load.on('progress', (value) => {
            loadingBar.clear();
            loadingBar.fillStyle(0x333333);
            loadingBar.fillRect(CONFIG.GAME_WIDTH / 2 - 150, CONFIG.GAME_HEIGHT / 2, 300, 30);
            loadingBar.fillStyle(0xffd700);
            loadingBar.fillRect(CONFIG.GAME_WIDTH / 2 - 150, CONFIG.GAME_HEIGHT / 2, 300 * value, 30);
        });

        SpriteFactory.createAllSprites(this, gameState.selectedSkin);
    }

    create() {
        audioManager.init();
        
        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 - 100,
            '淘金者',
            { fontFamily: 'monospace', fontSize: '64px', fill: '#ffd700' }
        ).setOrigin(0.5).setStroke('#000', 8);

        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 - 30,
            'LODE RUNNER',
            { fontFamily: 'monospace', fontSize: '24px', fill: '#ffffff' }
        ).setOrigin(0.5);

        const startText = this.add.text(
            CONFIG.GAME_WIDTH / 2,
            CONFIG.GAME_HEIGHT / 2 + 50,
            '点击任意位置开始',
            { fontFamily: 'monospace', fontSize: '20px', fill: '#ffffff' }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: startText,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.input.once('pointerdown', () => {
            audioManager.resume();
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });

        this.input.keyboard.once('keydown', () => {
            audioManager.resume();
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });

        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
        }
    }
}
