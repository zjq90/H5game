const GameConfig = {
    TILE_SIZE: 40,
    MAP_WIDTH: 17,
    MAP_HEIGHT: 13,
    GAME_WIDTH: 680,
    GAME_HEIGHT: 520,
    
    TILE: {
        EMPTY: 0,
        WALL: 1,
        BRICK: 2,
        SPAWN: 3,
        EXIT: 4
    },
    
    COLORS: {
        WALL: 0x4a5568,
        BRICK: 0xd69e2e,
        FLOOR: 0x1a202c,
        PLAYER: 0x48bb78,
        ENEMY: 0xfc8181,
        BOMB: 0x2d3748,
        EXPLOSION: 0xf6ad55,
        EXIT: 0x68d391
    },
    
    PLAYER: {
        SPEED: 150,
        DASH_SPEED: 400,
        DASH_DURATION: 500,
        DASH_COOLDOWN: 2000,
        INVINCIBLE_TIME: 500
    },
    
    BOMB: {
        DELAY: 2500,
        EXPLODE_TIME: 500,
        MAX_BOMBS: 10,
        MAX_RANGE: 10
    },
    
    POWERUP: {
        BOMB: 'bomb',
        FIRE: 'fire',
        SPEED: 'speed',
        WALLPASS: 'wallpass',
        REMOTE: 'remote'
    },
    
    ENEMY: {
        PATROL_SPEED: 80,
        CHASE_SPEED: 120,
        TYPES: {
            PATROL: 'patrol',
            CHASE: 'chase',
            ELITE: 'elite'
        }
    },
    
    LEVELS: 10
};
