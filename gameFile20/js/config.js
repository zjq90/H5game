const GameConfig = {
    CARD_ICONS: [
        '🍎', '🍊', '🍋', '🍇', '🍓', '🍑', '🍒', '🥝',
        '🍌', '🍉', '🍍', '🥭', '🍐', '🥑', '🍈', '🥥',
        '🎴', '🃏', '🎭', '🎪', '🎯', '🎲', '🎸', '🎹',
        '🌟', '⭐', '💎', '🔮', '🎀', '🎁', '🏆', '🥇'
    ],

    LEVELS: [
        {
            level: 1,
            rows: 4,
            cols: 6,
            time: 180,
            targetScore: 500,
            iconCount: 8,
            name: '新手入门'
        },
        {
            level: 2,
            rows: 5,
            cols: 6,
            time: 180,
            targetScore: 800,
            iconCount: 10,
            name: '初露锋芒'
        },
        {
            level: 3,
            rows: 5,
            cols: 8,
            time: 200,
            targetScore: 1200,
            iconCount: 12,
            name: '渐入佳境'
        },
        {
            level: 4,
            rows: 6,
            cols: 8,
            time: 200,
            targetScore: 1600,
            iconCount: 14,
            name: '炉火纯青'
        },
        {
            level: 5,
            rows: 6,
            cols: 10,
            time: 220,
            targetScore: 2000,
            iconCount: 16,
            name: '登峰造极'
        },
        {
            level: 6,
            rows: 7,
            cols: 10,
            time: 220,
            targetScore: 2500,
            iconCount: 18,
            name: '出神入化'
        },
        {
            level: 7,
            rows: 8,
            cols: 10,
            time: 240,
            targetScore: 3000,
            iconCount: 20,
            name: '超凡入圣'
        },
        {
            level: 8,
            rows: 8,
            cols: 12,
            time: 240,
            targetScore: 3600,
            iconCount: 22,
            name: '独孤求败'
        },
        {
            level: 9,
            rows: 9,
            cols: 12,
            time: 260,
            targetScore: 4200,
            iconCount: 24,
            name: '天下无双'
        },
        {
            level: 10,
            rows: 10,
            cols: 12,
            time: 300,
            targetScore: 5000,
            iconCount: 28,
            name: '至尊王者'
        }
    ],

    SCORING: {
        BASE_SCORE: 50,
        COMBO_MULTIPLIER: 1.5,
        TIME_BONUS_PER_SECOND: 5
    },

    TOOLS: {
        HINT: 3,
        SHUFFLE: 2,
        ADD_TIME: 2,
        ADD_TIME_SECONDS: 30
    },

    ANIMATION: {
        CARD_MATCH: 500,
        CARD_SELECT: 200,
        COMBO_DISPLAY: 1000,
        PATH_LINE: 300
    },

    GAME: {
        MAX_EMPTY_CHECKS: 100,
        SHUFFLE_ATTEMPTS: 50
    },

    STORAGE_KEYS: {
        HIGH_SCORE: 'linkGame_highScore',
        UNLOCKED_LEVEL: 'linkGame_unlockedLevel',
        COMPLETED_LEVELS: 'linkGame_completedLevels',
        TOTAL_SCORE: 'linkGame_totalScore'
    },

    COLORS: {
        PRIMARY: '#667eea',
        SECONDARY: '#764ba2',
        SUCCESS: '#84fab0',
        WARNING: '#feca57',
        DANGER: '#ff6b6b',
        INFO: '#8fd3f4'
    }
};

const GameState = {
    currentLevel: 1,
    score: 0,
    timeLeft: 180,
    combo: 0,
    isPaused: false,
    isPlaying: false,
    selectedCard: null,
    board: [],
    rows: 0,
    cols: 0,
    tools: {
        hint: 3,
        shuffle: 2,
        addTime: 2
    },
    matchedPairs: 0,
    totalPairs: 0,
    lastMatchTime: 0,
    unlockedLevel: 1,
    completedLevels: [],
    totalScore: 0,
    highScore: 0
};

function initGameState() {
    const saved = localStorage.getItem(GameConfig.STORAGE_KEYS.UNLOCKED_LEVEL);
    if (saved) {
        GameState.unlockedLevel = parseInt(saved);
    }

    const completed = localStorage.getItem(GameConfig.STORAGE_KEYS.COMPLETED_LEVELS);
    if (completed) {
        GameState.completedLevels = JSON.parse(completed);
    }

    const total = localStorage.getItem(GameConfig.STORAGE_KEYS.TOTAL_SCORE);
    if (total) {
        GameState.totalScore = parseInt(total);
    }

    const high = localStorage.getItem(GameConfig.STORAGE_KEYS.HIGH_SCORE);
    if (high) {
        GameState.highScore = parseInt(high);
    }
}

function saveGameState() {
    localStorage.setItem(GameConfig.STORAGE_KEYS.UNLOCKED_LEVEL, GameState.unlockedLevel.toString());
    localStorage.setItem(GameConfig.STORAGE_KEYS.COMPLETED_LEVELS, JSON.stringify(GameState.completedLevels));
    localStorage.setItem(GameConfig.STORAGE_KEYS.TOTAL_SCORE, GameState.totalScore.toString());
    localStorage.setItem(GameConfig.STORAGE_KEYS.HIGH_SCORE, GameState.highScore.toString());
}

function resetLevelState(levelNum) {
    const level = GameConfig.LEVELS[levelNum - 1];
    GameState.currentLevel = levelNum;
    GameState.score = 0;
    GameState.timeLeft = level.time;
    GameState.combo = 0;
    GameState.isPaused = false;
    GameState.isPlaying = false;
    GameState.selectedCard = null;
    GameState.board = [];
    GameState.rows = level.rows;
    GameState.cols = level.cols;
    GameState.tools = {
        hint: GameConfig.TOOLS.HINT,
        shuffle: GameConfig.TOOLS.SHUFFLE,
        addTime: GameConfig.TOOLS.ADD_TIME
    };
    GameState.matchedPairs = 0;
    GameState.totalPairs = (level.rows * level.cols) / 2;
    GameState.lastMatchTime = 0;
}