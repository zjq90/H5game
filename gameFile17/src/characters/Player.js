class Player extends Fighter {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, config);
        this.setColor(0xe74c3c);
        this.originalColor = 0xe74c3c;
        this.inputSystem = new InputSystem(scene);
        this.specialMoveCooldown = 0;
    }

    update() {
        super.update();
        this.handleInput();
        this.updateFacing();
        
        if (this.specialMoveCooldown > 0) {
            this.specialMoveCooldown--;
        }
    }

    handleInput() {
        this.inputSystem.update();
        
        if (this.canAct()) {
            const direction = this.inputSystem.getDirection(this.facingRight);
            
            if (direction.y < 0 && this.isGrounded) {
                this.jump();
            } else if (direction.y > 0 && this.isGrounded && !this.isAttacking) {
                this.crouch();
            }
            
            if (direction.x < 0) {
                this.moveLeft();
            } else if (direction.x > 0) {
                this.moveRight();
            } else if (direction.y === 0 && !this.isAttacking && !this.isDodging) {
                this.stopMovement();
            }
            
            if (this.inputSystem.isJustDown('punch_l')) {
                this.attack('punch_light');
            } else if (this.inputSystem.isJustDown('punch_m')) {
                this.attack('punch_medium');
            } else if (this.inputSystem.isJustDown('punch_h')) {
                this.attack('punch_heavy');
            } else if (this.inputSystem.isJustDown('kick_l')) {
                this.attack('kick_light');
            } else if (this.inputSystem.isJustDown('kick_m')) {
                this.attack('kick_medium');
            } else if (this.inputSystem.isJustDown('kick_h')) {
                this.attack('kick_heavy');
            }
            
            if (this.inputSystem.isJustDown('dodge_left')) {
                this.dodge(-1);
            } else if (this.inputSystem.isJustDown('dodge_right')) {
                this.dodge(1);
            }
            
            if (this.specialMoveCooldown <= 0) {
                if (this.inputSystem.checkSpecialMove(['down', 'right', 'punch_l'])) {
                    if (this.energy >= 25) {
                        this.specialAttack('hadouken');
                        this.specialMoveCooldown = 30;
                    }
                } else if (this.inputSystem.checkSpecialMove(['down', 'up', 'punch_m'])) {
                    if (this.energy >= 25) {
                        this.specialAttack('shoryuken');
                        this.specialMoveCooldown = 30;
                    }
                }
            }
            
            if ((this.inputSystem.keys.right.isDown && this.inputSystem.keys.left.isDown) ||
                this.inputSystem.isKeyDown('block')) {
                this.block();
            }
        }
    }

    updateFacing() {
        if (this.scene.enemy && this.canAct() && !this.isAttacking) {
            this.facingRight = this.x < this.scene.enemy.x;
        }
    }

    reset() {
        super.reset();
        this.inputSystem.reset();
        this.specialMoveCooldown = 0;
    }

    destroy() {
        super.destroy();
    }
}
