class AIPlayer {
    constructor(playerIndex, difficulty = 'normal') {
        this.playerIndex = playerIndex;
        this.difficulty = difficulty;
        this.memory = {
            discardedTiles: [],
            playerDiscards: {},
            exposedTiles: new Set()
        };
        this.thinkingTime = this.getThinkingTime();
    }

    getThinkingTime() {
        const times = {
            easy: 2000,
            normal: 1500,
            hard: 800
        };
        return times[this.difficulty] || times.normal;
    }

    rememberDiscard(tile, playerIndex) {
        this.memory.discardedTiles.push({ tile, playerIndex });
        if (!this.memory.playerDiscards[playerIndex]) {
            this.memory.playerDiscards[playerIndex] = [];
        }
        this.memory.playerDiscards[playerIndex].push(tile);
    }

    rememberExposedTile(tile) {
        const key = `${tile.suit}-${tile.value}`;
        this.memory.exposedTiles.add(key);
    }

    async decideAction(gameState, possibleActions) {
        await this.delay(this.thinkingTime);

        if (possibleActions.length === 0) {
            return { action: 'pass' };
        }

        const huAction = possibleActions.find(a => a.action === 'hu');
        if (huAction) {
            return huAction;
        }

        const gangAction = possibleActions.find(a => a.action === 'gang');
        if (gangAction && this.shouldGang(gameState)) {
            return gangAction;
        }

        const pengAction = possibleActions.find(a => a.action === 'peng');
        if (pengAction && this.shouldPeng(gameState)) {
            return pengAction;
        }

        const chiAction = possibleActions.find(a => a.action === 'chi');
        if (chiAction && this.shouldChi(gameState)) {
            if (chiAction.combinations && chiAction.combinations.length > 0) {
                return { ...chiAction, selectedCombination: chiAction.combinations[0] };
            }
            return chiAction;
        }

        return { action: 'pass' };
    }

    shouldPeng(gameState) {
        const rates = { easy: 0.5, normal: 0.7, hard: 0.85 };
        return Math.random() < rates[this.difficulty];
    }

    shouldGang(gameState) {
        const rates = { easy: 0.4, normal: 0.6, hard: 0.8 };
        return Math.random() < rates[this.difficulty];
    }

    shouldChi(gameState) {
        const rates = { easy: 0.4, normal: 0.6, hard: 0.75 };
        return Math.random() < rates[this.difficulty];
    }

    async chooseDiscardTile(gameState) {
        await this.delay(this.thinkingTime / 2);

        const hand = gameState.players[this.playerIndex];
        const tiles = hand.tiles;

        if (tiles.length === 0) return null;

        let selectedTile = null;

        switch (this.difficulty) {
            case 'easy':
                selectedTile = this.randomDiscard(tiles);
                break;
            case 'hard':
                selectedTile = this.smartDiscard(tiles, hand, gameState);
                break;
            case 'normal':
            default:
                selectedTile = this.basicStrategyDiscard(tiles, hand);
                break;
        }

        return selectedTile || tiles[0];
    }

    randomDiscard(tiles) {
        return tiles[Math.floor(Math.random() * tiles.length)];
    }

    basicStrategyDiscard(tiles, hand) {
        const scoredTiles = tiles.map(tile => {
            let score = 0;

            if (tile.isHonor()) {
                const matches = tiles.filter(t => t.equals(tile)).length;
                if (matches === 1) {
                    score += 100;
                } else {
                    score += 30;
                }
            }

            if (tile.isTerminal()) {
                const matches = tiles.filter(t => t.equals(tile)).length;
                if (matches === 1) {
                    score += 80;
                }
            }

            const neighbors = this.countNeighbors(tile, tiles);
            score -= neighbors * 20;

            const matches = tiles.filter(t => t.equals(tile)).length;
            if (matches >= 2) {
                score -= 50;
            }

            return { tile, score };
        });

        scoredTiles.sort((a, b) => b.score - a.score);
        return scoredTiles[0].tile;
    }

