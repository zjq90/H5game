class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, playerNumber = 1) {
        super(scene, x, y, 'player');
        
        this.scene = scene;
        this.playerNumber = playerNumber;
        this.type = 'player';
        
        this.setDepth(10);
        
        scene.physics.add.existing(this);
        this.body.setSize(40, 80);
        this.body.setOffset(12, 16);
        this.body.setCollideWorldBounds(true);
        
        this.facingRight = true;
        this.speed = GameConfig.player.speed;
        this.jumpForce = GameConfig.player.jumpForce;
        this.maxHealth = GameConfig.player.maxHealth;
        this.health = this.maxHealth;
        this.isDead = false;
        
        this.isAttacking = false;
        this.attackType = null;
        this.attackFrame = 0;
        this.canAttack = true;
        
        this.isHit = false;
        this.hitCooldown = 0;
        
        this.comboSystem = new ComboSystem();
        this.hitCount = 0;
        this.comboTimer = 0;
        
        this.stateMachine = new StateMachine(this);
        this.setupStateMachine();
        
        this.hitbox = null;
        this.hurtbox = null;
        
        this.controls = playerNumber === 1 ? Player1Controls : Player2Controls;
        
        this.cursors = {
            left: scene.input.keyboard.addKey(this.controls.left),
            right: scene.input.keyboard.addKey(this.controls.right),
            up: scene.input.keyboard.addKey(this.controls.up),
            down: scene.input.keyboard.addKey(this.controls.down),
            jump: scene.input.keyboard.addKey(this.controls.jump),
            lightAttack: scene.input.keyboard.addKey(this.controls.lightAttack),
            mediumAttack: scene.input.keyboard.addKey(this.controls.mediumAttack),
            heavyAttack: scene.input.keyboard.addKey(this.controls.heavyAttack)
        };
    }

    setupStateMachine() {
        const sm = this.stateMachine;
        
        sm.currentState = AnimationStates.IDLE;
        
        sm.addTransition(AnimationStates.IDLE, AnimationStates.WALK, () => {
            return this.body && this.body.velocity.x !== 0;
        });
        
        sm.addTransition(AnimationStates.IDLE, AnimationStates.JUMP, () => {
            return this.body && !this.body.blocked.down;
        });
        
        sm.addTransition(AnimationStates.WALK, AnimationStates.IDLE, () => {
            return this.body && this.body.velocity.x === 0;
        });
        
        sm.addTransition(AnimationStates.WALK, AnimationStates.JUMP, () => {
            return this.body && !this.body.blocked.down;
        });
        
        sm.addTransition(AnimationStates.JUMP, AnimationStates.IDLE, () => {
            return this.body && this.body.blocked.down && this.body.velocity.x === 0;
        });
        
        sm.addTransition(AnimationStates.JUMP, AnimationStates.WALK, () => {
            return this.body && this.body.blocked.down && this.body.velocity.x !== 0;
        });
        
        sm.onStateEnter(AnimationStates.IDLE, () => {
            if (this.anims) this.anims.play('player-idle', true);
        });
        
        sm.onStateEnter(AnimationStates.WALK, () => {
            if (this.anims) this.anims.play('player-walk', true);
        });
        
        sm.onStateEnter(AnimationStates.JUMP, () => {
            if (this.anims) this.anims.play('player-jump', true);
        });
    }

    update(time, delta) {
        if (this.isDead) return;
        
        if (this.hitCooldown > 0) {
            this.hitCooldown -= delta;
            if (this.hitCooldown <= 0) {
                this.isHit = false;
                this.clearTint();
            }
        }
        
        if (this.comboTimer > 0) {
            this.comboTimer -= delta;
            if (this.comboTimer <= 0) {
                this.hitCount = 0;
            }
        }
        
        if (!this.isAttacking && !this.isHit) {
            this.handleMovement(delta);
            this.handleAttackInput();
        }
        
        if (this.isAttacking) {
            this.updateAttack(delta);
        }
        
        this.stateMachine.update();
        
        if (this.hurtbox) {
            this.scene.combatSystem.updateHurtbox(this.hurtbox, this.x, this.y);
        }
    }

    handleMovement(delta) {
        let moveX = 0;
        let moveY = 0;
        
        if (this.cursors.left.isDown) {
            moveX = -1;
            this.facingRight = false;
            this.setFlipX(true);
        } else if (this.cursors.right.isDown) {
            moveX = 1;
            this.facingRight = true;
            this.setFlipX(false);
        }
        
        if (this.cursors.up.isDown && this.body.blocked.down) {
            this.body.setVelocityY(this.jumpForce);
            this.scene.effects.spawnDustParticles(this.x, this.y + 40);
        }
        
        this.body.setVelocityX(moveX * this.speed);
    }

    handleAttackInput() {
        if (!this.canAttack) return;
        
        if (Phaser.Input.Keyboard.JustDown(this.cursors.lightAttack)) {
            this.startAttack('light');
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.mediumAttack)) {
            this.startAttack('medium');
        } else if (Phaser.Input.Keyboard.JustDown(this.cursors.heavyAttack)) {
            this.startAttack('heavy');
        }
    }

    startAttack(type) {
        this.isAttacking = true;
        this.attackType = type;
        this.attackFrame = 0;
        this.canAttack = false;
        this.body.setVelocityX(0);
        
        const comboResult = this.comboSystem.addAttack(type);
        
        const attackDuration = type === 'light' ? 300 : (type === 'medium' ? 400 : 500);
        this.scene.time.delayedCall(attackDuration, () => {
            this.finishAttack();
        });
        
        let damage = GameConfig.player.attackDamage[type];
        let hitboxWidth = 50;
        
        if (comboResult.success) {
            damage *= comboResult.combo.damageMultiplier;
            hitboxWidth *= 1.3;
            this.scene.effects.playComboSound();
        }
        
        const hitboxDelay = type === 'light' ? 100 : (type === 'medium' ? 150 : 200);
        
        this.scene.time.delayedCall(hitboxDelay, () => {
            if (this.isAttacking) {
                this.hitbox = this.scene.combatSystem.createHitbox(
                    this,
                    this.x,
                    this.y,
                    hitboxWidth,
                    40,
                    damage,
                    'player'
                );
                this.hitbox.setVisible(true);
                this.scene.effects.playPunchSound();
            }
        });
        
        const hitboxDuration = type === 'light' ? 150 : (type === 'medium' ? 200 : 300);
        this.scene.time.delayedCall(hitboxDelay + hitboxDuration, () => {
            if (this.hitbox) {
                this.scene.combatSystem.deactivateHitbox(this.hitbox);
            }
        });
    }

    updateAttack(delta) {
        this.attackFrame += delta;
        
        if (this.hitbox && this.hitbox.active) {
            this.scene.combatSystem.updateHitbox(this.hitbox, this.x, this.y, this.facingRight);
        }
    }

    finishAttack() {
        this.isAttacking = false;
        this.attackType = null;
        this.attackFrame = 0;
        
        if (this.hitbox) {
            this.scene.combatSystem.deactivateHitbox(this.hitbox);
        }
        
        this.scene.time.delayedCall(100, () => {
            this.canAttack = true;
        });
    }

    takeDamage(damage, attacker) {
        if (this.isHit || this.isDead) return;
        
        this.health -= damage;
        this.isHit = true;
        this.hitCooldown = 500;
        
        this.setTint(0xff0000);
        this.scene.effects.playHitSound();
        this.scene.effects.spawnHitParticles(this.x, this.y);
        this.scene.effects.screenShake(0.015, 150);
        
        const knockbackX = attacker.x < this.x ? 100 : -100;
        this.body.setVelocityX(knockbackX);
        this.body.setVelocityY(-50);
        
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.isDead = true;
        this.body.enable = false;
        
        this.scene.time.delayedCall(1000, () => {
            this.setVisible(false);
        });
    }

    initHurtbox() {
        this.hurtbox = this.scene.combatSystem.createHurtbox(
            this,
            this.x,
            this.y,
            40,
            80
        );
    }

    incrementHitCount() {
        this.hitCount++;
        this.comboTimer = 2000;
        
        if (this.hitCount >= 3) {
            this.scene.effects.showComboText(this.x, this.y - 50, this.hitCount);
        }
    }
}