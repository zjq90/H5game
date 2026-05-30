class AIPlayer {
    static selectCardsToPlay(player, gameLogic) {
        const { currentLevel, mainSuit, trick, currentPlayer } = gameLogic;
        if (trick.length === 0) {
            return this.selectLeadCards(player, gameLogic);
        }
        return this.selectFollowCards(player, gameLogic);
    }

    static selectLeadCards(player, gameLogic) {
        const { currentLevel, mainSuit } = gameLogic;
        const nonTrumpCards = player.cards.filter(c => !c.isTrump(currentLevel, mainSuit));
        const trumpCards = player.cards.filter(c => c.isTrump(currentLevel, mainSuit));
        if (player.team === 'declarer') {
            const tractors = this.findTractorsInCards(nonTrumpCards, currentLevel, mainSuit);
            if (tractors.length > 0) {
                return tractors[0];
            }
            const pairs = this.findPairsInCards(nonTrumpCards);
            if (pairs.length > 0) {
                return pairs[0];
            }
            nonTrumpCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
            if (nonTrumpCards.length > 0) {
                return [nonTrumpCards[0]];
            }
        }
        const scoreCards = nonTrumpCards.filter(c => c.getScore() > 0);
        if (scoreCards.length > 0) {
            return [scoreCards[0]];
        }
        if (nonTrumpCards.length > 0) {
            nonTrumpCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
            return [nonTrumpCards[0]];
        }
        trumpCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        return [trumpCards[0]];
    }

    static selectFollowCards(player, gameLogic) {
        const { currentLevel, mainSuit, trick } = gameLogic;
        const leadCards = trick[0].cards;
        const leadPattern = CardPattern.detectPattern(leadCards, currentLevel, mainSuit);
        const leadSuit = leadCards[0].isTrump(currentLevel, mainSuit) ? 'trump' : leadCards[0].suit;
        const suitCards = player.cards.filter(c => {
            if (leadSuit === 'trump') return c.isTrump(currentLevel, mainSuit);
            return c.suit === leadSuit && !c.isTrump(currentLevel, mainSuit);
        });
        if (leadPattern.type === 'single') {
            if (suitCards.length > 0) {
                suitCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
                return [suitCards[0]];
            }
            return this.tryToTrump(player, gameLogic) || this.playSmallestCard(player, gameLogic);
        }
        if (leadPattern.type === 'pair') {
            if (suitCards.length >= 2) {
                const pair = this.findPairsInCards(suitCards);
                if (pair.length > 0) {
                    return pair[0];
                }
                suitCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
                return suitCards.slice(0, 2);
            }
            return this.tryToTrumpPair(player, gameLogic) || this.playAnyTwoCards(player, gameLogic);
        }
        if (leadPattern.type === 'tractor') {
            const length = leadPattern.length;
            if (suitCards.length >= length * 2) {
                const tractor = this.findTractorsInCards(suitCards, currentLevel, mainSuit, length);
                if (tractor.length > 0) {
                    return tractor[0];
                }
            }
            return this.playAnyCards(player, gameLogic, length * 2);
        }
        return this.playAnyCards(player, gameLogic, leadCards.length);
    }

    static tryToTrump(player, gameLogic) {
        const { currentLevel, mainSuit, trick } = gameLogic;
        const leadCards = trick[0].cards;
        const trumpCards = player.cards.filter(c => c.isTrump(currentLevel, mainSuit));
        if (trumpCards.length > 0) {
            const leadRank = leadCards[0].getRankValue(currentLevel, mainSuit);
            const canBeat = trumpCards.filter(c => c.getRankValue(currentLevel, mainSuit) > leadRank);
            if (canBeat.length > 0) {
                canBeat.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
                return [canBeat[0]];
            }
            trumpCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
            return [trumpCards[0]];
        }
        return null;
    }

    static tryToTrumpPair(player, gameLogic) {
        const { currentLevel, mainSuit, trick } = gameLogic;
        const leadCards = trick[0].cards;
        const trumpCards = player.cards.filter(c => c.isTrump(currentLevel, mainSuit));
        const trumpPairs = this.findPairsInCards(trumpCards);
        if (trumpPairs.length > 0) {
            const leadRank = leadCards[0].getRankValue(currentLevel, mainSuit);
            const canBeat = trumpPairs.filter(pair => pair[0].getRankValue(currentLevel, mainSuit) > leadRank);
            if (canBeat.length > 0) {
                return canBeat[0];
            }
            return trumpPairs[0];
        }
        return null;
    }

    static playSmallestCard(player, gameLogic) {
        const { currentLevel, mainSuit } = gameLogic;
        const sorted = [...player.cards].sort((a, b) => 
            a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit)
        );
        return [sorted[0]];
    }

    static playAnyTwoCards(player, gameLogic) {
        const { currentLevel, mainSuit } = gameLogic;
        const sorted = [...player.cards].sort((a, b) => 
            a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit)
        );
        return sorted.slice(0, 2);
    }

    static playAnyCards(player, gameLogic, count) {
        const { currentLevel, mainSuit } = gameLogic;
        const sorted = [...player.cards].sort((a, b) => 
            a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit)
        );
        return sorted.slice(0, count);
    }

    static findPairsInCards(cards) {
        const pairs = [];
        const cardMap = new Map();
        cards.forEach(card => {
            const key = card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        cardMap.forEach((count, key) => {
            if (count >= 2) {
                const card = cards.find(c => c.id === key);
                pairs.push([card, card]);
            }
        });
        return pairs;
    }

    static findTractorsInCards(cards, currentLevel, mainSuit, minLength = 2) {
        const tractors = [];
        const pairs = this.findPairsInCards(cards);
        if (pairs.length < minLength) return tractors;
        const pairCards = pairs.map(p => p[0]);
        pairCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        for (let i = 0; i <= pairCards.length - minLength; i++) {
            let isTractor = true;
            const tractor = [];
            for (let j = 0; j < minLength; j++) {
                if (j > 0) {
                    const prevRank = pairCards[i + j - 1].getRankValue(currentLevel, mainSuit);
                    const currRank = pairCards[i + j].getRankValue(currentLevel, mainSuit);
                    if (currRank - prevRank !== 1) {
                        isTractor = false;
                        break;
                    }
                }
                tractor.push(pairCards[i + j], pairCards[i + j]);
            }
            if (isTractor) {
                tractors.push(tractor);
            }
        }
        return tractors;
    }

    static fishTrump(player, gameLogic) {
        const { currentLevel, mainSuit } = gameLogic;
        const trumpCards = player.cards.filter(c => c.isTrump(currentLevel, mainSuit));
        if (trumpCards.length > 0) {
            trumpCards.sort((a, b) => b.getRankValue(currentLevel, mainSuit) - a.getRankValue(currentLevel, mainSuit));
            return [trumpCards[0]];
        }
        return null;
    }

    static disruptThrow(player, gameLogic) {
        const { currentLevel, mainSuit } = gameLogic;
        const nonTrumpCards = player.cards.filter(c => !c.isTrump(currentLevel, mainSuit));
        const scoreCards = nonTrumpCards.filter(c => c.getScore() > 0);
        if (scoreCards.length > 0) {
            return [scoreCards[0]];
        }
        return null;
    }

    static selectSimpleFollow(player, gameLogic) {
        const { currentLevel, mainSuit, trick } = gameLogic;
        if (trick.length === 0) {
            const sorted = [...player.cards].sort((a, b) =>
                a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit)
            );
            return [sorted[0]];
        }
        const leadCards = trick[0].cards;
        const leadSuit = leadCards[0].isTrump(currentLevel, mainSuit) ? 'trump' : leadCards[0].suit;
        const numCards = leadCards.length;
        const suitCards = player.cards.filter(c => {
            if (leadSuit === 'trump') return c.isTrump(currentLevel, mainSuit);
            return c.suit === leadSuit && !c.isTrump(currentLevel, mainSuit);
        });
        suitCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        if (suitCards.length >= numCards) {
            return suitCards.slice(0, numCards);
        }
        if (suitCards.length > 0) {
            const remaining = numCards - suitCards.length;
            const otherCards = player.cards.filter(c => !suitCards.includes(c));
            otherCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
            return [...suitCards, ...otherCards.slice(0, remaining)];
        }
        const trumpCards = player.cards.filter(c => c.isTrump(currentLevel, mainSuit));
        trumpCards.sort((a, b) => a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit));
        if (trumpCards.length >= numCards) {
            return trumpCards.slice(0, numCards);
        }
        const allSorted = [...player.cards].sort((a, b) =>
            a.getRankValue(currentLevel, mainSuit) - b.getRankValue(currentLevel, mainSuit)
        );
        return allSorted.slice(0, numCards);
    }
}
