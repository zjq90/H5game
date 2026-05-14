class InputSystem {
    constructor(scene) {
        this.scene = scene;
        
        this.keys = {};
        this.mouse = { x: 0, y: 0, down: false };
        
        this.setupKeyboard();
        this.setupMouse();
    }

    setupKeyboard() {
        this.keys.left = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
        this.keys.right = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
        this.keys.up = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
        this.keys.down = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
        
        this.keys.w = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.keys.a = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keys.s = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        this.keys.d = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        
        this.keys.space = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.keys.esc = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        
        this.keys.q = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
        this.keys.e = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }

    setupMouse() {
        this.scene.input.on('pointermove', (pointer) => {
            this.mouse.x = pointer.x;
            this.mouse.y = pointer.y;
        });
        
        this.scene.input.on('pointerdown', () => {
            this.mouse.down = true;
        });
        
        this.scene.input.on('pointerup', () => {
            this.mouse.down = false;
        });
    }

    getInput() {
        return {
            left: this.keys.left.isDown || this.keys.a.isDown,
            right: this.keys.right.isDown || this.keys.d.isDown,
            up: this.keys.up.isDown || this.keys.w.isDown,
            down: this.keys.down.isDown || this.keys.s.isDown,
            space: this.keys.space.isDown,
            esc: this.keys.esc.isDown,
            topspin: this.keys.q.isDown,
            slice: this.keys.e.isDown,
            mouse: this.mouse
        };
    }

    isSpaceJustDown() {
        return Phaser.Input.Keyboard.JustDown(this.keys.space);
    }

    isEscJustDown() {
        return Phaser.Input.Keyboard.JustDown(this.keys.esc);
    }

    destroy() {
    }
}
