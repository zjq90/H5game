class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.level = data.level || 1;
        this.score = data.score || 0;
        this.coinsEarned = data.coins || 0;
        this.totalCoins = data.totalCoins || 0;
        this.playerData = data.playerData || {};
    }

    create() {
        this.createBackground();
        this.createTitle();
        this.createStats();
        this.createButtons();
    }

    createBackground() {
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x2a0a0a, 0x3a1a1a, 0x4a2a2a, 0x5a3a3a, 1);
        bg.fillRect(0, 0, GameConfig.width, GameConfig.height);
        
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.6);
        overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
    }

    createTitle() {
        const title = this.add.text(GameConfig.width / 2, 100, '💔 游戏结束', {
            fontFamily: 'Arial',
            fontSize: '48px',
            fontWeight: 'bold',
            fill: '#FF4444',
            stroke: '#8B0000',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        
        const levelText = this.add.text(GameConfig.width / 2, 160, `第 ${this.level} 关`, {
            fontFamily: 'Arial',
            fontSize: '28px',
            fontWeight: 'bold',
            fill: '#FFFFFF'
        });
        levelText.setOrigin(0.5);
        
        this.tweens.add({
            targets: [title, levelText],
            scale: [0.8, 1],
            duration: 500,
            ease: 'Back.out'
        });
    }

    createStats() {
        const panel = this.add.graphics();
        panel.fillStyle(0x4a2a2a, 0.9);
        panel.fillRoundedRect(GameConfig.width / 2 - 150, 200, 300, 180, 20);
        panel.lineStyle(4, 0xFF4444);
        panel.strokeRoundedRect(GameConfig.width / 2 - 150, 200, 300, 180, 20);
        
        const scoreLabel = this.add.text(GameConfig.width / 2 - 120, 230, '得分:', {
            fontFamily: 'Arial',
            fontSize: '24px',
            fill: '#FFFFFF'
        });
        
        const scoreValue = this.add.text(GameConfig.width / 2 + 120, 230, this.score, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        scoreValue.setOrigin(1, 0);
        
        const coinsLabel = this.add.text(GameConfig.width / 2 - 120, 280, '获得金币:', {
            fontFamily: 'Arial',
            fontSize: '24px',
            fill: '#FFFFFF'
        });
        
        const coinsValue = this.add.text(GameConfig.width / 2 + 120, 280, `💰 ${this.coinsEarned}`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        coinsValue.setOrigin(1, 0);
        
        const totalCoinsLabel = this.add.text(GameConfig.width / 2 - 120, 330, '总金币:', {
            fontFamily: 'Arial',
            fontSize: '24px',
            fill: '#FFFFFF'
        });
        
        const totalCoinsValue = this.add.text(GameConfig.width / 2 + 120, 330, `💰 ${this.totalCoins}`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#00FF00'
        });
        totalCoinsValue.setOrigin(1, 0);
    }

    createButtons() {
        const retryBtn = this.createButton(
            GameConfig.width / 2,
            430,
            '重试',
            0x228B22,
            () => this.retry()
        );
        
        const menuBtn = this.createButton(
            GameConfig.width / 2,
            500,
            '返回菜单',
            0x4169E1,
            () => this.backToMenu()
        );
        
        const shopBtn = this.createButton(
            GameConfig.width / 2,
            570,
            '升级商店',
            0x8B4513,
            () => this.openShop()
        );
    }

    createButton(x, y, text, color, callback) {
        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(color, 1);
        buttonBg.fillRoundedRect(-100, -25, 200, 50, 15);
        buttonBg.lineStyle(3, 0xFFD700);
        buttonBg.strokeRoundedRect(-100, -25, 200, 50, 15);
        buttonBg.x = x;
        buttonBg.y = y;
        
        const buttonText = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '22px',
            fontWeight: 'bold',
            fill: '#FFFFFF'
        });
        buttonText.setOrigin(0.5);
        
        buttonBg.setInteractive(new Phaser.Geom.Rectangle(-100, -25, 200, 50), Phaser.Geom.Rectangle.Contains);
        buttonBg.on('pointerover', () => {
            buttonBg.alpha = 0.8;
        });
        buttonBg.on('pointerout', () => {
            buttonBg.alpha = 1;
        });
        buttonBg.on('pointerdown', callback);
        
        return { bg: buttonBg, text: buttonText };
    }

    retry() {
        this.scene.start('GameScene', {
            level: this.level,
            playerData: this.playerData
        });
    }

    backToMenu() {
        this.scene.start('MenuScene');
    }

    openShop() {
        const tempPlayer = {
            coins: this.totalCoins,
            upgrades: this.playerData.upgrades || { grabPower: 0, swingSpeed: 0, durability: 0 },
            upgrade: function(type) {
                const cost = Helpers.getUpgradeCost(type, this.upgrades[type]);
                if (this.coins >= cost && this.upgrades[type] < GameConfig.upgrades[type].maxLevel) {
                    this.coins -= cost;
                    this.upgrades[type]++;
                    return true;
                }
                return false;
            }
        };
        
        const shop = new UpgradeShop(this, tempPlayer, () => {
            shop.destroy();
            this.totalCoins = tempPlayer.coins;
            this.playerData.coins = tempPlayer.coins;
            this.playerData.upgrades = tempPlayer.upgrades;
            this.scene.restart({
                level: this.level,
                score: this.score,
                coins: this.coinsEarned,
                totalCoins: this.totalCoins,
                playerData: this.playerData
            });
        });
    }
}