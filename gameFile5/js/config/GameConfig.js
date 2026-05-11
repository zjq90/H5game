const GameConfig = {
    WIDTH: 800,
    HEIGHT: 480,
    GRAVITY: 500,
    PLAYER_SPEED: 200,
    PLAYER_JUMP_FORCE: -450,
    INVINCIBLE_TIME: 2000,
    MAX_LIVES: 3,
    CHECKPOINT_INTERVAL: 2000,
    BOMB_CLEAR_TIME: 1000,
    
    COLORS: {
        BLUE: 0x0088ff,
        RED: 0xff4444,
        GREEN: 0x44ff44,
        YELLOW: 0xffff00,
        ORANGE: 0xff8800,
        PINK: 0xff44ff,
        CYAN: 0x44ffff,
        WHITE: 0xffffff,
        GRAY: 0x888888
    },
    
    DIFFICULTIES: {
        EASY: 'easy',
        NORMAL: 'normal',
        HARD: 'hard'
    },
    
    WEAPONS: {
        PISTOL: 'pistol',
        SHOTGUN: 'shotgun',
        MACHINE_GUN: 'machineGun',
        LASER: 'laser',
        ROCKET: 'rocket',
        FLAMETHROWER: 'flamethrower'
    },
    
    POWERUPS: {
        P: 'P',
        L: 'L',
        B: 'B',
        F: 'F'
    },
    
    ENEMY_TYPES: {
        GRUNT: 'grunt',
        GUNNER: 'gunner',
        BOSS: 'boss'
    },
    
    SCENES: {
        BOOT: 'BootScene',
        MENU: 'MenuScene',
        OPTIONS: 'OptionsScene',
        GAME: 'GameScene',
        PAUSE: 'PauseScene',
        GAME_OVER: 'GameOverScene',
        VICTORY: 'VictoryScene'
    }
};

const GlobalState = {
    score: 0,
    lives: GameConfig.MAX_LIVES,
    difficulty: GameConfig.DIFFICULTIES.NORMAL,
    musicEnabled: true,
    soundEnabled: true,
    currentLevel: 1,
    currentWeapon: GameConfig.WEAPONS.PISTOL,
    weaponLevel: 1,
    hasFlamethrower: false,
    checkpoint: null
};
