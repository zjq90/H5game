import { CHARACTERS, GAME_CONFIG } from '../config/gameConfig.js';

class GameState {
    constructor() {
        this.coins = 1000;
        this.selectedCharacterId = 'warrior';
        this.selectedDifficulty = 'normal';
        this.selectedLevelId = 'forest';
        this.unlockedCharacters = ['warrior'];
        this.inventory = [];
        this.gameScene = null;
        this.audioManager = null;
        
        this.playerStats = {
            totalDamageDealt: 0,
            totalHits: 0,
            matchesPlayed: 0,
            wins: 0
        };
        
        this.loadFromStorage();
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem('archerBattleSave');
            if (saved) {
                const data = JSON.parse(saved);
                this.coins = data.coins || 1000;
                this.unlockedCharacters = data.unlockedCharacters || ['warrior'];
                this.playerStats = data.playerStats || this.playerStats;
            }
        } catch (e) {
            console.log('No save data found');
        }
    }

    saveToStorage() {
        try {
            localStorage.setItem('archerBattleSave', JSON.stringify({
                coins: this.coins,
                unlockedCharacters: this.unlockedCharacters,
                playerStats: this.playerStats
            }));
        } catch (e) {
            console.log('Failed to save data');
        }
    }

    getSelectedCharacter() {
        return CHARACTERS.find(c => c.id === this.selectedCharacterId) || CHARACTERS[0];
    }

    getEnemyCharacter() {
        const available = CHARACTERS.filter(c => c.id !== this.selectedCharacterId);
        return available[Math.floor(Math.random() * available.length)] || CHARACTERS[1];
    }

    unlockCharacter(charId) {
        const char = CHARACTERS.find(c => c.id === charId);
        if (char && !this.unlockedCharacters.includes(charId) && this.coins >= char.price) {
            this.coins -= char.price;
            this.unlockedCharacters.push(charId);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    buyItem(item, quantity = 1) {
        const totalCost = item.price * quantity;
        if (this.coins >= totalCost) {
            this.coins -= totalCost;
            for (let i = 0; i < quantity; i++) {
                this.inventory.push({ ...item });
            }
            this.saveToStorage();
            return true;
        }
        return false;
    }

    useItem(itemId) {
        const index = this.inventory.findIndex(i => i.id === itemId);
        if (index !== -1) {
            const item = this.inventory[index];
            this.inventory.splice(index, 1);
            return item;
        }
        return null;
    }

    addCoins(amount) {
        this.coins += amount;
        this.saveToStorage();
    }

    recordMatchResult(won, damageDealt, hits) {
        this.playerStats.matchesPlayed++;
        this.playerStats.totalDamageDealt += damageDealt;
        this.playerStats.totalHits += hits;
        if (won) {
            this.playerStats.wins++;
        }
        this.saveToStorage();
    }

    getWinRate() {
        if (this.playerStats.matchesPlayed === 0) return 0;
        return (this.playerStats.wins / this.playerStats.matchesPlayed * 100).toFixed(1);
    }
}

export const gameState = new GameState();
