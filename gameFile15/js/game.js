const config = {
    type: Phaser.AUTO,
    width: GameConfig.WIDTH,
    height: GameConfig.HEIGHT,
    parent: 'game-canvas',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [BootScene, GameScene, UIScene],
    pixelArt: true,
    antialias: true,
    disableVisibilityChange: true
};

const game = new Phaser.Game(config);

document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    audioManager.init();
    audioManager.resume();
    audioManager.play('bgm');
    game.scene.start('GameScene');
});

document.getElementById('restart-btn').addEventListener('click', () => {
    document.getElementById('game-over-screen').classList.add('hidden');
    audioManager.stopBGM();
    audioManager.play('bgm');
    game.scene.start('GameScene');
});

document.getElementById('resume-btn').addEventListener('click', () => {
    document.getElementById('pause-screen').classList.add('hidden');
    const gameScene = game.scene.getScene('GameScene');
    if (gameScene) {
        gameScene.isPaused = false;
        gameScene.scene.resume();
    }
});