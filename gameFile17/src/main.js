const gameConfig = {
    type: Phaser.AUTO,
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT,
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
        LevelSelectScene,
        BattleScene,
        TrainingScene
    ],
    backgroundColor: '#1a1a2e',
    pixelArt: false,
    antialias: true
};

const game = new Phaser.Game(gameConfig);

window.addEventListener('resize', () => {
    const canvas = document.querySelector('canvas');
    const container = document.getElementById('game-container');

    const windowRatio = window.innerWidth / window.innerHeight;
    const gameRatio = GAME_CONFIG.WIDTH / GAME_CONFIG.HEIGHT;

    let width, height;

    if (windowRatio > gameRatio) {
        height = window.innerHeight;
        width = height * gameRatio;
    } else {
        width = window.innerWidth;
        height = width / gameRatio;
    }

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
});

window.addEventListener('load', () => {
    window.dispatchEvent(new Event('resize'));
});
