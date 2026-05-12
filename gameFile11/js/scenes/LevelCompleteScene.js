export default class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelCompleteScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#001a00');
        
        this.add.text(240, 150, '关卡完成！', {
            fontSize: '42px',
            fill: '#00ff00',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        const levelNames = ['', '金', '木', '水', '火', '土', '日', '月'];
        this.add.text(240, 210, `第${window.gameData.currentLevel}关：${levelNames[window.gameData.currentLevel]}`, {
            fontSize: '20px',
            fill: '#ffff00'
        }).setOrigin(0.5);
        
        this.add.text(240, 260, `得分: ${window.playerState.score}`, {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const baseGold = 50 * window.gameData.currentLevel;
        const bonusGold = Math.floor(window.playerState.score / 50);
        const totalGold = baseGold + bonusGold;
        window.gameData.gold += totalGold;
        
        if (window.gameData.currentLevel >= window.gameData.unlockedLevels && 
            window.gameData.currentLevel < 7) {
            window.gameData.unlockedLevels = window.gameData.currentLevel + 1;
            this.add.text(240, 310, `解锁下一关！`, {
                fontSize: '16px',
                fill: '#00ffff'
            }).setOrigin(0.5);
        }
        
        this.add.text(240, 350, `基础奖励: +${baseGold} 💰`, {
            fontSize: '16px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        this.add.text(240, 380, `得分奖励: +${bonusGold} 💰`, {
            fontSize: '16px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        this.add.text(240, 410, `总计: +${totalGold} 💰`, {
            fontSize: '20px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        if (window.gameData.currentLevel < 7) {
            const nextBtn = this.add.text(240, 480, '下一关', {
                fontSize: '22px',
                fill: '#ffffff'
            }).setOrigin(0.5).setInteractive()
                .on('pointerdown', () => this.nextLevel())
                .on('pointerover', () => nextBtn.setFill('#00ffff'))
                .on('pointerout', () => nextBtn.setFill('#ffffff'));
        } else {
            this.add.text(240, 480, '恭喜通关全部关卡！', {
                fontSize: '24px',
                fill: '#ff00ff'
            }).setOrigin(0.5);
        }
        
        const menuBtn = this.add.text(240, 530, '返回主菜单', {
            fontSize: '20px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => menuBtn.setFill('#00ffff'))
            .on('pointerout', () => menuBtn.setFill('#ffffff'));
    }
    
    nextLevel() {
        window.gameData.currentLevel++;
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