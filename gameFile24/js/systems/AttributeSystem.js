export class AttributeSystem {
    constructor() {
        this.baseAttributes = {
            warrior: {
                attack: 15,
                defense: 8,
                speed: 10,
                maxHp: 150,
                maxMp: 50,
                critRate: 0.05,
                dodgeRate: 0.03
            },
            qi_master: {
                attack: 20,
                defense: 5,
                speed: 12,
                maxHp: 120,
                maxMp: 80,
                critRate: 0.08,
                dodgeRate: 0.05
            },
            healer: {
                attack: 10,
                defense: 6,
                speed: 11,
                maxHp: 130,
                maxMp: 70,
                critRate: 0.04,
                dodgeRate: 0.04
            }
        };

        this.levelGrowth = {
            warrior: {
                attack: 3,
                defense: 2,
                speed: 1,
                maxHp: 20,
                maxMp: 10
            },
            qi_master: {
                attack: 5,
                defense: 1,
                speed: 2,
                maxHp: 15,
                maxMp: 15
            },
            healer: {
                attack: 2,
                defense: 1.5,
                speed: 1.5,
                maxHp: 18,
                maxMp: 12
            }
        };
    }

    getBaseAttributes(className) {
        return { ...this.baseAttributes[className] };
    }

    calculateAttributes(className, level) {
        const base = this.baseAttributes[className];
        const growth = this.levelGrowth[className];

        if (!base || !growth) return null;

        return {
            attack: base.attack + growth.attack * level,
            defense: base.defense + growth.defense * level,
            speed: base.speed + growth.speed * level,
            maxHp: base.maxHp + growth.maxHp * level,
            maxMp: base.maxMp + growth.maxMp * level,
            critRate: base.critRate + level * 0.002,
            dodgeRate: base.dodgeRate + level * 0.001
        };
    }

    calculateDamage(attacker, defender, skillMultiplier = 1.0, isCrit = false) {
        const baseDamage = (attacker.attack * skillMultiplier) - defender.defense * 0.5;
        const critMultiplier = isCrit ? 1.5 : 1.0;
        const variance = 0.9 + Math.random() * 0.2;

        return Math.max(1, Math.floor(baseDamage * critMultiplier * variance));
    }

    calculateHeal(healer, healMultiplier = 0.3) {
        return Math.floor(healer.maxHp * healMultiplier);
    }

    checkCrit(character) {
        return Math.random() < character.critChance;
    }

    checkDodge(character) {
        return Math.random() < character.dodgeChance;
    }

    getExpToNextLevel(level) {
        return level * 100;
    }

    getLevelFromExp(exp, currentLevel) {
        let level = currentLevel;
        let remainingExp = exp;

        while (remainingExp >= this.getExpToNextLevel(level)) {
            remainingExp -= this.getExpToNextLevel(level);
            level++;
        }

        return { level, exp: remainingExp };
    }

    formatAttributeName(attr) {
        const names = {
            attack: '攻击力',
            defense: '防御力',
            speed: '速度',
            maxHp: '生命值',
            maxMp: '法力值',
            critRate: '暴击率',
            dodgeRate: '闪避率'
        };
        return names[attr] || attr;
    }

    formatAttributeValue(attr, value) {
        if (attr === 'critRate' || attr === 'dodgeRate') {
            return `${(value * 100).toFixed(1)}%`;
        }
        return Math.floor(value).toString();
    }
}

export default AttributeSystem;
