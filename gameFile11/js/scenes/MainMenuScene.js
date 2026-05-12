export default class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2a');
        
        const title = this.add.text(240, 100, '五行战机', {
            fontSize: '48px',
            fill: '#00ffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        title.setShadow(2, 2, '#ff00ff', 2);
        
        const subtitle = this.add.text(240, 150, '五元素战机出击！', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.createMenuButtons();
        
        this.add.text(240, 580, `金币: ${window.gameData.gold}`, {
            fontSize: '16px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        this.add.text(240, 605, 'WASD移动 | J射击 | K必杀 | L变速', {
            fontSize: '12px',
            fill: '#888888'
        }).setOrigin(0.5);
        
        this.createStars();
    }
    
    createMenuButtons() {
        const buttonStyle = {
            fontSize: '20px',
            fill: '#ffffff',
            padding: { x: 20, y: 10 }
        };
        
        const startBtn = this.add.text(240, 220, '开始游戏', buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => this.startGame())
            .on('pointerover', () => startBtn.setFill('#00ffff'))
            .on('pointerout', () => startBtn.setFill('#ffffff'));
        
        const levelBtn = this.add.text(240, 270, '选择关卡', buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => this.selectLevel())
            .on('pointerover', () => levelBtn.setFill('#00ffff'))
            .on('pointerout', () => levelBtn.setFill('#ffffff'));
        
        const shopBtn = this.add.text(240, 320, '商店', buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => this.openShop())
            .on('pointerover', () => shopBtn.setFill('#00ffff'))
            .on('pointerout', () => shopBtn.setFill('#ffffff'));
        
        const settingsBtn = this.add.text(240, 370, '设置', buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => this.openSettings())
            .on('pointerover', () => settingsBtn.setFill('#00ffff'))
            .on('pointerout', () => settingsBtn.setFill('#ffffff'));
        
        const debugBtn = this.add.text(240, 420, '调试模式', buttonStyle)
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerdown', () => this.openDebug())
            .on('pointerover', () => debugBtn.setFill('#00ffff'))
            .on('pointerout', () => debugBtn.setFill('#ffffff'));
    }
    
    createStars() {
        this.stars = [];
        for (let i = 0; i < 50; i++) {
            const star = this.add.circle(
                Phaser.Math.Between(0, 480),
                Phaser.Math.Between(0, 640),
                Phaser.Math.Between(1, 2),
                0xffffff
            ).setAlpha(Phaser.Math.FloatBetween(0.3, 0.8));
            this.stars.push(star);
        }
        
        this.time.addEvent({
            delay: 50,
            callback: () => {
                this.stars.forEach(star => {
                    star.y += 0.5;
                    if (star.y > 640) {
                        star.y = 0;
                        star.x = Phaser.Math.Between(0, 480);
                    }
                });
            },
            loop: true
        });
    }
    
    startGame() {
        window.gameData.currentLevel = 1;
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
    
    selectLevel() {
        this.scene.start('LevelSelectScene');
    }
    
    openShop() {
        this.scene.start('ShopScene');
    }
    
    openSettings() {
        this.scene.start('SettingsScene');
    }
    
    openDebug() {
        this.scene.start('DebugScene');
    }
}