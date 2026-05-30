import { GameScene } from './scenes/GameScene.js';
import { LevelsConfig, getTotalLevels } from './config/LevelsConfig.js';
import { Utils } from './utils/Utils.js';
import { soundManager } from './utils/SoundManager.js';

class GameApp {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.gameScene = null;
        this.isTwoPlayer = false;
        this.selectedLevel = 1;
        this.unlockedLevel = parseInt(localStorage.getItem('unlockedLevel') || '1');
        
        this.init();
    }

    init() {
        this.setupUI();
        this.generateLevelButtons();
        this.setupLoading();
        
        setTimeout(() => {
            this.hideLoading();
        }, 1500);
    }

    setupLoading() {
        const progressBar = document.getElementById('loading-progress');
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
            }
            progressBar.style.width = `${progress}%`;
        }, 150);
    }

    hideLoading() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
    }

    setupUI() {
        const singleBtn = document.getElementById('single-player-btn');
        const twoBtn = document.getElementById('two-player-btn');
        const startBtn = document.getElementById('start-btn');
        const resumeBtn = document.getElementById('resume-btn');
        const restartBtn = document.getElementById('restart-btn');
        const menuBtn = document.getElementById('menu-btn');
        const retryBtn = document.getElementById('retry-btn');
        const backMenuBtn = document.getElementById('back-menu-btn');

        singleBtn.addEventListener('click', () => {
            soundManager.playClick();
            this.isTwoPlayer = false;
            singleBtn.classList.add('active');
            twoBtn.classList.remove('active');
            document.getElementById('level-select').style.display = 'grid';
            this.generateLevelButtons();
        });

        twoBtn.addEventListener('click', () => {
            soundManager.playClick();
            this.isTwoPlayer = true;
            twoBtn.classList.add('active');
            singleBtn.classList.remove('active');
            document.getElementById('level-select').style.display = 'none';
        });

        startBtn.addEventListener('click', () => {
            soundManager.resumeContext();
            soundManager.playClick();
            this.startGame();
        });

        resumeBtn.addEventListener('click', () => {
            soundManager.playClick();
            if (this.gameScene) {
                this.gameScene.resume();
            }
        });

        restartBtn.addEventListener('click', () => {
            soundManager.playClick();
            if (this.gameScene) {
                this.gameScene.restart();
            }
        });

        menuBtn.addEventListener('click', () => {
            soundManager.playClick();
            if (this.gameScene) {
                this.gameScene.returnToMenu();
                this.gameScene.destroy();
                this.gameScene = null;
            }
        });

        retryBtn.addEventListener('click', () => {
            soundManager.playClick();
            if (this.gameScene) {
                this.gameScene.restart();
            }
        });

        backMenuBtn.addEventListener('click', () => {
            soundManager.playClick();
            if (this.gameScene) {
                this.gameScene.returnToMenu();
                this.gameScene.destroy();
                this.gameScene = null;
            }
        });
    }

    generateLevelButtons() {
        const levelGrid = document.getElementById('level-select');
        levelGrid.innerHTML = '';
        
        const totalLevels = getTotalLevels();
        
        for (let i = 1; i <= totalLevels; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.textContent = i;
            
            if (i > this.unlockedLevel) {
                btn.classList.add('locked');
                btn.disabled = true;
                btn.textContent = '🔒';
            }
            
            if (i === this.selectedLevel) {
                btn.classList.add('active');
            }
            
            btn.addEventListener('click', () => {
                if (i <= this.unlockedLevel) {
                    soundManager.playClick();
                    this.selectedLevel = i;
                    this.updateLevelSelection();
                }
            });
            
            levelGrid.appendChild(btn);
        }
    }

    updateLevelSelection() {
        const buttons = document.querySelectorAll('.level-btn');
        buttons.forEach((btn, index) => {
            btn.classList.toggle('active', index + 1 === this.selectedLevel);
        });
    }

    startGame() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        
        if (this.isTwoPlayer) {
            document.getElementById('player2-hud').classList.remove('hidden');
        }
        
        if (this.gameScene) {
            this.gameScene.destroy();
        }
        
        this.gameScene = new GameScene(this.canvas, this.isTwoPlayer);
        this.gameScene.startGame(this.isTwoPlayer ? 1 : this.selectedLevel);
        
        this.gameScene.updatePowerupUI(1);
        if (this.isTwoPlayer) {
            this.gameScene.updatePowerupUI(2);
        }
    }

    destroy() {
        if (this.gameScene) {
            this.gameScene.destroy();
            this.gameScene = null;
        }
    }
}

let gameApp;

window.addEventListener('DOMContentLoaded', () => {
    gameApp = new GameApp();
});

window.addEventListener('beforeunload', () => {
    if (gameApp) {
        gameApp.destroy();
    }
});

export default GameApp;
