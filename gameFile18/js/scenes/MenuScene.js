class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.createBackground();
        this.createTitle();
        this.createMenuButtons();
        this.createLevelSelect();
        this.createCredits();
        
        this.loadPlayerData();
    }

    createBackground() {
        const bgGradient = this.add.graphics();
        bgGradient.fillGradientStyle(0x1a472a, 0x2d5a27, 0x4a7c23, 0x6b9d2d, 1);
        bgGradient.fillRect(0, 0, GameConfig.width, GameConfig.height);
        
        for (let i = 0; i < 10; i++) {
            const star = this.add.text(
                Math.random() * GameConfig.width,
                Math.random() * GameConfig.height * 0.5,
                '✨',
                { fontSize: 20 + Math.random() * 20 }
            );
            star.setAlpha(0.5 + Math.random() * 0.5);
        }
        
        const ground = this.add.graphics();
        ground.fillStyle(0x8B4513);
        ground.fillRect(0, GameConfig.height - 100, GameConfig.width, 100);
        
        for (let i = 0; i < 20; i++) {
            const rock = this.add.circle(
                i * 45 + 20,
                GameConfig.height - 70 + Math.random() * 20,
                10 + Math.random() * 10,
                0x696969
            );
        }
    }

    createTitle() {
        const title = this.add.text(GameConfig.width / 2, 100, '⛏️ 黄金矿工', {
            fontFamily: 'Arial',
            fontSize: '56px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#8B4513',
            strokeThickness: 6
        });
        title.setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scale: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }

    createMenuButtons() {
        const startBtn = this.createButton(
            GameConfig.width / 2,
            220,
            '开始游戏',
            () => this.startGame()
        );
        
        const levelSelectBtn = this.createButton(
            GameConfig.width / 2,
            290,
            '选择关卡',
            () => this.showLevelSelect()
        );
        
        const shopBtn = this.createButton(
            GameConfig.width / 2,
            360,
            '升级商店',
            () => this.openShop()
        );
        
        this.buttons = [startBtn, levelSelectBtn, shopBtn];
    }

    createButton(x, y, text, callback) {
        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0x8B4513, 1);
        buttonBg.fillRoundedRect(-120, -25, 240, 50, 15);
        buttonBg.lineStyle(4, 0xFFD700);
        buttonBg.strokeRoundedRect(-120, -25, 240, 50, 15);
        buttonBg.x = x;
        buttonBg.y = y;
        
        const buttonText = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        buttonText.setOrigin(0.5);
        
        buttonBg.setInteractive(new Phaser.Geom.Rectangle(-120, -25, 240, 50), Phaser.Geom.Rectangle.Contains);
        buttonBg.on('pointerover', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0xA0522D, 1);
            buttonBg.fillRoundedRect(-120, -25, 240, 50, 15);
            buttonBg.lineStyle(4, 0xFFD700);
            buttonBg.strokeRoundedRect(-120, -25, 240, 50, 15);
        });
        buttonBg.on('pointerout', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0x8B4513, 1);
            buttonBg.fillRoundedRect(-120, -25, 240, 50, 15);
            buttonBg.lineStyle(4, 0xFFD700);
            buttonBg.strokeRoundedRect(-120, -25, 240, 50, 15);
        });
        buttonBg.on('pointerdown', callback);
        
        return { bg: buttonBg, text: buttonText };
    }

    createLevelSelect() {
        this.levelSelectContainer = this.add.container(0, 0);
        this.levelSelectContainer.visible = false;
        
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.9);
        overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
        this.levelSelectContainer.add(overlay);
        
        const title = this.add.text(GameConfig.width / 2, 80, '选择关卡', {
            fontFamily: 'Arial',
            fontSize: '36px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        title.setOrigin(0.5);
        this.levelSelectContainer.add(title);
        
        this.levelButtons = [];
        for (let level = 1; level <= 10; level++) {
            const col = (level - 1) % 5;
            const row = Math.floor((level - 1) / 5);
            const x = 150 + col * 120;
            const y = 180 + row * 120;
            
            const btn = this.createLevelButton(x, y, level);
            this.levelButtons.push(btn);
            this.levelSelectContainer.add(btn.container);
        }
        
        const backBtn = this.createButton(
            GameConfig.width / 2,
            480,
            '返回',
            () => this.hideLevelSelect()
        );
        this.levelSelectContainer.add(backBtn.bg);
        this.levelSelectContainer.add(backBtn.text);
    }

    createLevelButton(x, y, level) {
        const container = this.add.container(x, y);
        
        const isUnlocked = level <= (this.maxUnlockedLevel || 1);
        const isCompleted = level <= (this.maxCompletedLevel || 0);
        
        const color = isCompleted ? 0x228B22 : (isUnlocked ? 0x4169E1 : 0x555555);
        const borderColor = isCompleted ? 0x00FF00 : (isUnlocked ? 0x87CEEB : 0x333333);
        
        const bg = this.add.graphics();
        bg.fillStyle(color, 1);
        bg.fillRoundedRect(-40, -40, 80, 80, 15);
        bg.lineStyle(3, borderColor);
        bg.strokeRoundedRect(-40, -40, 80, 80, 15);
        container.add(bg);
        
        const text = this.add.text(0, 0, level.toString(), {
            fontFamily: 'Arial',
            fontSize: '28px',
            fontWeight: 'bold',
            fill: '#FFFFFF'
        });
        text.setOrigin(0.5);
        container.add(text);
        
        if (isCompleted) {
            const star = this.add.text(0, 30, '⭐', { fontSize: '16px' });
            star.setOrigin(0.5);
            container.add(star);
        }
        
        if (!isUnlocked) {
            const lock = this.add.text(0, 0, '🔒', { fontSize: '24px' });
            lock.setOrigin(0.5);
            container.add(lock);
            text.visible = false;
        }
        
        if (isUnlocked) {
            bg.setInteractive(new Phaser.Geom.Rectangle(-40, -40, 80, 80), Phaser.Geom.Rectangle.Contains);
            bg.on('pointerdown', () => this.startLevel(level));
        }
        
        return { container, bg, text };
    }

    showLevelSelect() {
        this.updateLevelButtons();
        this.levelSelectContainer.visible = true;
    }

    hideLevelSelect() {
        this.levelSelectContainer.visible = false;
    }

    updateLevelButtons() {
        this.levelButtons.forEach((btn, index) => {
            const level = index + 1;
            const isUnlocked = level <= (this.maxUnlockedLevel || 1);
            const isCompleted = level <= (this.maxCompletedLevel || 0);
            
            const color = isCompleted ? 0x228B22 : (isUnlocked ? 0x4169E1 : 0x555555);
            const borderColor = isCompleted ? 0x00FF00 : (isUnlocked ? 0x87CEEB : 0x333333);
            
            btn.bg.clear();
            btn.bg.fillStyle(color, 1);
            btn.bg.fillRoundedRect(-40, -40, 80, 80, 15);
            btn.bg.lineStyle(3, borderColor);
            btn.bg.strokeRoundedRect(-40, -40, 80, 80, 15);
            
            btn.text.visible = isUnlocked;
            
            if (isUnlocked) {
                btn.bg.setInteractive(new Phaser.Geom.Rectangle(-40, -40, 80, 80), Phaser.Geom.Rectangle.Contains);
                btn.bg.off('pointerdown');
                btn.bg.on('pointerdown', () => this.startLevel(level));
            }
        });
    }

    createCredits() {
        const credits = this.add.text(GameConfig.width / 2, GameConfig.height - 30, '使用 Phaser 3 制作', {
            fontFamily: 'Arial',
            fontSize: '14px',
            fill: '#AAAAAA'
        });
        credits.setOrigin(0.5);
    }

    startGame() {
        this.startLevel(1);
    }

    startLevel(level) {
        this.savePlayerData();
        this.scene.start('GameScene', { level, playerData: this.playerData });
    }

    openShop() {
        const tempPlayer = {
            coins: this.playerData?.coins || 0,
            upgrades: this.playerData?.upgrades || { grabPower: 0, swingSpeed: 0, durability: 0 },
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
            this.playerData.coins = tempPlayer.coins;
            this.playerData.upgrades = tempPlayer.upgrades;
            this.savePlayerData();
        });
    }

    loadPlayerData() {
        const saved = localStorage.getItem('goldMinerSave');
        if (saved) {
            this.playerData = JSON.parse(saved);
            this.maxUnlockedLevel = this.playerData.maxUnlockedLevel || 1;
            this.maxCompletedLevel = this.playerData.maxCompletedLevel || 0;
        } else {
            this.playerData = {
                coins: 0,
                upgrades: { grabPower: 0, swingSpeed: 0, durability: 0 },
                maxUnlockedLevel: 1,
                maxCompletedLevel: 0
            };
            this.maxUnlockedLevel = 1;
            this.maxCompletedLevel = 0;
        }
    }

    savePlayerData() {
        localStorage.setItem('goldMinerSave', JSON.stringify(this.playerData));
    }
}