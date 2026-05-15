class GameRules {
    static get RULE_TYPES() {
        return {
            SICHUAN: 'sichuan',
            GUANGDONG: 'guangdong',
            GUOBIAO: 'guobiao',
            TWO_PLAYER: 'two-player'
        };
    }

    constructor(ruleType = 'sichuan') {
        this.ruleType = ruleType;
        this.config = this.getConfig();
    }

    getConfig() {
        const configs = {
            [GameRules.RULE_TYPES.SICHUAN]: {
                name: '四川麻将',
                playerCount: 4,
                mustChow: false,
                mustPeng: false,
                mustKong: true,
                allowSevenPairs: true,
                xueZhanDaoDi: true,
                guaFengXiaYu: true,
                huaPai: false,
                menQing: true,
                tianHu: true,
                diHu: true,
                gangShangKaiHua: true,
                haiDiLaoYue: true,
                qiangGang: true
            },
            [GameRules.RULE_TYPES.GUANGDONG]: {
                name: '广东麻将',
                playerCount: 4,
                mustChow: false,
                mustPeng: false,
                mustKong: false,
                allowSevenPairs: true,
                xueZhanDaoDi: false,
                guaFengXiaYu: false,
                huaPai: true,
                menQing: true,
                tianHu: true,
                diHu: true,
                gangShangKaiHua: true,
                haiDiLaoYue: true,
                qiangGang: true,
                pingHu: true,
                jiHu: true
            },
            [GameRules.RULE_TYPES.GUOBIAO]: {
                name: '国标麻将',
                playerCount: 4,
                mustChow: false,
                mustPeng: false,
                mustKong: false,
                allowSevenPairs: true,
                xueZhanDaoDi: false,
                guaFengXiaYu: false,
                huaPai: true,
                menQing: true,
                tianHu: true,
                diHu: true,
                gangShangKaiHua: true,
                haiDiLaoYue: true,
                qiangGang: true,
                minimumFan: 8
            },
            [GameRules.RULE_TYPES.TWO_PLAYER]: {
                name: '二人对战',
                playerCount: 2,
                mustChow: false,
                mustPeng: false,
                mustKong: false,
                allowSevenPairs: true,
                xueZhanDaoDi: false,
                guaFengXiaYu: false,
                huaPai: false,
                menQing: true,
                tianHu: true,
                diHu: true,
                gangShangKaiHua: true,
                haiDiLaoYue: true,
                qiangGang: true
            }
        };
        return configs[this.ruleType] || configs[GameRules.RULE_TYPES.SICHUAN];
    }

    getPlayerCount() {
        return this.config.playerCount;
    }

    allowChi() {
        return this.ruleType !== GameRules.RULE_TYPES.SICHUAN;
    }

    allowPeng() {
        return true;
    }

    allowKong() {
        return true;
    }

    allowHuOtherPlayer() {
        return true;
    }

    checkValidHu(huResult) {
        if (!huResult || !huResult.hu) return false;
        
        if (this.ruleType === GameRules.RULE_TYPES.GUOBIAO) {
            return huResult.fan >= this.config.minimumFan;
        }
        
        return true;
    }

    calculateScore(huResult, baseScore = 1) {
        if (!huResult) return 0;
        
        let score = baseScore;
        
        if (huResult.isSelfDraw) {
            score *= 2;
        }

        if (huResult.isGangShangKaiHua) {
            score *= 2;
        }

        if (huResult.isHaiDiLaoYue) {
            score *= 2;
        }

        score *= Math.pow(2, huResult.fan);

        return score;
    }

    getWindName(position) {
        const winds = ['东', '南', '西', '北'];
        return winds[position % 4];
    }

    isDealer(position) {
        return position === 0;
    }
}

class GameState {
    constructor(ruleType = 'sichuan', difficulty = 'normal') {
        this.rules = new GameRules(ruleType);
        this.difficulty = difficulty;
        this.players = [];
        this.deck = [];
        this.discardPile = [];
        this.currentPlayerIndex = 0;
        this.dealerIndex = 0;
        this.roundNumber = 1;
        this.lastDiscardedTile = null;
        this.waitingForAction = false;
        this.waitingPlayerIndex = -1;
        this.gamePhase = 'ready';
        this.isFirstRound = true;
        this.kongStack = 0;
        this.winnerIndex = -1;
        this.huResult = null;
    }

