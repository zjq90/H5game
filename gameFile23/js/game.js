window.onload = function() {
    const config = {
        type: Phaser.AUTO,
        width: CONFIG.GAME_WIDTH,
        height: CONFIG.GAME_HEIGHT,
        parent: 'game-container',
        pixelArt: true,
        roundPixels: true,
        backgroundColor: '#1a1a2e',
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            max: {
                width: CONFIG.GAME_WIDTH,
                height: CONFIG.GAME_HEIGHT
            }
        },
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 0 },
                debug: false
            }
        },
        scene: [
            BootScene,
            MenuScene,
            LevelSelectScene,
            SkinSelectScene,
            GameScene
        ]
    };

    window.game = new Phaser.Game(config);

    window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }
    });

    window.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
};
