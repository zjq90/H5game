class SkinSelectScene extends Phaser.Scene {
    constructor() {
        super(SCENE_NAMES.SKIN_SELECT);
    }

    create() {
        this.add.rectangle(CONFIG.GAME_WIDTH / 2, CONFIG.GAME_HEIGHT / 2, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT, 0x1a1a2e);
        
        this.add.text(
            CONFIG.GAME_WIDTH / 2,
            60,
            '选择皮肤',
            { fontFamily: 'monospace', fontSize: '48px', fill: '#ffd700' }
        ).setOrigin(0.5).setStroke('#000', 6).setDepth(10);

        const skins = PLAYER_SKINS;
        const startY = 150;
        const spacingY = 80;
        const skinsPerColumn = Math.ceil(skins.length / 2);

        skins.forEach((skin, index) => {
            const col = Math.floor(index / skinsPerColumn);
            const row = index % skinsPerColumn;
            
            const x = 200 + col * 400;
            const y = startY + row * spacingY;
            
            const isUnlocked = skin.unlocked || gameState.unlockedSkins.includes(skin.id);
            const isSelected = gameState.selectedSkin === skin.id;
            
            const bgColor = isSelected ? 0x444488 : (isUnlocked ? 0x333355 : 0x222222);
            const borderColor = isSelected ? 0x00ff00 : (isUnlocked ? 0xffd700 : 0x444444);

            const bg = this.add.rectangle(x, y, 350, 70, bgColor)
                .setStrokeStyle(3, borderColor);

            const nameX = x - 140;
            this.add.rectangle(nameX, y, 50, 50, skin.color).setStrokeStyle(2, 0x000000);

            const text = this.add.text(x + 20, y - 15, skin.name, {
                fontFamily: 'monospace',
                fontSize: '20px',
                fill: isUnlocked ? '#ffffff' : '#666666'
            });

            const desc = this.add.text(x + 20, y + 15, isUnlocked ? skin.description : `需要 ${skin.requirement}`, {
                fontFamily: 'monospace',
                fontSize: '14px',
                fill: '#aaaaaa'
            });

            if (isSelected) {
                this.add.image(x + 150, y, 'star').setScale(1);
            }

            if (isUnlocked) {
                bg.setInteractive({ useHandCursor: true });
                bg.on('pointerover', () => bg.setFillStyle(0x444466));
                bg.on('pointerout', () => bg.setFillStyle(isSelected ? 0x444488 : 0x333355));
                bg.on('pointerdown', () => {
                    audioManager.playSFX('button_click');
                    gameState.selectSkin(skin.id);
                    this.scene.restart();
                });
            }
        });

        const backBtn = this.add.text(
            100,
            60,
            '返回',
            { fontFamily: 'monospace', fontSize: '24px', fill: '#ffffff' }
        ).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

        backBtn.on('pointerdown', () => {
            audioManager.playSFX('button_click');
            this.scene.start(SCENE_NAMES.MENU);
        });
    }
}
