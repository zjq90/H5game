class MahjongTileRenderer {
    constructor(scene) {
        this.scene = scene;
        this.tileWidth = 50;
        this.tileHeight = 70;
    }

    createTileSprite(x, y, tile, isHidden = false, scale = 1) {
        const container = this.scene.add.container(x, y);
        container.setSize(this.tileWidth * scale, this.tileHeight * scale);
        container.setInteractive();

        const bg = this.scene.add.rectangle(
            0, 0,
            this.tileWidth * scale,
            this.tileHeight * scale,
            0xFFFFF0
        );
        bg.setStrokeStyle(2, 0x8B4513);

        container.add(bg);

        if (!isHidden) {
            const text = this.scene.add.text(0, 0, tile.getCharacter(), {
                font: `${Math.floor(18 * scale)}px Arial`,
                fill: this.getTileColor(tile),
                align: 'center'
            });
            text.setOrigin(0.5);
            container.add(text);

            const suitText = this.scene.add.text(0, 25 * scale, this.getSuitSymbol(tile), {
                font: `${Math.floor(12 * scale)}px Arial`,
                fill: this.getTileColor(tile),
                align: 'center'
            });
            suitText.setOrigin(0.5);
            container.add(suitText);
        } else {
            const pattern = this.scene.add.rectangle(
                0, 0,
                (this.tileWidth - 10) * scale,
                (this.tileHeight - 10) * scale,
                0x2E8B57
            );
            pattern.setStrokeStyle(2, 0x006400);
            container.add(pattern);

            const centerText = this.scene.add.text(0, 0, '🀄', {
                font: `${Math.floor(24 * scale)}px Arial`,
                align: 'center'
            });
            centerText.setOrigin(0.5);
            container.add(centerText);
        }

        container.tileData = tile;
        return container;
    }

    getTileColor(tile) {
        if (tile.suit === MahjongTile.SUITS.WAN) {
            return '#8B0000';
        } else if (tile.suit === MahjongTile.SUITS.TIAO) {
            return '#006400';
        } else if (tile.suit === MahjongTile.SUITS.TONG) {
            return '#00008B';
        } else if (tile.suit === MahjongTile.SUITS.JIAN) {
            if (tile.value === 1) return '#FF0000';
            if (tile.value === 2) return '#00FF00';
            return '#FFFFFF';
        }
        return '#000000';
    }

    getSuitSymbol(tile) {
        const symbols = {
            [MahjongTile.SUITS.WAN]: '万',
            [MahjongTile.SUITS.TIAO]: '条',
            [MahjongTile.SUITS.TONG]: '筒',
            [MahjongTile.SUITS.FENG]: '风',
            [MahjongTile.SUITS.JIAN]: '箭'
        };
        return symbols[tile.suit] || '';
    }
}

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.tileRenderer = null;
        this.playerHands = [];
        this.discardPileSprites = [];
        this.exposedSetsSprites = [];
        this.selectedTile = null;
        this.gameState = null;
        this.aiPlayers = [];
        this.isPlayerTurn = false;
        this.waitingForAction = false;
    }

    preload() {
        this.load.image('table_bg', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23228B22"/></svg>');
    }

    create() {
        console.log('🎲 GameScene: create');
        this.cameras.main.setBackgroundColor(0x1a5f1a);
        
        this.tileRenderer = new MahjongTileRenderer(this);
        
        this.createTable();
        this.createPlayerAreas();
        
        this.events.on('playerDiscard', this.handlePlayerDiscard, this);
        this.events.on('actionSelected', this.handleActionSelected, this);
        
        console.log('🎲 GameScene: 初始化完成，检查游戏配置');
        
        if (window.gameConfig) {
            console.log('🎲 找到游戏配置，开始游戏');
            this.startGame(window.gameConfig);
        } else {
            console.warn('⚠️ 未找到游戏配置，等待...');
            const checkInterval = setInterval(() => {
                if (window.gameConfig) {
                    clearInterval(checkInterval);
                    this.startGame(window.gameConfig);
                }
            }, 100);
        }
    }

    createTable() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        const table = this.add.rectangle(
            centerX, centerY,
            this.cameras.main.width * 0.85,
            this.cameras.main.height * 0.65,
            0x2E8B57
        );
        table.setStrokeStyle(8, 0x8B4513);

        const frame = this.add.rectangle(
            centerX, centerY,
            this.cameras.main.width * 0.88,
            this.cameras.main.height * 0.68
        );
        frame.setStrokeStyle(4, 0x654321);
    }

    createPlayerAreas() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        this.playerAreas = {
            0: { x: centerX, y: this.cameras.main.height - 60, name: '你', rotation: 0 },
            1: { x: 80, y: centerY, name: '南家', rotation: -Math.PI / 2 },
            2: { x: centerX, y: 60, name: '北家', rotation: Math.PI },
            3: { x: this.cameras.main.width - 80, y: centerY, name: '东家', rotation: Math.PI / 2 }
        };

        this.discardAreas = {
            0: { x: centerX, y: centerY + 100, cols: 8 },
            1: { x: centerX - 150, y: centerY, cols: 6 },
            2: { x: centerX, y: centerY - 100, cols: 8 },
            3: { x: centerX + 150, y: centerY, cols: 6 }
        };
    }

    updatePlayerAreasForTwoPlayer() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        
        this.playerAreas = {
            0: { x: centerX, y: this.cameras.main.height - 60, name: '你', rotation: 0 },
            1: { x: centerX, y: 60, name: '对家', rotation: Math.PI }
        };

        this.discardAreas = {
            0: { x: centerX, y: centerY + 80, cols: 10 },
            1: { x: centerX, y: centerY - 80, cols: 10 }
        };
    }

    startGame(data) {
        console.log('🎲 GameScene: startGame', data);
        try {
            const { ruleType, difficulty } = data;
            this.ruleType = ruleType;
            this.difficulty = difficulty;
            
            if (ruleType === 'two-player') {
                console.log('🎲 二人对战模式，更新玩家区域');
                this.updatePlayerAreasForTwoPlayer();
            }
            
            this.gameState = new GameState(ruleType, difficulty);
            this.gameState.initGame();

            console.log('🎲 游戏状态初始化完成，玩家数量:', this.gameState.players.length);

            this.aiPlayers = [];
            for (let i = 1; i < this.gameState.players.length; i++) {
                this.aiPlayers.push(new AIPlayer(i, difficulty));
            }
            console.log('🎲 AI 玩家初始化完成，数量:', this.aiPlayers.length);

            try {
                audioManager.playShuffle();
            } catch (e) {
                console.warn('🔊 音效播放失败:', e);
            }

            this.renderAll();
            this.startTurn();
            
            console.log('✅ 游戏开始成功！');
        } catch (error) {
            console.error('❌ 游戏启动失败:', error);
        }
    }

    renderAll() {
        this.clearSprites();
        this.renderPlayerHands();
        this.renderDiscardPiles();
        this.renderExposedSets();
    }

    clearSprites() {
        if (this.playerHands) {
            this.playerHands.forEach(hand => {
                if (hand.sprites) hand.sprites.forEach(s => s.destroy());
            });
        }
        this.discardPileSprites.forEach(sprite => sprite.destroy());
        this.discardPileSprites = [];
        this.exposedSetsSprites.forEach(sprite => sprite.destroy());
        this.exposedSetsSprites = [];
        this.playerHands = [];
        this.selectedTile = null;
    }

    renderPlayerHands() {
        const centerX = this.cameras.main.width / 2;

        this.gameState.players.forEach((player, playerIndex) => {
            const handSprites = [];
            const tiles = player.tiles;
            const area = this.playerAreas[playerIndex];
            
            if (!area) {
                console.warn(`⚠️ 玩家 ${playerIndex} 没有区域配置`);
                return;
            }
            
            const isPlayer = playerIndex === 0;
            const scale = isPlayer ? 0.9 : 0.6;
            const spacing = (isPlayer ? 45 : 32) * scale;
            const totalWidth = (tiles.length - 1) * spacing;

            tiles.forEach((tile, tileIndex) => {
                const x = area.x - totalWidth / 2 + tileIndex * spacing;
                const y = area.y;

                try {
                    const sprite = this.tileRenderer.createTileSprite(
                        x, y, tile, !isPlayer, scale
                    );

                    if (isPlayer) {
                        sprite.setInteractive();
                        sprite.on('pointerdown', () => this.onTileClick(sprite, tile, tileIndex));
                    }

                    handSprites.push(sprite);
                } catch (e) {
                    console.error(`❌ 创建牌 sprite 失败`, e);
                }
            });

            this.playerHands.push({ sprites: handSprites });
        });
    }

    renderDiscardPiles() {
        this.gameState.discardPile.forEach((discard, index) => {
            const { tile, playerIndex } = discard;
            const area = this.discardAreas[playerIndex];
            const col = index % area.cols;
            const row = Math.floor(index / area.cols);

            const x = area.x + col * 35 - area.cols * 17;
            const y = area.y + row * 45;

            const sprite = this.tileRenderer.createTileSprite(x, y, tile, false, 0.5);
            this.discardPileSprites.push(sprite);
        });

        if (this.gameState.lastDiscardedTile && this.discardPileSprites.length > 0) {
            const lastSprite = this.discardPileSprites[this.discardPileSprites.length - 1];
            lastSprite.list[0].setStrokeStyle(6, 0xFF0000);
            lastSprite.list[0].setFillStyle(0xFFFFE0);
            lastSprite.setScale(0.6);
            
            this.tweens.add({
                targets: lastSprite,
                scale: 0.55,
                duration: 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    renderExposedSets() {
        this.gameState.players.forEach((player, playerIndex) => {
            const area = this.playerAreas[playerIndex];
            const offsetY = playerIndex === 0 ? -100 : (playerIndex === 2 ? 50 : 0);
            const offsetX = playerIndex === 1 ? 80 : (playerIndex === 3 ? -80 : 0);

            player.exposedSets.forEach((set, setIndex) => {
                set.tiles.forEach((tile, tileIndex) => {
                    const x = area.x + offsetX + tileIndex * 35 - 50;
                    const y = area.y + offsetY + setIndex * 45;
                    const sprite = this.tileRenderer.createTileSprite(x, y, tile, false, 0.5);
                    this.exposedSetsSprites.push(sprite);
                });
            });
        });
    }

    onTileClick(sprite, tile, tileIndex) {
        console.log('🖱️ 点击了牌:', tile.getCharacter(), {
            isPlayerTurn: this.isPlayerTurn,
            waitingForAction: this.waitingForAction
        });

        if (!this.isPlayerTurn) {
            console.log('⏳ 不是玩家回合，忽略点击');
            return;
        }
        if (this.waitingForAction) {
            console.log('⏳ 等待操作选择，忽略点击');
            return;
        }

        if (this.selectedTile && this.selectedTile.list) {
            this.selectedTile.list[0].setFillStyle(0xFFFFF0);
        }

        if (this.selectedTile === sprite) {
            console.log('🎴 第二次点击，出牌:', tile.getCharacter());
            this.selectedTile = null;
            this.discardTile(tile, tileIndex);
        } else {
            console.log('🎯 第一次点击，选中:', tile.getCharacter());
            this.selectedTile = sprite;
            if (sprite.list) {
                sprite.list[0].setFillStyle(0xFFE4B5);
            } else {
                console.warn('⚠️ sprite.list 不存在');
            }
        }
    }

    discardTile(tile, tileIndex) {
        console.log('🗑️ 出牌:', tile.getCharacter());
        const player = this.gameState.players[0];
        this.gameState.discardTile(0, tile);

        this.isPlayerTurn = false;
        this.selectedTile = null;
        audioManager.playDiscard();

        document.dispatchEvent(new CustomEvent('updateUI', { detail: { playerIndex: 0, tile } }));

        this.checkForActions(0);
    }

    handlePlayerDiscard(tile) {
        if (!this.isPlayerTurn || this.waitingForAction) return;
        this.discardTile(tile);
    }

    async checkForActions(discardingPlayerIndex) {
        console.log('🔍 检查是否有吃碰杠操作，出牌玩家:', discardingPlayerIndex);
        const tile = this.gameState.lastDiscardedTile;
        const actionsByPlayer = [];

        for (let i = 0; i < this.gameState.players.length; i++) {
            if (i === discardingPlayerIndex) continue;

            const actions = this.gameState.checkPlayerActions(i, tile);
            if (actions.length > 0) {
                actionsByPlayer.push({ playerIndex: i, actions });
                console.log(`👤 玩家 ${i} 可以操作:`, actions.map(a => a.action));
            }
        }

        if (actionsByPlayer.length === 0) {
            console.log('➡️ 没有玩家可以操作，下一个玩家回合');
            this.nextPlayerTurn();
            return;
        }

        const highestPriorityAction = actionsByPlayer.reduce((highest, current) => {
            const currentHighest = current.actions.sort((a, b) => b.priority - a.priority)[0];
            const highestHighest = highest.actions.sort((a, b) => b.priority - a.priority)[0];
            return currentHighest.priority > highestHighest.priority ? current : highest;
        });

        const playerIndex = highestPriorityAction.playerIndex;
        const actions = highestPriorityAction.actions;
        console.log(`🎯 优先级最高的操作玩家: ${playerIndex}`);

        if (playerIndex === 0) {
            this.waitingForAction = true;
            this.isPlayerTurn = false;
            console.log('⏸️ 显示玩家操作按钮，等待选择');
            document.dispatchEvent(new CustomEvent('showActions', { detail: { actions } }));
        } else {
            const aiPlayer = this.aiPlayers.find(ai => ai.playerIndex === playerIndex);
            if (aiPlayer) {
                console.log(`🤖 AI 玩家 ${playerIndex} 正在决策...`);
                const action = await aiPlayer.decideAction(this.gameState, actions);
                console.log(`🤖 AI 选择了:`, action.action);
                await this.executeAction(playerIndex, action, tile);
            } else {
                console.log('➡️ AI 玩家不存在，下一个玩家回合');
                this.nextPlayerTurn();
            }
        }
    }

    handleActionSelected(data) {
        const { action, tile } = data;
        this.waitingForAction = false;
        this.executeAction(0, action, tile);
    }

    debugState() {
        console.log('🔍 游戏状态:', {
            isPlayerTurn: this.isPlayerTurn,
            waitingForAction: this.waitingForAction,
            currentPlayerIndex: this.gameState?.currentPlayerIndex,
            selectedTile: this.selectedTile ? '已选择' : '未选择',
            playerHandsCount: this.playerHands?.length
        });
    }

    async executeAction(playerIndex, action, tile) {
        console.log(`⚡ 执行操作: ${action.action}, 玩家: ${playerIndex}`);
        
        this.waitingForAction = false;

        if (action.action === 'hu') {
            this.gameState.performHu(playerIndex, action.result, false);
            audioManager.playHu();
            document.dispatchEvent(new CustomEvent('gameHu', { detail: {
                winnerIndex: playerIndex,
                result: action.result
            } }));
            return;
        }

        if (action.action === 'gang') {
            if (!this.validateGang(playerIndex, tile)) {
                console.log('⚠️ 无法执行杠操作');
                this.nextPlayerTurn();
                return;
            }
            this.gameState.performGang(playerIndex, tile);
            audioManager.playGang();
        } else if (action.action === 'peng') {
            if (!this.validatePeng(playerIndex, tile)) {
                console.log('⚠️ 无法执行碰操作');
                this.nextPlayerTurn();
                return;
            }
            this.gameState.performPeng(playerIndex, tile);
            audioManager.playPeng();
        } else if (action.action === 'chi') {
            if (!this.validateChi(playerIndex, tile)) {
                console.log('⚠️ 无法执行吃操作');
                this.nextPlayerTurn();
                return;
            }
            this.gameState.performChi(playerIndex, tile, action.selectedCombination || []);
            audioManager.playChi();
        } else {
            console.log('⏭️ 跳过操作，下一个玩家回合');
            this.renderAll();
            this.nextPlayerTurn();
            return;
        }

        this.renderAll();

        if (action.action === 'gang') {
            console.log('🀄 杠后摸牌');
            this.gameState.drawTile(playerIndex);
            audioManager.playDraw();
            this.renderAll();

            const hand = this.gameState.players[playerIndex];
            const huResult = HuChecker.checkHu(hand);
            if (huResult) {
                console.log('🎉 杠上开花！');
                this.gameState.performHu(playerIndex, huResult, true);
                audioManager.playHu();
                document.dispatchEvent(new CustomEvent('gameHu', { detail: {
                    winnerIndex: playerIndex,
                    result: huResult
                } }));
                return;
            }
        }

        if (playerIndex === 0) {
            console.log('✅ 玩家操作完成，现在可以出牌了');
            this.isPlayerTurn = true;
            this.waitingForAction = false;
            this.debugState();
        } else {
            const aiPlayer = this.aiPlayers.find(ai => ai.playerIndex === playerIndex);
            if (aiPlayer) {
                console.log(`🤖 AI 玩家 ${playerIndex} 操作后正在出牌...`);
                const discardTile = await aiPlayer.chooseDiscardTile(this.gameState);
                if (discardTile) {
                    this.gameState.discardTile(playerIndex, discardTile);
                    audioManager.playDiscard();
                    this.renderAll();
                    await this.checkForActions(playerIndex);
                }
            }
        }
    }

    validateGang(playerIndex, tile) {
        const player = this.gameState.players[playerIndex];
        const matchingTiles = player.findMatchingTiles(tile);
        const isValid = matchingTiles.length >= 3;
        if (!isValid) {
            console.log(`❌ 杠操作验证失败: 需要3张相同的牌，实际只有 ${matchingTiles.length} 张`);
        }
        return isValid;
    }

    validatePeng(playerIndex, tile) {
        const player = this.gameState.players[playerIndex];
        const matchingTiles = player.findMatchingTiles(tile);
        const isValid = matchingTiles.length >= 2;
        if (!isValid) {
            console.log(`❌ 碰操作验证失败: 需要2张相同的牌，实际只有 ${matchingTiles.length} 张`);
        }
        return isValid;
    }

    validateChi(playerIndex, tile) {
        const player = this.gameState.players[playerIndex];
        const chiOptions = player.canChi(tile);
        const isValid = chiOptions && chiOptions.length > 0;
        if (!isValid) {
            console.log(`❌ 吃操作验证失败: 无法组成顺子`);
        }
        return isValid;
    }

    async startTurn() {
        const currentPlayerIndex = this.gameState.currentPlayerIndex;

        if (currentPlayerIndex === 0) {
            const tile = this.gameState.drawTile(0);
            if (!tile) {
                document.dispatchEvent(new CustomEvent('gameDraw'));
                return;
            }
            audioManager.playDraw();

            const hand = this.gameState.players[0];
            const huResult = HuChecker.checkHu(hand);
            if (huResult) {
                this.gameState.performHu(0, huResult, true);
                audioManager.playHu();
                document.dispatchEvent(new CustomEvent('gameHu', { detail: {
                    winnerIndex: 0,
                    result: huResult
                } }));
                return;
            }

            this.renderAll();
            this.isPlayerTurn = true;
            this.waitingForAction = false;
            console.log('✅ 玩家回合开始，可以出牌');
            this.debugState();
        } else {
            const tile = this.gameState.drawTile(currentPlayerIndex);
            if (!tile) {
                document.dispatchEvent(new CustomEvent('gameDraw'));
                return;
            }
            audioManager.playDraw();

            const hand = this.gameState.players[currentPlayerIndex];
            const huResult = HuChecker.checkHu(hand);
            if (huResult) {
                this.gameState.performHu(currentPlayerIndex, huResult, true);
                audioManager.playHu();
                document.dispatchEvent(new CustomEvent('gameHu', { detail: {
                    winnerIndex: currentPlayerIndex,
                    result: huResult
                } }));
                return;
            }

            this.renderAll();

            const aiPlayer = this.aiPlayers.find(ai => ai.playerIndex === currentPlayerIndex);
            if (aiPlayer) {
                const discardTile = await aiPlayer.chooseDiscardTile(this.gameState);
                if (discardTile) {
                    this.gameState.discardTile(currentPlayerIndex, discardTile);
                    audioManager.playDiscard();
                    this.renderAll();
                    await this.checkForActions(currentPlayerIndex);
                }
            }
        }
    }

    nextPlayerTurn() {
        this.gameState.nextPlayer();
        this.startTurn();
    }

    update() {
    }

    getSuggestedTile() {
        if (!this.gameState) return null;
        const player = this.gameState.players[0];
        const suggestions = SuggestionEngine.getBestDiscard(player, this.gameState);
        return suggestions.length > 0 ? suggestions[0].tile : null;
    }

    highlightSuggestedTile() {
        if (!this.isPlayerTurn || this.waitingForAction) {
            console.log('⚠️ 不是玩家回合或等待操作中，无法建议出牌');
            return;
        }

        const suggestedTile = this.getSuggestedTile();
        if (suggestedTile && this.playerHands && this.playerHands[0]) {
            const sprite = this.playerHands[0].sprites.find(
                s => s.tileData && s.tileData.id === suggestedTile.id
            );
            if (sprite) {
                console.log('💡 建议出牌:', suggestedTile.getCharacter());
                
                if (this.selectedTile && this.selectedTile.list) {
                    this.selectedTile.list[0].setFillStyle(0xFFFFF0);
                }
                
                this.selectedTile = sprite;
                sprite.list[0].setFillStyle(0x98FB98);
                
                this.tweens.add({
                    targets: sprite,
                    scale: 1.1,
                    duration: 300,
                    yoyo: true,
                    repeat: 2,
                    onComplete: () => {
                        sprite.setScale(1);
                    }
                });
            } else {
                console.warn('⚠️ 未找到建议出牌的 sprite:', suggestedTile.getCharacter());
            }
        } else {
            console.warn('⚠️ 无法获取建议的牌');
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameScene, MahjongTileRenderer };
}