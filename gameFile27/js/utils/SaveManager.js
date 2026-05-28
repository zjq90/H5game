window.CircuitGame = window.CircuitGame || {};

CircuitGame.SaveManager = {
    STORAGE_KEY: 'circuit_game_save',

    _getData: function () {
        try {
            var raw = localStorage.getItem(this.STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    },

    _setData: function (data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        } catch (e) { }
    },

    getLevelProgress: function () {
        var data = this._getData();
        return data.levelProgress || {};
    },

    saveLevelResult: function (levelId, stars, steps, time) {
        var data = this._getData();
        if (!data.levelProgress) data.levelProgress = {};
        var existing = data.levelProgress[levelId];
        if (!existing || stars > existing.stars) {
            data.levelProgress[levelId] = {
                stars: stars,
                bestSteps: steps,
                bestTime: time,
                completed: true
            };
        }
        this._setData(data);
    },

    isLevelUnlocked: function (levelId) {
        return true;
    },

    isLevelCompleted: function (levelId) {
        var progress = this.getLevelProgress();
        return !!progress[levelId] && progress[levelId].completed;
    },

    getLevelStars: function (levelId) {
        var progress = this.getLevelProgress();
        return progress[levelId] ? progress[levelId].stars : 0;
    },

    getHintsRemaining: function () {
        var data = this._getData();
        if (!data.hintDate || data.hintDate !== new Date().toDateString()) {
            data.hintDate = new Date().toDateString();
            data.hintsUsed = 0;
            this._setData(data);
        }
        return CircuitGame.Constants.MAX_HINTS_PER_DAY - (data.hintsUsed || 0);
    },

    useHint: function () {
        var data = this._getData();
        if (!data.hintDate || data.hintDate !== new Date().toDateString()) {
            data.hintDate = new Date().toDateString();
            data.hintsUsed = 0;
        }
        if (data.hintsUsed < CircuitGame.Constants.MAX_HINTS_PER_DAY) {
            data.hintsUsed++;
            this._setData(data);
            return true;
        }
        return false;
    },

    getSettings: function () {
        var data = this._getData();
        return data.settings || { musicVolume: 0.5, sfxVolume: 0.7, musicEnabled: true, sfxEnabled: true };
    },

    saveSettings: function (settings) {
        var data = this._getData();
        data.settings = settings;
        this._setData(data);
    },

    resetAll: function () {
        localStorage.removeItem(this.STORAGE_KEY);
    }
};
