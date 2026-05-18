class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.gameState = GameConfig.GAME_STATES.WAITING;
        this.deck = [];
        this.players = [];
        this.humanPlayer = null;
        this.currentBet = 0;
        this.pot = 0;
        this.round = 1;
        this.bettingTimer = null;
        this.timeRemaining = GameConfig.BETTING_TIME;
        this.potText = null;
        this.stateText = null;
        this.handResultText = null;
        this.aiDifficulty = GameConfig.DIFFICULTY.MEDIUM;
        this.playerCount = 5;
    }

    create() {
        console.log('GameScene: 创建游戏场景');
        this.createBackground();
        this.createGameUI();
        this.initPlayers();
        
        this.gameState = GameConfig.GAME_STATES.WAITING;
        this.updateStateText('点击开始按钮开始游戏');
        console.log('GameScene: 游戏场景初始化完成');
    }

    createBackground() {
        const bg = this.add.rectangle(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            GameConfig.GAME_WIDTH,
            GameConfig.GAME_HEIGHT,
            GameConfig.COLORS.TABLE
        );
        
        const border = this.add.rectangle(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            GameConfig.GAME_WIDTH - 20,
            GameConfig.GAME_HEIGHT - 20
        );
        border.setStrokeStyle(4, 0x0d4d0d);
    }

    createGameUI() {
        this.potText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 - 30,
            `底池: ${this.pot}`,
            {
                font: 'bold 24px Arial',
                fill: '#ffd700',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(0.5);

        this.stateText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2 + 10,
            '',
            {
                font: '20px Arial',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(0.5);

        this.handResultText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            50,
            '',
            {
                font: 'bold 28px Arial',
                fill: '#ff6b6b',
                stroke: '#000000',
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        const roundText = this.add.text(
            20,
            20,
            `回合: ${this.round}`,
            {
                font: '16px Arial',
                fill: '#ffffff'
            }
        ).setOrigin(0, 0);
    }

    initPlayers() {
        const positions = this.getPlayerPositions();
        
        this.humanPlayer = new Player('玩家');
        this.humanPlayer.setPosition(positions[0].x, positions[0].y);
        this.humanPlayer.createUI(this);
        this.players.push(this.humanPlayer);

        const aiPlayers = AIPlayer.createAIPlayers(this.playerCount - 1, this.aiDifficulty);
        for (let i = 0; i < aiPlayers.length; i++) {
            aiPlayers[i].setPosition(positions[i + 1].x, positions[i + 1].y);
            aiPlayers[i].createUI(this);
            this.players.push(aiPlayers[i]);
        }
    }

    getPlayerPositions() {
        const centerX = GameConfig.GAME_WIDTH / 2;
        const centerY = GameConfig.GAME_HEIGHT / 2;
        const radius = 220;
        
        const positions = [];
        const numPlayers = this.playerCount;
        
        for (let i = 0; i < numPlayers; i++) {
            const angle = (Math.PI * 2 * i) / numPlayers - Math.PI / 2;
            positions.push({
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius
            });
        }
        
        return positions;
    }

    startGame() {
        if (this.gameState !== GameConfig.GAME_STATES.WAITING) return;

        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('restart-btn').style.display = 'inline-block';
        document.getElementById('bet-controls').style.display = 'block';
        document.getElementById('game-result').style.display = 'none';

        this.resetRound();
        this.startRound();
    }

    restartGame() {
        this.round = 1;
        this.players.forEach(player => {
            player.coins = GameConfig.INITIAL_COINS;
            player.updateUI();
        });
        
        document.getElementById('coins-display').textContent = `💰 金币: ${this.humanPlayer.coins}`;
        document.getElementById('round-display').textContent = `回合: ${this.round}`;
        
        this.resetRound();
        this.startRound();
    }

    resetRound() {
        this.stopBettingTimer();
        this.players.forEach(player => player.resetForNewRound());
        this.currentBet = 0;
        this.pot = 0;
        this.timeRemaining = GameConfig.BETTING_TIME;
        this.handResultText.setText('');
        this.updatePotDisplay();
    }

    startRound() {
        this.gameState = GameConfig.GAME_STATES.DEALING;
        this.updateStateText('发牌中...');

        this.deck = Card.createShuffledDeck();
        
        this.dealCards().then(() => {
            this.startBettingPhase();
        });
    }

    async dealCards() {
        const cardDelay = 200;

        for (let cardIndex = 0; cardIndex < 5; cardIndex++) {
            for (const player of this.players) {
                if (this.deck.length === 0) break;

                const card = this.deck.pop();
                const isHuman = player === this.humanPlayer;
                
                const startX = GameConfig.GAME_WIDTH / 2;
                const startY = GameConfig.GAME_HEIGHT / 2;
                
                card.createSprite(this, startX, startY, false);
                player.addCard(card);

                const cardOffset = (cardIndex - 2) * (GameConfig.CARD_WIDTH + 10);
                const targetX = player.x + cardOffset;
                const targetY = player.y + 60;

                await this.moveCardWithAnimation(card, targetX, targetY, cardDelay);
                
                if (isHuman) {
                    card.flip(this);
                }
            }
        }
    }

    moveCardWithAnimation(card, targetX, targetY, duration) {
        return new Promise(resolve => {
            audioManager.playCardDeal();
            this.tweens.add({
                targets: card.sprite,
                x: targetX,
                y: targetY,
                duration: duration,
                ease: 'Cubic.easeOut',
                onComplete: resolve
            });
        });
    }

    startBettingPhase() {
        this.gameState = GameConfig.GAME_STATES.BETTING;
        this.updateStateText('下注阶段');
        this.enableBettingControls(true);
        this.startBettingTimer();
    }

    startBettingTimer() {
        this.stopBettingTimer();
        this.timeRemaining = GameConfig.BETTING_TIME;
        this.updateTimerDisplay();

        this.bettingTimer = this.time.addEvent({
            delay: 1000,
            callback: () => {
                if (this.gameState !== GameConfig.GAME_STATES.BETTING) {
                    this.stopBettingTimer();
                    return;
                }

                this.timeRemaining--;
                this.updateTimerDisplay();

                if (this.timeRemaining <= 0) {
                    this.timeRemaining = 0;
                    this.updateTimerDisplay();
                    this.stopBettingTimer();
                    this.playerFold();
                }
            },
            callbackScope: this,
            loop: true
        });
    }

    updateTimerDisplay() {
        const timerDisplay = document.getElementById('timer-display');
        if (timerDisplay) {
            timerDisplay.textContent = Math.max(0, this.timeRemaining);
        }
    }

    stopBettingTimer() {
        if (this.bettingTimer) {
            this.bettingTimer.remove();
            this.bettingTimer = null;
        }
        this.timeRemaining = 0;
        this.updateTimerDisplay();
    }

    enableBettingControls(enabled) {
        const buttons = ['fold-btn', 'call-btn', 'raise-btn', 'allin-btn', 'bet-slider'];
        buttons.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.disabled = !enabled;
        });
    }

    playerFold() {
        if (this.humanPlayer.folded) return;

        this.humanPlayer.fold();
        this.humanPlayer.updateUI();
        this.stopBettingTimer();
        this.enableBettingControls(false);
        this.updateStateText('你已弃牌');

        this.time.delayedCall(1000, () => {
            this.aiBetting();
        });
    }

    playerCall() {
        if (this.humanPlayer.folded) return;

        const amount = this.humanPlayer.call(this.currentBet);
        if (amount > 0) {
            this.pot += amount;
            this.currentBet = Math.max(this.currentBet, this.humanPlayer.currentBet);
            this.humanPlayer.updateUI();
            this.updatePotDisplay();
            this.updatePlayerCoins();
        }

        this.stopBettingTimer();
        this.enableBettingControls(false);
        this.updateStateText('你已跟注');

        this.time.delayedCall(1000, () => {
            this.aiBetting();
        });
    }

    playerRaise(raiseAmount) {
        if (this.humanPlayer.folded) return;

        const amount = this.humanPlayer.raise(this.currentBet, raiseAmount);
        if (amount > 0) {
            this.pot += amount;
            this.currentBet = this.humanPlayer.currentBet;
            this.humanPlayer.updateUI();
            this.updatePotDisplay();
            this.updatePlayerCoins();
        }

        this.stopBettingTimer();
        this.enableBettingControls(false);
        this.updateStateText('你已加注');

        this.time.delayedCall(1000, () => {
            this.aiBetting();
        });
    }

    playerAllIn() {
        if (this.humanPlayer.folded) return;

        const amount = this.humanPlayer.allIn();
        if (amount > 0) {
            this.pot += amount;
            this.currentBet = Math.max(this.currentBet, this.humanPlayer.currentBet);
            this.humanPlayer.updateUI();
            this.updatePotDisplay();
            this.updatePlayerCoins();
        }

        this.stopBettingTimer();
        this.enableBettingControls(false);
        this.updateStateText('All-In!');

        this.time.delayedCall(1000, () => {
            this.aiBetting();
        });
    }

    async aiBetting() {
        this.updateStateText('AI思考中...');

        for (const player of this.players) {
            if (!player.isAI || player.folded) continue;

            await this.time.delayedCall(player.getActionDelay(), () => {
                const decision = player.makeDecision(this.currentBet, GameConfig.MIN_BET, this.pot);
                
                switch (decision.action) {
                    case 'fold':
                        player.fold();
                        this.updateStateText(`${player.name} 弃牌`);
                        break;
                    case 'call':
                        const callAmount = player.call(this.currentBet);
                        this.pot += callAmount;
                        this.currentBet = Math.max(this.currentBet, player.currentBet);
                        this.updateStateText(`${player.name} 跟注 ${callAmount}`);
                        break;
                    case 'raise':
                        const raiseAmount = player.raise(this.currentBet, decision.amount);
                        this.pot += raiseAmount;
                        this.currentBet = player.currentBet;
                        this.updateStateText(`${player.name} 加注 ${decision.amount}`);
                        break;
                }

                player.updateUI();
                this.updatePotDisplay();
                audioManager.playBet();
            }).promise;
        }

        this.time.delayedCall(1000, () => {
            this.showdown();
        });
    }

    async showdown() {
        this.stopBettingTimer();
        this.gameState = GameConfig.GAME_STATES.SHOWDOWN;
        this.updateStateText('开牌!');

        for (const player of this.players) {
            if (player.folded) continue;
            
            for (const card of player.cards) {
                if (!card.faceUp) {
                    card.flip(this);
                    await this.time.delayedCall(100).promise;
                }
            }

            player.calculateHand();
            this.showPlayerHandResult(player);
        }

        this.time.delayedCall(1500, () => {
            this.settlement();
        });
    }

    showPlayerHandResult(player) {
        if (!player.handResult) return;

        const resultText = GameLogic.getHandTypeName(player.handResult);
        const text = this.add.text(player.x, player.y + 110, resultText, {
            font: 'bold 18px Arial',
            fill: GameLogic.isNiuNiu(player.handResult) ? '#ff6b6b' : '#ffd700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        this.tweens.add({
            targets: text,
            scale: { from: 0, to: 1 },
            duration: 300,
            ease: 'Back.easeOut'
        });

        if (GameLogic.isNiuNiu(player.handResult)) {
            audioManager.playNiuNiu();
            Helpers.createSparkle(this, player.x, player.y + 100);
        }
    }

    settlement() {
        this.stopBettingTimer();
        this.gameState = GameConfig.GAME_STATES.SETTLEMENT;
        this.updateStateText('结算中...');

        const winners = GameLogic.determineWinners(this.players);

        if (winners.length === 0) {
            this.showGameResult('平局', '没有获胜者');
            this.endRound();
            return;
        }

        const payoutInfo = GameLogic.calculatePayout(this.players, winners.map(w => w.player));

        winners.forEach(winner => {
            const multiplier = GameLogic.getWinningMultiplier(winner.hand);
            const finalPayout = Math.floor(payoutInfo.payoutPerWinner * multiplier);
            winner.player.win(finalPayout);
            winner.player.highlightWinner(this);
            winner.player.updateUI();

            Helpers.createFireworks(this, winner.player.x, winner.player.y, 20);
        });

        this.updatePlayerCoins();

        const winnerNames = winners.map(w => w.player.name).join(', ');
        const handTypes = winners.map(w => GameLogic.getHandTypeName(w.hand)).join(', ');

        if (winners.some(w => w.player === this.humanPlayer)) {
            audioManager.playWin();
            this.handResultText.setText('🎉 你赢了! 🎉');
            this.showGameResult('你赢了!', `你的 ${handTypes} 赢得了 ${payoutInfo.payoutPerWinner} 金币`);
        } else {
            audioManager.playLose();
            this.handResultText.setText('你输了...');
            this.showGameResult('你输了', `${winnerNames} 的 ${handTypes} 获胜`);
        }

        this.endRound();
    }

    endRound() {
        this.round++;
        document.getElementById('round-display').textContent = `回合: ${this.round}`;
        this.gameState = GameConfig.GAME_STATES.WAITING;
        this.enableBettingControls(false);
    }

    showGameResult(title, message) {
        const resultDiv = document.getElementById('game-result');
        const titleEl = document.getElementById('result-title');
        const messageEl = document.getElementById('result-message');

        titleEl.textContent = title;
        messageEl.textContent = message;
        resultDiv.style.display = 'block';
    }

    updatePotDisplay() {
        if (this.potText) {
            this.potText.setText(`底池: ${this.pot}`);
        }
    }

    updateStateText(text) {
        if (this.stateText) {
            this.stateText.setText(text);
        }
    }

    updatePlayerCoins() {
        document.getElementById('coins-display').textContent = `💰 金币: ${this.humanPlayer.coins}`;
    }
}