class InputSystem {
    constructor(scene) {
        this.scene = scene;
        this.inputBuffer = [];
        this.bufferMaxLength = 30;
        this.commandHistory = [];
        this.lastInputTime = 0;
        this.inputDelay = 16;
        
        this.keys = {};
        this.setupKeys();
    }

    setupKeys() {
        this.keys = {
            up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
            down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
            left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
            right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
            punch_l: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
            punch_m: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
            punch_h: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
            kick_l: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.U),
            kick_m: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I),
            kick_h: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.O),
            block: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
            dodge_left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            dodge_right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
        };
    }

    update() {
        const now = Date.now();
        if (now - this.lastInputTime < this.inputDelay) return;
        this.lastInputTime = now;

        const currentInput = this.getCurrentInput();
        if (currentInput) {
            this.inputBuffer.push({
                input: currentInput,
                time: now
            });
            
            if (this.inputBuffer.length > this.bufferMaxLength) {
                this.inputBuffer.shift();
            }
        }

        this.cleanOldInputs();
    }

    getCurrentInput() {
        const inputs = [];
        
        if (this.keys.up.isDown) inputs.push('up');
        if (this.keys.down.isDown) inputs.push('down');
        if (this.keys.left.isDown) inputs.push('left');
        if (this.keys.right.isDown) inputs.push('right');
        if (Phaser.Input.Keyboard.JustDown(this.keys.punch_l)) inputs.push('punch_l');
        if (Phaser.Input.Keyboard.JustDown(this.keys.punch_m)) inputs.push('punch_m');
        if (Phaser.Input.Keyboard.JustDown(this.keys.punch_h)) inputs.push('punch_h');
        if (Phaser.Input.Keyboard.JustDown(this.keys.kick_l)) inputs.push('kick_l');
        if (Phaser.Input.Keyboard.JustDown(this.keys.kick_m)) inputs.push('kick_m');
        if (Phaser.Input.Keyboard.JustDown(this.keys.kick_h)) inputs.push('kick_h');

        return inputs.length > 0 ? inputs : null;
    }

    cleanOldInputs() {
        const now = Date.now();
        const maxAge = 1000;
        this.inputBuffer = this.inputBuffer.filter(item => now - item.time < maxAge);
    }

    checkSpecialMove(movePattern) {
        const buffer = this.inputBuffer.map(item => item.input).flat();
        
        for (let i = 0; i <= buffer.length - movePattern.length; i++) {
            let match = true;
            for (let j = 0; j < movePattern.length; j++) {
                if (buffer[i + j] !== movePattern[j]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                this.inputBuffer = [];
                return true;
            }
        }
        return false;
    }

    isKeyDown(keyName) {
        return this.keys[keyName]?.isDown || false;
    }

    isJustDown(keyName) {
        return this.keys[keyName] ? Phaser.Input.Keyboard.JustDown(this.keys[keyName]) : false;
    }

    getDirection(facingRight = true) {
        let x = 0;
        let y = 0;

        if (this.keys.left.isDown) x = facingRight ? -1 : 1;
        if (this.keys.right.isDown) x = facingRight ? 1 : -1;
        if (this.keys.up.isDown) y = -1;
        if (this.keys.down.isDown) y = 1;

        return { x, y };
    }

    getInputSequence() {
        return this.inputBuffer.map(item => item.input);
    }

    reset() {
        this.inputBuffer = [];
        this.commandHistory = [];
    }
}
