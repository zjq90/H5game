const phaserConfig = {
    type: Phaser.AUTO,
    width: GameConfig.GAME_WIDTH,
    height: GameConfig.GAME_HEIGHT,
    parent: 'phaser-game',
    scene: [BootScene, PreloadScene, GameScene],
    backgroundColor: '#1a472a',
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

let game;

window.game = null;

function initGame() {
    if (!game) {
        game = new Phaser.Game(phaserConfig);
        window.game = game;
        console.log('斗牛游戏已初始化');
    }
}

window.addEventListener('load', () => {
    console.log('页面完全加载');
    initGame();
});