class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        this.audioSystem = new AudioSystem(this);
        this.audioSystem.init();

        this.createBackground();

        this.keys = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
            enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
            esc: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
        };

        this.levelSelect = new LevelSelect(this);
    }

    createBackground() {
        const bg = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            GAME_CONFIG.WIDTH,
            GAME_CONFIG.HEIGHT,
            0x16213e
        );

        const gridSize = 50;
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x2a3f66, 0.3);

        for (let x = 0; x <= GAME_CONFIG.WIDTH; x += gridSize) {
            gridGraphics.moveTo(x, 0);
            gridGraphics.lineTo(x, GAME_CONFIG.HEIGHT);
        }

        for (let y = 0; y <= GAME_CONFIG.HEIGHT; y += gridSize) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(GAME_CONFIG.WIDTH, y);
        }

        gridGraphics.strokePath();
    }

    update() {
        this.levelSelect.handleInput(this.keys);
    }
}
