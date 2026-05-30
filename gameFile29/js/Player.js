class Player {
    constructor(id, isAI = false) {
        this.id = id;
        this.isAI = isAI;
        this.cards = [];
        this.team = GameConfig.TEAMS[id];
        this.position = GameConfig.PLAYER_POSITIONS[id];
        this.isDealer = false;
        this.score = 0;
        this.tricksWon = [];
        this.playedCards = [];
        this.memory = {
            playedCards: [],
            remainingCards: new Map(),
            scoreCards: { '5': 8, '10': 8, 'K': 8 },
            trumpPlayed: 0
        };
    }

    setCards(cards, currentLevel = 2, mainSuit = null) {
        this.cards = cards;
        this.sortCards(currentLevel, mainSuit);
    }

    sortCards(currentLevel = 2, mainSuit = null) {
        this.cards.sort((a, b) => {
            const aIsTrump = a.isTrump(currentLevel, mainSuit);
            const bIsTrump = b.isTrump(currentLevel, mainSuit);
            if (aIsTrump && !bIsTrump) return -1;
            if (!aIsTrump && bIsTrump) return 1;
            if (aIsTrump && bIsTrump) {
                return b.getRankValue(currentLevel, mainSuit) - a.getRankValue(currentLevel, mainSuit);
            }
            if (a.suit !== b.suit) {
                const suitOrder = { spades: 0, hearts: 1, clubs: 2, diamonds: 3 };
                return (suitOrder[a.suit] || 0) - (suitOrder[b.suit] || 0);
            }
            return b.getRankValue(currentLevel, mainSuit) - a.getRankValue(currentLevel, mainSuit);
        });
    }

    addCard(card) {
        this.cards.push(card);
    }

    removeCards(cardsToRemove) {
        cardsToRemove.forEach(card => {
            const index = this.cards.findIndex(c => c.uniqueId === card.uniqueId);
            if (index > -1) {
                this.cards.splice(index, 1);
            }
        });
    }

    hasSuit(suit, currentLevel, mainSuit) {
        return this.cards.some(card => {
            if (card.isJoker) return suit === 'trump';
            if (card.isTrump(currentLevel, mainSuit)) return suit === 'trump';
            return card.suit === suit;
        });
    }

    getCardsOfSuit(suit, currentLevel, mainSuit) {
        return this.cards.filter(card => {
            if (card.isJoker) return suit === 'trump';
            if (card.isTrump(currentLevel, mainSuit)) return suit === 'trump';
            return card.suit === suit;
        });
    }

    getPairs() {
        const cardMap = new Map();
        this.cards.forEach(card => {
            const key = card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        const pairs = [];
        cardMap.forEach((count, key) => {
            if (count >= 2) {
                const card = this.cards.find(c => c.id === key);
                pairs.push([card, card]);
            }
        });
        return pairs;
    }

    selectCards(cards) {
        this.cards.forEach(card => card.selected = false);
        cards.forEach(card => {
            const found = this.cards.find(c => c.id === card.id);
            if (found) found.selected = true;
        });
    }

    getSelectedCards() {
        return this.cards.filter(card => card.selected);
    }

    clearSelection() {
        this.cards.forEach(card => card.selected = false);
    }

    updateMemory(playedCard, currentLevel, mainSuit) {
        this.memory.playedCards.push(playedCard);
        if (playedCard.getScore() > 0) {
            this.memory.scoreCards[playedCard.rank] = Math.max(0, (this.memory.scoreCards[playedCard.rank] || 0) - 1);
        }
        if (playedCard.isTrump(currentLevel, mainSuit)) {
            this.memory.trumpPlayed++;
        }
    }
}