    initGame() {
        this.deck = MahjongTile.createFullDeck();
        MahjongTile.shuffle(this.deck);
        
        const playerCount = this.rules.getPlayerCount();
        this.players = [];
        
        for (let i = 0; i < playerCount; i++) {
            const hand = new MahjongHand();
            hand.isDealer = i === this.dealerIndex;
            hand.position = i;
            hand.playerName = this.rules.getWindName(i) + '家';
            hand.isAI = i !== 0;
            
            for (let j = 0; j < 13; j++) {
                hand.addTile(this.deck.pop());
            }
            
            this.players.push(hand);
        }

        this.players[0].isDealer = true;
        this.players[0].addTile(this.deck.pop());
        
        this.currentPlayerIndex = 0;
        this.gamePhase = 'playing';
        this.discardPile = [];
        this.lastDiscardedTile = null;
    }

    drawTile(playerIndex) {
        if (this.deck.length === 0) {
            return null;
        }
        const tile = this.deck.pop();
        this.players[playerIndex].addTile(tile);
        return tile;
    }

    discardTile(playerIndex, tile) {
        const removed = this.players[playerIndex].removeTile(tile);
        if (removed) {
            this.discardPile.push({ tile, playerIndex });
            this.lastDiscardedTile = tile;
            return true;
        }
        return false;
    }

    checkAllHuOptions(discardingPlayerIndex) {
        const tile = this.lastDiscardedTile;
        if (!tile) return [];

        const options = [];
        const playerCount = this.players.length;

        for (let i = 0; i < playerCount; i++) {
            if (i === discardingPlayerIndex) continue;

            const player = this.players[i];
            const huResult = HuChecker.checkHu(player, tile, false);
            
            if (huResult && this.rules.checkValidHu(huResult)) {
                options.push({
                    playerIndex: i,
                    action: 'hu',
                    result: huResult,
                    priority: 3
                });
            }
        }

        return options.sort((a, b) => b.priority - a.priority);
    }

    checkPlayerActions(playerIndex, tile) {
        const actions = [];
        const player = this.players[playerIndex];

        const huResult = HuChecker.checkHu(player, tile, false);
        if (huResult && this.rules.checkValidHu(huResult)) {
            actions.push({ action: 'hu', result: huResult, priority: 3 });
        }

        if (player.canGang(tile)) {
            actions.push({ action: 'gang', priority: 2 });
        }

        if (player.canPeng(tile)) {
            actions.push({ action: 'peng', priority: 1 });
        }

        if (this.rules.allowChi() && player.canChi(tile).length > 0) {
            actions.push({ action: 'chi', combinations: player.canChi(tile), priority: 0 });
        }

        return actions.sort((a, b) => b.priority - a.priority);
    }

    performPeng(playerIndex, tile) {
        const player = this.players[playerIndex];
        const tiles = player.findMatchingTiles(tile).slice(0, 2);
        
        tiles.forEach(t => player.removeTile(t));
        player.exposedSets.push({
            type: 'peng',
            tiles: [...tiles, tile.clone()],
            fromPlayer: this.currentPlayerIndex
        });

        this.lastDiscardedTile = null;
        this.currentPlayerIndex = playerIndex;
        return true;
    }

    performGang(playerIndex, tile, isConcealed = false) {
        const player = this.players[playerIndex];
        
        if (isConcealed) {
            const tiles = player.findMatchingTiles(tile);
            tiles.forEach(t => player.removeTile(t));
            player.concealedKongs.push({
                type: 'concealed_gang',
                tiles
            });
        } else {
            const tiles = player.findMatchingTiles(tile).slice(0, 3);
            tiles.forEach(t => player.removeTile(t));
            player.exposedSets.push({
                type: 'gang',
                tiles: [...tiles, tile.clone()],
                fromPlayer: this.currentPlayerIndex
            });
        }

        this.lastDiscardedTile = null;
        this.kongStack++;
        this.currentPlayerIndex = playerIndex;
        return true;
    }

    performChi(playerIndex, tile, combination) {
        const player = this.players[playerIndex];
        
        combination.forEach(t => player.removeTile(t));
        player.exposedSets.push({
            type: 'chi',
            tiles: [...combination, tile.clone()],
            fromPlayer: this.currentPlayerIndex
        });

        this.lastDiscardedTile = null;
        this.currentPlayerIndex = playerIndex;
        return true;
    }

    performHu(playerIndex, huResult, isSelfDraw = false) {
        this.winnerIndex = playerIndex;
        this.huResult = huResult;
        this.gamePhase = 'hu';
        
        if (isSelfDraw) {
            huResult.isSelfDraw = true;
        }
        
        if (this.deck.length === 0) {
            huResult.isHaiDiLaoYue = true;
        }
        
        return true;
    }

    nextPlayer() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        return this.currentPlayerIndex;
    }

    getTilesLeft() {
        return this.deck.length;
    }

    isGameOver() {
        return this.gamePhase === 'hu' || this.deck.length === 0;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameRules, GameState };
}