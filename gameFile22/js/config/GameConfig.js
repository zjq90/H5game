const GameConfig = {
    TILE_SIZE: 32,
    MAP_WIDTH: 28,
    MAP_HEIGHT: 22,
    GAME_WIDTH: 960,
    GAME_HEIGHT: 704,
    
    PLAYER: {
        SPEED: 150,
        BOOSTED_SPEED: 250,
        INVISIBLE_DURATION: 5000,
        SPEED_BOOST_DURATION: 5000,
        START_LIVES: 3
    },
    
    ENEMY: {
        BASE_SPEED: 100,
        SPEED_INCREMENT: 10,
        CHASE_SPEED_MULTIPLIER: 1.2,
        PATROL_SPEED_MULTIPLIER: 0.8,
        SCATTER_DURATION: 3000,
        RESPAWN_TIME: 5000
    },
    
    DOT: {
        SMALL_SCORE: 10,
        LARGE_DOT_SCORE: 50,
        TOTAL_DOTS_BONUS: 1000
    },
    
    POWERUP: {
        SPEED_BOOTS: 'speed_boots',
        INVISIBLE_CLOAK: 'invisible_cloak',
        FREEZE_ENEMY: 'freeze_enemy',
        DOUBLE_SCORE: 'double_score',
        DURATION: 5000,
        SPAWN_CHANCE: 0.15
    },
    
    COLORS: {
        WALL: '#2d2d44',
        WALL_HIGHLIGHT: '#3d3d5c',
        DOT: '#ffd700',
        LARGE_DOT: '#ff6b6b',
        PLAYER: '#4ecdc4',
        PLAYER_MOUTH: '#000',
        ENEMY_BLINKY: '#ff0000',
        ENEMY_PINKY: '#ffb8ff',
        ENEMY_INKY: '#00ffff',
        ENEMY_CLYDE: '#ffb852',
        ENEMY_FRIGHTENED: '#2121ff',
        POWERUP_SPEED: '#00ff00',
        POWERUP_INVISIBLE: '#9370db',
        POWERUP_FREEZE: '#00bfff',
        POWERUP_DOUBLE: '#ffa500'
    },
    
    THEMES: {
        FOREST: {
            name: '森林冒险',
            bgColor: '#1a3a1a',
            wallColor: '#2d5a27',
            wallHighlight: '#4a9b3f',
            dotColor: '#ffff00',
            accentColor: '#7fff00',
            particles: ['leaf', 'grass']
        },
        DESERT: {
            name: '沙漠探险',
            bgColor: '#8b7355',
            wallColor: '#a0826d',
            wallHighlight: '#d2a679',
            dotColor: '#ffd700',
            accentColor: '#ffa500',
            particles: ['sand', 'dust']
        },
        CASTLE: {
            name: '城堡迷踪',
            bgColor: '#2a2a3a',
            wallColor: '#4a4a6a',
            wallHighlight: '#6b6b8a',
            dotColor: '#9370db',
            accentColor: '#da70d6',
            particles: ['sparkle', 'magic']
        }
    },
    
    SCENES: {
        BOOT: 'BootScene',
        MENU: 'MenuScene',
        LEVEL_SELECT: 'LevelSelectScene',
        GAME: 'GameScene',
        GAME_OVER: 'GameOverScene',
        VICTORY: 'VictoryScene'
    },
    
    DIRECTIONS: {
        UP: { x: 0, y: -1, name: 'up' },
        DOWN: { x: 0, y: 1, name: 'down' },
        LEFT: { x: -1, y: 0, name: 'left' },
        RIGHT: { x: 1, y: 0, name: 'right' },
        NONE: { x: 0, y: 0, name: 'none' }
    }
};