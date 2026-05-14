const CONSTANTS = {
    GRID: {
        COLS: 9,
        ROWS: 5,
        CELL_WIDTH: 80,
        CELL_HEIGHT: 100,
        OFFSET_X: 50,
        OFFSET_Y: 50
    },
    
    SUN: {
        INITIAL: 50,
        MAX: 999,
        FALL_INTERVAL: 10000,
        VALUE: 25,
        LIFETIME: 8000
    },
    
    PLANTS: {
        PEASHOOTER: {
            name: '豌豆射手',
            cost: 100,
            cooldown: 7000,
            health: 100,
            damage: 20,
            attackInterval: 1500,
            icon: '🌱',
            color: '#32CD32'
        },
        SUNFLOWER: {
            name: '向日葵',
            cost: 50,
            cooldown: 7000,
            health: 100,
            sunProduction: 25,
            sunInterval: 8000,
            icon: '🌻',
            color: '#FFD700'
        },
        WALLNUT: {
            name: '坚果墙',
            cost: 50,
            cooldown: 30000,
            health: 400,
            icon: '🥜',
            color: '#8B4513'
        },
        CHERRYBOMB: {
            name: '樱桃炸弹',
            cost: 150,
            cooldown: 50000,
            health: 100,
            damage: 1800,
            explosionRadius: 1.5,
            fuseTime: 1000,
            icon: '🍒',
            color: '#DC143C'
        },
        SNOWPEA: {
            name: '寒冰射手',
            cost: 175,
            cooldown: 7000,
            health: 100,
            damage: 20,
            attackInterval: 1500,
            slowEffect: 0.5,
            slowDuration: 3000,
            icon: '❄️',
            color: '#87CEEB'
        }
    },
    
    ZOMBIES: {
        NORMAL: {
            name: '普通僵尸',
            health: 200,
            damage: 100,
            speed: 0.03,
            attackInterval: 1000,
            icon: '🧟',
            color: '#90EE90'
        },
        CONEHEAD: {
            name: '路障僵尸',
            health: 560,
            damage: 100,
            speed: 0.03,
            attackInterval: 1000,
            icon: '🧟‍♂️',
            color: '#FFA500'
        },
        BUCKETHEAD: {
            name: '铁桶僵尸',
            health: 1300,
            damage: 100,
            speed: 0.03,
            attackInterval: 1000,
            icon: '🧟‍♀️',
            color: '#A0A0A0'
        },
        POLEVAULTING: {
            name: '撑杆僵尸',
            health: 340,
            damage: 100,
            speed: 0.06,
            attackInterval: 1000,
            jumpSpeed: 0.12,
            icon: '🏃',
            color: '#9370DB'
        }
    },
    
    GAME: {
        TOTAL_LEVELS: 50,
        DEFAULT_ZOMBIES_PER_WAVE: 5,
        WAVE_INTERVAL: 20000,
        BIG_WAVE_EVERY: 2
    },
    
    COLORS: {
        LAWN_GREEN: '#228B22',
        LAWN_DARK: '#1a6b1a',
        GRID_LINE: 'rgba(255,255,255,0.1)',
        HOUSE: '#8B4513'
    }
};