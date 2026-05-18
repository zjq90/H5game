const GameConfig = {
    GAME_WIDTH: 1000,
    GAME_HEIGHT: 600,
    INITIAL_COINS: 1000,
    MIN_BET: 10,
    MAX_BET: 100,
    BETTING_TIME: 30,
    SHOW_TIME: 10,
    
    CARD_WIDTH: 70,
    CARD_HEIGHT: 100,
    CARD_GAP: 15,
    
    SUITS: ['♠', '♥', '♣', '♦'],
    SUIT_NAMES: {
        '♠': 'spades',
        '♥': 'hearts',
        '♣': 'clubs',
        '♦': 'diamonds'
    },
    SUIT_COLORS: {
        '♠': '#000000',
        '♥': '#ff0000',
        '♣': '#000000',
        '♦': '#ff0000'
    },
    
    RANKS: ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
    RANK_VALUES: {
        'A': 1,
        '2': 2,
        '3': 3,
        '4': 4,
        '5': 5,
        '6': 6,
        '7': 7,
        '8': 8,
        '9': 9,
        '10': 10,
        'J': 10,
        'Q': 10,
        'K': 10
    },
    RANK_SCORES: {
        'A': 1,
        '2': 2,
        '3': 3,
        '4': 4,
        '5': 5,
        '6': 6,
        '7': 7,
        '8': 8,
        '9': 9,
        '10': 10,
        'J': 11,
        'Q': 12,
        'K': 13
    },
    
    HAND_TYPES: {
        NO_NIU: { name: '无牛', score: 0 },
        NIU_1: { name: '牛1', score: 1 },
        NIU_2: { name: '牛2', score: 2 },
        NIU_3: { name: '牛3', score: 3 },
        NIU_4: { name: '牛4', score: 4 },
        NIU_5: { name: '牛5', score: 5 },
        NIU_6: { name: '牛6', score: 6 },
        NIU_7: { name: '牛7', score: 7 },
        NIU_8: { name: '牛8', score: 8 },
        NIU_9: { name: '牛9', score: 9 },
        NIU_NIU: { name: '牛牛', score: 10 }
    },
    
    AI_NAMES: ['张三', '李四', '王五', '赵六', '钱七'],
    
    DIFFICULTY: {
        EASY: 'easy',
        MEDIUM: 'medium',
        HARD: 'hard'
    },
    
    GAME_STATES: {
        WAITING: 'waiting',
        DEALING: 'dealing',
        BETTING: 'betting',
        SHOWDOWN: 'showdown',
        SETTLEMENT: 'settlement'
    },
    
    COLORS: {
        TABLE: '#1a5c1a',
        CARD_BACK: '#1e3a5f',
        CARD_FRONT: '#ffffff',
        GOLD: '#ffd700',
        TEXT: '#ffffff',
        HIGHLIGHT: '#4a90d9'
    }
};