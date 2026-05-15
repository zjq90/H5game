class Boss extends AI {
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, config);
        this.setColor(0xc0392b);
        this.originalColor = 0xc0392b;
        this.bossName = config.bossName || 'Boss';
        
        this.phase = 1;
        this.maxPhases = config.maxPhases || 3;
        this.phaseThresholds = [];
        
        for (let i = 1; i < this.maxPhases; i++) {
            this.phaseThresholds.push(this.maxHealth * (1 - i * 0.3));
        }
        
        this.specialAbilityCooldown = 0;
        this.specialAbilityInterval = config.specialAbilityInterval || 5000;
        
        this.isEnraged = false;
        this.enrageThreshold = this.maxHealth * 0.2;
        
        this.createBossCrown();
    }

    createBossCrown() {
        this.crown = this.scene.add.rectangle(0, -125, 40, 15, 0xffd700);
        this.sprite.add(this.crown);
    }

    update() {
        super.update();
        this.checkPhaseTransition();
        this.checkEnrage();
        this.updateSpecialAbilities();
    }

    checkPhaseTransition() {
        for (let i = 0; i < this.phaseThresholds.length; i++) {
            if (this.health <= this.phaseThresholds[i] && this.phase === i + 1) {
                this.transitionToPhase(i + 2);
                break;
            }
        }
    }

    transitionToPhase(newPhase) {
        this.phase = newPhase;
        
        Helpers.flashEffect(this.scene, 0xff0000, 500);
        Helpers.createParticle(this.scene, this.x, this.y - 50, 0xff0000, 30);
        
        this.aggression += 0.2;
        this.defense += 0.15;
        this.reactionTime = Math.max(80, this.reactionTime - 50);
        
        this.scene.showBossPhaseMessage(this.bossName, this.phase);
    }

    checkEnrage() {
        if (!this.isEnraged && this.health <= this.enrageThreshold) {
            this.isEnraged = true;
            
            this.bodySprite.setFillStyle(0xff4444);
            this.crown.setFillStyle(0xff0000);
            
            Helpers.flashEffect(this.scene, 0xff0000, 1000);
            
            this.aggression = 1;
            this.defense = 0.8;
            this.attackPower *= 1.5;
        }
    }

    updateSpecialAbilities() {
        this.specialAbilityCooldown -= 16;
        
        if (this.specialAbilityCooldown <= 0 && this.canAct()) {
            this.useSpecialAbility();
            this.specialAbilityCooldown = this.specialAbilityInterval / this.phase;
        }
    }

    useSpecialAbility() {
        const abilityIndex = Math.floor(Math.random() * this.phase);
        
        switch (abilityIndex) {
            case 0:
                this.rapidPunches();
                break;
            case 1:
                this.chargeAttack();
                break;
            case 2:
                this.groundSlam();
                break;
            default:
                this.rapidPunches();
        }
    }

    rapidPunches() {
        let punchCount = 0;
        const maxPunches = 3 + this.phase;
        
        const punchInterval = this.scene.time.addEvent({
            delay: 200,
            callback: () => {
                if (punchCount < maxPunches && this.canAct()) {
                    this.attack('punch_medium');
                    punchCount++;
                } else {
                    punchInterval.remove();
                }
            },
            loop: true
        });
    }

    chargeAttack() {
        const player = this.scene.player;
        if (!player) return;
        
        const direction = player.x > this.x ? 1 : -1;
        this.body.velocity.x = direction * 400;
        
        this.scene.time.delayedCall(300, () => {
            this.attack('punch_heavy');
            this.body.velocity.x = 0;
        });
    }

    groundSlam() {
        this.jump();
        
        this.scene.time.delayedCall(500, () => {
            if (!this.isGrounded) return;
            
            Helpers.screenShake(this.scene, 15, 400);
            Helpers.createParticle(this.scene, this.x, this.y, 0x8b4513, 40);
            
            const player = this.scene.player;
            if (player && player.isGrounded) {
                const distance = Math.abs(player.x - this.x);
                if (distance < 200) {
                    player.takeDamage(15);
                    player.applyHitstun(30);
                    player.body.velocity.y = -300;
                }
            }
        });
    }

    takeDamage(amount) {
        super.takeDamage(amount);
        
        if (this.isEnraged) {
            this.bodySprite.setFillStyle(0xff4444);
        }
    }

    reset() {
        super.reset();
        this.phase = 1;
        this.isEnraged = false;
        this.specialAbilityCooldown = 0;
        this.bodySprite.setFillStyle(0xc0392b);
        this.crown.setFillStyle(0xffd700);
        
        this.aggression = 0.5 + this.difficulty * 0.1;
        this.defense = 0.3 + this.difficulty * 0.1;
        this.attackPower = 1 + (this.difficulty - 1) * 0.1;
    }
}
