const CONFIG = {
    GRAVITY: 0.5,
    FRICTION: 0.98,
    BOUNCE: 0.3,
    AIR_RESISTANCE: 0.999,
    
    MAX_LEVEL: 10,
    INITIAL_LEVELS: [0, 1, 2, 3, 4],
    
    WATERMELON_SCORE: 100,
    BASE_SCORES: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512],
    
    TIMED_MODE_DURATION: 120,
    
    GAME_OVER_DELAY: 500,
    
    CHECK_INTERVAL: 30,
    
    MAX_VELOCITY: 20,
};

const FRUITS = [
    {
        name: '樱桃',
        emoji: '🍒',
        color: '#ff4757',
        radius: 20,
        level: 0
    },
    {
        name: '草莓',
        emoji: '🍓',
        color: '#ff6b81',
        radius: 28,
        level: 1
    },
    {
        name: '橘子',
        emoji: '🍊',
        color: '#ffa502',
        radius: 36,
        level: 2
    },
    {
        name: '柠檬',
        emoji: '🍋',
        color: '#eccc68',
        radius: 42,
        level: 3
    },
    {
        name: '猕猴桃',
        emoji: '🥝',
        color: '#7bed9f',
        radius: 48,
        level: 4
    },
    {
        name: '番茄',
        emoji: '🍅',
        color: '#ff6348',
        radius: 54,
        level: 5
    },
    {
        name: '桃子',
        emoji: '🍑',
        color: '#ffa4a2',
        radius: 60,
        level: 6
    },
    {
        name: '菠萝',
        emoji: '🍍',
        color: '#f79f1f',
        radius: 66,
        level: 7
    },
    {
        name: '哈密瓜',
        emoji: '🍈',
        color: '#78e08f',
        radius: 72,
        level: 8
    },
    {
        name: '西瓜',
        emoji: '🍉',
        color: '#2ed573',
        radius: 80,
        level: 9
    }
];

const COLORS = {
    BACKGROUND: 'transparent',
    CONTAINER_BORDER: '#8b5a2b',
    CONTAINER_FILL: 'rgba(139, 90, 43, 0.1)',
    DEAD_LINE: '#ff4757'
};

const GAME_STATES = {
    MENU: 'menu',
    PLAYING: 'playing',
    WAITING: 'waiting',
    GAME_OVER: 'gameOver'
};
