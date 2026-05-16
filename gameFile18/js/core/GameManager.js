class GameManager {
    constructor() {
        this.game = null;
        this.init();
    }

    init() {
        const config = {
            type: Phaser.AUTO,
            width: GameConfig.width,
            height: GameConfig.height,
            parent: 'game-container',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: [
                BootScene,
                PreloadScene,
                MenuScene,
                GameScene,
                LevelCompleteScene,
                GameOverScene
            ],
            backgroundColor: '#1a1a2e',
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH
            }
        };

        this.game = new Phaser.Game(config);
    }

    getScene(sceneName) {
        return this.game.scene.getScene(sceneName);
    }

    switchScene(sceneName, data = {}) {
        this.game.scene.start(sceneName, data);
    }

    pauseGame() {
        this.game.scene.pause();
    }

    resumeGame() {
        this.game.scene.resume();
    }

    restart() {
        this.game.scene.restart();
    }

    destroy() {
        this.game.destroy(true);
    }
}