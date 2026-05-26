export const SKILLS = {
    warrior_normal: {
        id: 'warrior_normal',
        name: '普通攻击',
        description: '使用武器进行普通攻击',
        type: 'normal',
        damage: 1.0,
        mpCost: 0,
        cooldown: 0,
        effect: 'slash',
        range: 'melee',
        element: 'none'
    },
    warrior_heavy_strike: {
        id: 'warrior_heavy_strike',
        name: '重击',
        description: '蓄力后发动重击，造成1.5倍伤害',
        type: 'special',
        damage: 1.5,
        mpCost: 15,
        cooldown: 2,
        effect: 'heavy_slash',
        range: 'melee',
        element: 'none'
    },
    warrior_whirlwind: {
        id: 'warrior_whirlwind',
        name: '旋风斩',
        description: '原地旋转攻击所有敌人，造成1.8倍伤害',
        type: 'special',
        damage: 1.8,
        mpCost: 25,
        cooldown: 3,
        effect: 'whirlwind',
        range: 'aoe',
        element: 'wind'
    },
    warrior_dragon_slash: {
        id: 'warrior_dragon_slash',
        name: '屠龙斩',
        description: '必杀技：召唤神龙之力，造成3倍伤害',
        type: 'ultimate',
        damage: 3.0,
        mpCost: 50,
        cooldown: 5,
        effect: 'dragon_slash',
        range: 'melee',
        element: 'fire'
    },

    qi_master_normal: {
        id: 'qi_master_normal',
        name: '气弹',
        description: '发射一道气弹攻击敌人',
        type: 'normal',
        damage: 1.0,
        mpCost: 0,
        cooldown: 0,
        effect: 'qi_ball',
        range: 'ranged',
        element: 'none'
    },
    qi_master_fire_ball: {
        id: 'qi_master_fire_ball',
        name: '火球术',
        description: '发射火球攻击敌人，造成1.4倍伤害，有灼烧效果',
        type: 'special',
        damage: 1.4,
        mpCost: 20,
        cooldown: 2,
        effect: 'fire_ball',
        range: 'ranged',
        element: 'fire'
    },
    qi_master_thunder: {
        id: 'qi_master_thunder',
        name: '雷击术',
        description: '召唤雷电攻击敌人，造成1.6倍伤害，有麻痹效果',
        type: 'special',
        damage: 1.6,
        mpCost: 30,
        cooldown: 3,
        effect: 'thunder',
        range: 'ranged',
        element: 'lightning'
    },
    qi_master_meteor: {
        id: 'qi_master_meteor',
        name: '流星火雨',
        description: '必杀技：召唤流星火雨，对所有敌人造成2.5倍伤害',
        type: 'ultimate',
        damage: 2.5,
        mpCost: 60,
        cooldown: 6,
        effect: 'meteor',
        range: 'aoe',
        element: 'fire'
    },

    healer_normal: {
        id: 'healer_normal',
        name: '银针',
        description: '投掷银针攻击敌人',
        type: 'normal',
        damage: 0.8,
        mpCost: 0,
        cooldown: 0,
        effect: 'needle',
        range: 'ranged',
        element: 'none'
    },
    healer_heal: {
        id: 'healer_heal',
        name: '治愈术',
        description: '恢复自身或队友30%生命值',
        type: 'heal',
        damage: -0.3,
        mpCost: 25,
        cooldown: 2,
        effect: 'heal_light',
        range: 'single',
        element: 'none'
    },
    healer_poison_needle: {
        id: 'healer_poison_needle',
        name: '毒针',
        description: '发射毒针，造成1.2倍伤害并有中毒效果',
        type: 'special',
        damage: 1.2,
        mpCost: 20,
        cooldown: 2,
        effect: 'poison_needle',
        range: 'ranged',
        element: 'water'
    },
    healer_holy_light: {
        id: 'healer_holy_light',
        name: '圣光普照',
        description: '必杀技：恢复全队50%生命并净化负面状态',
        type: 'ultimate',
        damage: -0.5,
        mpCost: 50,
        cooldown: 5,
        effect: 'holy_light',
        range: 'aoe',
        element: 'none'
    }
};

export const SKILL_TREES = {
    warrior: ['warrior_normal', 'warrior_heavy_strike', 'warrior_whirlwind', 'warrior_dragon_slash'],
    qi_master: ['qi_master_normal', 'qi_master_fire_ball', 'qi_master_thunder', 'qi_master_meteor'],
    healer: ['healer_normal', 'healer_heal', 'healer_poison_needle', 'healer_holy_light']
};

export default SKILLS;
