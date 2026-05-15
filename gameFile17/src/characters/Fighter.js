class Fighter {
    constructor(scene, x, y, config = {}) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        
        this.maxHealth = config.maxHealth || 100;
        this.health = this.maxHealth;
        this.maxEnergy = config.maxEnergy || 100;
        this.energy = 0;
        this.maxStamina = config.maxStamina || 100;
        this.stamina = this.maxStamina;
        
        this.walkSpeed = config.walkSpeed || 250;
        this.jumpForce = config.jumpForce || -700;
        this.attackPower = config.attackPower || 1;
        
        this.facingRight = config.facingRight !== false;
        this.state = CHARACTER_STATES.IDLE;
        
        this.isAttacking = false;
        this.currentAttack = null;
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        
        this.inHitstun = false;
        this.hitstunTimer = 0;
        this.inBlockstun = false;
        this.blockstunTimer = 0;
        
        this.isGrounded = true;
        this.isCrouching = false;
        this.isKnockedDown = false;
        this.knockdownTimer = 0;
        this.isLaunching = false;
        
        this.isDodging = false;
        this.dodgeTimer = 0;
        this.dodgeDirection = 0;
        
        this.isBlocking = false;
        this.perfectBlockWindow = 0;
        
        this.body = {
            velocity: { x: 0, y: 0 }
        };
        
        this.createSprite();
        this.createDebugGraphics();
    }

    createSprite() {
        this.sprite = this.scene.add.container(this.x, this.y);
        
        this.bodySprite = this.scene.add.rectangle(0, -40, 50, 80, 0x3498db);
        this.head = this.scene.add.circle(0, -95, 25, 0xf5cba7);
        this.leftArm = this.scene.add.rectangle(-35, -50, 20, 50, 0xf5cba7);
        this.rightArm = this.scene.add.rectangle(35, -50, 20, 50, 0xf5cba7);
        this.leftLeg = this.scene.add.rectangle(-15, 0, 15, 40, 0x2c3e50);
        this.rightLeg = this.scene.add.rectangle(15, 0, 15, 40, 0x2c3e50);
        
        this.sprite.add([this.bodySprite, this.head, this.leftArm, this.rightArm, this.leftLeg, this.rightLeg]);
    }

    createDebugGraphics() {
        this.debugGraphics = this.scene.add.graphics();
        this.debugGraphics.setVisible(false);
    }

    update() {
        this.sprite.setPosition(this.x, this.y);
        this.sprite.setScale(this.facingRight ? 1 : -1, 1);
        
        this.updateAnimation();
        this.staminaRegen();
        this.updateDodge();
        this.updateKnockdown();
    }

    updateAnimation() {
        if (this.state === CHARACTER_STATES.WALK_FORWARD || 
            this.state === CHARACTER_STATES.WALK_BACK) {
            const walkCycle = Math.sin(this.scene.time.now * 0.01) * 10;
            this.leftLeg.setAngle(walkCycle);
            this.rightLeg.setAngle(-walkCycle);
        } else if (this.state === CHARACTER_STATES.IDLE) {
            const breathe = Math.sin(this.scene.time.now * 0.003) * 2;
            this.bodySprite.setScale(1 + breathe * 0.02);
            this.head.setY(-95);
        } else if (this.state === CHARACTER_STATES.JUMP) {
            this.leftLeg.setAngle(-20);
            this.rightLeg.setAngle(20);
        } else if (this.state === CHARACTER_STATES.CROUCH) {
            this.bodySprite.setScale(1, 0.7);
            this.head.setY(-75);
        } else if (this.state === CHARACTER_STATES.BLOCK || 
                   this.state === CHARACTER_STATES.CROUCH_BLOCK) {
            this.bodySprite.setFillStyle(0x8888ff);
            this.leftArm.setAngle(45);
            this.rightArm.setAngle(-45);
        } else if (this.state === CHARACTER_STATES.KNOCKDOWN) {
            this.bodySprite.setAngle(90);
            this.head.setY(-30);
        } else if (this.state === CHARACTER_STATES.HIT_AIR) {
            this.bodySprite.setAngle(30);
        } else if (this.state === CHARACTER_STATES.KO) {
            this.bodySprite.setAngle(90);
            this.bodySprite.setFillStyle(0x666666);
            this.head.setY(-30);
        } else if (this.state === CHARACTER_STATES.DODGE) {
            const dodgeProgress = 1 - this.dodgeTimer / 30;
            this.bodySprite.setAlpha(0.5 + 0.3 * Math.sin(dodgeProgress * Math.PI));
        } else {
            this.bodySprite.setAngle(0);
            this.bodySprite.setAlpha(1);
        }
        
        if (this.isAttacking) {
            const attackProgress = this.attackFrame / 30;
            if (this.currentAttack.includes('punch')) {
                this.rightArm.setX(35 + attackProgress * 60);
                this.rightArm.setAngle(-attackProgress * 45);
            } else if (this.currentAttack.includes('kick')) {
                this.rightLeg.setAngle(-attackProgress * 90);
            } else if (this.currentAttack === 'shoryuken') {
                this.rightArm.setAngle(-90);
                this.leftArm.setAngle(-90);
            }
        } else if (this.state !== CHARACTER_STATES.BLOCK && 
                   this.state !== CHARACTER_STATES.CROUCH_BLOCK) {
            this.rightArm.setX(35);
            this.rightArm.setAngle(0);
            this.leftArm.setAngle(0);
            this.rightLeg.setAngle(0);
        }
        
        if (this.inHitstun) {
            this.sprite.setX(this.x + Math.sin(this.scene.time.now * 0.15) * 5);
        }
    }

    setState(newState) {
        if (this.inHitstun || this.inBlockstun) return;
        if (this.isAttacking && 
            newState !== CHARACTER_STATES.HIT && 
            newState !== CHARACTER_STATES.HIT_AIR && 
            newState !== CHARACTER_STATES.KNOCKDOWN &&
            newState !== CHARACTER_STATES.KO) return;
        if (this.isKnockedDown && 
            newState !== CHARACTER_STATES.KNOCKDOWN && 
            newState !== CHARACTER_STATES.KO &&
            newState !== CHARACTER_STATES.IDLE) return;
        
        this.state = newState;
        this.isCrouching = newState === CHARACTER_STATES.CROUCH || 
                          newState === CHARACTER_STATES.CROUCH_BLOCK;
    }

    moveLeft() {
        if (this.canAct()) {
            this.body.velocity.x = -this.walkSpeed;
            this.setState(this.facingRight ? CHARACTER_STATES.WALK_BACK : CHARACTER_STATES.WALK_FORWARD);
        }
    }

    moveRight() {
        if (this.canAct()) {
            this.body.velocity.x = this.walkSpeed;
            this.setState(this.facingRight ? CHARACTER_STATES.WALK_FORWARD : CHARACTER_STATES.WALK_BACK);
        }
    }

    jump() {
        if (this.canAct() && this.isGrounded) {
            this.body.velocity.y = this.jumpForce;
            this.isGrounded = false;
            this.setState(CHARACTER_STATES.JUMP);
            this.scene.audioSystem.playSound('jump');
        }
    }

    crouch() {
        if (this.canAct() && this.isGrounded) {
            this.setState(CHARACTER_STATES.CROUCH);
        }
    }

    attack(attackType) {
        if (!this.canAct()) return false;
        
        this.isAttacking = true;
        this.currentAttack = attackType;
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        this.body.velocity.x = 0;
        
        this.setState(CHARACTER_STATES.ATTACK_LIGHT);
        this.scene.audioSystem.playAttackSound(attackType);
        
        return true;
    }

    specialAttack(type) {
        if (!this.canAct() || this.energy < 25) return false;
        
        this.energy -= 25;
        this.isAttacking = true;
        this.currentAttack = type;
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        
        this.setState(CHARACTER_STATES.SPECIAL);
        this.scene.audioSystem.playSound('special');
        
        if (type === 'hadouken') {
            this.scene.physicsSystem.launchProjectile(this, type);
        } else if (type === 'shoryuken') {
            this.body.velocity.y = -400;
            this.body.velocity.x = this.facingRight ? 200 : -200;
        }
        
        return true;
    }

    superAttack() {
        if (!this.canAct() || this.energy < 100) return false;
        
        this.energy = 0;
        this.isAttacking = true;
        this.currentAttack = 'super';
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        
        this.setState(CHARACTER_STATES.SUPER);
        this.scene.audioSystem.playSound('super');
        
        Helpers.flashEffect(this.scene, 0xffff00, 500);
        
        return true;
    }

    block() {
        if (!this.canAct()) return false;
        
        this.setState(this.isCrouching ? CHARACTER_STATES.CROUCH_BLOCK : CHARACTER_STATES.BLOCK);
        return true;
    }

    isBlocking(attacker) {
        if (this.state !== CHARACTER_STATES.BLOCK && 
            this.state !== CHARACTER_STATES.CROUCH_BLOCK) {
            return false;
        }
        
        const facingAttacker = (attacker.x < this.x && !this.facingRight) ||
                              (attacker.x > this.x && this.facingRight);
        
        return facingAttacker;
    }

    takeDamage(amount, shouldLaunch = false, knockdown = false) {
        this.health = Math.max(0, this.health - amount * this.attackPower);
        
        const originalColor = this.originalColor || 0x3498db;
        this.bodySprite.setFillStyle(0xff0000);
        this.scene.time.delayedCall(150, () => {
            if (this.state !== CHARACTER_STATES.KO) {
                this.bodySprite.setFillStyle(this instanceof Player ? 0xe74c3c : (this instanceof Boss ? 0xc0392b : 0x9b59b6));
            }
        });
        
        if (shouldLaunch) {
            this.launch(
                (this.facingRight ? -1 : 1) * 300,
                -500
            );
        } else if (knockdown) {
            this.applyKnockdown();
        } else if (!this.isLaunching) {
            this.setState(CHARACTER_STATES.HIT);
        }
        
        if (this.scene.hud) {
            this.scene.hud.updateHealthBars();
        }
    }

    applyHitstun(duration) {
        this.inHitstun = true;
        this.hitstunTimer = duration;
        this.isAttacking = false;
    }

    applyBlockstun(duration) {
        this.inBlockstun = true;
        this.blockstunTimer = duration;
    }

    applyPushback(amount, attackerFacingRight) {
        const direction = attackerFacingRight ? 1 : -1;
        this.body.velocity.x = direction * amount;
    }

    addEnergy(amount) {
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
        if (this.scene.hud) {
            this.scene.hud.updateHealthBars();
        }
    }

    reduceStamina(amount) {
        this.stamina = Math.max(0, this.stamina - amount);
    }

    staminaRegen() {
        if (this.stamina < this.maxStamina && this.state === CHARACTER_STATES.IDLE) {
            this.stamina = Math.min(this.maxStamina, this.stamina + 0.2);
        }
    }

    endAttack() {
        this.isAttacking = false;
        this.currentAttack = null;
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        this.setState(CHARACTER_STATES.IDLE);
    }

    canAct() {
        return !this.inHitstun && !this.inBlockstun && !this.isAttacking && 
               !this.isDodging && !this.isKnockedDown &&
               this.state !== CHARACTER_STATES.KO;
    }

    stopMovement() {
        if (!this.isAttacking && !this.inHitstun) {
            this.body.velocity.x = 0;
            if (this.isGrounded && this.state !== CHARACTER_STATES.CROUCH && 
                this.state !== CHARACTER_STATES.BLOCK && 
                this.state !== CHARACTER_STATES.CROUCH_BLOCK) {
                this.setState(CHARACTER_STATES.IDLE);
            }
        }
    }

    getHitbox() {
        if (!this.hitboxActive) return { x: 0, y: 0, width: 0, height: 0 };
        
        let hitboxWidth = 80;
        let hitboxHeight = 50;
        let hitboxOffset = 60;
        
        if (this.currentAttack.includes('heavy')) {
            hitboxWidth = 100;
            hitboxHeight = 60;
            hitboxOffset = 70;
        } else if (this.currentAttack.includes('kick')) {
            hitboxWidth = 90;
            hitboxHeight = 45;
            hitboxOffset = 65;
        } else if (this.currentAttack === 'shoryuken') {
            hitboxWidth = 70;
            hitboxHeight = 100;
            hitboxOffset = 30;
        } else if (this.currentAttack === 'super') {
            hitboxWidth = 120;
            hitboxHeight = 80;
            hitboxOffset = 80;
        }
        
        const hitboxX = this.x + (this.facingRight ? hitboxOffset : -hitboxOffset) - hitboxWidth / 2;
        const hitboxY = this.y - 70;
        
        return {
            x: hitboxX,
            y: hitboxY,
            width: hitboxWidth,
            height: hitboxHeight
        };
    }

    dodge(direction) {
        if (!this.canAct() || !this.isGrounded) return false;
        
        this.isDodging = true;
        this.dodgeTimer = 30;
        this.dodgeDirection = direction;
        this.body.velocity.x = direction * 400;
        this.setState(CHARACTER_STATES.DODGE);
        this.scene.audioSystem.playSound('dodge');
        
        return true;
    }

    updateDodge() {
        if (this.isDodging) {
            this.dodgeTimer--;
            this.body.velocity.x = this.dodgeDirection * (300 * (this.dodgeTimer / 30));
            
            if (this.dodgeTimer <= 0) {
                this.isDodging = false;
                this.body.velocity.x = 0;
                this.setState(CHARACTER_STATES.IDLE);
            }
        }
    }

    applyKnockdown(duration = 120) {
        this.isKnockedDown = true;
        this.knockdownTimer = duration;
        this.setState(CHARACTER_STATES.KNOCKDOWN);
        this.body.velocity.y = -200;
    }

    updateKnockdown() {
        if (this.isKnockedDown) {
            this.knockdownTimer--;
            if (this.knockdownTimer <= 0 && this.isGrounded) {
                this.isKnockedDown = false;
                this.setState(CHARACTER_STATES.IDLE);
            }
        }
    }

    launch(forceX, forceY) {
        this.isLaunching = true;
        this.body.velocity.x = forceX;
        this.body.velocity.y = forceY;
        this.setState(CHARACTER_STATES.HIT_AIR);
    }

    getHurtbox() {
        return {
            x: this.x - 25,
            y: this.y - 100,
            width: 50,
            height: 100
        };
    }

    setColor(color) {
        this.bodySprite.setFillStyle(color);
    }

    reset() {
        this.health = this.maxHealth;
        this.energy = 0;
        this.stamina = this.maxStamina;
        this.state = CHARACTER_STATES.IDLE;
        this.isAttacking = false;
        this.currentAttack = null;
        this.attackFrame = 0;
        this.hitConfirmed = false;
        this.hitboxActive = false;
        this.inHitstun = false;
        this.hitstunTimer = 0;
        this.inBlockstun = false;
        this.blockstunTimer = 0;
        this.isKnockedDown = false;
        this.knockdownTimer = 0;
        this.isLaunching = false;
        this.isDodging = false;
        this.dodgeTimer = 0;
        this.body.velocity.x = 0;
        this.body.velocity.y = 0;
        this.head.setY(-95);
        this.bodySprite.setScale(1, 1);
    }

    destroy() {
        this.sprite.destroy();
        this.debugGraphics.destroy();
    }
}
