export const GameConfig = {
    width: 1280,
    height: 720,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 600 },
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    render: {
        pixelArt: false,
        antialias: true
    }
};

export const Levels = [
    {
        id: 0,
        name: '高空走索',
        desc: '在高空绳索上保持平衡，走到终点！',
        icon: '🎪',
        color: '#ff6b6b',
        unlocked: true
    },
    {
        id: 1,
        name: '驯兽跳圈',
        desc: '指挥狮子跳跃，掌握节奏！',
        icon: '🦁',
        color: '#ffa502',
        unlocked: true
    },
    {
        id: 2,
        name: '炮打飞人',
        desc: '调整角度和力度，精准降落！',
        icon: '💥',
        color: '#4cd137',
        unlocked: true
    },
    {
        id: 3,
        name: '杂耍抛球',
        desc: '同时操控多个球，眼疾手快！',
        icon: '🎾',
        color: '#487eb0',
        unlocked: true
    },
    {
        id: 4,
        name: '蹦床穿越',
        desc: '蓄力弹跳，越过障碍！',
        icon: '🤸',
        color: '#a29bfe',
        unlocked: true
    },
    {
        id: 5,
        name: '魔轮逃生',
        desc: '在旋转的轮盘中躲避危险！',
        icon: '⚙️',
        color: '#fd79a8',
        unlocked: true
    }
];

export const Characters = [
    {
        id: 'clown',
        name: '小丑',
        desc: '平衡+10%，搞笑担当',
        color: '#ff6b6b',
        accentColor: '#ffd93d',
        stats: {
            balance: 1.10,
            jump: 1.00,
            errorTolerance: 1.00
        },
        skills: ['doubleJump'],
        skillDesc: 'Lv.5 解锁: 二段跳 (高空走索)'
    },
    {
        id: 'trainer',
        name: '驯兽师',
        desc: '跳跃+15%，动物之友',
        color: '#ffa502',
        accentColor: '#ff6348',
        stats: {
            balance: 1.00,
            jump: 1.15,
            errorTolerance: 1.00
        },
        skills: ['lionFlip'],
        skillDesc: '成功时狮子后空翻奖励'
    },
    {
        id: 'magician',
        name: '魔术师',
        desc: '操作容错+20%，神秘莫测',
        color: '#a29bfe',
        accentColor: '#6c5ce7',
        stats: {
            balance: 1.00,
            jump: 1.00,
            errorTolerance: 1.20
        },
        skills: ['invincible'],
        skillDesc: 'Lv.10 解锁: 短暂无敌 (魔轮关卡)'
    }
];

export const Skills = {
    doubleJump: {
        name: '二段跳',
        desc: '在空中可再次跳跃',
        unlockLevel: 5,
        level: 'tightrope'
    },
    invincible: {
        name: '短暂无敌',
        desc: '3秒内免疫伤害',
        unlockLevel: 10,
        level: 'wheel'
    },
    lionFlip: {
        name: '狮子后空翻',
        desc: '成功时触发狮子后空翻动画'
    }
};

export const PhysicsConstants = {
    gravity: 600,
    trampolineMaxCharge: 1500,
    trampolineMinForce: 400,
    ropeBalanceSpeed: 0.15,
    cannonMaxPower: 100,
    wheelSpinSpeed: 0.03
};
