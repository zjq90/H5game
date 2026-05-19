import { GameScene } from './scenes/GameScene.js';
import { uiManager } from './utils/uiManager.js';

class Game {
    constructor() {
        this.phaserGame = null;
        this.scene = null;
        this.init();
    }

    init() {
        uiManager.init(this);
    }

    startGame() {
        if (this.phaserGame) {
            this.phaserGame.destroy(true);
        }
        
        const config = {
            type: Phaser.AUTO,
            width: window.innerWidth,
            height: window.innerHeight,
            parent: 'game-container',
            scene: [GameScene],
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            backgroundColor: '#1a1a2e'
        };
        
        this.phaserGame = new Phaser.Game(config);
        
        this.phaserGame.events.once('ready', () => {
            this.scene = this.phaserGame.scene.getScene('GameScene');
        });
        
        window.addEventListener('resize', () => {
            if (this.phaserGame) {
                this.phaserGame.scale.resize(window.innerWidth, window.innerHeight);
            }
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});

export { Game };
