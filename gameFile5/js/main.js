window.onload = function() {
    const config = {
        type: Phaser.AUTO,
        width: GameConfig.WIDTH,
        height: GameConfig.HEIGHT,
        parent: 'game-container',
        backgroundColor: '#1a1a2e',
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            min: {
                width: 400,
                height: 240
            },
            max: {
                width: 1600,
                height: 960
            }
        },
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: GameConfig.GRAVITY },
                debug: false
            }
        },
        pixelArt: true,
        roundPixels: true,
        scene: [
            BootScene,
            MenuScene,
            OptionsScene,
            GameScene,
            PauseScene,
            GameOverScene,
            VictoryScene
        ]
    };
    
    const game = new Phaser.Game(config);
    
    game.events.on('ready', () => {
        console.log('游戏已初始化');
    });
    
    game.events.on('error', (error) => {
        console.error('游戏错误:', error);
    });
};
