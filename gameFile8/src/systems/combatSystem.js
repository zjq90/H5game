class CombatSystem {
    constructor(scene) {
        this.scene = scene;
        this.hitboxes = [];
        this.hurtboxes = [];
    }

    createHitbox(owner, x, y, width, height, damage, type = 'player') {
        const hitbox = this.scene.add.rectangle(x, y, width, height, 0xff0000, 0);
        this.scene.physics.add.existing(hitbox);
        hitbox.body.setAllowGravity(false);
        hitbox.body.moves = false;
        hitbox.owner = owner;
        hitbox.damage = damage;
        hitbox.type = type;
        hitbox.active = true;
        hitbox.hasHit = [];
        
        this.hitboxes.push(hitbox);
        return hitbox;
    }

    createHurtbox(owner, x, y, width, height) {
        const hurtbox = this.scene.add.rectangle(x, y, width, height, 0x00ff00, 0);
        this.scene.physics.add.existing(hurtbox);
        hurtbox.body.setAllowGravity(false);
        hurtbox.body.moves = false;
        hurtbox.owner = owner;
        hurtbox.active = true;
        
        this.hurtboxes.push(hurtbox);
        return hurtbox;
    }

    updateHitbox(hitbox, x, y, facingRight) {
        if (!hitbox || !hitbox.active) return;
        const offsetX = facingRight ? Math.abs(hitbox.width / 2) : -Math.abs(hitbox.width / 2);
        hitbox.setPosition(x + offsetX, y);
        hitbox.body.updateCenter();
    }

    updateHurtbox(hurtbox, x, y) {
        if (!hurtbox || !hurtbox.active) return;
        hurtbox.setPosition(x, y);
        hurtbox.body.updateCenter();
    }

    deactivateHitbox(hitbox) {
        if (hitbox) {
            hitbox.active = false;
            hitbox.hasHit = [];
            hitbox.setVisible(false);
        }
    }

    activateHitbox(hitbox) {
        if (hitbox) {
            hitbox.active = true;
            hitbox.hasHit = [];
        }
    }

    deactivateHurtbox(hurtbox) {
        if (hurtbox) {
            hurtbox.active = false;
        }
    }

    checkCollisions() {
        const collisions = [];
        
        this.hitboxes.forEach(hitbox => {
            if (!hitbox.active || !hitbox.visible) return;
            
            this.hurtboxes.forEach(hurtbox => {
                if (!hurtbox.active) return;
                
                if (hitbox.type === 'player' && hurtbox.owner.type === 'player') return;
                if (hitbox.type === 'enemy' && hurtbox.owner.type === 'enemy') return;
                if (hitbox.owner === hurtbox.owner) return;
                if (hitbox.hasHit.includes(hurtbox.owner)) return;
                
                if (Phaser.Geom.Intersects.RectangleToRectangle(
                    hitbox.getBounds(),
                    hurtbox.getBounds()
                )) {
                    hitbox.hasHit.push(hurtbox.owner);
                    collisions.push({
                        attacker: hitbox.owner,
                        defender: hurtbox.owner,
                        damage: hitbox.damage,
                        hitbox: hitbox
                    });
                }
            });
        });
        
        return collisions;
    }

    removeHitbox(hitbox) {
        const index = this.hitboxes.indexOf(hitbox);
        if (index > -1) {
            this.hitboxes.splice(index, 1);
            hitbox.destroy();
        }
    }

    removeHurtbox(hurtbox) {
        const index = this.hurtboxes.indexOf(hurtbox);
        if (index > -1) {
            this.hurtboxes.splice(index, 1);
            hurtbox.destroy();
        }
    }

    clearAll() {
        this.hitboxes.forEach(h => h.destroy());
        this.hurtboxes.forEach(h => h.destroy());
        this.hitboxes = [];
        this.hurtboxes = [];
    }
}

class ComboSystem {
    constructor() {
        this.combos = {};
        this.currentCombo = [];
        this.lastAttackTime = 0;
        this.comboTimeout = GameConfig.combat.comboTimeout;
        this.maxComboLength = 3;
        
        this.initCombos();
    }

    initCombos() {
        this.combos['light-light-light'] = {
            name: '三连击',
            damageMultiplier: 1.5,
            animation: 'combo1'
        };
        this.combos['light-light-medium'] = {
            name: '升龙拳',
            damageMultiplier: 2,
            animation: 'combo2'
        };
        this.combos['medium-medium-heavy'] = {
            name: '旋风腿',
            damageMultiplier: 2.5,
            animation: 'combo3'
        };
        this.combos['light-medium-heavy'] = {
            name: '必杀技',
            damageMultiplier: 3,
            animation: 'ultimate'
        };
    }

    addAttack(attackType) {
        const now = Date.now();
        
        if (now - this.lastAttackTime > this.comboTimeout) {
            this.currentCombo = [];
        }
        
        this.currentCombo.push(attackType);
        this.lastAttackTime = now;
        
        if (this.currentCombo.length > this.maxComboLength) {
            this.currentCombo.shift();
        }
        
        return this.checkCombo();
    }

    checkCombo() {
        const comboKey = this.currentCombo.join('-');
        
        if (this.combos[comboKey]) {
            const combo = this.combos[comboKey];
            this.currentCombo = [];
            return {
                success: true,
                combo: combo,
                length: this.currentCombo.length
            };
        }
        
        return {
            success: false,
            currentLength: this.currentCombo.length
        };
    }

    reset() {
        this.currentCombo = [];
        this.lastAttackTime = 0;
    }

    getCurrentComboLength() {
        return this.currentCombo.length;
    }
}