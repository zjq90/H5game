class PauseMenu {
    constructor(scene, onResume, onShop, onQuit) {
        this.scene = scene;
        this.onResume = onResume;
        this.onShop = onShop;
        this.onQuit = onQuit;
        
        this.createMenu();
    }

    createMenu() {
        this.overlay = this.scene.add.graphics();
        this.overlay.fillStyle(0x000000, 0.8);
        this.overlay.fillRect(0, 0, GameConfig.width, GameConfig.height);
        this.overlay.depth = 500;
        
        this.container = this.scene.add.container(GameConfig.width / 2, GameConfig.height / 2);
        this.container.depth = 501;
        
        const titleText = this.scene.add.text(0, -100, '游戏暂停', {
            fontFamily: 'Arial',
            fontSize: '48px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#8B4513',
            strokeThickness: 4
        });
        titleText.setOrigin(0.5);
        this.container.add(titleText);
        
        this.createButton(0, -20, '继续游戏', () => this.resume());
        this.createButton(0, 50, '升级商店', () => this.openShop());
        this.createButton(0, 120, '退出游戏', () => this.quit());
        
        this.container.list.forEach(child => {
            if (child.type === 'Text') {
                child.setOrigin(0.5);
            }
        });
    }

    createButton(x, y, text, callback) {
        const buttonBg = this.scene.add.graphics();
        buttonBg.fillStyle(0x8B4513, 1);
        buttonBg.fillRoundedRect(-100, -20, 200, 40, 10);
        buttonBg.lineStyle(3, 0xFFD700);
        buttonBg.strokeRoundedRect(-100, -20, 200, 40, 10);
        buttonBg.x = x;
        buttonBg.y = y;
        
        const buttonText = this.scene.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '20px',
            fontWeight: 'bold',
            fill: '#FFD700'
        });
        buttonText.setOrigin(0.5);
        
        buttonBg.setInteractive(new Phaser.Geom.Rectangle(x - 100, y - 20, 200, 40), Phaser.Geom.Rectangle.Contains);
        buttonBg.on('pointerover', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0xA0522D, 1);
            buttonBg.fillRoundedRect(-100, -20, 200, 40, 10);
            buttonBg.lineStyle(3, 0xFFD700);
            buttonBg.strokeRoundedRect(-100, -20, 200, 40, 10);
        });
        buttonBg.on('pointerout', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0x8B4513, 1);
            buttonBg.fillRoundedRect(-100, -20, 200, 40, 10);
            buttonBg.lineStyle(3, 0xFFD700);
            buttonBg.strokeRoundedRect(-100, -20, 200, 40, 10);
        });
        buttonBg.on('pointerdown', callback);
        
        this.container.add(buttonBg);
        this.container.add(buttonText);
    }

    resume() {
        this.destroy();
        if (this.onResume) this.onResume();
    }

    openShop() {
        this.destroy();
        if (this.onShop) this.onShop();
    }

    quit() {
        this.destroy();
        if (this.onQuit) this.onQuit();
    }

    destroy() {
        this.overlay.destroy();
        this.container.destroy();
    }
}