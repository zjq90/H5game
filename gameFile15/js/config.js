const GameConfig = {
    WIDTH: 800,
    HEIGHT: 600,
    PLAYER: {
        SPEED: 300,
        INITIAL_LIVES: 3,
        MAX_LIVES: 5,
        INVINCIBLE_TIME: 1500,
        SHOOT_COOLDOWN: 150
    },
    ENEMY: {
        INITIAL_SPEED: 50,
        SPEED_INCREMENT: 0.05,
        COLUMNS: 5,
        ROWS: 4,
        PADDING: 60,
        DROP_DISTANCE: 30,
        TYPES: {
            NORMAL: { score: 10, speedMultiplier: 1, health: 1, color: 0x00ff00 },
            FAST: { score: 20, speedMultiplier: 1.5, health: 1, color: 0xffff00 },
            SHIELD: { score: 50, speedMultiplier: 1, health: 3, color: 0x0088ff },
            BOSS: { score: 200, speedMultiplier: 0.5, health: 20, color: 0xff0000 }
        }
    },
    WEAPON: {
        MAX_LEVEL: 15,
        LEVELS: {
            SINGLE: 1,
            DOUBLE: 5,
            TRIPLE: 10,
            CLEAR: 15
        },
        CLEAR_COOLDOWN: 60000
    },
    SCORE: {
        EXTRA_LIFE: 10000
    },
    WAVE: {
        MAX_WAVES: 10,
        FAST_ENEMY_START_WAVE: 3,
        SHIELD_ENEMY_START_WAVE: 6,
        BOSS_WAVE: 10
    }
};