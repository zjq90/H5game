import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import BattleScene from './scenes/BattleScene.js';
import GameConfig from './config.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GameConfig.WIDTH,
    height: GameConfig.HEIGHT,
    backgroundColor: GameConfig.COLORS.BACKGROUND,
    pixelArt: false,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [BootScene, MenuScene, BattleScene]
};

const game = new Phaser.Game(config);

let lastTime = 0;
let frameCount = 0;
let fps = 0;

game.events.on(Phaser.Core.Events.TICK, (time) => {
    frameCount++;
    if (time - lastTime >= 1000) {
        fps = frameCount;
        frameCount = 0;
        lastTime = time;

        const fpsCounter = document.getElementById('fps-counter');
        if (fpsCounter) {
            fpsCounter.textContent = `FPS: ${fps}`;
        }
    }
});

window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});

export default game;
