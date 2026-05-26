import { WEAPONS, getEnhancementSuccessRate, getEnhancementBonus } from '../data/weapons.js';

export class EquipmentSystem {
    constructor() {
        this.weapons = WEAPONS;
        this.enhancementMaterials = {
            iron: { name: '寒铁', count: 0 },
            gem: { name: '玄铁精', count: 0 },
            crystal: { name: '玄晶', count: 0 }
        };
    }

    getWeapon(weaponId) {
        return this.weapons[weaponId];
    }

    getWeaponsByType(type) {
        return Object.values(this.weapons).filter(w => w.type === type);
    }

    getWeaponsByClass(className) {
        const classWeaponMap = {
            warrior: ['sword'],
            qi_master: ['staff'],
            healer: ['bow']
        };
        const weaponTypes = classWeaponMap[className] || ['sword'];
        let results = [];
        weaponTypes.forEach(type => {
            results = results.concat(this.getWeaponsByType(type));
        });
        return results;
    }

    getWeaponList() {
        return Object.keys(this.weapons);
    }

    getRarityColor(rarity) {
        const colors = {
            common: '#ffffff',
            uncommon: '#2ecc71',
            rare: '#3498db',
            epic: '#9b59b6',
            legendary: '#f39c12'
        };
        return colors[rarity] || '#ffffff';
    }

    getRarityName(rarity) {
        const names = {
            common: '普通',
            uncommon: '精良',
            rare: '稀有',
            epic: '史诗',
            legendary: '传说'
        };
        return names[rarity] || '普通';
    }

    enhanceWeapon(weaponId, currentLevel) {
        const weapon = this.weapons[weaponId];
        if (!weapon) return { success: false, message: '武器不存在' };

        if (currentLevel >= weapon.maxEnhancement) {
            return { success: false, message: '已达到最大强化等级' };
        }

        const successRate = getEnhancementSuccessRate(currentLevel);
        const success = Math.random() < successRate;

        if (success) {
            return {
                success: true,
                message: `强化成功！+${currentLevel + 1}`,
                newLevel: currentLevel + 1
            };
        } else {
            return {
                success: false,
                message: '强化失败！',
                newLevel: currentLevel
            };
        }
    }

    getEnhancementCost(currentLevel) {
        return {
            gold: 100 * (currentLevel + 1),
            materials: Math.ceil(5 * Math.pow(1.2, currentLevel))
        };
    }

    getEnhancementSuccessRateDisplay(level) {
        return getEnhancementSuccessRate(level);
    }

    calculateWeaponStats(weaponId, enhancementLevel) {
        const weapon = this.weapons[weaponId];
        if (!weapon) return null;

        const bonus = getEnhancementBonus(enhancementLevel);
        return {
            attack: Math.floor(weapon.attack * bonus),
            magicPower: weapon.magicPower ? Math.floor(weapon.magicPower * bonus) : 0,
            critRate: weapon.critRate || 0,
            dodgeRate: weapon.dodgeRate || 0
        };
    }

    compareWeapons(weapon1Id, weapon1Level, weapon2Id, weapon2Level) {
        const stats1 = this.calculateWeaponStats(weapon1Id, weapon1Level);
        const stats2 = this.calculateWeaponStats(weapon2Id, weapon2Level);

        return {
            attack: stats2.attack - stats1.attack,
            magicPower: (stats2.magicPower || 0) - (stats1.magicPower || 0),
            critRate: (stats2.critRate || 0) - (stats1.critRate || 0),
            dodgeRate: (stats2.dodgeRate || 0) - (stats1.dodgeRate || 0)
        };
    }

    getRecommendedWeaponsByRarity(rarity) {
        return Object.values(this.weapons).filter(w => w.rarity === rarity);
    }

    getWeaponIcon(weaponId) {
        const weapon = this.weapons[weaponId];
        if (!weapon) return null;

        return {
            name: weapon.name,
            type: weapon.type,
            rarity: weapon.rarity,
            color: this.getRarityColor(weapon.rarity)
        };
    }
}

export default EquipmentSystem;
