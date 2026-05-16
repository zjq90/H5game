class UpgradeShop {
    constructor(scene, player, onClose) {
        this.scene = scene;
        this.player = player;
        this.onClose = onClose;
        
        this.createShop();
    }

    createShop() {
        this.overlay = this.scene.add.graphics();
        this.overlay.fillStyle(0x000000, 0.9);
        this.overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
        this.overlay.depth = 600;
        
        this.container = this.scene.add.container(GameConfig.width / 2, GameConfig.height / 2);
        this.container.depth = 601;
        
        const titleText = this.scene.add.text(0, -200, '升级商店', {
            fontFamily: 'Arial',
            fontSize: '40px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#8B4513',
            strokeThickness: 3
        });
        titleText.setOrigin(0.5);
        this.container.add(titleText);
        
        this.coinsText = this.scene.add.text(0, -150, `💰 ${Helpers.formatNumber(this.player.coins)}`, {
            fontFamily: 'Arial',
            fontSize: '28px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        this.coinsText.setOrigin(0.5);
        this.container.add(this.coinsText);
        
        this.upgradeCards = [];
        this.createUpgradeCard('grabPower', '抓取力', '提升可拉回的最大重量', -150, -70);
        this.createUpgradeCard('swingSpeed', '摆动速度', '加快抓钩摆动频率', 0, -70);
        this.createUpgradeCard('durability', '耐久度', '减少抓绳断裂概率', 150, -70);
        
        this.createCloseButton();
    }

    createUpgradeCard(type, name, description, x, y) {
        const card = this.scene.add.container(x, y);
        
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x4A3728, 1);
        bg.fillRoundedRect(-80, -80, 160, 160, 15);
        bg.lineStyle(3, 0x8B4513);
        bg.strokeRoundedRect(-80, -80, 160, 160, 15);
        card.add(bg);
        
        const nameText = this.scene.add.text(0, -50, name, {
            fontFamily: 'Arial',
            fontSize: '18px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        nameText.setOrigin(0.5);
        card.add(nameText);
        
        const descText = this.scene.add.text(0, -20, description, {
            fontFamily: 'Arial',
            fontSize: '12px',
            fill: '#CCCCCC',
            wordWrap: { width: 140 }
        });
        descText.setOrigin(0.5);
        card.add(descText);
        
        const level = this.player.upgrades[type];
        const maxLevel = GameConfig.upgrades[type].maxLevel;
        const levelText = this.scene.add.text(0, 15, `等级: ${level}/${maxLevel}`, {
            fontFamily: 'Arial',
            fontSize: '14px',
            fill: level >= maxLevel ? '#00FF00' : '#FFFFFF'
        });
        levelText.setOrigin(0.5);
        card.add(levelText);
        
        const cost = Helpers.getUpgradeCost(type, level);
        const canAfford = this.player.coins >= cost;
        const isMaxed = level >= maxLevel;
        
        let buttonText = isMaxed ? '已满级' : `💰 ${cost}`;
        let buttonColor = isMaxed ? 0x666666 : (canAfford ? 0x228B22 : 0x8B0000);
        
        const buttonBg = this.scene.add.graphics();
        buttonBg.fillStyle(buttonColor, 1);
        buttonBg.fillRoundedRect(-50, 35, 100, 30, 8);
        buttonBg.lineStyle(2, 0xFFD700);
        buttonBg.strokeRoundedRect(-50, 35, 100, 30, 8);
        card.add(buttonBg);
        
        const buttonTextEl = this.scene.add.text(0, 50, buttonText, {
            fontFamily: 'Arial',
            fontSize: '14px',
            fontWeight: 'bold',
            fill: '#FFFFFF'
        });
        buttonTextEl.setOrigin(0.5);
        card.add(buttonTextEl);
        
        if (!isMaxed && canAfford) {
            buttonBg.setInteractive(new Phaser.Geom.Rectangle(x - 50, y + 35, 100, 30), Phaser.Geom.Rectangle.Contains);
            buttonBg.on('pointerdown', () => {
                this.purchaseUpgrade(type);
            });
        }
        
        this.upgradeCards.push({ card, type });
        this.container.add(card);
    }

    purchaseUpgrade(type) {
        if (this.player.upgrade(type)) {
            this.scene.effects.createSparkles(GameConfig.width / 2, GameConfig.height / 2, '#00FF00', 20);
            this.refresh();
        }
    }

    refresh() {
        this.upgradeCards.forEach(({ card }) => card.destroy());
        this.upgradeCards = [];
        
        this.coinsText.setText(`💰 ${Helpers.formatNumber(this.player.coins)}`);
        
        this.createUpgradeCard('grabPower', '抓取力', '提升可拉回的最大重量', -150, -70);
        this.createUpgradeCard('swingSpeed', '摆动速度', '加快抓钩摆动频率', 0, -70);
        this.createUpgradeCard('durability', '耐久度', '减少抓绳断裂概率', 150, -70);
    }

    createCloseButton() {
        const closeBtn = this.scene.add.text(0, 120, '关闭', {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFFFFF',
            backgroundColor: '#8B4513',
            padding: { x: 30, y: 10 }
        });
        closeBtn.setOrigin(0.5);
        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerdown', () => this.close());
        this.container.add(closeBtn);
    }

    close() {
        this.destroy();
        if (this.onClose) this.onClose();
    }

    destroy() {
        this.overlay.destroy();
        this.container.destroy();
    }
}