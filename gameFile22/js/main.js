window.addEventListener('load', () => {
    const config = {
        type: Phaser.AUTO,
        parent: 'game-container',
        width: 960,
        height: 720,
        backgroundColor: '#0a0a1a',
        scene: [
            BootScene,
            MenuScene,
            LevelSelectScene,
            GameScene,
            GameOverScene,
            VictoryScene
        ],
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 0 },
                debug: false
            }
        },
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: 960,
            height: 720
        },
        render: {
            pixelArt: true,
            antialias: false
        }
    };
    
    const game = new Phaser.Game(config);
    
    window.addEventListener('resize', () => {
        game.scale.resize(window.innerWidth, window.innerHeight);
    });
    
    game.events.on('ready', () => {
        console.log('游戏初始化完成！');
    });
    
    game.events.on('error', (error) => {
        console.error('游戏错误:', error);
    });
});