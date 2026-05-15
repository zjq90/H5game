class LevelSelect {
    constructor(scene) {
        this.scene = scene;
        this.elements = [];
        this.selectedLevel = 1;
        this.createLevelSelect();
    }

    createLevelSelect() {
        this.createTitle();
        this.createLevelGrid();
        this.createControls();
    }

    createTitle() {
        const title = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, 80, 'SELECT LEVEL', {
                fontFamily: 'Arial',
                fontSize: '48px',
                fill: '#ffd700',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        title.setOrigin(0.5);
        this.elements.push(title);
    }

    createLevelGrid() {
        this.levelTexts = [];
        this.levelBoxes = [];

        const cols = 6;
        const rows = 5;
        const boxWidth = 150;
        const boxHeight = 100;
        const startX = 200;
        const startY = 150;
        const spacingX = 30;
        const spacingY = 20;

        LEVELS.forEach((level, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const x = startX + col * (boxWidth + spacingX);
            const y = startY + row * (boxHeight + spacingY);

            const box = this.scene.add.rectangle(
                x + boxWidth / 2, y + boxHeight / 2, boxWidth, boxHeight,
                level.boss ? 0x8b0000 : 0x2c3e50
            );
            box.setStrokeStyle(3, index === 0 ? 0xffd700 : 0x666666);
            box.setInteractive({ useHandCursor: true });

            box.on('pointerover', () => {
                this.selectLevel(level.id);
            });

            box.on('pointerdown', () => {
                this.selectLevel(level.id);
                this.startLevel();
            });

            const levelNum = this.scene.add.text(
                x + boxWidth / 2, y + 25, `LEVEL ${level.id}`, {
                    fontFamily: 'Arial',
                    fontSize: '18px',
                    fill: '#ffffff',
                    fontWeight: 'bold'
                }
            );
            levelNum.setOrigin(0.5);

            const levelName = this.scene.add.text(
                x + boxWidth / 2, y + 55, level.name, {
                    fontFamily: 'Arial',
                    fontSize: '14px',
                    fill: '#aaaaaa'
                }
            );
            levelName.setOrigin(0.5);

            const difficulty = this.scene.add.text(
                x + boxWidth / 2, y + 80,
                `★`.repeat(Math.min(Math.ceil(level.difficulty), 6)), {
                    fontFamily: 'Arial',
                    fontSize: '12px',
                    fill: level.boss ? '#ff4444' : '#ffd700'
                }
            );
            difficulty.setOrigin(0.5);

            if (level.boss) {
                const bossLabel = this.scene.add.text(
                    x + boxWidth / 2, y + 10, `👑 ${level.bossName}`, {
                        fontFamily: 'Arial',
                        fontSize: '12px',
                        fill: '#ffd700',
                        fontWeight: 'bold'
                    }
                );
                bossLabel.setOrigin(0.5);
                this.elements.push(bossLabel);
            }

            this.levelBoxes.push(box);
            this.levelTexts.push({ num: levelNum, name: levelName, diff: difficulty });
            this.elements.push(box, levelNum, levelName, difficulty);
        });
    }

    createControls() {
        const controlsText = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT - 100,
            'Use ↑↓←→ to select, ENTER to start, ESC to return', {
                fontFamily: 'Arial',
                fontSize: '18px',
                fill: '#aaaaaa'
            }
        );
        controlsText.setOrigin(0.5);
        this.elements.push(controlsText);
    }

    selectLevel(levelId) {
        const prevIndex = this.selectedLevel - 1;
        const newIndex = levelId - 1;

        if (prevIndex >= 0 && prevIndex < this.levelBoxes.length) {
            this.levelBoxes[prevIndex].setStrokeStyle(3, 0x666666);
        }

        this.selectedLevel = levelId;

        if (newIndex >= 0 && newIndex < this.levelBoxes.length) {
            this.levelBoxes[newIndex].setStrokeStyle(3, 0xffd700);
        }

        this.scene.audioSystem.playSound('menu');
    }

    move(direction) {
        const cols = 6;
        let newLevel = this.selectedLevel;

        switch (direction) {
            case 'left':
                newLevel = Math.max(1, this.selectedLevel - 1);
                break;
            case 'right':
                newLevel = Math.min(LEVELS.length, this.selectedLevel + 1);
                break;
            case 'up':
                newLevel = Math.max(1, this.selectedLevel - cols);
                break;
            case 'down':
                newLevel = Math.min(LEVELS.length, this.selectedLevel + cols);
                break;
        }

        if (newLevel !== this.selectedLevel) {
            this.selectLevel(newLevel);
        }
    }

    startLevel() {
        this.scene.audioSystem.playSound('select');
        this.scene.scene.start('BattleScene', {
            level: this.selectedLevel,
            mode: 'single'
        });
    }

    handleInput(keys) {
        if (Phaser.Input.Keyboard.JustDown(keys.left)) {
            this.move('left');
        } else if (Phaser.Input.Keyboard.JustDown(keys.right)) {
            this.move('right');
        } else if (Phaser.Input.Keyboard.JustDown(keys.up)) {
            this.move('up');
        } else if (Phaser.Input.Keyboard.JustDown(keys.down)) {
            this.move('down');
        } else if (Phaser.Input.Keyboard.JustDown(keys.enter)) {
            this.startLevel();
        } else if (Phaser.Input.Keyboard.JustDown(keys.esc)) {
            this.scene.scene.start('MenuScene');
        }
    }

    destroy() {
        this.elements.forEach(el => el.destroy());
    }
}
