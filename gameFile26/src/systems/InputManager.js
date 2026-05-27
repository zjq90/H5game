class InputManager {
    constructor() {
        this.keys = {};
        this.keyJustPressed = {};
        this.keyJustReleased = {};
        this.init();
    }

    init() {
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        window.addEventListener('click', () => {
            audioManager.resume();
        });
    }

    handleKeyDown(e) {
        const key = e.key.toUpperCase();
        if (!this.keys[key]) {
            this.keyJustPressed[key] = true;
        }
        this.keys[key] = true;
        
        if (['ARROWUP', 'ARROWDOWN', 'ARROWLEFT', 'ARROWRIGHT', ' '].includes(key)) {
            e.preventDefault();
        }
    }

    handleKeyUp(e) {
        const key = e.key.toUpperCase();
        this.keys[key] = false;
        this.keyJustReleased[key] = true;
    }

    update() {
        this.keyJustPressed = {};
        this.keyJustReleased = {};
    }

    isKeyDown(key) {
        return this.keys[key.toUpperCase()] || false;
    }

    isKeyPressed(key) {
        return this.keyJustPressed[key.toUpperCase()] || false;
    }

    isKeyReleased(key) {
        return this.keyJustReleased[key.toUpperCase()] || false;
    }

    getPlayer1Input() {
        return {
            left: this.isKeyDown('A'),
            right: this.isKeyDown('D'),
            up: this.isKeyDown('W'),
            down: this.isKeyDown('S'),
            jump: this.isKeyPressed('K'),
            throw: this.isKeyPressed('J')
        };
    }

    getPlayer2Input() {
        return {
            left: this.isKeyDown('ARROWLEFT'),
            right: this.isKeyDown('ARROWRIGHT'),
            up: this.isKeyDown('ARROWUP'),
            down: this.isKeyDown('ARROWDOWN'),
            jump: this.isKeyPressed('NUMPAD2') || this.isKeyPressed('2'),
            throw: this.isKeyPressed('NUMPAD1') || this.isKeyPressed('1')
        };
    }

    isPausePressed() {
        return this.isKeyPressed('ESCAPE') || this.isKeyPressed('P');
    }

    isStartPressed() {
        return this.isKeyPressed('ENTER') || this.isKeyPressed(' ');
    }

    getAnyKey() {
        return Object.values(this.keys).some(v => v);
    }

    getDirectionKeys() {
        return {
            up: this.isKeyDown('W') || this.isKeyDown('ARROWUP'),
            down: this.isKeyDown('S') || this.isKeyDown('ARROWDOWN'),
            left: this.isKeyDown('A') || this.isKeyDown('ARROWLEFT'),
            right: this.isKeyDown('D') || this.isKeyDown('ARROWRIGHT')
        };
    }
}

const inputManager = new InputManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InputManager;
}