    smartDiscard(tiles, hand, gameState) {
        const scoredTiles = tiles.map(tile => {
            let score = 0;

            if (tile.isHonor()) {
                const matches = tiles.filter(t => t.equals(tile)).length;
                if (matches === 1) {
                    score += 100;
                } else {
                    score += 30;
                }
            }

            if (tile.isTerminal()) {
                const matches = tiles.filter(t => t.equals(tile)).length;
                if (matches === 1) {
                    score += 80;
                }
            }

            const neighbors = this.countNeighbors(tile, tiles);
            score -= neighbors * 25;

            const matches = tiles.filter(t => t.equals(tile)).length;
            if (matches >= 2) {
                score -= 60;
            }

            const remainingTiles = this.countRemainingTiles(tile, gameState);
            score += remainingTiles * 5;

            const dangerScore = this.calculateDangerScore(tile, gameState);
            score += dangerScore;

            return { tile, score };
        });

        scoredTiles.sort((a, b) => b.score - a.score);
        return scoredTiles[0].tile;
    }

    countNeighbors(tile, tiles) {
        if (tile.isHonor()) return 0;

        let count = 0;
        for (const other of tiles) {
            if (other.suit === tile.suit && Math.abs(other.value - tile.value) <= 2) {
                count++;
            }
        }
        return count - 1;
    }

    countRemainingTiles(tile, gameState) {
        let remaining = 4;

        const key = `${tile.suit}-${tile.value}`;
        if (this.memory.exposedTiles.has(key)) {
            remaining -= 3;
        }

        for (const discard of this.memory.discardedTiles) {
            if (discard.tile.equals(tile)) {
                remaining--;
            }
        }

        return Math.max(0, remaining);
    }

    calculateDangerScore(tile, gameState) {
        return 0;
    }

    suggestBestDiscard(hand, gameState) {
        const tiles = hand.tiles;
        const results = [];

        for (const tile of tiles) {
            const testHand = hand.clone();
            testHand.removeTile(tile);
            
            const huPotential = this.evaluateHuPotential(testHand);
            const tileSafety = this.evaluateTileSafety(tile, gameState);
            
            results.push({
                tile,
                score: huPotential * 0.7 + tileSafety * 0.3,
                huPotential,
                tileSafety
            });
        }

        results.sort((a, b) => b.score - a.score);
        return results;
    }

    evaluateHuPotential(hand) {
        let score = 0;
        const tiles = hand.tiles;

        const groups = {};
        for (const tile of tiles) {
            const key = `${tile.suit}-${tile.value}`;
            groups[key] = (groups[key] || 0) + 1;
        }

        const pairCount = Object.values(groups).filter(c => c >= 2).length;
        score += pairCount * 20;

        const tripletCount = Object.values(groups).filter(c => c >= 3).length;
        score += tripletCount * 30;

        for (const tile of tiles) {
            if (!tile.isHonor()) {
                const sequenceScore = this.evaluateSequencePotential(tile, tiles);
                score += sequenceScore;
            }
        }

        return score;
    }

    evaluateSequencePotential(tile, tiles) {
        let score = 0;
        const suitTiles = tiles.filter(t => t.suit === tile.suit);

        for (let start = Math.max(1, tile.value - 2); start <= Math.min(7, tile.value); start++) {
            const hasStart = suitTiles.some(t => t.value === start);
            const hasMiddle = suitTiles.some(t => t.value === start + 1);
            const hasEnd = suitTiles.some(t => t.value === start + 2);

            const count = [hasStart, hasMiddle, hasEnd].filter(Boolean).length;
            if (count === 2) score += 15;
            else if (count === 3) score += 25;
        }

        return score;
    }

    evaluateTileSafety(tile, gameState) {
        let safety = 50;

        for (const discard of this.memory.discardedTiles) {
            if (discard.tile.equals(tile)) {
                safety += 20;
            }
        }

        if (tile.isHonor()) {
            safety += 10;
        }

        return Math.min(100, safety);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

class SuggestionEngine {
    static getBestDiscard(hand, gameState) {
        const ai = new AIPlayer(0, 'hard');
        const suggestions = ai.suggestBestDiscard(hand, gameState);
        return suggestions;
    }

    static explainSuggestion(tile, hand, gameState) {
        const ai = new AIPlayer(0, 'hard');
        const huPotential = ai.evaluateHuPotential(hand);
        const safety = ai.evaluateTileSafety(tile, gameState);

        let explanation = `建议打出 ${tile.getCharacter()}，原因：\n`;
        
        if (tile.isHonor() && hand.findMatchingTiles(tile).length === 1) {
            explanation += "- 这张孤张字牌对胡牌帮助较小\n";
        }
        
        explanation += `- 胡牌潜力评分: ${Math.round(huPotential)}\n`;
        explanation += `- 安全系数: ${Math.round(safety)}%\n`;

        return explanation;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AIPlayer, SuggestionEngine };
}