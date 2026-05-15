class CombatSystem {
    constructor(scene) {
        this.scene = scene;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = 1500;
        this.maxCombo = 0;
    }

    update(time, delta) {
        if (this.comboCount > 0) {
            this.comboTimer += delta;
            if (this.comboTimer >= this.comboTimeout) {
                this.resetCombo();
            }
        }
    }

    checkAttack(attacker, defender) {
        if (!attacker.isAttacking || attacker.hitConfirmed) return;

        const hitbox = attacker.getHitbox();
        const hurtbox = defender.getHurtbox();

        if (Helpers.checkCollision(hitbox, hurtbox)) {
            this.processHit(attacker, defender, hitbox);
        }
    }

    processHit(attacker, defender, hitbox) {
        attacker.hitConfirmed = true;
        
        const attack = attacker.currentAttack;
        const props = ATTACK_PROPERTIES[attack] || ATTACK_PROPERTIES.punch_light;

        if (defender.isBlocking(attacker)) {
            this.handleBlock(attacker, defender, props);
        } else {
            this.handleHit(attacker, defender, props, hitbox);
        }
    }

    handleHit(attacker, defender, props, hitbox) {
        let damage = props.damage;
        let hitstun = props.hitstun;

        if (this.isHeadHit(hitbox, defender)) {
            damage *= 1.5;
            hitstun *= 1.2;
            this.triggerHeadHitEffect(defender);
        }

        defender.takeDamage(damage, props.launch, props.knockdown);
        defender.applyHitstun(hitstun);
        defender.applyPushback(props.pushback, attacker.facingRight);

        attacker.addEnergy(props.energy);
        this.addCombo();

        this.triggerHitEffects(hitbox.x, hitbox.y, defender, props.launch);
        this.checkKO(defender);
    }

    handleBlock(attacker, defender, props) {
        defender.applyBlockstun(props.blockstun);
        defender.applyPushback(props.pushback * 0.5, attacker.facingRight);
        defender.reduceStamina(5);
        
        attacker.addEnergy(Math.floor(props.energy * 0.5));
        
        Helpers.createParticle(this.scene, defender.x, defender.y - 50, 0x888888, 8);
        this.scene.audioSystem.playSound('block');
    }

    isHeadHit(hitbox, defender) {
        const headY = defender.y - 80;
        return hitbox.y < headY + 20;
    }

    triggerHeadHitEffect(defender) {
        Helpers.screenShake(this.scene, 8, 300);
        Helpers.createParticle(this.scene, defender.x, defender.y - 90, 0xff0000, 15);
    }

    triggerHitEffects(x, y, defender, isLaunch = false) {
        Helpers.screenShake(this.scene, isLaunch ? 12 : 6, isLaunch ? 350 : 200);
        Helpers.createParticle(this.scene, x, y, isLaunch ? 0xff6600 : 0xffff00, isLaunch ? 25 : 15);
        Helpers.flashEffect(this.scene, 0xffffff, isLaunch ? 120 : 80);
        
        if (this.comboCount >= 5) {
            Helpers.flashEffect(this.scene, 0xffd700, 100);
        }
        if (this.comboCount >= 10) {
            Helpers.flashEffect(this.scene, 0xff00ff, 150);
            Helpers.screenShake(this.scene, 15, 400);
        }

        this.scene.audioSystem.playSound(isLaunch ? 'heavy_hit' : 'hit');
    }

    checkKO(defender) {
        if (defender.health <= 0 && defender.state !== CHARACTER_STATES.KO) {
            defender.setState(CHARACTER_STATES.KO);
            defender.body.velocity.x = 0;
            defender.body.velocity.y = -300;
            defender.isAttacking = false;
            defender.inHitstun = false;
            defender.inBlockstun = false;
            defender.isDodging = false;
            defender.isKnockedDown = false;
            
            Helpers.slowMotion(this.scene, 0.15, 2500);
            
            for (let i = 0; i < 5; i++) {
                this.scene.time.delayedCall(i * 100, () => {
                    Helpers.flashEffect(this.scene, 0xff0000, 80);
                    Helpers.screenShake(this.scene, 20, 150);
                });
            }
            
            Helpers.createParticle(this.scene, defender.x, defender.y - 50, 0xff0000, 50);
            Helpers.createParticle(this.scene, defender.x, defender.y - 50, 0xffff00, 30);
            
            this.scene.audioSystem.playSound('ko');
            
            this.scene.time.delayedCall(2000, () => {
                this.scene.endRound(defender);
            });
        }
    }

    addCombo() {
        this.comboCount++;
        this.comboTimer = 0;
        this.maxCombo = Math.max(this.maxCombo, this.comboCount);
        
        if (this.scene.hud) {
            this.scene.hud.updateCombo(this.comboCount);
        }
    }

    resetCombo() {
        this.comboCount = 0;
        this.comboTimer = 0;
        if (this.scene.hud) {
            this.scene.hud.updateCombo(0);
        }
    }

    checkPerfectBlock(defender, attacker) {
        if (!attacker.isAttacking) return false;
        
        const attackFrame = attacker.attackFrame;
        const perfectWindow = 5;
        
        return defender.isBlocking(attacker) && attackFrame <= perfectWindow;
    }

    applyCounterHit(attacker, defender) {
        const damageMultiplier = 1.3;
        const hitstunMultiplier = 1.5;
        
        return {
            damageMultiplier,
            hitstunMultiplier
        };
    }

    canThrow(attacker, defender) {
        const distance = Math.abs(attacker.x - defender.x);
        return distance < 60 && !defender.isBlocking(attacker);
    }

    reset() {
        this.resetCombo();
        this.maxCombo = 0;
    }
}
