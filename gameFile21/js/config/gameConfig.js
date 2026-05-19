export const CHARACTERS = [
    {
        id: 'warrior',
        name: '战士弓箭手',
        emoji: '🏹',
        color: '#e94560',
        stats: {
            maxHealth: 120,
            attack: 25,
            attackSpeed: 1.2,
            moveSpeed: 150,
            range: 400
        },
        skill: {
            name: '强力射击',
            description: '射出一支强力箭矢，造成双倍伤害',
            cooldown: 8000,
            damageMultiplier: 2,
            energyCost: 30
        },
        price: 0,
        unlocked: true
    },
    {
        id: 'speedster',
        name: '疾风射手',
        emoji: '💨',
        color: '#4ecdc4',
        stats: {
            maxHealth: 80,
            attack: 18,
            attackSpeed: 2.0,
            moveSpeed: 220,
            range: 350
        },
        skill: {
            name: '疾风步',
            description: '短暂提升移动速度并闪避攻击',
            cooldown: 6000,
            speedBoost: 2,
            duration: 2000,
            energyCost: 25
        },
        price: 500,
        unlocked: false
    },
    {
        id: 'sniper',
        name: '狙击大师',
        emoji: '🎯',
        color: '#a855f7',
        stats: {
            maxHealth: 90,
            attack: 40,
            attackSpeed: 0.8,
            moveSpeed: 130,
            range: 600
        },
        skill: {
            name: '致命一击',
            description: '瞄准敌人要害，造成三倍伤害并穿透敌人',
            cooldown: 12000,
            damageMultiplier: 3,
            energyCost: 40
        },
        price: 800,
        unlocked: false
    },
    {
        id: 'mage',
        name: '魔法弓手',
        emoji: '✨',
        color: '#3b82f6',
        stats: {
            maxHealth: 100,
            attack: 22,
            attackSpeed: 1.5,
            moveSpeed: 160,
            range: 450
        },
        skill: {
            name: '箭雨',
            description: '向目标区域发射箭雨，造成范围伤害',
            cooldown: 10000,
            aoeRadius: 100,
            aoeDamage: 30,
            energyCost: 35
        },
        price: 600,
        unlocked: false
    }
];

export const ITEMS = [
    {
        id: 'explosive_arrow',
        name: '爆炸箭',
        emoji: '💥',
        type: 'attack',
        description: '射出后爆炸，对周围敌人造成伤害',
        price: 100,
        effect: {
            aoeRadius: 80,
            aoeDamage: 20
        }
    },
    {
        id: 'poison_arrow',
        name: '毒箭',
        emoji: '☠️',
        type: 'attack',
        description: '使敌人中毒，持续掉血',
        price: 150,
        effect: {
            poisonDamage: 5,
            duration: 5000
        }
    },
    {
        id: 'shield',
        name: '护盾',
        emoji: '🛡️',
        type: 'defense',
        description: '为角色提供额外护盾保护',
        price: 120,
        effect: {
            shieldAmount: 50,
            duration: 10000
        }
    },
    {
        id: 'speed_boots',
        name: '加速鞋',
        emoji: '👟',
        type: 'support',
        description: '提升角色移动速度',
        price: 80,
        effect: {
            speedBoost: 1.5,
            duration: 8000
        }
    },
    {
        id: 'health_potion',
        name: '治疗药水',
        emoji: '❤️‍🩹',
        type: 'support',
        description: '立即恢复生命值',
        price: 100,
        effect: {
            healAmount: 40
        }
    }
];

export const LEVELS = [
    {
        id: 'forest',
        name: '神秘森林',
        emoji: '🌲',
        background: '#2d5a27',
        obstacles: [
            { x: 500, y: 300, width: 80, height: 80, type: 'tree' },
            { x: 700, y: 200, width: 60, height: 60, type: 'tree' },
            { x: 400, y: 450, width: 100, height: 50, type: 'rock' }
        ],
        traps: [
            { x: 600, y: 400, radius: 40, damage: 10 }
        ]
    },
    {
        id: 'desert',
        name: '沙漠遗迹',
        emoji: '🏜️',
        background: '#d4a574',
        obstacles: [
            { x: 500, y: 250, width: 120, height: 40, type: 'dune' },
            { x: 650, y: 350, width: 90, height: 70, type: 'rock' },
            { x: 400, y: 450, width: 80, height: 80, type: 'pillar' }
        ],
        traps: [
            { x: 550, y: 350, radius: 50, damage: 15 },
            { x: 750, y: 450, radius: 35, damage: 12 }
        ]
    },
    {
        id: 'castle',
        name: '古堡战场',
        emoji: '🏰',
        background: '#4a4a6a',
        obstacles: [
            { x: 450, y: 200, width: 150, height: 60, type: 'wall' },
            { x: 600, y: 350, width: 70, height: 70, type: 'pillar' },
            { x: 750, y: 250, width: 100, height: 50, type: 'wall' }
        ],
        traps: [
            { x: 550, y: 450, radius: 45, damage: 20 }
        ]
    }
];

export const DIFFICULTY = {
    easy: {
        aiAccuracy: 0.4,
        aiAttackSpeed: 0.7,
        aiMoveSpeed: 0.8,
        rewardMultiplier: 1
    },
    normal: {
        aiAccuracy: 0.6,
        aiAttackSpeed: 1,
        aiMoveSpeed: 1,
        rewardMultiplier: 1.5
    },
    hard: {
        aiAccuracy: 0.8,
        aiAttackSpeed: 1.3,
        aiMoveSpeed: 1.2,
        rewardMultiplier: 2
    }
};

export const GAME_CONFIG = {
    gravity: 300,
    arrowSpeed: 500,
    maxEnergy: 100,
    energyRegenRate: 5,
    baseReward: 100
};
