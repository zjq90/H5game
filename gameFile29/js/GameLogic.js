class GameLogic {
    constructor() {
        this.players = [];
        this.deck = null;
        this.bottomCards = [];
        this.currentLevel = 2;
        this.mainSuit = null;
        this.dealerId = 0;
        this.currentPlayer = 0;
        this.phase = 'dealing';
        this.trick = [];
        this.trickLeader = 0;
        this.scores = { declarer: 0, opponent: 0 };
        this.roundScores = { declarer: 0, opponent: 0 };
        this.levels = { declarer: 2, opponent: 2 };
        this.trumpRevealed = false;
        this.revealPlayer = null;
        this.playedCardsHistory = [];
    }

    initGame() {
        for (let i = 0; i < 4; i++) {
            this.players.push(new Player(i, i !== 0));
        }
        this.startRound();
    }

    startRound() {
        this.deck = new Deck();
        this.deck.shuffle();
        const { players, bottom } = this.deck.deal();
        this.players.forEach((player, index) => {
            player.setCards(players[index], this.currentLevel, this.mainSuit);
            player.tricksWon = [];
            player.playedCards = [];
        });
        this.bottomCards = bottom;
        this.phase = 'revealing';
        this.mainSuit = null;
        this.trumpRevealed = false;
        this.revealPlayer = null;
        this.trick = [];
        this.roundScores = { declarer: 0, opponent: 0 };
        this.checkAutoReveal();
    }

    checkAutoReveal() {
        for (let i = 0; i < 100; i++) {
            const player = this.players[i % 4];
            const revealCard = this.findRevealCard(player);
            if (revealCard) {
                this.revealTrump(player.id, revealCard);
                return;
            }
        }
        this.forceRevealTrump();
    }

    findRevealCard(player) {
        for (const card of player.cards) {
            if (card.rank == this.currentLevel && !card.isJoker) {
                return card;
            }
        }
        return null;
    }

    revealTrump(playerId, card) {
        if (this.trumpRevealed) return;
        this.mainSuit = card.suit;
        this.trumpRevealed = true;
        this.revealPlayer = playerId;
        this.dealerId = playerId;
        this.players[playerId].isDealer = true;
        this.reSortAllPlayersCards();
        this.phase = 'burying';
        this.giveBottomCards();
    }

    forceRevealTrump() {
        if (this.bottomCards.length > 0) {
            const firstCard = this.bottomCards[0];
            if (firstCard.isJoker) {
                this.mainSuit = 'no_trump';
            } else {
                this.mainSuit = firstCard.suit;
            }
        } else {
            this.mainSuit = GameConfig.SUITS[Math.floor(Math.random() * 4)];
        }
        this.trumpRevealed = true;
        this.dealerId = 0;
        this.players[0].isDealer = true;
        this.reSortAllPlayersCards();
        this.phase = 'burying';
        this.giveBottomCards();
    }

    giveBottomCards() {
        const dealer = this.players[this.dealerId];
        this.bottomCards.forEach(card => dealer.addCard(card));
        dealer.sortCards(this.currentLevel, this.mainSuit);
        if (dealer.isAI) {
            this.aiBuryCards();
        }
    }

    reSortAllPlayersCards() {
        this.players.forEach(player => {
            player.sortCards(this.currentLevel, this.mainSuit);
        });
    }

    buryCards(playerId, cards) {
        if (playerId !== this.dealerId || this.phase !== 'burying') return;
        const player = this.players[playerId];
        player.removeCards(cards);
        this.bottomCards = cards;
        this.phase = 'playing';
        this.trickLeader = this.dealerId;
        this.currentPlayer = this.dealerId;
        this.startTrick();
    }

    aiBuryCards() {
        const dealer = this.players[this.dealerId];
        const nonTrumpCards = dealer.cards.filter(c => !c.isTrump(this.currentLevel, this.mainSuit));
        nonTrumpCards.sort((a, b) => a.getRankValue(this.currentLevel, this.mainSuit) - b.getRankValue(this.currentLevel, this.mainSuit));
        const cardsToBury = nonTrumpCards.slice(0, 8);
        if (cardsToBury.length < 8) {
            const remaining = 8 - cardsToBury.length;
            const trumpCards = dealer.cards.filter(c => c.isTrump(this.currentLevel, this.mainSuit));
            trumpCards.sort((a, b) => a.getRankValue(this.currentLevel, this.mainSuit) - b.getRankValue(this.currentLevel, this.mainSuit));
            cardsToBury.push(...trumpCards.slice(0, remaining));
        }
        this.buryCards(this.dealerId, cardsToBury);
    }

    startTrick() {
        this.trick = [];
        this.currentPlayer = this.trickLeader;
    }

    playCards(playerId, cards) {
        if (playerId !== this.currentPlayer || this.phase !== 'playing') return false;
        const player = this.players[playerId];
        if (!this.validatePlay(playerId, cards)) return false;
        player.removeCards(cards);
        this.trick.push({ playerId, cards });
        this.playedCardsHistory.push(...cards);
        this.players.forEach(p => {
            if (p.isAI) {
                cards.forEach(c => p.updateMemory(c, this.currentLevel, this.mainSuit));
            }
        });
        if (this.trick.length === 4) {
            this.endTrick();
        } else {
            this.currentPlayer = (this.currentPlayer + 1) % 4;
        }
        return true;
    }

    validatePlay(playerId, cards) {
        const player = this.players[playerId];
        if (this.trick.length === 0) {
            if (cards.length === 0) return false;
            const pattern = CardPattern.detectPattern(cards, this.currentLevel, this.mainSuit);
            if (!pattern) return false;
            if (pattern.type === 'throw') {
                const otherPlayersCards = this.players.filter((p, i) => i !== playerId).map(p => p.cards);
                const validation = CardPattern.validateThrow(cards, otherPlayersCards, this.currentLevel, this.mainSuit);
                if (!validation.valid) return false;
            }
            return true;
        }
        const leadCards = this.trick[0].cards;
        const leadPattern = CardPattern.detectPattern(leadCards, this.currentLevel, this.mainSuit);
        if (cards.length !== leadCards.length) return false;
        const leadSuit = leadCards[0].isTrump(this.currentLevel, this.mainSuit) ? 'trump' : leadCards[0].suit;
        const suitCards = player.cards.filter(c => {
            if (leadSuit === 'trump') return c.isTrump(this.currentLevel, this.mainSuit);
            return c.suit === leadSuit && !c.isTrump(this.currentLevel, this.mainSuit);
        });
        const playSuitCards = cards.filter(c => {
            if (leadSuit === 'trump') return c.isTrump(this.currentLevel, this.mainSuit);
            return c.suit === leadSuit && !c.isTrump(this.currentLevel, this.mainSuit);
        });
        if (suitCards.length > 0) {
            if (playSuitCards.length === 0) return false;
            if (leadPattern.type === 'pair') {
                const hasPairInSuit = CardPattern.hasPairInCards(suitCards);
                if (hasPairInSuit) {
                    const playPairCount = this.countPairs(playSuitCards);
                    if (playPairCount < 1) return false;
                }
            }
            if (leadPattern.type === 'tractor') {
                const hasTractorInSuit = CardPattern.hasTractorInCards(suitCards, leadPattern.length, this.currentLevel, this.mainSuit);
                if (hasTractorInSuit) {
                    const playPattern = CardPattern.detectPattern(cards, this.currentLevel, this.mainSuit);
                    if (!playPattern || playPattern.type !== 'tractor' || playPattern.length !== leadPattern.length) return false;
                }
            }
            if (playSuitCards.length < cards.length && suitCards.length >= cards.length) return false;
            return true;
        }
        const hasTrump = player.cards.some(c => c.isTrump(this.currentLevel, this.mainSuit));
        const playTrumpCards = cards.filter(c => c.isTrump(this.currentLevel, this.mainSuit));
        if (hasTrump && playTrumpCards.length === 0 && suitCards.length === 0) return false;
        if (leadPattern.type === 'pair' && CardPattern.hasPairInCards(player.cards.filter(c => c.isTrump(this.currentLevel, this.mainSuit)))) {
            const playPairCount = this.countPairs(playTrumpCards);
            if (playPairCount < 1 && playTrumpCards.length >= 2) return false;
        }
        return true;
    }

    countPairs(cards) {
        const cardMap = new Map();
        cards.forEach(card => {
            const key = card.uniqueId || card.id;
            cardMap.set(key, (cardMap.get(key) || 0) + 1);
        });
        let pairCount = 0;
        cardMap.forEach(count => {
            if (count >= 2) pairCount++;
        });
        return pairCount;
    }

    endTrick() {
        const leadCards = this.trick[0].cards;
        const leadSuit = leadCards[0].isTrump(this.currentLevel, this.mainSuit) ? 'trump' : leadCards[0].suit;
        let winner = this.trick[0];
        for (let i = 1; i < 4; i++) {
            const play = this.trick[i];
            if (CardPattern.canBeat(winner.cards, play.cards, this.currentLevel, this.mainSuit, leadSuit)) {
                winner = play;
            }
        }
        const winnerPlayer = this.players[winner.playerId];
        winnerPlayer.tricksWon.push(this.trick);
        let trickScore = 0;
        this.trick.forEach(play => {
            play.cards.forEach(card => {
                trickScore += card.getScore();
            });
        });
        const team = winnerPlayer.team;
        this.roundScores[team] += trickScore;
        if (this.players[0].cards.length === 0) {
            this.endRound(winner.playerId);
        } else {
            this.trickLeader = winner.playerId;
            this.startTrick();
        }
    }

    endRound(lastTrickWinner) {
        this.phase = 'scoring';
        const dealerTeam = this.players[this.dealerId].team;
        const oppTeam = dealerTeam === 'declarer' ? 'opponent' : 'declarer';
        const dealerScore = this.roundScores[dealerTeam];
        const oppScore = this.roundScores[oppTeam];
        let levelChange = 0;
        let newDealer = this.dealerId;
        if (oppScore === 0) {
            levelChange = 3;
            newDealer = (this.dealerId + 2) % 4;
        } else if (oppScore < 40) {
            levelChange = 2;
            newDealer = (this.dealerId + 2) % 4;
        } else if (oppScore < 80) {
            levelChange = 1;
            newDealer = (this.dealerId + 2) % 4;
        } else if (oppScore < 120) {
            levelChange = 0;
            newDealer = (this.dealerId + 1) % 4;
        } else {
            levelChange = 1;
            newDealer = (this.dealerId + 1) % 4;
        }
        if (oppScore >= 120) {
            this.levels[oppTeam] = Math.min(14, this.levels[oppTeam] + levelChange);
        } else {
            this.levels[dealerTeam] = Math.min(14, this.levels[dealerTeam] + levelChange);
        }
        this.currentLevel = this.levels[dealerTeam];
        this.players.forEach(p => p.isDealer = false);
        this.dealerId = newDealer;
        this.players[newDealer].isDealer = true;
        if (this.levels.declarers >= 14 || this.levels.opponent >= 14) {
            this.phase = 'gameOver';
        }
    }

    getLevelString(level) {
        if (level <= 10) return level.toString();
        const faceCards = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
        return faceCards[level] || level.toString();
    }

    getCurrentDealerTeam() {
        return this.players[this.dealerId].team;
    }

    getRemainingScore() {
        const oppTeam = this.getCurrentDealerTeam() === 'declarer' ? 'opponent' : 'declarer';
        return 200 - this.roundScores[oppTeam];
    }
}
