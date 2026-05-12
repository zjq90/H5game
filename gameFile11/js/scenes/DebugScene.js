export default class DebugScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DebugScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2a');
        
        this.add.text(240, 50, '调试模式', {
            fontSize: '32px',
            fill: '#ff0000'
        }).setOrigin(0.5);
        
        window.gameData.debugMode = true;
        
        let y = 120;
        
        this.add.text(50, y, '快速测试关卡:', { fontSize: '16px', fill: '#00ffff' });
        y += 30;
        
        for (let i = 1; i <= 7; i++) {
            const btn = this.add.text(50 + (i - 1) % 3 * 150, y + Math.floor((i - 1) / 3) * 35, 
                `第${i}关`, {
                fontSize: '14px',
                fill: '#ffffff'
            }).setInteractive()
                .on('pointerdown', () => this.testLevel(i))
                .on('pointerover', () => btn.setFill('#00ffff'))
                .on('pointerout', () => btn.setFill('#ffffff'));
        }
        
        y += 100;
        this.add.text(50, y, 'BOSS测试:', { fontSize: '16px', fill: '#ff0000' });
        y += 30;
        
        const bossNames = ['金甲巨像', '树灵女王', '深海巨鲸', '火山领主', '大地守卫', '恒星核心', '月之祭司'];
        for (let i = 0; i < 7; i++) {
            const btn = this.add.text(50 + i % 3 * 150, y + Math.floor(i / 3) * 35, 
                bossNames[i], {
                fontSize: '12px',
                fill: '#ffffff'
            }).setInteractive()
                .on('pointerdown', () => this.testBoss(i + 1))
                .on('pointerover', () => btn.setFill('#ff0000'))
                .on('pointerout', () => btn.setFill('#ffffff'));
        }
        
        y += 120;
        this.add.text(50, y, '快捷功能:', { fontSize: '16px', fill: '#00ff00' });
        y += 30;
        
        const goldBtn = this.add.text(50, y, '+1000 金币', { fontSize: '14px', fill: '#ffd700' })
            .setInteractive()
            .on('pointerdown', () => {
                window.gameData.gold += 1000;
                window.audioManager.playPowerup();
                this.updateDisplay();
            });
        
        const maxWeaponBtn = this.add.text(180, y, '武器满级', { fontSize: '14px', fill: '#00ffff' })
            .setInteractive()
            .on('pointerdown', () => {
                window.gameData.weaponLevels = [4, 4, 4, 4, 4];
                window.audioManager.playPowerup();
            });
        
        const unlockBtn = this.add.text(300, y, '解锁全部', { fontSize: '14px', fill: '#00ff00' })
            .setInteractive()
            .on('pointerdown', () => {
                window.gameData.unlockedLevels = 7;
                window.audioManager.playPowerup();
            });
        
        y += 50;
        this.statusText = this.add.text(50, y, '', { fontSize: '12px', fill: '#888888' });
        this.updateDisplay();
        
        const backBtn = this.add.text(60, 610, '返回', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => backBtn.setFill('#00ffff'))
            .on('pointerout', () => backBtn.setFill('#ffffff'));
    }
    
    updateDisplay() {
        this.statusText.setText(`当前金币: ${window.gameData.gold} | 已解锁: ${window.gameData.unlockedLevels}关`);
    }
    
    testLevel(level) {
        window.gameData.currentLevel = level;
        window.playerState = {
            health: 1,
            maxHealth: 1,
            bombs: 20,
            maxBombs: 20,
            speedLevel: 4,
            speedValues: [2, 3, 4, 5],
            currentWeapon: 0,
            score: 0,
            isPaused: false,
            isInvincible: false,
            hasShield: true,
            canUseBomb: true
        };
        this.scene.start('GameScene');
    }
    
    testBoss(level) {
        window.gameData.currentLevel = level;
        window.playerState = {
            health: 1,
            maxHealth: 1,
            bombs: 20,
            maxBombs: 20,
            speedLevel: 4,
            speedValues: [2, 3, 4, 5],
            currentWeapon: 0,
            score: 0,
            isPaused: false,
            isInvincible: false,
            hasShield: true,
            canUseBomb: true,
            testBoss: true
        };
        this.scene.start('GameScene');
    }
}