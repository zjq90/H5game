class GameLogic {
    static calculateHand(cards) {
        if (cards.length !== 5) {
            return {
                type: GameConfig.HAND_TYPES.NO_NIU,
                niuCards: [],
                remainingCards: [],
                maxCard: Helpers.getMaxCard(cards)
            };
        }

        const result = this.findNiuCombination(cards);
        
        if (result) {
            const remainingSum = result.remaining.reduce((sum, card) => sum + card.value, 0);
            const niuValue = remainingSum % 10;
            
            if (niuValue === 0) {
                return {
                    type: GameConfig.HAND_TYPES.NIU_NIU,
                    niuCards: result.niuCards,
                    remainingCards: result.remaining,
                    maxCard: Helpers.getMaxCard(cards),
                    niuValue: 10
                };
            } else {
                return {
                    type: GameConfig.HAND_TYPES[`NIU_${niuValue}`],
                    niuCards: result.niuCards,
                    remainingCards: result.remaining,
                    maxCard: Helpers.getMaxCard(cards),
                    niuValue: niuValue
                };
            }
        }

        return {
            type: GameConfig.HAND_TYPES.NO_NIU,
            niuCards: [],
            remainingCards: cards,
            maxCard: Helpers.getMaxCard(cards),
            niuValue: 0
        };
    }

    static findNiuCombination(cards) {
        const combinations = this.getCombinations(cards, 3);
        
        for (const combo of combinations) {
            const sum = combo.reduce((total, card) => total + card.value, 0);
            if (sum % 10 === 0) {
                const remaining = cards.filter(card => !combo.includes(card));
                return {
                    niuCards: combo,
                    remaining: remaining
                };
            }
        }
        
        return null;
    }

    static getCombinations(array, size) {
        const result = [];
        
        function combine(start, current) {
            if (current.length === size) {
                result.push([...current]);
                return;
            }
            
            for (let i = start; i < array.length; i++) {
                current.push(array[i]);
                combine(i + 1, current);
                current.pop();
            }
        }
        
        combine(0, []);
        return result;
    }

    static compareHands(hand1, hand2) {
        if (hand1.type.score !== hand2.type.score) {
            return hand1.type.score - hand2.type.score;
        }
        
        return Helpers.compareCards(hand1.maxCard, hand2.maxCard);
    }

    static determineWinners(players) {
        const activePlayers = players.filter(p => !p.folded && p.cards.length === 5);
        if (activePlayers.length === 0) return [];
        
        const playerHands = activePlayers.map(player => ({
            player: player,
            hand: this.calculateHand(player.cards)
        }));
        
        playerHands.sort((a, b) => this.compareHands(b.hand, a.hand));
        
        const winners = [];
        const bestHand = playerHands[0].hand;
        
        for (const ph of playerHands) {
            if (this.compareHands(ph.hand, bestHand) === 0) {
                winners.push(ph);
            } else {
                break;
            }
        }
        
        return winners;
    }

    static calculatePayout(players, winners) {
        const totalBet = players.reduce((sum, p) => sum + p.currentBet, 0);
        const payoutPerWinner = Math.floor(totalBet / winners.length);
        
        return {
            totalBet: totalBet,
            payoutPerWinner: payoutPerWinner,
            winnerCount: winners.length
        };
    }

    static getHandTypeName(hand) {
        return hand.type.name;
    }

    static isNiuNiu(hand) {
        return hand.type.score === 10;
    }

    static hasNiu(hand) {
        return hand.type.score > 0;
    }

    static getWinningMultiplier(hand) {
        const score = hand.type.score;
        if (score === 10) return 3;
        if (score >= 7) return 2;
        if (score >= 1) return 1;
        return 1;
    }
}