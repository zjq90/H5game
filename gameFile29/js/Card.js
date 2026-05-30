class Card {
    constructor(suit, rank, isJoker = false, jokerType = null, deckIndex = 0) {
        this.suit = suit;
        this.rank = rank;
        this.isJoker = isJoker;
        this.jokerType = jokerType;
        this.deckIndex = deckIndex;
        this.uniqueId = isJoker ? `joker_${jokerType}_${deckIndex}` : `${suit}_${rank}_${deckIndex}`;
        this.id = isJoker ? `joker_${jokerType}` : `${suit}_${rank}`;
        this.selected = false;
        this.played = false;
        this.isMain = false;
    }

    getScore() {
        if (this.isJoker) return 0;
        return GameConfig.SCORE_CARDS[this.rank] || 0;
    }

    getRankValue(currentLevel, mainSuit) {
        if (this.isJoker) {
            return this.jokerType === 'big' ? 100 : 90;
        }
        const rankValue = GameConfig.RANK_VALUES[this.rank];
        if (this.rank == currentLevel) {
            return 80 + (this.suit === mainSuit ? 5 : 0);
        }
        if (this.suit === mainSuit) {
            return 50 + rankValue;
        }
        return rankValue;
    }

    isTrump(currentLevel, mainSuit) {
        if (this.isJoker) return true;
        if (this.rank == currentLevel) return true;
        return this.suit === mainSuit;
    }

    compareTo(other, currentLevel, mainSuit, leadSuit) {
        const thisValue = this.getRankValue(currentLevel, mainSuit);
        const otherValue = other.getRankValue(currentLevel, mainSuit);
        const thisIsTrump = this.isTrump(currentLevel, mainSuit);
        const otherIsTrump = other.isTrump(currentLevel, mainSuit);
        if (thisIsTrump && !otherIsTrump) return 1;
        if (!thisIsTrump && otherIsTrump) return -1;
        if (!thisIsTrump && !otherIsTrump) {
            if (this.suit === leadSuit && other.suit !== leadSuit) return 1;
            if (this.suit !== leadSuit && other.suit === leadSuit) return -1;
        }
        return thisValue - otherValue;
    }

    static createJoker(type) {
        return new Card(null, null, true, type);
    }
}
