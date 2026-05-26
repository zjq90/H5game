const LevelData = {
    levels: [
        {
            id: 1,
            name: '森林入口',
            theme: 'FOREST',
            enemyCount: 2,
            enemySpeed: 90,
            mazeComplexity: 0.6,
            powerUpCount: 2,
            description: '欢迎来到森林！学习基本操作，收集所有豆子。'
        },
        {
            id: 2,
            name: '森林深处',
            theme: 'FOREST',
            enemyCount: 3,
            enemySpeed: 100,
            mazeComplexity: 0.7,
            powerUpCount: 3,
            description: '敌人增多了，小心躲避！'
        },
        {
            id: 3,
            name: '沙漠起点',
            theme: 'DESERT',
            enemyCount: 3,
            enemySpeed: 110,
            mazeComplexity: 0.75,
            powerUpCount: 3,
            description: '进入沙漠地带，迷宫更加复杂。'
        },
        {
            id: 4,
            name: '沙漠迷宫',
            theme: 'DESERT',
            enemyCount: 4,
            enemySpeed: 120,
            mazeComplexity: 0.8,
            powerUpCount: 4,
            description: '敌人变得更快了，注意道具使用时机。'
        },
        {
            id: 5,
            name: '城堡外围',
            theme: 'CASTLE',
            enemyCount: 4,
            enemySpeed: 130,
            mazeComplexity: 0.85,
            powerUpCount: 4,
            description: '神秘的城堡等待着你！'
        },
        {
            id: 6,
            name: '城堡核心',
            theme: 'CASTLE',
            enemyCount: 5,
            enemySpeed: 140,
            mazeComplexity: 0.9,
            powerUpCount: 5,
            description: '终极挑战！展示你的技能吧！'
        }
    ],
    
    getLevelById(id) {
        return this.levels.find(level => level.id === id);
    },
    
    getThemeLevels(theme) {
        return this.levels.filter(level => level.theme === theme);
    },
    
    getTotalLevels() {
        return this.levels.length;
    },
    
    getUnlockedLevels() {
        const saved = localStorage.getItem('pacman_unlocked');
        return saved ? parseInt(saved) : 1;
    },
    
    unlockLevel(id) {
        const current = this.getUnlockedLevels();
        if (id > current) {
            localStorage.setItem('pacman_unlocked', id.toString());
        }
    },
    
    getHighScore(levelId) {
        const saved = localStorage.getItem(`pacman_highscore_${levelId}`);
        return saved ? parseInt(saved) : 0;
    },
    
    setHighScore(levelId, score) {
        const current = this.getHighScore(levelId);
        if (score > current) {
            localStorage.setItem(`pacman_highscore_${levelId}`, score.toString());
        }
    }
};