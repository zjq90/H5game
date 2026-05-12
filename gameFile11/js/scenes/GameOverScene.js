export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a0000');
        
        this.add.text(240, 150, '游戏结束', {
            fontSize: '48px',
            fill: '#ff0000',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        this.add.text(240, 230, `得分: ${window.playerState.score}`, {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const goldEarned = Math.floor(window.playerState.score / 100);
        window.gameData.gold += goldEarned;
        
        this.add.text(240, 280, `获得金币: +${goldEarned} 💰`, {
            fontSize: '20px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        const retryBtn = this.add.text(240, 380, '重新挑战', {
            fontSize: '22px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.retryGame())
            .on('pointerover', () => retryBtn.setFill('#00ffff'))
            .on('pointerout', () => retryBtn.setFill('#ffffff'));
        
        const menuBtn = this.add.text(240, 430, '返回主菜单', {
            fontSize: '22px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => menuBtn.setFill('#00ffff'))
            .on('pointerout', () => menuBtn.setFill('#ffffff'));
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
        this.scene.start('GameScene');
    }
}