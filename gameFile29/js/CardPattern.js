class CardPattern {
    static detectPattern(cards, currentLevel, mainSuit) {
        if (cards.length === 0) return null;
        if (cards.length === 1) {
            return { type: 'single', cards, rank: cards[0].getRankValue(currentLevel, mainSuit) };
        }
        const pairPattern = this.detectPair(cards, currentLevel, mainSuit);
        if (pairPattern) return pairPattern;
        const tractorPattern = this.detectTractor(cards, currentLevel, mainSuit);
        if (tractorPattern) return tractorPattern;
        return { type: 'throw', cards, rank: this.getThrowRank(cards, currentLevel, mainSuit) };
    }

    static detectPair(cards, currentLevel, mainSuit) {
        if (cards.length !== 2) return null;
        if (cards[0].id === cards[1].id) {
            return { type: 'pair', cards, rank: cards[0].getRankValue(currentLevel, mainSuit) };
        }
        return null;
    }

    static detectTractor(cards, currentLevel, mainSuit) {
        if (cards.length < 4 || cards.length % 2 !== 0) return null;
        const pairs = [];
        const cardMap = new Map();
        cards.forEach(card => {
            const key = card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        cardMap.forEach((count, key) => {
            if (count >= 2) {
                const card = cards.find(c => c.id === key);
                pairs.push(card);
            }
        });
        if (pairs.length * 2 !== cards.length) return null;
        const suit = pairs[0].suit;
        const isTrump = pairs[0].isTrump(currentLevel, mainSuit);
        for (const card of pairs) {
            if (card.suit !== suit && !isTrump) return null;
            if (isTrump && !card.isTrump(currentLevel, mainSuit)) return null;
        }
        pairs.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        for (let i = 1; i < pairs.length; i++) {
            const prevRank = pairs[i - 1].getRankValue(currentLevel, mainSuit);
            const currRank = pairs[i].getRankValue(currentLevel, mainSuit);
            if (currRank - prevRank !== 1) return null;
        }
        return { 
            type: 'tractor', 
            cards, 
            rank: pairs[pairs.length - 1].getRankValue(currentLevel, mainSuit),
            length: pairs.length 
        };
    }

    static getThrowRank(cards, currentLevel, mainSuit) {
        return Math.max(...cards.map(c => c.getRankValue(currentLevel, mainSuit)));
    }

    static isPatternStronger(pattern1, pattern2, currentLevel, mainSuit, leadSuit) {
        if (pattern1.type !== pattern2.type) return false;
        if (pattern1.type === 'tractor' && pattern1.length !== pattern2.length) return false;
        const card1 = pattern1.cards[0];
        const card2 = pattern2.cards[0];
        return card1.compareTo(card2, currentLevel, mainSuit, leadSuit) > 0;
    }

    static canFollowPattern(cards, pattern, currentLevel, mainSuit, playerCards) {
        const leadSuit = pattern.cards[0].isTrump(currentLevel, mainSuit) ? 'trump' : pattern.cards[0].suit;
        const suitCards = playerCards.filter(c => {
            if (leadSuit === 'trump') return c.isTrump(currentLevel, mainSuit);
            return c.suit === leadSuit && !c.isTrump(currentLevel, mainSuit);
        });
        if (pattern.type === 'single') {
            if (suitCards.length > 0) {
                return cards.some(c => leadSuit === 'trump' ? c.isTrump(currentLevel, mainSuit) : c.suit === leadSuit);
            }
            return true;
        }
        if (pattern.type === 'pair') {
            if (suitCards.length >= 2) {
                const pairInSuit = this.hasPairInCards(suitCards);
                if (pairInSuit) {
                    return this.hasPairInCards(cards.filter(c => 
                        leadSuit === 'trump' ? c.isTrump(currentLevel, mainSuit) : c.suit === leadSuit
                    ));
                }
            }
            return true;
        }
        if (pattern.type === 'tractor') {
            const tractorLength = pattern.length;
            if (suitCards.length >= tractorLength * 2) {
                const hasTractorInSuit = this.hasTractorInCards(suitCards, tractorLength, currentLevel, mainSuit);
                if (hasTractorInSuit) {
                    return this.hasTractorInCards(cards.filter(c => 
                        leadSuit === 'trump' ? c.isTrump(currentLevel, mainSuit) : c.suit === leadSuit
                    ), tractorLength, currentLevel, mainSuit);
                }
            }
            return true;
        }
        return true;
    }

    static hasPairInCards(cards) {
        const cardMap = new Map();
        cards.forEach(card => {
            const key = card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        return Array.from(cardMap.values()).some(count => count >= 2);
    }

    static hasTractorInCards(cards, length, currentLevel, mainSuit) {
        const pairs = [];
        const cardMap = new Map();
        cards.forEach(card => {
            const key = card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        cardMap.forEach((count, key) => {
            if (count >= 2) {
                const card = cards.find(c => c.id === key);
                pairs.push(card);
            }
        });
        if (pairs.length < length) return false;
        pairs.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        for (let i = 0; i <= pairs.length - length; i++) {
            let isTractor = true;
            for (let j = 1; j < length; j++) {
                const prevRank = pairs[i + j - 1].getRankValue(currentLevel, mainSuit);
                const currRank = pairs[i + j].getRankValue(currentLevel, mainSuit);
                if (currRank - prevRank !== 1) {
                    isTractor = false;
                    break;
                }
            }
            if (isTractor) return true;
        }
        return false;
    }

    static validateThrow(cards, otherPlayersCards, currentLevel, mainSuit) {
        const leadSuit = cards[0].suit;
        const isTrump = cards[0].isTrump(currentLevel, mainSuit);
        for (const playerCards of otherPlayersCards) {
            const suitCards = playerCards.filter(c => {
                if (isTrump) return c.isTrump(currentLevel, mainSuit);
                return c.suit === leadSuit && !c.isTrump(currentLevel, mainSuit);
            });
            for (const card of cards) {
                const stronger = suitCards.find(c => 
                    c.compareTo(card, currentLevel, mainSuit, leadSuit) > 0
                );
                if (stronger) {
                    return { valid: false, smallest: this.findSmallestCard(cards, currentLevel, mainSuit) };
                }
            }
        }
        return { valid: true };
    }

    static findSmallestCard(cards, currentLevel, mainSuit) {
        return cards.reduce((min, card) => 
            card.getRankValue(currentLevel, mainSuit) < min.getRankValue(currentLevel, mainSuit) ? card : min
        );
    }

    static canBeat(attackCards, defendCards, currentLevel, mainSuit, leadSuit) {
        const attackPattern = this.detectPattern(attackCards, currentLevel, mainSuit);
        const defendPattern = this.detectPattern(defendCards, currentLevel, mainSuit);
        if (!defendPattern) return false;
        const attackIsTrump = attackCards.some(c => c.isTrump(currentLevel, mainSuit));
        const defendIsTrump = defendCards.some(c => c.isTrump(currentLevel, mainSuit));
        if (attackPattern.type === defendPattern.type) {
            if (attackPattern.type === 'tractor' && attackPattern.length !== defendPattern.length) {
                return defendIsTrump && !attackIsTrump;
            }
            if (defendIsTrump && !attackIsTrump) return true;
            if (!defendIsTrump && attackIsTrump) return false;
            return defendPattern.rank > attackPattern.rank;
        }
        if (defendIsTrump && !attackIsTrump) return true;
        if (!defendIsTrump && attackIsTrump) return false;
        if (attackPattern.type === 'pair' && defendPattern.type !== 'pair') return false;
        if (attackPattern.type === 'tractor' && defendPattern.type !== 'tractor') return false;
        return false;
    }
}
