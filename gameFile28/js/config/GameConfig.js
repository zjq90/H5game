export const GameConfig = {
    CANVAS_WIDTH: 900,
    CANVAS_HEIGHT: 700,
    BUBBLE_RADIUS: 25,
    BUBBLE_SPEED: 12,
    GRID_COLS: 15,
    GRID_ROWS: 12,
    WARNING_LINE_Y: 500,
    COLORS: {
        RED: '#FF6B6B',
        BLUE: '#4ECDC4',
        YELLOW: '#FFD93D',
        PURPLE: '#A855F7',
        GREEN: '#6BCB77',
        ORANGE: '#FF8E53',
        PINK: '#FF6B9D',
        CYAN: '#00D4FF'
    },
    BUBBLE_COLORS: ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE'],
    MIN_MATCH: 3,
    SCORE_PER_BUBBLE: 10,
    COMBO_MULTIPLIER: 0.5,
    POWERUP_CHANCE: 0.15,
    POWERUP_TYPES: {
        BOMB: 'bomb',
        SHIELD: 'shield',
        LIGHTNING: 'lightning',
        MYSTERY: 'mystery'
    },
    THEMES: {
        DEFAULT: {
            name: '经典',
            background: ['#87CEEB', '#E0F6FF'],
            bubbleColors: ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE']
        },
        CHRISTMAS: {
            name: '圣诞',
            background: ['#1E3A5F', '#2D5A7B'],
            bubbleColors: ['RED', 'GREEN', 'YELLOW', 'WHITE'],
            snowflakes: true
        },
        CANDY: {
            name: '糖果世界',
            background: ['#FFB6C1', '#FFE4E1'],
            bubbleColors: ['PINK', 'PURPLE', 'YELLOW', 'CYAN', 'ORANGE']
        },
        FAIRYTALE: {
            name: '童话世界',
            background: ['#E8D5FF', '#F0E6FF'],
            bubbleColors: ['PURPLE', 'PINK', 'BLUE', 'YELLOW', 'CYAN']
        }
    },
    PRESS_INTERVAL: {
        EASY: 8000,
        NORMAL: 5000,
        HARD: 3000,
        EXTREME: 2000
    },
    DIFFICULTY: {
        EASY: 'easy',
        NORMAL: 'normal',
        HARD: 'hard',
        EXTREME: 'extreme'
    }
};

export const ControlsConfig = {
    PAUSE: 'Escape',
    POWERUP_1: '1',
    POWERUP_2: '2',
    POWERUP_3: '3',
    POWERUP_4: '4',
    P2_POWERUP_1: 'KeyQ',
    P2_POWERUP_2: 'KeyW'
};

export default GameConfig;
