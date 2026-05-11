import { GameScene } from './scenes/GameScene.js';
import { GameConfig } from './config/GameConfig.js';
import { gameState } from './state/GameState.js';

const config = {
    type: Phaser.AUTO,
    width: GameConfig.GAME_WIDTH,
    height: GameConfig.GAME_HEIGHT,
    backgroundColor: '#000000',
    scene: [GameScene],
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: false
        }
    }
};

let game = null;
let currentScene = null;

function initGame() {
    game = new Phaser.Game(config);
    
    game.events.once('ready', () => {
        currentScene = game.scene.getScene('GameScene');
        
        if (currentScene) {
            currentScene.events.on('gameEnd', handleGameEnd);
            currentScene.events.on('levelComplete', handleLevelComplete);
        }
    });
}

function handleGameEnd(data) {
    const mainMenu = document.getElementById('main-menu');
    const gameOver = document.getElementById('game-over');
    const victory = document.getElementById('victory');
    
    mainMenu.classList.add('hidden');
    victory.classList.add('hidden');
    gameOver.classList.remove('hidden');
    
    document.getElementById('final-score').textContent = data.score;
    document.getElementById('final-level').textContent = data.level;
}

function handleLevelComplete(data) {
    const victory = document.getElementById('victory');
    victory.classList.remove('hidden');
    document.getElementById('level-score').textContent = data.score;
}

function startGame(randomLevel = false) {
    const mainMenu = document.getElementById('main-menu');
    const gameOver = document.getElementById('game-over');
    const victory = document.getElementById('victory');
    
    mainMenu.classList.add('hidden');
    gameOver.classList.add('hidden');
    victory.classList.add('hidden');
    
    gameState.reset();
    gameState.useRandomLevels = randomLevel;
    
    if (game && currentScene) {
        currentScene.restartLevel();
    } else {
        initGame();
    }
}

function restartGame() {
    gameState.reset();
    
    if (currentScene) {
        currentScene.restartLevel();
    }
    
    const gameOver = document.getElementById('game-over');
    const victory = document.getElementById('victory');
    gameOver.classList.add('hidden');
    victory.classList.add('hidden');
}

function nextLevel() {
    if (currentScene) {
        currentScene.nextLevel();
    }
    
    const victory = document.getElementById('victory');
    victory.classList.add('hidden');
}

function showMainMenu() {
    const mainMenu = document.getElementById('main-menu');
    const gameOver = document.getElementById('game-over');
    const victory = document.getElementById('victory');
    
    mainMenu.classList.remove('hidden');
    gameOver.classList.add('hidden');
    victory.classList.add('hidden');
    
    gameState.reset();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('start-btn').addEventListener('click', () => startGame(false));
    document.getElementById('random-level-btn').addEventListener('click', () => startGame(true));
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    document.getElementById('menu-btn').addEventListener('click', showMainMenu);
    document.getElementById('next-level-btn').addEventListener('click', nextLevel);
    
    const menuBtnVictory = document.getElementById('menu-btn-victory');
    if (menuBtnVictory) {
        menuBtnVictory.addEventListener('click', showMainMenu);
    }
});
