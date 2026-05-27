const GameConfig = {
    WIDTH: 1024,
    HEIGHT: 768,
    GRAVITY: 0.5,
    TILE_SIZE: 40,
    
    PHYSICS: {
        GRAVITY: 0.5,
        FRICTION: 0.85,
        MAX_VELOCITY_X: 12,
        MAX_VELOCITY_Y: 15,
        ICE_SCULPTURE_MIN_ROLL_DISTANCE: 5,
        ICE_SCULPTURE_FALL_TRIGGER: 2,
        SLOPE_SPEED_MULTIPLIER: 0.3
    },
    
    PLAYERS: {
        PLAYER1: {
            name: '尼克',
            color: '#FF6B6B',
            hatColor: '#FF0000',
            controls: {
                left: 'A',
                right: 'D',
                up: 'W',
                down: 'S',
                jump: 'K',
                throw: 'J'
            },
            startX: 100,
            startY: 600
        },
        PLAYER2: {
            name: '汤姆',
            color: '#4ECDC4',
            hatColor: '#0066FF',
            controls: {
                left: 'ARROWLEFT',
                right: 'ARROWRIGHT',
                up: 'ARROWUP',
                down: 'ARROWDOWN',
                jump: 'NUMPAD2',
                throw: 'NUMPAD1'
            },
            startX: 200,
            startY: 600
        },
        SPEED: 6,
        JUMP_FORCE: -15,
        THROW_COOLDOWN: 400,
        INVINCIBLE_TIME: 2000
    },
    
    SNOWBALL: {
        SPEED: 12,
        GRAVITY: 0.2,
        SIZE: 20,
        DAMAGE: 1,
        COLOR: '#FFFFFF'
    },
    
    ENEMIES: {
        SNOW_MONSTER: {
            name: '雪怪',
            type: 'snow_monster',
            health: 3,
            freezeHits: 3,
            speed: 1.5,
            color: '#E8E8E8',
            points: 1000,
            behavior: 'patrol_jump'
        },
        FLYING_SNOW: {
            name: '飞雪怪',
            type: 'flying_snow',
            health: 4,
            freezeHits: 4,
            speed: 1,
            color: '#B8E8FF',
            points: 2000,
            behavior: 'float_descend'
        },
        LAVA_MONSTER: {
            name: '熔岩怪',
            type: 'lava_monster',
            health: 5,
            freezeHits: 5,
            speed: 1.2,
            color: '#FF4500',
            points: 3000,
            behavior: 'crawl_fire',
            fireInterval: 3000
        }
    },
    
    BOSS: {
        ICE_DEMON: {
            name: '冰魔',
            type: 'ice_demon',
            health: 8,
            phases: 3,
            color: '#00CED1',
            points: 10000,
            attackInterval: 2000,
            phaseHealthThreshold: [6, 3, 0]
        }
    },
    
    POWERUPS: {
        RED_POTION: {
            name: '红药水',
            type: 'red_potion',
            color: '#FF4444',
            effect: 'speed',
            value: 1.5,
            duration: 15000
        },
        BLUE_POTION: {
            name: '蓝药水',
            type: 'blue_potion',
            color: '#4444FF',
            effect: 'power',
            value: 2,
            duration: 20000
        },
        YELLOW_POTION: {
            name: '黄药水',
            type: 'yellow_potion',
            color: '#FFFF44',
            effect: 'range',
            value: 1.4,
            duration: 10000
        },
        SUSHI: {
            name: '寿司',
            type: 'sushi',
            color: '#FFB6C1',
            effect: 'score',
            value: 10000,
            duration: 0
        },
        ICE_CORE: {
            name: '冰核',
            type: 'ice_core',
            color: '#00FFFF',
            effect: 'boss_weakness',
            value: 1,
            duration: 0
        }
    },
    
    LEVELS: {
        TOTAL_LEVELS: 80,
        ORIGINAL_LEVELS: 50,
        EXTENDED_LEVELS: 30,
        BOSS_INTERVAL: 10,
        TYPES: {
            SNOW_MOUNTAIN: 'snow_mountain',
            ICE_CAVE: 'ice_cave',
            STORM_CANYON: 'storm_canyon',
            LAVA_DUNGEON: 'lava_dungeon'
        }
    },
    
    AUDIO: {
        MASTER_VOLUME: 0.7,
        SFX_VOLUME: 0.8,
        MUSIC_VOLUME: 0.5
    },
    
    COLORS: {
        SKY_BLUE: '#87CEEB',
        ICE_BLUE: '#B0E0E6',
        SNOW_WHITE: '#FFFFFF',
        WARM_ORANGE: '#FF8C00',
        DARK_BLUE: '#1a3a5c',
        GROUND_BROWN: '#8B4513'
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameConfig;
}