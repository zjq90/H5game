import { GameConfig } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CharacterSelect } from './scenes/CharacterSelect.js';
import { LevelSelect } from './scenes/LevelSelect.js';
import { TightropeLevel } from './levels/TightropeLevel.js';
import { AnimalJumpLevel } from './levels/AnimalJumpLevel.js';
import { CannonLevel } from './levels/CannonLevel.js';
import { JugglingLevel } from './levels/JugglingLevel.js';
import { TrampolineLevel } from './levels/TrampolineLevel.js';
import { WheelEscapeLevel } from './levels/WheelEscapeLevel.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { audioManager } from './audio/AudioManager.js';

class CircusGame {
    constructor() {
        this.game = null;
        this.init();
    }

    init() {
        audioManager.init();

        const config = {
            ...GameConfig,
            type: Phaser.AUTO,
            scene: [
                BootScene,
                MenuScene,
                CharacterSelect,
                LevelSelect,
                TightropeLevel,
                AnimalJumpLevel,
                CannonLevel,
                JugglingLevel,
                TrampolineLevel,
                WheelEscapeLevel,
                GameOverScene
            ]
        };

        this.game = new Phaser.Game(config);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.game.pause = true;
            } else {
                this.game.pause = false;
                if (this.game.scene) {
                    const scenes = this.game.scene.scenes;
                    for (let scene of scenes) {
                        if (scene.scene.isActive()) {
                            audioManager.resume();
                            break;
                        }
                    }
                }
            }
        });

        this.hideLoadingScreen();
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const progressFill = document.getElementById('progress-fill');
        const loadingText = document.getElementById('loading-text');

        if (!loadingScreen) return;

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 90) progress = 90;
            progressFill.style.width = progress + '%';
            loadingText.textContent = Math.floor(progress) + '%';
        }, 100);

        setTimeout(() => {
            clearInterval(interval);
            progressFill.style.width = '100%';
            loadingText.textContent = '100%';
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                setTimeout(() => loadingScreen.style.display = 'none', 500);
            }, 300);
        }, 1500);
    }
}

window.addEventListener('load', () => {
    new CircusGame();
});
