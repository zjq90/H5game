const CONFIG = {
    TILE_SIZE: 32,
    MAP_WIDTH: 28,
    MAP_HEIGHT: 18,
    GAME_WIDTH: 896,
    GAME_HEIGHT: 576,
    GRAVITY: 0.5,
    PLAYER_SPEED: 3,
    ENEMY_SPEED: 2,
    HOLE_DURATION: 5000,
    HOLE_FALL_TIME: 2000,
    ITEM_DURATION: 8000,
    SPEED_BOOST_DURATION: 5000,
    INVISIBILITY_DURATION: 6000,
    ENEMY_TRAP_TIME: 3000,
    ENEMY_ESCAPE_TIME: 5000
};

const COLORS = {
    SKIN: '#FFD1A4',
    SKIN_DARK: '#E8B48E',
    HAIR_BLONDE: '#FFD700',
    HAIR_BROWN: '#8B4513',
    HAIR_BLACK: '#2C1810',
    HAIR_RED: '#FF4444',
    BODY_BLUE: '#4169E1',
    BODY_RED: '#DC143C',
    BODY_GREEN: '#228B22',
    BODY_PURPLE: '#9370DB',
    EYE_WHITE: '#FFFFFF',
    EYE_BLACK: '#000000',
    MOUTH: '#CC6666',
    GOLD: '#FFD700',
    GOLD_LIGHT: '#FFEC8B',
    GOLD_DARK: '#DAA520',
    WALL_BRICK: '#8B4513',
    WALL_BRICK_LIGHT: '#A0522D',
    WALL_BRICK_DARK: '#654321',
    LADDER: '#D2691E',
    LADDER_DARK: '#8B4513',
    EXIT_PINK: '#FF69B4',
    EXIT_PINK_LIGHT: '#FFB6C1',
    MONK_ROBE: '#DC143C',
    MONK_ROBE_DARK: '#8B0000',
    MONK_SKIN: '#DEB887',
    HOLE_DARK: '#1a1a1a',
    BANANA_YELLOW: '#FFE135',
    BANANA_BROWN: '#8B4513',
    SPEED_SHOE: '#00CED1',
    SPEED_SHOE_DARK: '#008B8B',
    CLOAK_PURPLE: '#9370DB',
    CLOAK_DARK: '#4B0082'
};

const DIRECTION = {
    LEFT: 'left',
    RIGHT: 'right',
    UP: 'up',
    DOWN: 'down',
    NONE: 'none'
};

const TILE_TYPE = {
    EMPTY: 0,
    WALL: 1,
    LADDER: 2,
    GOLD: 3,
    EXIT: 4,
    HOLE: 5,
    LADDER_TOP: 6,
    SOLID: 7,
    ROPE: 8,
    BREAKABLE: 9
};

const ITEM_TYPE = {
    BANANA: 'banana',
    SPEED_BOOST: 'speed_boost',
    INVISIBILITY: 'invisibility'
};

const SCENE_NAMES = {
    BOOT: 'BootScene',
    MENU: 'MenuScene',
    LEVEL_SELECT: 'LevelSelectScene',
    SKIN_SELECT: 'SkinSelectScene',
    GAME: 'GameScene',
    GAME_OVER: 'GameOverScene',
    VICTORY: 'VictoryScene',
    PAUSE: 'PauseScene'
};

const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    VICTORY: 'victory'
};

const LEVEL_THEMES = {
    FOREST: {
        name: '森林',
        bgColor: '#228B22',
        wallColor: '#8B4513',
        accentColor: '#32CD32',
        particleColor: '#90EE90'
    },
    DESERT: {
        name: '沙漠',
        bgColor: '#DEB887',
        wallColor: '#CD853F',
        accentColor: '#F4A460',
        particleColor: '#FFE4B5'
    },
    CASTLE: {
        name: '城堡',
        bgColor: '#4A4A4A',
        wallColor: '#696969',
        accentColor: '#808080',
        particleColor: '#C0C0C0'
    },
    ICE: {
        name: '冰窟',
        bgColor: '#87CEEB',
        wallColor: '#B0E0E6',
        accentColor: '#ADD8E6',
        particleColor: '#E0FFFF'
    },
    LAVA: {
        name: '熔岩',
        bgColor: '#8B0000',
        wallColor: '#A52A2A',
        accentColor: '#FF4500',
        particleColor: '#FF6347'
    },
    SPACE: {
        name: '太空',
        bgColor: '#0D0D2B',
        wallColor: '#1A1A4E',
        accentColor: '#4169E1',
        particleColor: '#9370DB'
    }
};

const PLAYER_SKINS = [
    { id: 'classic', name: '经典蓝', color: '#4169E1', unlocked: true },
    { id: 'red', name: '烈焰红', color: '#DC143C', unlocked: true },
    { id: 'green', name: '森林绿', color: '#228B22', unlocked: true },
    { id: 'gold', name: '黄金侠', color: '#FFD700', unlocked: false, requirement: '收集100根金条' },
    { id: 'purple', name: '神秘紫', color: '#9370DB', unlocked: false, requirement: '通过第10关' },
    { id: 'rainbow', name: '彩虹战士', color: '#FF69B4', unlocked: false, requirement: '通过第25关' },
    { id: 'ninja', name: '忍者黑', color: '#2C2C2C', unlocked: false, requirement: '收集500根金条' },
    { id: 'king', name: '国王金', color: '#FFD700', unlocked: false, requirement: '通关全部关卡' }
];

const AUDIO_CONFIG = {
    MASTER_VOLUME: 0.7,
    BGM_VOLUME: 0.5,
    SFX_VOLUME: 0.8,
    BGM_TEMPO: {
        forest: 120,
        desert: 100,
        castle: 90,
        ice: 80,
        lava: 140,
        space: 100
    }
};
