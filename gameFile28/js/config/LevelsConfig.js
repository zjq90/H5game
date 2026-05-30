import { GameConfig } from './GameConfig.js';

const createLevel = (id, name, rows, colors, theme, difficulty, timeLimit = null, specialBubbles = []) => {
    return {
        id,
        name,
        rows,
        colors,
        theme,
        difficulty,
        timeLimit,
        specialBubbles,
        targetScore: rows * 15 * 10,
        pressInterval: GameConfig.PRESS_INTERVAL[difficulty.toUpperCase()]
    };
};

export const LevelsConfig = [
    createLevel(1, '新手入门', 3, ['RED', 'BLUE', 'YELLOW'], 'DEFAULT', 'easy'),
    createLevel(2, '初窥门径', 4, ['RED', 'BLUE', 'YELLOW', 'GREEN'], 'DEFAULT', 'easy'),
    createLevel(3, '渐入佳境', 4, ['RED', 'BLUE', 'YELLOW', 'PURPLE'], 'CANDY', 'easy'),
    createLevel(4, '糖果乐园', 5, ['PINK', 'PURPLE', 'YELLOW', 'CYAN'], 'CANDY', 'easy'),
    createLevel(5, '限时挑战', 5, ['RED', 'BLUE', 'YELLOW', 'GREEN', 'ORANGE'], 'DEFAULT', 'normal', 60),
    createLevel(6, '彩虹桥', 5, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE'], 'FAIRYTALE', 'normal'),
    createLevel(7, '童话森林', 6, ['PURPLE', 'PINK', 'BLUE', 'YELLOW', 'CYAN'], 'FAIRYTALE', 'normal'),
    createLevel(8, '步步为营', 6, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN'], 'DEFAULT', 'normal'),
    createLevel(9, '速度与激情', 6, ['RED', 'BLUE', 'YELLOW', 'GREEN', 'ORANGE'], 'DEFAULT', 'normal', 45),
    createLevel(10, '圣诞惊喜', 6, ['RED', 'GREEN', 'YELLOW', 'PURPLE'], 'CHRISTMAS', 'normal'),
    createLevel(11, '雪中漫步', 7, ['RED', 'GREEN', 'YELLOW', 'BLUE', 'PURPLE'], 'CHRISTMAS', 'hard'),
    createLevel(12, '糖果风暴', 7, ['PINK', 'PURPLE', 'YELLOW', 'CYAN', 'ORANGE'], 'CANDY', 'hard'),
    createLevel(13, '魔法城堡', 7, ['PURPLE', 'PINK', 'BLUE', 'YELLOW', 'CYAN', 'GREEN'], 'FAIRYTALE', 'hard'),
    createLevel(14, '极限挑战', 8, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE'], 'DEFAULT', 'hard', 60),
    createLevel(15, '时间紧迫', 8, ['RED', 'BLUE', 'YELLOW', 'GREEN', 'PURPLE'], 'DEFAULT', 'hard', 30),
    createLevel(16, '圣诞狂欢', 8, ['RED', 'GREEN', 'YELLOW', 'BLUE', 'PURPLE', 'ORANGE'], 'CHRISTMAS', 'hard'),
    createLevel(17, '甜蜜暴击', 9, ['PINK', 'PURPLE', 'YELLOW', 'CYAN', 'ORANGE', 'RED'], 'CANDY', 'hard'),
    createLevel(18, '童话终章', 9, ['PURPLE', 'PINK', 'BLUE', 'YELLOW', 'CYAN', 'GREEN', 'ORANGE'], 'FAIRYTALE', 'extreme'),
    createLevel(19, '终极考验', 10, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE', 'PINK'], 'DEFAULT', 'extreme', 60),
    createLevel(20, '传奇之路', 10, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE', 'PINK', 'CYAN'], 'DEFAULT', 'extreme', 45),
    createLevel(21, '无尽挑战', 12, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE', 'PINK', 'CYAN'], 'DEFAULT', 'extreme'),
    createLevel(22, '圣诞大师', 10, ['RED', 'GREEN', 'YELLOW', 'BLUE', 'PURPLE', 'ORANGE', 'PINK'], 'CHRISTMAS', 'extreme'),
    createLevel(23, '糖果帝王', 11, ['PINK', 'PURPLE', 'YELLOW', 'CYAN', 'ORANGE', 'RED', 'GREEN'], 'CANDY', 'extreme'),
    createLevel(24, '神话传说', 12, ['PURPLE', 'PINK', 'BLUE', 'YELLOW', 'CYAN', 'GREEN', 'ORANGE', 'RED'], 'FAIRYTALE', 'extreme', 90),
    createLevel(25, '泡泡大师', 12, ['RED', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'ORANGE', 'PINK', 'CYAN'], 'DEFAULT', 'extreme', 60)
];

export const getLevel = (levelId) => {
    return LevelsConfig.find(l => l.id === levelId) || LevelsConfig[0];
};

export const getTotalLevels = () => LevelsConfig.length;

export const unlockNextLevel = (currentLevel) => {
    const nextLevel = currentLevel + 1;
    return nextLevel <= LevelsConfig.length ? nextLevel : currentLevel;
};

export default LevelsConfig;
