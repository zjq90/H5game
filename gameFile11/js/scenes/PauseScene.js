export default class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }

    create() {
        this.add.rectangle(240, 320, 480, 640, 0x000000, 0.7);
        
        this.add.text(240, 200, '游戏暂停', {
            fontSize: '32px',
            fill: '#00ffff'
        }).setOrigin(0.5);
        
        this.add.text(240, 500, `生命: ❤️ x${window.playerState.health}`, {
            fontSize: '16px',
            fill: '#ff6666'
        }).setOrigin(0.5);
        
        const resumeBtn = this.add.text(240, 280, '继续游戏', {
            fontSize: '20px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.resumeGame())
            .on('pointerover', () => resumeBtn.setFill('#00ffff'))
            .on('pointerout', () => resumeBtn.setFill('#ffffff'));
        
        const retryBtn = this.add.text(240, 330, '重新开始', {
            fontSize: '20px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.retryGame())
            .on('pointerover', () => retryBtn.setFill('#00ffff'))
            .on('pointerout', () => retryBtn.setFill('#ffffff'));
        
        const quitBtn = this.add.text(240, 380, '返回主菜单', {
            fontSize: '20px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.quitToMenu())
            .on('pointerover', () => quitBtn.setFill('#00ffff'))
            .on('pointerout', () => quitBtn.setFill('#ffffff'));
        
        this.input.keyboard.once('keydown-ESC', () => this.resumeGame());
    }
    
    resumeGame() {
        window.playerState.isPaused = false;
        this.scene.stop();
        this.scene.resume('GameScene');
    }
    
    retryGame() {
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
            hasShield: window.gameData.hasShield,
            canUseBomb: true
        };
        this.scene.stop();
        this.scene.start('GameScene');
    }
    
    quitToMenu() {
        this.scene.stop('GameScene');
        this.scene.start('MainMenuScene');
    }
}