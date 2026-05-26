class GameState {
    constructor() {
        this.reset();
        this.loadProgress();
    }

    reset() {
        this.currentLevel = 1;
        this.maxUnlockedLevel = 1;
        this.totalGoldCollected = 0;
        this.totalScore = 0;
        this.highScores = {};
        this.selectedSkin = 'classic';
        this.unlockedSkins = ['classic', 'red', 'green'];
        this.currentTheme = 'FOREST';
        this.lives = 3;
        this.currentScore = 0;
        this.goldCollected = 0;
        this.totalGoldInLevel = 0;
        this.isPaused = false;
        this.isMuted = false;
    }

    loadProgress() {
        try {
            const saved = localStorage.getItem('lodeRunner_save');
            if (saved) {
                const data = JSON.parse(saved);
                this.maxUnlockedLevel = data.maxUnlockedLevel || 1;
                this.totalGoldCollected = data.totalGoldCollected || 0;
                this.totalScore = data.totalScore || 0;
                this.highScores = data.highScores || {};
                this.selectedSkin = data.selectedSkin || 'classic';
                this.unlockedSkins = data.unlockedSkins || ['classic', 'red', 'green'];
                this.isMuted = data.isMuted || false;
            }
        } catch (e) {
            console.warn('Failed to load progress:', e);
        }
    }

    saveProgress() {
        try {
            const data = {
                maxUnlockedLevel: this.maxUnlockedLevel,
                totalGoldCollected: this.totalGoldCollected,
                totalScore: this.totalScore,
                highScores: this.highScores,
                selectedSkin: this.selectedSkin,
                unlockedSkins: this.unlockedSkins,
                isMuted: this.isMuted
            };
            localStorage.setItem('lodeRunner_save', JSON.stringify(data));
        } catch (e) {
            console.warn('Failed to save progress:', e);
        }
    }

    startLevel(levelNumber) {
        this.currentLevel = levelNumber;
        this.currentScore = 0;
        this.goldCollected = 0;
        this.lives = 3;
        this.isPaused = false;
    }

    collectGold(score = 100) {
        this.goldCollected++;
        this.totalGoldCollected++;
        this.currentScore += score;
        this.checkSkinUnlocks();
    }

    collectItem(itemType) {
        switch (itemType) {
            case ITEM_TYPE.BANANA:
                this.currentScore += 50;
                break;
            case ITEM_TYPE.SPEED_BOOST:
                this.currentScore += 30;
                break;
            case ITEM_TYPE.INVISIBILITY:
                this.currentScore += 30;
                break;
        }
    }

    loseLife() {
        this.lives--;
        return this.lives > 0;
    }

    completeLevel(levelNumber, timeBonus = 0) {
        const finalScore = this.currentScore + timeBonus;
        this.totalScore += finalScore;
        
        if (!this.highScores[levelNumber] || finalScore > this.highScores[levelNumber]) {
            this.highScores[levelNumber] = finalScore;
        }
        
        if (levelNumber >= this.maxUnlockedLevel) {
            this.maxUnlockedLevel = Math.min(levelNumber + 1, LEVELS.length);
        }
        
        this.checkSkinUnlocks();
        this.saveProgress();
        
        return finalScore;
    }

    checkSkinUnlocks() {
        PLAYER_SKINS.forEach(skin => {
            if (this.unlockedSkins.includes(skin.id)) return;
            
            if (skin.id === 'gold' && this.totalGoldCollected >= 100) {
                this.unlockedSkins.push(skin.id);
            }
            if (skin.id === 'purple' && this.maxUnlockedLevel > 10) {
                this.unlockedSkins.push(skin.id);
            }
            if (skin.id === 'rainbow' && this.maxUnlockedLevel > 25) {
                this.unlockedSkins.push(skin.id);
            }
            if (skin.id === 'ninja' && this.totalGoldCollected >= 500) {
                this.unlockedSkins.push(skin.id);
            }
            if (skin.id === 'king' && this.maxUnlockedLevel >= LEVELS.length) {
                this.unlockedSkins.push(skin.id);
            }
        });
    }

    selectSkin(skinId) {
        if (this.unlockedSkins.includes(skinId)) {
            this.selectedSkin = skinId;
            this.saveProgress();
            return true;
        }
        return false;
    }

    getSkinUnlockStatus(skinId) {
        const skin = PLAYER_SKINS.find(s => s.id === skinId);
        if (!skin) return { unlocked: false, requirement: '未知皮肤' };
        
        if (this.unlockedSkins.includes(skinId)) {
            return { unlocked: true, requirement: null };
        }
        
        let progress = '';
        switch (skinId) {
            case 'gold':
                progress = `${this.totalGoldCollected}/100 金条`;
                break;
            case 'purple':
                progress = `${Math.min(this.maxUnlockedLevel - 1, 10)}/10 关卡`;
                break;
            case 'rainbow':
                progress = `${Math.min(this.maxUnlockedLevel - 1, 25)}/25 关卡`;
                break;
            case 'ninja':
                progress = `${this.totalGoldCollected}/500 金条`;
                break;
            case 'king':
                progress = `${Math.min(this.maxUnlockedLevel, LEVELS.length)}/${LEVELS.length} 关卡`;
                break;
        }
        
        return { unlocked: false, requirement: skin.requirement, progress };
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        this.saveProgress();
        return this.isMuted;
    }

    getCurrentLevelData() {
        return LEVELS[this.currentLevel - 1] || LEVELS[0];
    }
}

const gameState = new GameState();
