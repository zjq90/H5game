import { Levels, Characters } from './config.js';

class GameState {
    constructor() {
        this.currentScene = 'menu';
        this.selectedCharacter = null;
        this.selectedLevel = null;
        this.playerLevel = 1;
        this.playerExp = 0;
        this.expToNextLevel = 100;
        this.unlockedSkills = [];
        this.levelScores = {};
        this.levelStars = {};
        this.isMuted = false;
        this.musicVolume = 0.5;
        this.sfxVolume = 0.7;
        this.loadFromStorage();
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem('circusGameState');
            if (saved) {
                const data = JSON.parse(saved);
                this.playerLevel = data.playerLevel || 1;
                this.playerExp = data.playerExp || 0;
                this.expToNextLevel = data.expToNextLevel || 100;
                this.unlockedSkills = data.unlockedSkills || [];
                this.levelScores = data.levelScores || {};
                this.levelStars = data.levelStars || {};
                this.isMuted = data.isMuted || false;
                this.musicVolume = data.musicVolume ?? 0.5;
                this.sfxVolume = data.sfxVolume ?? 0.7;
                this.selectedCharacter = data.selectedCharacter || null;
            }
        } catch (e) {
            console.warn('Failed to load game state:', e);
        }
    }

    saveToStorage() {
        try {
            const data = {
                playerLevel: this.playerLevel,
                playerExp: this.playerExp,
                expToNextLevel: this.expToNextLevel,
                unlockedSkills: this.unlockedSkills,
                levelScores: this.levelScores,
                levelStars: this.levelStars,
                isMuted: this.isMuted,
                musicVolume: this.musicVolume,
                sfxVolume: this.sfxVolume,
                selectedCharacter: this.selectedCharacter
            };
            localStorage.setItem('circusGameState', JSON.stringify(data));
        } catch (e) {
            console.warn('Failed to save game state:', e);
        }
    }

    addExp(amount) {
        this.playerExp += amount;
        while (this.playerExp >= this.expToNextLevel) {
            this.playerExp -= this.expToNextLevel;
            this.playerLevel++;
            this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
            this.checkSkillUnlock();
        }
        this.saveToStorage();
    }

    checkSkillUnlock() {
        if (this.playerLevel >= 5 && !this.unlockedSkills.includes('doubleJump')) {
            this.unlockedSkills.push('doubleJump');
        }
        if (this.playerLevel >= 10 && !this.unlockedSkills.includes('invincible')) {
            this.unlockedSkills.push('invincible');
        }
    }

    hasSkill(skillId) {
        return this.unlockedSkills.includes(skillId);
    }

    setLevelScore(levelId, score, stars) {
        const existing = this.levelScores[levelId] || 0;
        const existingStars = this.levelStars[levelId] || 0;
        if (score > existing) {
            this.levelScores[levelId] = score;
        }
        if (stars > existingStars) {
            this.levelStars[levelId] = stars;
        }
        this.addExp(score / 10);
    }

    getCharacterId() {
        return this.selectedCharacter || 'clown';
    }

    getCharacterStats() {
        const char = Characters.find(c => c.id === this.getCharacterId());
        return char ? char.stats : { balance: 1, jump: 1, errorTolerance: 1 };
    }

    getLevelById(id) {
        return Levels.find(l => l.id === id);
    }

    reset() {
        this.playerLevel = 1;
        this.playerExp = 0;
        this.expToNextLevel = 100;
        this.unlockedSkills = [];
        this.levelScores = {};
        this.levelStars = {};
        this.saveToStorage();
    }
}

export const gameState = new GameState();
