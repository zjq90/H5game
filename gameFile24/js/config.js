const GameConfig = {
    WIDTH: 1280,
    HEIGHT: 720,
    FPS: 60,
    TITLE: '功夫 - 武侠江湖',

    COLORS: {
        BACKGROUND: '#1a1a2e',
        PANEL: '#16213e',
        PANEL_BORDER: '#0f3460',
        TEXT: '#ffffff',
        TEXT_DIM: '#a0a0a0',
        HP: '#e74c3c',
        MP: '#3498db',
        EXP: '#f39c12',
        WARRIOR: '#e74c3c',
        QI_MASTER: '#9b59b6',
        HEALER: '#2ecc71',
        SWORD: '#c0392b',
        STAFF: '#8e44ad',
        BOW: '#27ae60',
        CRIT: '#e67e22',
        DODGE: '#3498db'
    },

    CLASSES: {
        WARRIOR: 'warrior',
        QI_MASTER: 'qi_master',
        HEALER: 'healer'
    },

    WEAPON_TYPES: {
        SWORD: 'sword',
        STAFF: 'staff',
        BOW: 'bow'
    },

    SKILL_TYPES: {
        NORMAL: 'normal',
        SPECIAL: 'special',
        ULTIMATE: 'ultimate',
        HEAL: 'heal',
        BUFF: 'buff',
        DEBUFF: 'debuff'
    },

    ELEMENTS: {
        NONE: 'none',
        FIRE: 'fire',
        WATER: 'water',
        WIND: 'wind',
        EARTH: 'earth',
        LIGHTNING: 'lightning'
    }
};

export default GameConfig;
