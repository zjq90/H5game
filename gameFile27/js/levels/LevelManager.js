window.CircuitGame = window.CircuitGame || {};

CircuitGame.LevelManager = {
    currentLevel: null,
    currentLevelNum: 0,

    loadLevel: function (levelNum) {
        var levelData = CircuitGame.LevelData.getLevel(levelNum);
        if (!levelData) return null;

        this.currentLevel = levelData;
        this.currentLevelNum = levelNum;

        var grid = new CircuitGame.GridSystem(levelData.gridCols, levelData.gridRows);

        var offsetX = (CircuitGame.Constants.GAME_WIDTH - levelData.gridCols * CircuitGame.Constants.GRID_CELL_SIZE) / 2;
        var offsetY = (CircuitGame.Constants.GAME_HEIGHT - levelData.gridRows * CircuitGame.Constants.GRID_CELL_SIZE) / 2 - 30;
        grid.setOffset(offsetX, offsetY);

        for (var i = 0; i < levelData.fixedComponents.length; i++) {
            var cdata = levelData.fixedComponents[i];
            var component = CircuitGame.deserializeComponent(cdata);
            grid.placeComponent(cdata.col, cdata.row, component, true);
        }

        if (levelData.obstacles) {
            for (var o = 0; o < levelData.obstacles.length; o++) {
                var obs = levelData.obstacles[o];
                if (obs.col >= 0 && obs.col < grid.cols && obs.row >= 0 && obs.row < grid.rows) {
                    grid.cells[obs.row][obs.col].obstacle = true;
                    grid.cells[obs.row][obs.col].fixed = true;
                }
            }
        }

        return {
            level: levelData,
            grid: grid
        };
    },

    getAllLevels: function () {
        var levels = [];
        for (var i = 1; i <= CircuitGame.LevelData.TOTAL_LEVELS; i++) {
            var level = CircuitGame.LevelData.getLevel(i);
            if (level) {
                levels.push({
                    id: i,
                    name: level.name,
                    difficulty: level.difficulty,
                    unlocked: CircuitGame.SaveManager.isLevelUnlocked(i),
                    completed: CircuitGame.SaveManager.isLevelCompleted(i),
                    stars: CircuitGame.SaveManager.getLevelStars(i)
                });
            }
        }
        return levels;
    },

    getLevelsByDifficulty: function (difficulty) {
        var all = this.getAllLevels();
        return all.filter(function (l) { return l.difficulty === difficulty; });
    },

    saveProgress: function (levelNum, stars, steps, time) {
        CircuitGame.SaveManager.saveLevelResult(levelNum, stars, steps, time);
    },

    getTotalProgress: function () {
        var total = CircuitGame.LevelData.TOTAL_LEVELS;
        var completed = 0;
        var totalStars = 0;
        for (var i = 1; i <= total; i++) {
            if (CircuitGame.SaveManager.isLevelCompleted(i)) {
                completed++;
                totalStars += CircuitGame.SaveManager.getLevelStars(i);
            }
        }
        return {
            total: total,
            completed: completed,
            totalStars: totalStars,
            maxStars: total * 3,
            percentage: Math.round((completed / total) * 100)
        };
    },

    calculateStars: function (levelNum, steps, time) {
        var level = CircuitGame.LevelData.getLevel(levelNum);
        if (!level) return 0;
        return level.calculateStars(steps, time);
    },

    getDifficultyInfo: function (difficultyName) {
        var d = CircuitGame.Constants.DIFFICULTY;
        for (var key in d) {
            if (key === difficultyName) return d[key];
        }
        return null;
    },

    getLevelHint: function (levelNum) {
        var level = CircuitGame.LevelData.getLevel(levelNum);
        if (!level || !level.hints || level.hints.length === 0) return null;
        var remaining = CircuitGame.SaveManager.getHintsRemaining();
        if (remaining <= 0) return null;
        if (CircuitGame.SaveManager.useHint()) {
            return level.hints[Math.floor(Math.random() * level.hints.length)];
        }
        return null;
    }
};
