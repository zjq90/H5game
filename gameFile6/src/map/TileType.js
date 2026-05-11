export const TileType = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    GRASS: 3,
    WATER: 4,
    ICE: 5,
    BASE: 6,
    PLAYER_SPAWN: 7,
    ENEMY_SPAWN: 8
};

export const TileProperties = {
    [TileType.EMPTY]: {
        passable: true,
        bulletPassable: true,
        destructible: false,
        hidesTank: false,
        hasInertia: false,
        blocksVision: false
    },
    [TileType.BRICK]: {
        passable: false,
        bulletPassable: false,
        destructible: true,
        hidesTank: false,
        hasInertia: false,
        blocksVision: true
    },
    [TileType.STEEL]: {
        passable: false,
        bulletPassable: false,
        destructible: false,
        hidesTank: false,
        hasInertia: false,
        blocksVision: true
    },
    [TileType.GRASS]: {
        passable: true,
        bulletPassable: true,
        destructible: false,
        hidesTank: true,
        hasInertia: false,
        blocksVision: false
    },
    [TileType.WATER]: {
        passable: false,
        bulletPassable: true,
        destructible: false,
        hidesTank: false,
        hasInertia: false,
        blocksVision: false
    },
    [TileType.ICE]: {
        passable: true,
        bulletPassable: true,
        destructible: false,
        hidesTank: false,
        hasInertia: true,
        blocksVision: false
    },
    [TileType.BASE]: {
        passable: false,
        bulletPassable: false,
        destructible: true,
        hidesTank: false,
        hasInertia: false,
        blocksVision: true
    },
    [TileType.PLAYER_SPAWN]: {
        passable: true,
        bulletPassable: true,
        destructible: false,
        hidesTank: false,
        hasInertia: false,
        blocksVision: false
    },
    [TileType.ENEMY_SPAWN]: {
        passable: true,
        bulletPassable: true,
        destructible: false,
        hidesTank: false,
        hasInertia: false,
        blocksVision: false
    }
};
