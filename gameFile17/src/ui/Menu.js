class Menu {
    constructor(scene) {
        this.scene = scene;
        this.elements = [];
        this.selectedIndex = 0;
        this.createMenu();
    }

    createMenu() {
        this.createTitle();
        this.createMenuItems();
        this.createControls();
    }

    createTitle() {
        const title = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, 150, 'STREET FIGHTER', {
                fontFamily: 'Arial',
                fontSize: '72px',
                fill: '#e74c3c',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 8,
                shadow: { offsetX: 5, offsetY: 5, color: '#333', fill: true }
            }
        );
        title.setOrigin(0.5);
        this.elements.push(title);

        const subtitle = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, 220, 'CLASH OF CHAMPIONS', {
                fontFamily: 'Arial',
                fontSize: '28px',
                fill: '#ffd700',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        subtitle.setOrigin(0.5);
        this.elements.push(subtitle);
    }

    createMenuItems() {
        this.menuItems = [
            { text: 'ARCADE MODE', action: 'arcade' },
            { text: 'LEVEL SELECT', action: 'levelSelect' },
            { text: 'TRAINING MODE', action: 'training' },
            { text: 'OPTIONS', action: 'options' }
        ];

        this.menuTexts = [];

        this.menuItems.forEach((item, index) => {
            const menuText = this.scene.add.text(
                GAME_CONFIG.WIDTH / 2, 350 + index * 60, item.text, {
                    fontFamily: 'Arial',
                    fontSize: '32px',
                    fill: index === 0 ? '#ffd700' : '#ffffff',
                    fontWeight: 'bold',
                    stroke: '#000000',
                    strokeThickness: 3
                }
            );
            menuText.setOrigin(0.5);
            menuText.setInteractive({ useHandCursor: true });
            
            menuText.on('pointerover', () => {
                this.selectItem(index);
            });

            menuText.on('pointerdown', () => {
                this.selectItem(index);
                this.executeAction();
            });

            this.menuTexts.push(menuText);
            this.elements.push(menuText);
        });
    }

    createControls() {
        const controlsText = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT - 80,
            'Use ↑↓ to select, ENTER to confirm', {
                fontFamily: 'Arial',
                fontSize: '20px',
                fill: '#aaaaaa'
            }
        );
        controlsText.setOrigin(0.5);
        this.elements.push(controlsText);

        const versionText = this.scene.add.text(
            GAME_CONFIG.WIDTH - 20, GAME_CONFIG.HEIGHT - 30,
            'v1.0', {
                fontFamily: 'Arial',
                fontSize: '14px',
                fill: '#666666'
            }
        );
        versionText.setOrigin(1, 0.5);
        this.elements.push(versionText);
    }

    selectItem(index) {
        this.menuTexts[this.selectedIndex].setFill('#ffffff');
        this.selectedIndex = index;
        this.menuTexts[this.selectedIndex].setFill('#ffd700');
        this.scene.audioSystem.playSound('menu');
    }

    moveUp() {
        const newIndex = (this.selectedIndex - 1 + this.menuItems.length) % this.menuItems.length;
        this.selectItem(newIndex);
    }

    moveDown() {
        const newIndex = (this.selectedIndex + 1) % this.menuItems.length;
        this.selectItem(newIndex);
    }

    executeAction() {
        const action = this.menuItems[this.selectedIndex].action;
        this.scene.audioSystem.playSound('select');

        switch (action) {
            case 'arcade':
                this.scene.scene.start('BattleScene', { level: 1, mode: 'arcade' });
                break;
            case 'levelSelect':
                this.scene.scene.start('LevelSelectScene');
                break;
            case 'training':
                this.scene.scene.start('TrainingScene');
                break;
            case 'options':
                break;
        }
    }

    handleInput(keys) {
        if (Phaser.Input.Keyboard.JustDown(keys.up)) {
            this.moveUp();
        } else if (Phaser.Input.Keyboard.JustDown(keys.down)) {
            this.moveDown();
        } else if (Phaser.Input.Keyboard.JustDown(keys.enter)) {
            this.executeAction();
        }
    }

    destroy() {
        this.elements.forEach(el => el.destroy());
    }
}
