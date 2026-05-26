import { SKILLS, SKILL_TREES } from '../data/skills.js';
import { WEAPONS, getEnhancementBonus } from '../data/weapons.js';

export class Character {
    constructor(config) {
        this.id = config.id || 'player';
        this.name = config.name || '侠客';
        this.class = config.class || 'warrior';
        this.level = config.level || 1;
        this.exp = config.exp || 0;
        this.gold = config.gold || 0;

        this.baseAttack = config.attack || 15;
        this.baseDefense = config.defense || 8;
        this.baseSpeed = config.speed || 10;
        this.baseMaxHp = config.maxHp || 150;
        this.baseMaxMp = config.maxMp || 50;

        this.critRate = config.critRate || 0.05;
        this.dodgeRate = config.dodgeRate || 0.03;

        this.maxHp = this.baseMaxHp;
        this.hp = this.baseMaxHp;
        this.maxMp = this.baseMaxMp;
        this.mp = this.baseMaxMp;

        this.skills = config.skills || SKILL_TREES[this.class] || [];
        this.skillCooldowns = {};
        this.skills.forEach(s => this.skillCooldowns[s] = 0);

        this.weapon = config.weapon || null;
        this.weaponEnhancement = 0;

        this.statusEffects = [];
        this.isPlayer = config.isPlayer || false;
        this.isBoss = config.isBoss || false;

        this.x = 0;
        this.y = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.scale = 1;
        this.alpha = 1;

        this.attackAnimation = null;
        this.hurtAnimation = null;
        this.dead = false;

        this.element = 'none';
    }

    get attack() {
        let atk = this.baseAttack + Math.floor(this.level * 2);
        if (this.weapon) {
            const weapon = WEAPONS[this.weapon];
            if (weapon) {
                const bonus = getEnhancementBonus(this.weaponEnhancement);
                atk += Math.floor(weapon.attack * bonus);
                if (weapon.magicPower) {
                    atk += Math.floor(weapon.magicPower * 0.3 * bonus);
                }
            }
        }
        return atk;
    }

    get defense() {
        return this.baseDefense + Math.floor(this.level * 1);
    }

    get speed() {
        let spd = this.baseSpeed + Math.floor(this.level * 0.5);
        if (this.weapon) {
            const weapon = WEAPONS[this.weapon];
            if (weapon) {
                spd += Math.floor((weapon.dodgeRate || 0) * 100);
            }
        }
        return spd;
    }

    get critChance() {
        let crit = this.critRate;
        if (this.weapon) {
            const weapon = WEAPONS[this.weapon];
            if (weapon && weapon.critRate) {
                crit += weapon.critRate;
            }
        }
        return crit;
    }

    get dodgeChance() {
        let dodge = this.dodgeRate;
        if (this.weapon) {
            const weapon = WEAPONS[this.weapon];
            if (weapon && weapon.dodgeRate) {
                dodge += weapon.dodgeRate;
            }
        }
        return dodge;
    }

    get expToNextLevel() {
        return this.level * 100;
    }

    isAlive() {
        return this.hp > 0 && !this.dead;
    }

    takeDamage(damage) {
        if (Math.random() < this.dodgeChance) {
            return { dodged: true, damage: 0 };
        }
        const actualDamage = Math.max(1, damage - this.defense);
        this.hp = Math.max(0, this.hp - actualDamage);
        if (this.hp <= 0) {
            this.dead = true;
        }
        return { dodged: false, damage: actualDamage, crit: false };
    }

    heal(amount) {
        const actualHeal = Math.floor(this.maxHp * Math.abs(amount));
        this.hp = Math.min(this.maxHp, this.hp + actualHeal);
        return actualHeal;
    }

    consumeMp(cost) {
        if (this.mp >= cost) {
            this.mp -= cost;
            return true;
        }
        return false;
    }

    restoreMp(amount) {
        this.mp = Math.min(this.maxMp, this.mp + amount);
    }

    setCooldown(skillId, turns) {
        this.skillCooldowns[skillId] = turns;
    }

    decrementCooldowns() {
        for (const skillId in this.skillCooldowns) {
            if (this.skillCooldowns[skillId] > 0) {
                this.skillCooldowns[skillId]--;
            }
        }
    }

    canUseSkill(skillId) {
        return this.skillCooldowns[skillId] === 0;
    }

    addStatusEffect(effect) {
        const existing = this.statusEffects.find(e => e.id === effect.id);
        if (existing) {
            existing.duration = Math.max(existing.duration, effect.duration);
        } else {
            this.statusEffects.push({ ...effect });
        }
    }

    removeStatusEffect(effectId) {
        this.statusEffects = this.statusEffects.filter(e => e.id !== effectId);
    }

    tickStatusEffects() {
        const results = [];
        this.statusEffects = this.statusEffects.filter(effect => {
            effect.duration--;
            if (effect.type === 'burn' || effect.type === 'poison') {
                const dmg = Math.floor(this.maxHp * effect.damagePerTurn);
                this.hp = Math.max(0, this.hp - dmg);
                results.push({ type: effect.type, damage: dmg });
            }
            return effect.duration > 0;
        });
        return results;
    }

    hasStatusEffect(effectId) {
        return this.statusEffects.some(e => e.id === effectId);
    }

    isStunned() {
        return this.statusEffects.some(e => e.type === 'stun' || e.type === 'paralyze');
    }

    gainExp(amount) {
        this.exp += amount;
        let leveledUp = false;
        while (this.exp >= this.expToNextLevel) {
            this.exp -= this.expToNextLevel;
            this.level++;
            this.maxHp = this.baseMaxHp + this.level * 10;
            this.maxMp = this.baseMaxMp + this.level * 5;
            this.hp = this.maxHp;
            this.mp = this.maxMp;
            leveledUp = true;
        }
        return leveledUp;
    }

    equipWeapon(weaponId, enhancementLevel = 0) {
        this.weapon = weaponId;
        this.weaponEnhancement = enhancementLevel;
    }

    getWeaponName() {
        if (!this.weapon) return '无';
        const w = WEAPONS[this.weapon];
        return w ? w.name : '无';
    }

    getClassName() {
        const names = { warrior: '武者', qi_master: '气宗', healer: '药师' };
        return names[this.class] || '武者';
    }
}

export default Character;
