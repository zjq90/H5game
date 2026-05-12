const EnemyStates = {
    PATROL: 'patrol',
    CHASE: 'chase',
    ATTACK: 'attack',
    HIT: 'hit',
    DEAD: 'dead'
};

class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, enemyType = 'normal') {
        const textureKey = enemyType === 'boss' ? 'boss' : 'enemy';
        super(scene, x, y, textureKey);
        
        this.scene = scene;
        this.enemyType = enemyType;
        this.type = 'enemy';
        
        this.setDepth(10);
        
        scene.physics.add.existing(this);
        
        const size = enemyType === 'boss' ? { width: 60, height: 100 } : { width: 40, height: 80 };
        this.body.setSize(size.width, size.height);
        this.body.setOffset(12, 16);
        this.body.setCollideWorldBounds(true);
        
        this.facingRight = false;
        this.speed = enemyType === 'boss' ? GameConfig.enemy.speed * 0.8 : GameConfig.enemy.speed;
        this.maxHealth = GameConfig.enemy.maxHealth[enemyType];
        this.health = this.maxHealth;
        this.damage = GameConfig.enemy.attackDamage[enemyType];
        
        this.isDead = false;
        this.isHit = false;
        this.isAttacking = false;
        this.canAttack = true;
        this.hitCooldown = 0;
        this.attackCooldown = 0;
        
        this.patrolStart = x - 100;
        this.patrolEnd = x + 100;
        this.patrolDirection = 1;
        
        this.attackRange = enemyType === 'boss' ? 80 : 60;
        this.chaseRange = enemyType === 'boss' ? 400 : 250;
        
        this.stateMachine = new StateMachine(this);
        this.setupStateMachine();
        
        this.hitbox = null;
        this.hurtbox = null;
        
        this.target = null;
    }

    setupStateMachine() {
        const sm = this.stateMachine;
        
        sm.currentState = EnemyStates.PATROL;
        
        sm.addTransition(EnemyStates.PATROL, EnemyStates.CHASE, () => {
            return this.isTargetInRange(this.chaseRange);
        });
        
        sm.addTransition(EnemyStates.CHASE, EnemyStates.PATROL, () => {
            return !this.isTargetInRange(this.chaseRange * 1.5);
        });
        
        sm.addTransition(EnemyStates.CHASE, EnemyStates.ATTACK, () => {
            return this.isTargetInRange(this.attackRange) && this.canAttack;
        });
        
        sm.addTransition(EnemyStates.ATTACK, EnemyStates.CHASE, () => {
            return !this.isAttacking && !this.isTargetInRange(this.attackRange);
        });
        
        sm.addTransition(EnemyStates.ATTACK, EnemyStates.PATROL, () => {
            return !this.isAttacking && !this.target;
        });
        
        sm.onStateEnter(EnemyStates.PATROL, () => {
            if (this.anims) this.anims.play('enemy-walk', true);
        });
        
        sm.onStateEnter(EnemyStates.CHASE, () => {
            if (this.anims) this.anims.play('enemy-walk', true);
        });
        
        sm.onStateEnter(EnemyStates.ATTACK, () => {
            this.startAttack();
        });
        
        sm.onStateUpdate(EnemyStates.PATROL, () => {
            this.updatePatrol();
        });
        
        sm.onStateUpdate(EnemyStates.CHASE, () => {
            this.updateChase();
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
        
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
            if (this.attackCooldown <= 0) {
                this.canAttack = true;
            }
        }
        
        if (!this.isHit && !this.isAttacking) {
            this.findNearestTarget();
        }
        
        this.stateMachine.update();
        
        if (this.hurtbox) {
            this.scene.combatSystem.updateHurtbox(this.hurtbox, this.x, this.y);
        }
        
        if (this.hitbox && this.hitbox.active) {
            this.scene.combatSystem.updateHitbox(this.hitbox, this.x, this.y, this.facingRight);
        }
    }

    updatePatrol() {
        this.x += this.patrolDirection * this.speed * 0.5 * this.scene.game.loop.delta / 1000;
        
        if (this.x <= this.patrolStart) {
            this.patrolDirection = 1;
            this.facingRight = true;
            this.setFlipX(false);
        } else if (this.x >= this.patrolEnd) {
            this.patrolDirection = -1;
            this.facingRight = false;
            this.setFlipX(true);
        }
    }

    updateChase() {
        if (!this.target) return;
        
        const direction = this.target.x < this.x ? -1 : 1;
        this.facingRight = direction > 0;
        this.setFlipX(!this.facingRight);
        
        this.body.setVelocityX(direction * this.speed);
    }

    startAttack() {
        this.isAttacking = true;
        this.canAttack = false;
        this.body.setVelocityX(0);
        
        this.scene.time.delayedCall(600, () => {
            this.finishAttack();
        });
        
        this.scene.time.delayedCall(200, () => {
            if (this.isAttacking) {
                this.hitbox = this.scene.combatSystem.createHitbox(
                    this,
                    this.x,
                    this.y,
                    50,
                    40,
                    this.damage,
                    'enemy'
                );
                this.hitbox.setVisible(true);
            }
        });
        
        this.scene.time.delayedCall(400, () => {
            if (this.hitbox) {
                this.scene.combatSystem.deactivateHitbox(this.hitbox);
            }
        });
        
        this.attackCooldown = this.enemyType === 'boss' ? 1500 : 2000;
    }

    finishAttack() {
        this.isAttacking = false;
        
        if (this.hitbox) {
            this.scene.combatSystem.deactivateHitbox(this.hitbox);
        }
    }

    takeDamage(damage, attacker) {
        if (this.isHit || this.isDead) return;
        
        this.health -= damage;
        this.isHit = true;
        this.hitCooldown = 300;
        
        this.setTint(0xff0000);
        this.scene.effects.playHitSound();
        this.scene.effects.spawnHitParticles(this.x, this.y);
        
        const knockbackX = attacker.x < this.x ? 80 : -80;
        this.body.setVelocityX(knockbackX);
        this.body.setVelocityY(-30);
        
        this.scene.time.delayedCall(300, () => {
            if (!this.isDead) {
                this.stateMachine.setState(EnemyStates.CHASE);
            }
        });
        
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.isDead = true;
        this.body.enable = false;
        
        if (this.hurtbox) {
            this.scene.combatSystem.deactivateHurtbox(this.hurtbox);
        }
        
        this.scene.time.delayedCall(1000, () => {
            this.setVisible(false);
            this.setActive(false);
        });
    }

    findNearestTarget() {
        const players = this.scene.players.filter(p => !p.isDead);
        if (players.length === 0) {
            this.target = null;
            return;
        }
        
        let nearestPlayer = null;
        let nearestDistance = Infinity;
        
        players.forEach(player => {
            const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestPlayer = player;
            }
        });
        
        this.target = nearestPlayer;
    }

    isTargetInRange(range) {
        if (!this.target) return false;
        const distance = Phaser.Math.Distance.Between(this.x, this.y, this.target.x, this.target.y);
        return distance <= range;
    }

    initHurtbox() {
        const height = this.enemyType === 'boss' ? 100 : 80;
        const width = this.enemyType === 'boss' ? 60 : 40;
        this.hurtbox = this.scene.combatSystem.createHurtbox(
            this,
            this.x,
            this.y,
            width,
            height
        );
    }
}