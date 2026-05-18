class AIPlayer extends Player {
    constructor(name, difficulty = GameConfig.DIFFICULTY.MEDIUM) {
        super(name, GameConfig.INITIAL_COINS, true);
        this.difficulty = difficulty;
        this.bluffChance = this.getBluffChance();
        this.foldThreshold = this.getFoldThreshold();
    }

    getBluffChance() {
        switch (this.difficulty) {
            case GameConfig.DIFFICULTY.EASY:
                return 0.1;
            case GameConfig.DIFFICULTY.MEDIUM:
                return 0.25;
            case GameConfig.DIFFICULTY.HARD:
                return 0.4;
            default:
                return 0.25;
        }
    }

    getFoldThreshold() {
        switch (this.difficulty) {
            case GameConfig.DIFFICULTY.EASY:
                return 0.3;
            case GameConfig.DIFFICULTY.MEDIUM:
                return 0.5;
            case GameConfig.DIFFICULTY.HARD:
                return 0.7;
            default:
                return 0.5;
        }
    }

    evaluateHandStrength() {
        if (this.cards.length < 5) {
            return 0.5;
        }

        const handResult = GameLogic.calculateHand(this.cards);
        const score = handResult.type.score;
        
        if (score === 10) return 1.0;
        if (score >= 7) return 0.8 + (score - 7) * 0.05;
        if (score >= 4) return 0.6 + (score - 4) * 0.05;
        if (score >= 1) return 0.4 + (score - 1) * 0.05;
        return 0.2;
    }

    makeDecision(currentBet, minRaise, potSize) {
        const handStrength = this.evaluateHandStrength();
        const adjustedStrength = this.adjustForBluff(handStrength);
        const betToCall = currentBet - this.currentBet;
        const potOdds = betToCall / (potSize + betToCall);

        if (adjustedStrength < this.foldThreshold * 0.5) {
            return { action: 'fold', amount: 0 };
        }

        if (adjustedStrength > 0.8) {
            const raiseAmount = this.calculateRaiseAmount(minRaise, adjustedStrength);
            if (raiseAmount > 0 && this.canRaise(currentBet, raiseAmount)) {
                return { action: 'raise', amount: raiseAmount };
            }
        }

        if (adjustedStrength > potOdds || this.shouldCall(betToCall)) {
            return { action: 'call', amount: betToCall };
        }

        return { action: 'fold', amount: 0 };
    }

    adjustForBluff(handStrength) {
        if (Math.random() < this.bluffChance) {
            return Math.min(1.0, handStrength + 0.3);
        }
        return handStrength;
    }

    shouldCall(betToCall) {
        if (betToCall <= 0) return true;
        if (betToCall < this.coins * 0.1) return true;
        
        const callThreshold = this.difficulty === GameConfig.DIFFICULTY.EASY ? 0.3 :
                              this.difficulty === GameConfig.DIFFICULTY.MEDIUM ? 0.5 : 0.7;
        return (betToCall / this.coins) < callThreshold;
    }

    calculateRaiseAmount(minRaise, handStrength) {
        const baseRaiseMultiplier = handStrength * 3;
        let raiseAmount = Math.floor(minRaise * baseRaiseMultiplier);
        
        if (this.difficulty === GameConfig.DIFFICULTY.HARD) {
            raiseAmount = Math.floor(raiseAmount * 1.5);
        }
        
        return Math.max(minRaise, Math.min(raiseAmount, this.coins * 0.5));
    }

    getActionDelay() {
        return 500 + Math.random() * 1000;
    }

    static createAIPlayers(count, difficulty) {
        const players = [];
        const aiNames = GameConfig.AI_NAMES.slice(0, count);
        
        while (aiNames.length < count) {
            aiNames.push(`AI${aiNames.length + 1}`);
        }
        
        for (let i = 0; i < count; i++) {
            players.push(new AIPlayer(aiNames[i], difficulty));
        }
        
        return players;
    }
}
