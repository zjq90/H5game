class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelCompleteScene' });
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
        this.createConfetti();
    }

    createBackground() {
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a472a, 0x2d5a27, 0x4a7c23, 0x6b9d2d, 1);
        bg.fillRect(0, 0, GameConfig.width, GameConfig.height);
        
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.5);
        overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
    }

    createTitle() {
        const title = this.add.text(GameConfig.width / 2, 100, '🎉 关卡完成!', {
            fontFamily: 'Arial',
            fontSize: '48px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#8B4513',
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
        panel.fillStyle(0x8B4513, 0.9);
        panel.fillRoundedRect(GameConfig.width / 2 - 150, 200, 300, 180, 20);
        panel.lineStyle(4, 0xFFD700);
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
        const isLastLevel = this.level >= GameConfig.game.totalLevels;
        
        if (!isLastLevel) {
            const nextBtn = this.createButton(
                GameConfig.width / 2,
                430,
                '下一关',
                0x228B22,
                () => this.nextLevel()
            );
        }
        
        const menuBtn = this.createButton(
            GameConfig.width / 2,
            !isLastLevel ? 500 : 430,
            '返回菜单',
            0x4169E1,
            () => this.backToMenu()
        );
        
        const shopBtn = this.createButton(
            GameConfig.width / 2,
            !isLastLevel ? 570 : 500,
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

    createConfetti() {
        const colors = [0xFF0000, 0x00FF00, 0x0000FF, 0xFFFF00, 0xFF00FF, 0x00FFFF];
        
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * GameConfig.width;
            const y = -50 - Math.random() * 200;
            const size = 5 + Math.random() * 10;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            const confetti = this.add.rectangle(x, y, size, size, color);
            confetti.angle = Math.random() * 360;
            
            this.tweens.add({
                targets: confetti,
                y: GameConfig.height + 50,
                x: x + (Math.random() - 0.5) * 200,
                angle: confetti.angle + 360,
                duration: 2000 + Math.random() * 2000,
                ease: 'Linear',
                repeat: -1,
                delay: Math.random() * 1000
            });
        }
    }

    nextLevel() {
        this.scene.start('GameScene', {
            level: this.level + 1,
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