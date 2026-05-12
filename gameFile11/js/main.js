import BootScene from './scenes/BootScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import LevelSelectScene from './scenes/LevelSelectScene.js';
import ShopScene from './scenes/ShopScene.js';
import SettingsScene from './scenes/SettingsScene.js';
import DebugScene from './scenes/DebugScene.js';
import GameScene from './scenes/GameScene.js';
import PauseScene from './scenes/PauseScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import LevelCompleteScene from './scenes/LevelCompleteScene.js';

const config = {
    type: Phaser.AUTO,
    width: 480,
    height: 640,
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
        MainMenuScene,
        LevelSelectScene,
        ShopScene,
        SettingsScene,
        DebugScene,
        GameScene,
        PauseScene,
        GameOverScene,
        LevelCompleteScene
    ],
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);

window.gameData = {
    gold: 100,
    unlockedLevels: 1,
    levelPasswords: ['', 'WOOD', 'WATER', 'FIRE', 'EARTH', 'SUN', 'MOON'],
    weaponLevels: [1, 1, 1, 1, 1],
    maxWeaponLevel: 4,
    settings: {
        soundEnabled: true,
        musicEnabled: true,
        controlMode: 'keyboard'
    },
    debugMode: false,
    hasShield: false,
    currentLevel: 1
};

window.playerState = {
    health: 1,
    maxHealth: 1,
    bombs: 4,
    maxBombs: 20,
    speedLevel: 1,
    speedValues: [2, 3, 4, 5],
    currentWeapon: 0,
    score: 0,
    isPaused: false,
    isInvincible: false,
    hasShield: false,
    canUseBomb: true
};

window.audioManager = {
    context: null,
    sounds: {},
    music: null,
    init() {
        if (!this.context) {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playTone(frequency, duration, type = 'square', volume = 0.3) {
        if (!window.gameData.settings.soundEnabled) return;
        this.init();
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
        gainNode.gain.setValueAtTime(volume, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);
        oscillator.start();
        oscillator.stop(this.context.currentTime + duration);
    },
    playShoot() {
        this.playTone(800, 0.1, 'square', 0.2);
    },
    playBomb() {
        this.playTone(100, 0.5, 'sawtooth', 0.5);
        setTimeout(() => this.playTone(150, 0.3, 'square', 0.4), 100);
    },
    playHit() {
        this.playTone(200, 0.15, 'sawtooth', 0.4);
    },
    playPowerup() {
        this.playTone(600, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(800, 0.1, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(1000, 0.15, 'sine', 0.3), 200);
    },
    playExplosion() {
        this.playTone(100, 0.3, 'sawtooth', 0.4);
    },
    playBossWarning() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => this.playTone(400, 0.2, 'square', 0.3), i * 300);
        }
    }
};