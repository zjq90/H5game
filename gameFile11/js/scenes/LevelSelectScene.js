export default class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2a');
        
        this.add.text(240, 50, '选择关卡', {
            fontSize: '32px',
            fill: '#00ffff'
        }).setOrigin(0.5);
        
        const levels = [
            { name: '第一关：金', theme: '金甲巨像', password: '' },
            { name: '第二关：木', theme: '树灵女王', password: 'WOOD' },
            { name: '第三关：水', theme: '深海巨鲸', password: 'WATER' },
            { name: '第四关：火', theme: '火山领主', password: 'FIRE' },
            { name: '第五关：土', theme: '大地守卫', password: 'EARTH' },
            { name: '第六关：日', theme: '恒星核心', password: 'SUN' },
            { name: '第七关：月', theme: '月之祭司', password: 'MOON' }
        ];
        
        levels.forEach((level, index) => {
            const isUnlocked = index < window.gameData.unlockedLevels;
            const y = 120 + index * 60;
            
            const btn = this.add.text(240, y, level.name, {
                fontSize: '18px',
                fill: isUnlocked ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
            
            this.add.text(240, y + 22, level.theme, {
                fontSize: '12px',
                fill: '#888888'
            }).setOrigin(0.5);
            
            if (isUnlocked) {
                btn.setInteractive()
                    .on('pointerdown', () => this.startLevel(index + 1))
                    .on('pointerover', () => btn.setFill('#00ffff'))
                    .on('pointerout', () => btn.setFill('#ffffff'));
            } else {
                this.add.text(350, y, '🔒', { fontSize: '20px' }).setOrigin(0.5);
            }
        });
        
        this.add.text(240, 550, '输入密码解锁关卡:', {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.passwordInput = this.add.text(240, 580, '________', {
            fontSize: '24px',
            fill: '#00ffff',
            fontFamily: 'monospace'
        }).setOrigin(0.5);
        
        this.currentInput = '';
        this.input.keyboard.on('keydown', (event) => {
            if (event.key === 'Backspace') {
                this.currentInput = this.currentInput.slice(0, -1);
            } else if (event.key === 'Enter') {
                this.checkPassword();
            } else if (this.currentInput.length < 8 && /^[A-Z]$/i.test(event.key)) {
                this.currentInput += event.key.toUpperCase();
            }
            this.updatePasswordDisplay();
        });
        
        const backBtn = this.add.text(60, 610, '返回', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => backBtn.setFill('#00ffff'))
            .on('pointerout', () => backBtn.setFill('#ffffff'));
    }
    
    updatePasswordDisplay() {
        const display = this.currentInput.padEnd(8, '_');
        this.passwordInput.setText(display);
    }
    
    checkPassword() {
        const levelIndex = window.gameData.levelPasswords.indexOf(this.currentInput);
        if (levelIndex > 0 && levelIndex >= window.gameData.unlockedLevels) {
            window.gameData.unlockedLevels = levelIndex + 1;
            this.currentInput = '';
            this.updatePasswordDisplay();
            window.audioManager.playPowerup();
            this.add.text(240, 500, '关卡已解锁！', {
                fontSize: '20px',
                fill: '#00ff00'
            }).setOrigin(0.5).setAlpha(1);
            
            this.time.delayedCall(1000, () => {
                this.scene.restart();
            });
        }
    }
    
    startLevel(level) {
        window.gameData.currentLevel = level;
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