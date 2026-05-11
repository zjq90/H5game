class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.left = false;
        this.right = false;
        this.up = false;
        this.down = false;
        this.shoot = false;
        this.jump = false;
        this.bomb = false;
        this.pause = false;
        
        this.keyLeft = null;
        this.keyRight = null;
        this.keyUp = null;
        this.keyDown = null;
        this.keyZ = null;
        this.keyX = null;
        this.keyC = null;
        this.keyEscape = null;
        
        this.setupKeyboard();
        this.setupTouch();
    }
    
    setupKeyboard() {
        const cursorKeys = this.scene.input.keyboard.createCursorKeys();
        this.keyLeft = cursorKeys.left;
        this.keyRight = cursorKeys.right;
        this.keyUp = cursorKeys.up;
        this.keyDown = cursorKeys.down;
        
        this.keyZ = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
        this.keyX = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
        this.keyC = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
        this.keyEscape = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }
    
    setupTouch() {
        const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (!isTouch) return;
        
        const touchControls = document.getElementById('touch-controls');
        if (touchControls) {
            touchControls.classList.remove('hidden');
        }
        
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnUp = document.getElementById('btn-up');
        const btnDown = document.getElementById('btn-down');
        const btnJump = document.getElementById('btn-jump');
        const btnShoot = document.getElementById('btn-shoot');
        
        if (btnLeft) {
            btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); this.left = true; btnLeft.classList.add('active'); });
            btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); this.left = false; btnLeft.classList.remove('active'); });
        }
        
        if (btnRight) {
            btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); this.right = true; btnRight.classList.add('active'); });
            btnRight.addEventListener('touchend', (e) => { e.preventDefault(); this.right = false; btnRight.classList.remove('active'); });
        }
        
        if (btnUp) {
            btnUp.addEventListener('touchstart', (e) => { e.preventDefault(); this.up = true; btnUp.classList.add('active'); });
            btnUp.addEventListener('touchend', (e) => { e.preventDefault(); this.up = false; btnUp.classList.remove('active'); });
        }
        
        if (btnDown) {
            btnDown.addEventListener('touchstart', (e) => { e.preventDefault(); this.down = true; btnDown.classList.add('active'); });
            btnDown.addEventListener('touchend', (e) => { e.preventDefault(); this.down = false; btnDown.classList.remove('active'); });
        }
        
        if (btnJump) {
            btnJump.addEventListener('touchstart', (e) => { e.preventDefault(); this.jump = true; btnJump.classList.add('active'); });
            btnJump.addEventListener('touchend', (e) => { e.preventDefault(); this.jump = false; btnJump.classList.remove('active'); });
        }
        
        if (btnShoot) {
            btnShoot.addEventListener('touchstart', (e) => { e.preventDefault(); this.shoot = true; btnShoot.classList.add('active'); });
            btnShoot.addEventListener('touchend', (e) => { e.preventDefault(); this.shoot = false; btnShoot.classList.remove('active'); });
        }
    }
    
    update() {
        if (this.keyLeft) this.left = this.keyLeft.isDown;
        if (this.keyRight) this.right = this.keyRight.isDown;
        if (this.keyUp) this.up = this.keyUp.isDown;
        if (this.keyDown) this.down = this.keyDown.isDown;
        
        if (this.keyZ) this.shoot = this.keyZ.isDown;
        if (this.keyX) this.jump = this.keyX.isDown;
        if (this.keyC) {
            if (Phaser.Input.Keyboard.JustDown(this.keyC)) {
                this.bomb = true;
            }
        }
        
        if (this.keyEscape) {
            if (Phaser.Input.Keyboard.JustDown(this.keyEscape)) {
                this.pause = true;
            }
        }
    }
    
    resetBomb() {
        this.bomb = false;
    }
    
    resetPause() {
        this.pause = false;
    }
    
    getDirectionX() {
        if (this.left && !this.right) return -1;
        if (this.right && !this.left) return 1;
        return 0;
    }
    
    getDirectionY() {
        if (this.up && !this.down) return -1;
        if (this.down && !this.up) return 1;
        return 0;
    }
    
    destroy() {
        this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.Z);
        this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.X);
        this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.C);
        this.scene.input.keyboard.removeKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    }
}
