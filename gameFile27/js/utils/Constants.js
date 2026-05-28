window.CircuitGame = window.CircuitGame || {};

CircuitGame.Constants = {
    GRID_CELL_SIZE: 64,
    GRID_COLS: 10,
    GRID_ROWS: 7,
    PORT_TOP: 0,
    PORT_RIGHT: 1,
    PORT_BOTTOM: 2,
    PORT_LEFT: 3,

    COLORS: {
        BACKGROUND: 0x0a0a1a,
        GRID_LINE: 0x1a1a3e,
        GRID_BG: 0x0d0d2b,
        WIRE_DEFAULT: 0x3366aa,
        WIRE_ACTIVE: 0x00d4ff,
        WIRE_GLOW: 0x0088ff,
        BATTERY_POSITIVE: 0xff4444,
        BATTERY_NEGATIVE: 0x4488ff,
        LIGHTBULB_OFF: 0x555555,
        LIGHTBULB_ON: 0xffdd44,
        RESISTOR: 0x8899aa,
        SWITCH_ON: 0x44ff88,
        SWITCH_OFF: 0xff4466,
        DIODE: 0xff8833,
        PANEL_BG: 0x0d0d2bdd,
        PANEL_BORDER: 0x334466,
        TEXT_PRIMARY: 0xeeeeff,
        TEXT_SECONDARY: 0x8899bb,
        STAR_GOLD: 0xffd700,
        STAR_EMPTY: 0x334455,
        DANGER: 0xff3344,
        SUCCESS: 0x44ff88,
        MAGNETIC: 0xaa44ff,
        TEMPERATURE: 0xff6633
    },

    COMPONENT_TYPES: {
        BATTERY: 'battery',
        WIRE: 'wire',
        RESISTOR: 'resistor',
        SWITCH: 'switch',
        DIODE: 'diode',
        LIGHTBULB: 'lightbulb',
        MOTOR: 'motor',
        BRIDGE: 'bridge',
        ROTATING_RESISTOR: 'rotating_resistor',
        SLIDING_TRACK: 'sliding_track',
        MAGNETIC_SHIELD: 'magnetic_shield',
        COOLING_SYSTEM: 'cooling_system'
    },

    WIRE_TYPES: {
        STRAIGHT_H: { id: 'straight_h', ports: [1, 3], name: '水平导线' },
        STRAIGHT_V: { id: 'straight_v', ports: [0, 2], name: '垂直导线' },
        CORNER_TR: { id: 'corner_tr', ports: [0, 1], name: '弯角导线' },
        CORNER_BR: { id: 'corner_br', ports: [1, 2], name: '弯角导线' },
        CORNER_BL: { id: 'corner_bl', ports: [2, 3], name: '弯角导线' },
        CORNER_TL: { id: 'corner_tl', ports: [0, 3], name: '弯角导线' },
        T_UP: { id: 't_up', ports: [0, 1, 3], name: 'T型导线' },
        T_RIGHT: { id: 't_right', ports: [0, 1, 2], name: 'T型导线' },
        T_DOWN: { id: 't_down', ports: [1, 2, 3], name: 'T型导线' },
        T_LEFT: { id: 't_left', ports: [0, 2, 3], name: 'T型导线' },
        CROSS: { id: 'cross', ports: [0, 1, 2, 3], name: '交叉导线' }
    },

    DIFFICULTY: {
        TUTORIAL: { name: '新手教程', color: 0x44aaff, levels: [1, 5] },
        BEGINNER: { name: '初级关卡', color: 0x44ff88, levels: [6, 20] },
        INTERMEDIATE: { name: '中级关卡', color: 0xffaa44, levels: [21, 50] },
        ADVANCED: { name: '高级关卡', color: 0xff4466, levels: [51, 100] }
    },

    GAME_WIDTH: 1280,
    GAME_HEIGHT: 720,

    MAX_HINTS_PER_DAY: 3,

    SHORT_CIRCUIT_RESISTANCE: 0.5,
    MIN_CURRENT_FOR_BULB: 0.3,
    BATTERY_VOLTAGE: 9,

    ANIMATION: {
        CURRENT_SPEED: 120,
        GLOW_PULSE: 800,
        SPARK_DURATION: 600,
        SMOKE_DURATION: 1000
    }
};
