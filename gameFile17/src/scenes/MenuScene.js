class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.audioSystem = new AudioSystem(this);
        this.audioSystem.init();

        this.createBackground();

        this.keys = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
            enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
        };

        this.menu = new Menu(this);
    }

    createBackground() {
        const bg = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            GAME_CONFIG.WIDTH,
            GAME_CONFIG.HEIGHT,
            0x1a1a2e
        );

        const gridSize = 50;
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x333366, 0.3);

        for (let x = 0; x <= GAME_CONFIG.WIDTH; x += gridSize) {
            gridGraphics.moveTo(x, 0);
            gridGraphics.lineTo(x, GAME_CONFIG.HEIGHT);
        }

        for (let y = 0; y <= GAME_CONFIG.HEIGHT; y += gridSize) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(GAME_CONFIG.WIDTH, y);
        }

        gridGraphics.strokePath();

        const glow = this.add.circle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            300,
            0xe74c3c,
            0.1
        );
    }

    update() {
        this.menu.handleInput(this.keys);
    }
}
