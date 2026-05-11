export class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.cursors = null;
        this.wasd = {};
        this.spaceBar = null;
        this.mKey = null;
        this.pKey = null;
        this.jKey = null;
    }

    init() {
        this.cursors = this.scene.input.keyboard.createCursorKeys();
        
        this.wasd = {
            up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
        };
        
        this.spaceBar = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.jKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
        this.mKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
        this.pKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
        
        return this;
    }

    isUpPressed() {
        return this.cursors.up.isDown || this.wasd.up.isDown;
    }

    isDownPressed() {
        return this.cursors.down.isDown || this.wasd.down.isDown;
    }

    isLeftPressed() {
        return this.cursors.left.isDown || this.wasd.left.isDown;
    }

    isRightPressed() {
        return this.cursors.right.isDown || this.wasd.right.isDown;
    }

    isFirePressed() {
        return this.spaceBar.isDown || this.jKey.isDown;
    }

    isModeToggleJustPressed() {
        return Phaser.Input.Keyboard.JustDown(this.mKey);
    }

    isPauseJustPressed() {
        return Phaser.Input.Keyboard.JustDown(this.pKey);
    }

    getCursorKeys() {
        return this.cursors;
    }
}
