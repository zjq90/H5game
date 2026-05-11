export const GameConfig = {
    TILE_SIZE: 32,
    MAP_WIDTH: 26,
    MAP_HEIGHT: 26,
    GAME_WIDTH: 832,
    GAME_HEIGHT: 832,
    
    TANK_SPEED: {
        PLAYER: 150,
        NORMAL: 100,
        FAST: 200,
        HEAVY: 80,
        ARMOR: 120
    },
    
    BULLET_SPEED: {
        NORMAL: 400,
        FAST: 500,
        HEAVY: 300
    },
    
    TANK_HEALTH: {
        PLAYER: 1,
        NORMAL: 1,
        FAST: 1,
        HEAVY: 3,
        ARMOR: 4
    },
    
    ENEMY_SPAWN_INTERVAL: 3000,
    MAX_ENEMIES_ON_SCREEN: 4,
    TOTAL_ENEMIES_PER_LEVEL: 20,
    
    POWERUP_DURATION: {
        CLOCK: 10000,
        HELMET: 5000,
        SHOVEL: 20000
    },
    
    POWERUP_SPAWN_CHANCE: 0.15,
    
    DIRECTIONS: {
        UP: 0,
        RIGHT: 1,
        DOWN: 2,
        LEFT: 3
    },
    
    DIRECTION_VECTORS: {
        0: { x: 0, y: -1 },
        1: { x: 1, y: 0 },
        2: { x: 0, y: 1 },
        3: { x: -1, y: 0 }
    },
    
    COLORS: {
        PLAYER: 0x4ade80,
        NORMAL_ENEMY: 0xef4444,
        FAST_ENEMY: 0xf59e0b,
        HEAVY_ENEMY: 0x8b5cf6,
        ARMOR_ENEMY: 0x06b6d4,
        BRICK: 0x92400e,
        STEEL: 0x6b7280,
        GRASS: 0x166534,
        WATER: 0x3b82f6,
        ICE: 0xcffafe,
        BASE: 0xfbbf24,
        BULLET: 0xffffff
    }
};
