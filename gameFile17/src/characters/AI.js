class AI extends Fighter {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, config);
        this.setColor(0x9b59b6);
        this.originalColor = 0x9b59b6;
        this.facingRight = false;
        
        this.difficulty = config.difficulty || 1;
        this.reactionTime = config.reactionTime || 300;
        this.lastDecisionTime = 0;
        this.currentAction = null;
        this.actionDuration = 0;
        
        this.aggression = 0.5 + this.difficulty * 0.1;
        this.defense = 0.3 + this.difficulty * 0.1;
        this.comboChance = 0.1 + this.difficulty * 0.1;
    }

    update() {
        super.update();
        this.updateAI();
        this.updateFacing();
    }

    updateAI() {
        const now = Date.now();
        
        if (now - this.lastDecisionTime < this.reactionTime / this.difficulty) {
            return;
        }
        
        this.lastDecisionTime = now;
        
        if (!this.canAct()) return;
        
        const distance = this.getDistanceToPlayer();
        const player = this.scene.player;
        
        if (player && player.isAttacking && Math.random() < this.defense) {
            this.block();
            return;
        }
        
        if (this.shouldAttack(distance)) {
            this.performAttack(distance);
        } else {
            this.performMovement(distance);
        }
    }

    shouldAttack(distance) {
        if (distance < 80) {
            return Math.random() < this.aggression + 0.3;
        } else if (distance < 150) {
            return Math.random() < this.aggression;
        }
        return Math.random() < this.aggression * 0.3;
    }

    performAttack(distance) {
        const attacks = [];
        
        if (distance < 80) {
            attacks.push(
                { type: 'punch_light', weight: 3 },
                { type: 'punch_medium', weight: 2 },
                { type: 'kick_light', weight: 2 }
            );
        }
        if (distance < 100) {
            attacks.push(
                { type: 'punch_heavy', weight: 1 },
                { type: 'kick_medium', weight: 1 }
            );
        }
        if (distance < 120) {
            attacks.push({ type: 'kick_heavy', weight: 1 });
        }
        
        if (this.energy >= 25 && Math.random() < 0.2 * this.difficulty) {
            attacks.push({ type: 'special', weight: 1 });
        }
        
        if (this.energy >= 100 && Math.random() < 0.1 * this.difficulty) {
            attacks.push({ type: 'super', weight: 1 });
        }
        
        if (attacks.length === 0) {
            this.moveTowardsPlayer();
            return;
        }
        
        const totalWeight = attacks.reduce((sum, a) => sum + a.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const attack of attacks) {
            random -= attack.weight;
            if (random <= 0) {
                if (attack.type === 'special') {
                    this.specialAttack('hadouken');
                } else if (attack.type === 'super') {
                    this.superAttack();
                } else {
                    this.attack(attack.type);
                }
                return;
            }
        }
    }

    performMovement(distance) {
        const player = this.scene.player;
        if (!player) return;
        
        const idealDistance = 70 + Math.random() * 50;
        
        if (distance > idealDistance + 30) {
            this.moveTowardsPlayer();
        } else if (distance < idealDistance - 30) {
            this.moveAwayFromPlayer();
        } else {
            if (Math.random() < 0.3) {
                this.jump();
            } else if (Math.random() < 0.2) {
                this.crouch();
            } else {
                this.stopMovement();
            }
        }
    }

    moveTowardsPlayer() {
        const player = this.scene.player;
        if (!player) return;
        
        if (player.x > this.x) {
            this.moveRight();
        } else {
            this.moveLeft();
        }
    }

    moveAwayFromPlayer() {
        const player = this.scene.player;
        if (!player) return;
        
        if (player.x > this.x) {
            this.moveLeft();
        } else {
            this.moveRight();
        }
    }

    getDistanceToPlayer() {
        const player = this.scene.player;
        if (!player) return 1000;
        return Math.abs(player.x - this.x);
    }

    updateFacing() {
        if (this.scene.player && this.canAct()) {
            this.facingRight = this.x < this.scene.player.x;
        }
    }

    setDifficulty(level) {
        this.difficulty = level;
        this.aggression = 0.5 + this.difficulty * 0.1;
        this.defense = 0.3 + this.difficulty * 0.1;
        this.reactionTime = Math.max(100, 300 - this.difficulty * 30);
        this.attackPower = 1 + (this.difficulty - 1) * 0.1;
        this.maxHealth = 100 + (this.difficulty - 1) * 10;
    }
}
