const GameState = {
    MENU: 'menu',
    LEVEL_SELECT: 'level_select',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    VICTORY: 'victory',
    BOSS_FIGHT: 'boss_fight'
};

const EnemyState = {
    IDLE: 'idle',
    PATROL: 'patrol',
    CHASE: 'chase',
    HIT: 'hit',
    FROZEN: 'frozen',
    STUNNED: 'stunned',
    DEAD: 'dead'
};

const PlayerState = {
    IDLE: 'idle',
    WALKING: 'walking',
    JUMPING: 'jumping',
    THROWING: 'throwing',
    HIT: 'hit',
    INVINCIBLE: 'invincible',
    DEAD: 'dead'
};

const Direction = {
    LEFT: -1,
    RIGHT: 1,
    UP: -1,
    DOWN: 1,
    NONE: 0
};

const PowerUpEffect = {
    SPEED: 'speed',
    POWER: 'power',
    RANGE: 'range',
    SCORE: 'score',
    BOSS_WEAKNESS: 'boss_weakness'
};

const LevelType = {
    SNOW_MOUNTAIN: 'snow_mountain',
    ICE_CAVE: 'ice_cave',
    STORM_CANYON: 'storm_canyon',
    LAVA_DUNGEON: 'lava_dungeon'
};

const BossPhase = {
    PHASE1: 1,
    PHASE2: 2,
    PHASE3: 3
};

const BossAttackType = {
    ICE_CONE: 'ice_cone',
    SNOW_STORM: 'snow_storm',
    ICE_SPIKES: 'ice_spikes',
    SWOOP: 'swoop'
};

const AudioTypes = {
    THROW: 'throw',
    FREEZE: 'freeze',
    CHAIN_CLEAR: 'chain_clear',
    BOSS_BATTLE: 'boss_battle',
    POWERUP: 'powerup',
    DEFEAT: 'defeat',
    JUMP: 'jump',
    HIT: 'hit',
    BACKGROUND: 'background'
};

const Events = {
    PLAYER_HIT: 'player_hit',
    ENEMY_HIT: 'enemy_hit',
    ENEMY_FROZEN: 'enemy_frozen',
    CHAIN_CLEAR: 'chain_clear',
    POWERUP_COLLECTED: 'powerup_collected',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over',
    BOSS_PHASE_CHANGE: 'boss_phase_change',
    SCENE_CHANGE: 'scene_change'
};

const Keys = {
    PLAYER1: {
        LEFT: 'A',
        RIGHT: 'D',
        UP: 'W',
        DOWN: 'S',
        JUMP: 'K',
        THROW: 'J'
    },
    PLAYER2: {
        LEFT: 'ARROWLEFT',
        RIGHT: 'ARROWRIGHT',
        UP: 'ARROWUP',
        DOWN: 'ARROWDOWN',
        JUMP: 'NUMPAD2',
        THROW: 'NUMPAD1'
    },
    PAUSE: 'ESC',
    START: 'ENTER'
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        GameState,
        EnemyState,
        PlayerState,
        Direction,
        PowerUpEffect,
        LevelType,
        BossPhase,
        BossAttackType,
        AudioTypes,
        Events,
        Keys
    };
}