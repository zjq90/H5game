export const WEAPONS = {
    wooden_sword: {
        id: 'wooden_sword',
        name: '木剑',
        type: 'sword',
        rarity: 'common',
        attack: 5,
        critRate: 0.02,
        dodgeRate: 0.01,
        description: '初学者使用的木剑，攻击较低',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    iron_sword: {
        id: 'iron_sword',
        name: '铁剑',
        type: 'sword',
        rarity: 'uncommon',
        attack: 12,
        critRate: 0.03,
        dodgeRate: 0.02,
        description: '精铁打造的剑，锋利耐用',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    green_dragon_sword: {
        id: 'green_dragon_sword',
        name: '青龙偃月刀',
        type: 'sword',
        rarity: 'rare',
        attack: 25,
        critRate: 0.05,
        dodgeRate: 0.03,
        description: '传说中关羽所用的青龙偃月刀',
        enhancementLevel: 0,
        maxEnhancement: 15
    },
    sky_piercing_sword: {
        id: 'sky_piercing_sword',
        name: '倚天剑',
        type: 'sword',
        rarity: 'legendary',
        attack: 45,
        critRate: 0.08,
        dodgeRate: 0.05,
        description: '武林至尊，宝刀屠龙，号令天下，莫敢不从',
        enhancementLevel: 0,
        maxEnhancement: 20
    },

    wooden_staff: {
        id: 'wooden_staff',
        name: '木杖',
        type: 'staff',
        rarity: 'common',
        attack: 4,
        magicPower: 5,
        critRate: 0.02,
        dodgeRate: 0.01,
        description: '普通的木杖，可用于施法',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    silver_staff: {
        id: 'silver_staff',
        name: '银蛇杖',
        type: 'staff',
        rarity: 'uncommon',
        attack: 8,
        magicPower: 15,
        critRate: 0.03,
        dodgeRate: 0.02,
        description: '镶嵌宝石的银杖，增强法力',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    phoenix_staff: {
        id: 'phoenix_staff',
        name: '凤羽杖',
        type: 'staff',
        rarity: 'rare',
        attack: 15,
        magicPower: 30,
        critRate: 0.05,
        dodgeRate: 0.03,
        description: '以凤凰羽毛装饰的法杖，火系加成',
        enhancementLevel: 0,
        maxEnhancement: 15
    },
    nine_dragon_staff: {
        id: 'nine_dragon_staff',
        name: '九龙权杖',
        type: 'staff',
        rarity: 'legendary',
        attack: 28,
        magicPower: 55,
        critRate: 0.08,
        dodgeRate: 0.05,
        description: '刻有九龙的神秘权杖，传说蕴含真龙之力',
        enhancementLevel: 0,
        maxEnhancement: 20
    },

    short_bow: {
        id: 'short_bow',
        name: '短弓',
        type: 'bow',
        rarity: 'common',
        attack: 6,
        critRate: 0.05,
        dodgeRate: 0.03,
        description: '轻便的短弓，攻速较快',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    iron_bow: {
        id: 'iron_bow',
        name: '铁胎弓',
        type: 'bow',
        rarity: 'uncommon',
        attack: 14,
        critRate: 0.06,
        dodgeRate: 0.04,
        description: '铁制弓身，威力强大',
        enhancementLevel: 0,
        maxEnhancement: 10
    },
    sun_shooting_bow: {
        id: 'sun_shooting_bow',
        name: '射日弓',
        type: 'bow',
        rarity: 'rare',
        attack: 28,
        critRate: 0.08,
        dodgeRate: 0.06,
        description: '传说中后羿射日所用的神弓',
        enhancementLevel: 0,
        maxEnhancement: 15
    },
    breaking_cloud_bow: {
        id: 'breaking_cloud_bow',
        name: '破云弓',
        type: 'bow',
        rarity: 'legendary',
        attack: 50,
        critRate: 0.12,
        dodgeRate: 0.08,
        description: '一箭穿云，可射落星辰的神器',
        enhancementLevel: 0,
        maxEnhancement: 20
    }
};

export const WEAPON_LIST = Object.keys(WEAPONS);

export function getEnhancementSuccessRate(level) {
    const rates = [1.0, 1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.15, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0.005, 0.001];
    return rates[Math.min(level, rates.length - 1)];
}

export function getEnhancementBonus(level) {
    return 1 + level * 0.1;
}

export default WEAPONS;
