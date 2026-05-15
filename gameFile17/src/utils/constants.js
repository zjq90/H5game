const GAME_CONFIG = {
    WIDTH: 1280,
    HEIGHT: 720,
    GRAVITY: 800,
    GROUND_Y: 600,
    ROUND_TIME: 99
};

const CHARACTER_STATES = {
    IDLE: 'idle',
    WALK_FORWARD: 'walk_forward',
    WALK_BACK: 'walk_back',
    JUMP: 'jump',
    CROUCH: 'crouch',
    BLOCK: 'block',
    CROUCH_BLOCK: 'crouch_block',
    ATTACK_LIGHT: 'attack_light',
    ATTACK_MEDIUM: 'attack_medium',
    ATTACK_HEAVY: 'attack_heavy',
    SPECIAL: 'special',
    SUPER: 'super',
    HIT: 'hit',
    HIT_AIR: 'hit_air',
    KNOCKDOWN: 'knockdown',
    KO: 'ko',
    DODGE: 'dodge'
};

const INPUT_COMMANDS = {
    UP: 'up',
    DOWN: 'down',
    LEFT: 'left',
    RIGHT: 'right',
    PUNCH_L: 'punch_l',
    PUNCH_M: 'punch_m',
    PUNCH_H: 'punch_h',
    KICK_L: 'kick_l',
    KICK_M: 'kick_m',
    KICK_H: 'kick_h'
};

const ATTACK_PROPERTIES = {
    punch_light: { damage: 5, hitstun: 12, blockstun: 6, pushback: 80, energy: 5, launch: false, knockdown: false },
    punch_medium: { damage: 10, hitstun: 18, blockstun: 10, pushback: 120, energy: 10, launch: false, knockdown: false },
    punch_heavy: { damage: 18, hitstun: 30, blockstun: 15, pushback: 180, energy: 15, launch: false, knockdown: true },
    kick_light: { damage: 7, hitstun: 15, blockstun: 8, pushback: 100, energy: 7, launch: false, knockdown: false },
    kick_medium: { damage: 12, hitstun: 22, blockstun: 12, pushback: 140, energy: 12, launch: false, knockdown: false },
    kick_heavy: { damage: 20, hitstun: 35, blockstun: 18, pushback: 200, energy: 18, launch: true, knockdown: true },
    hadouken: { damage: 25, hitstun: 40, blockstun: 25, pushback: 150, energy: 25, launch: false, knockdown: true },
    shoryuken: { damage: 35, hitstun: 50, blockstun: 30, pushback: 200, energy: 35, launch: true, knockdown: true },
    super: { damage: 60, hitstun: 80, blockstun: 50, pushback: 300, energy: 50, launch: true, knockdown: true }
};

const LEVELS = [
    { id: 1, name: '新手训练场', difficulty: 1, boss: false },
    { id: 2, name: '街头挑战', difficulty: 1.2, boss: false },
    { id: 3, name: '地下拳赛', difficulty: 1.4, boss: false },
    { id: 4, name: '城市格斗', difficulty: 1.6, boss: false },
    { id: 5, name: '仓库对决', difficulty: 1.8, boss: false },
    { id: 6, name: '码头争霸', difficulty: 2.0, boss: false },
    { id: 7, name: '工厂激战', difficulty: 2.2, boss: false },
    { id: 8, name: '屋顶对决', difficulty: 2.4, boss: false },
    { id: 9, name: '地铁站', difficulty: 2.6, boss: false },
    { id: 10, name: '体育馆', difficulty: 2.8, boss: true, bossName: '铁壁王刚' },
    { id: 11, name: '夜总会', difficulty: 3.0, boss: false },
    { id: 12, name: '赌场', difficulty: 3.2, boss: false },
    { id: 13, name: '唐人街', difficulty: 3.4, boss: false },
    { id: 14, name: '寺庙', difficulty: 3.6, boss: false },
    { id: 15, name: '雪山', difficulty: 3.8, boss: false },
    { id: 16, name: '火山', difficulty: 4.0, boss: false },
    { id: 17, name: '沙漠', difficulty: 4.2, boss: false },
    { id: 18, name: '丛林', difficulty: 4.4, boss: false },
    { id: 19, name: '太空站', difficulty: 4.6, boss: false },
    { id: 20, name: '竞技场', difficulty: 4.8, boss: true, bossName: '闪电侠李' },
    { id: 21, name: '古堡', difficulty: 5.0, boss: false },
    { id: 22, name: '地狱', difficulty: 5.2, boss: false },
    { id: 23, name: '天堂', difficulty: 5.4, boss: false },
    { id: 24, name: '未来城市', difficulty: 5.6, boss: false },
    { id: 25, name: '古代遗迹', difficulty: 5.8, boss: false },
    { id: 26, name: '深海', difficulty: 6.0, boss: false },
    { id: 27, name: '外星球', difficulty: 6.2, boss: false },
    { id: 28, name: '时空裂缝', difficulty: 6.4, boss: false },
    { id: 29, name: '最终试炼', difficulty: 6.8, boss: false },
    { id: 30, name: '王座之战', difficulty: 7.5, boss: true, bossName: '拳王泰森' }
];

const COLORS = {
    PRIMARY: 0xe94560,
    SECONDARY: 0x0f3460,
    ACCENT: 0x16213e,
    HEALTH: 0x00ff00,
    HEALTH_LOW: 0xff0000,
    ENERGY: 0x00ffff,
    STAMINA: 0xffff00,
    WHITE: 0xffffff,
    BLACK: 0x000000,
    GOLD: 0xffd700
};
