class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.gameLogic = null;
        this.audioManager = null;
        this.cardSprites = {};
        this.playerCardGroups = {};
        this.trickCards = [];
        this.selectedCards = [];
        this.isDragging = false;
        this.dragStartPos = { x: 0, y: 0 };
    }

    preload() {
    }

    create() {
        this.gameLogic = new GameLogic();
        this.audioManager = new AudioManager();
        this.audioManager.init();
        this.createTable();
        this.createUI();
        this.createPlayerAreas();
        this.gameLogic.initGame();
        this.time.delayedCall(500, () => {
            this.renderPlayerCards();
            this.updateUI();
        });
        this.input.on('pointerdown', this.onPointerDown, this);
        this.input.on('pointermove', this.onPointerMove, this);
        this.input.on('pointerup', this.onPointerUp, this);
        this.input.keyboard.on('keydown-SPACE', (e) => { e.preventDefault(); this.playSelectedCards(); }, this);
        this.input.keyboard.on('keydown-ENTER', (e) => { e.preventDefault(); this.playSelectedCards(); }, this);
    }

    createTable() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        this.add.ellipse(centerX, centerY, 800, 600, 0x1a5f2a);
        this.add.ellipse(centerX, centerY, 780, 580, 0x2d7a3d);
        this.add.ellipse(centerX, centerY, 500, 350, 0x1a4f25);
    }

    createUI() {
        const centerX = this.cameras.main.width / 2;
        this.mainSuitText = this.add.text(centerX - 200, 60, '主花色: 未定', {
            font: '24px Microsoft YaHei',
            fill: '#ffffff'
        }).setOrigin(0.5).setDepth(100);
        this.levelText = this.add.text(centerX, 60, '当前等级: 2', {
            font: '24px Microsoft YaHei',
            fill: '#ffffff'
        }).setOrigin(0.5).setDepth(100);
        this.scoreText = this.add.text(centerX + 200, 60, '剩余分牌: 200', {
            font: '24px Microsoft YaHei',
            fill: '#ffffff'
        }).setOrigin(0.5).setDepth(100);
        this.phaseText = this.add.text(centerX, 100, '游戏中', {
            font: '20px Microsoft YaHei',
            fill: '#ffff00'
        }).setOrigin(0.5).setDepth(100);
        this.playButton = this.add.text(centerX, this.cameras.main.height - 50, '出牌 (空格)', {
            font: '20px Microsoft YaHei',
            fill: '#ffffff',
            backgroundColor: '#4a7c59',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive().setDepth(100);
        this.playButton.on('pointerdown', (pointer, localX, localY, event) => {
            if (event) event.stopPropagation();
            this.playSelectedCards();
        }, this);
        this.hintText = this.add.text(centerX, 140, '', {
            font: '18px Microsoft YaHei',
            fill: '#ff6666'
        }).setOrigin(0.5).setDepth(100);
    }

    createPlayerAreas() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        this.playerNames = [];
        const positions = [
            { x: centerX, y: centerY + 220, name: '你' },
            { x: centerX + 320, y: centerY, name: '玩家右' },
            { x: centerX, y: centerY - 160, name: '对家(队友)' },
            { x: centerX - 320, y: centerY, name: '玩家左' }
        ];
        positions.forEach((pos, i) => {
            const nameText = this.add.text(pos.x, pos.y, pos.name, {
                font: '18px Microsoft YaHei',
                fill: i === 2 ? '#00ff00' : '#ffffff'
            }).setOrigin(0.5).setDepth(50);
            this.playerNames.push(nameText);
            this.playerCardGroups[i] = this.add.container(0, 0).setDepth(10);
        });
        this.trickContainer = this.add.container(centerX, centerY).setDepth(20);
    }

    renderPlayerCards() {
        Object.values(this.playerCardGroups).forEach(group => group.removeAll(true));
        Object.values(this.cardSprites).forEach(sprite => sprite.destroy());
        this.cardSprites = {};
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        this.gameLogic.players.forEach((player, playerId) => {
            const cards = player.cards;
            if (playerId === 0) {
                const totalWidth = (cards.length - 1) * GameConfig.CARD_SPACING + GameConfig.CARD_WIDTH;
                const startX = centerX - totalWidth / 2 + GameConfig.CARD_WIDTH / 2;
                cards.forEach((card, i) => {
                    const x = startX + i * GameConfig.CARD_SPACING;
                    const y = centerY + 260;
                    const cardSprite = this.createCardSprite(card, x, y, playerId, i);
                    this.cardSprites[`${playerId}_${i}`] = cardSprite;
                    this.playerCardGroups[playerId].add(cardSprite);
                });
            } else {
                const cardCount = Math.min(cards.length, 15);
                cards.slice(0, cardCount).forEach((card, i) => {
                    let x, y;
                    if (playerId === 1) {
                        x = centerX + 380;
                        y = centerY - 150 + i * 15;
                    } else if (playerId === 2) {
                        const totalWidth = (cardCount - 1) * 15 + GameConfig.CARD_WIDTH;
                        x = centerX - totalWidth / 2 + GameConfig.CARD_WIDTH / 2 + i * 15;
                        y = centerY - 180;
                    } else {
                        x = centerX - 380;
                        y = centerY - 150 + i * 15;
                    }
                    const cardSprite = this.createBackCardSprite(x, y, playerId);
                    this.cardSprites[`${playerId}_${i}`] = cardSprite;
                    this.playerCardGroups[playerId].add(cardSprite);
                });
            }
        });
    }

    createCardSprite(card, x, y, playerId, index) {
        const container = this.add.container(x, y);
        const isTrump = card.isTrump(this.gameLogic.currentLevel, this.gameLogic.mainSuit);
        const bgColor = isTrump ? 0xffe4b5 : 0xffffff;
        const borderColor = isTrump ? 0xffd700 : 0x333333;
        const bg = this.add.rectangle(0, 0, GameConfig.CARD_WIDTH, GameConfig.CARD_HEIGHT, bgColor);
        bg.setStrokeStyle(2, borderColor);
        container.add(bg);
        let rankText, suitText, color;
        if (card.isJoker) {
            color = card.jokerType === 'big' ? '#ff0000' : '#000000';
            rankText = card.jokerType === 'big' ? '大王' : '小王';
            suitText = '★';
        } else {
            color = GameConfig.SUIT_COLORS[card.suit];
            rankText = card.rank;
            suitText = GameConfig.SUIT_SYMBOLS[card.suit];
        }
        const rankT = this.add.text(-GameConfig.CARD_WIDTH / 2 + 8, -GameConfig.CARD_HEIGHT / 2 + 8, rankText, {
            font: 'bold 16px Arial',
            fill: color
        }).setOrigin(0, 0);
        const suitT = this.add.text(-GameConfig.CARD_WIDTH / 2 + 8, -GameConfig.CARD_HEIGHT / 2 + 28, suitText, {
            font: '18px Arial',
            fill: color
        }).setOrigin(0, 0);
        const centerSuit = this.add.text(0, 10, suitText, {
            font: '40px Arial',
            fill: color
        }).setOrigin(0.5);
        container.add([rankT, suitT, centerSuit]);
        container.cardData = { card, playerId, index, baseY: y };
        container.bg = bg;
        container.setSize(GameConfig.CARD_WIDTH, GameConfig.CARD_HEIGHT);
        return container;
    }

    createBackCardSprite(x, y, playerId) {
        const container = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 50, 70, 0x2e5c3a);
        bg.setStrokeStyle(2, 0x1a4f25);
        container.add(bg);
        const pattern = this.add.text(0, 0, '♠♥', {
            font: '20px Arial',
            fill: '#ffffff'
        }).setOrigin(0.5).setAlpha(0.3);
        container.add(pattern);
        return container;
    }

    onPointerDown(pointer) {
        const canSelect = (this.gameLogic.phase === 'playing' && this.gameLogic.currentPlayer === 0) ||
                         (this.gameLogic.phase === 'burying' && this.gameLogic.dealerId === 0);
        if (!canSelect) return;
        this.isDragging = true;
        this.dragStartPos = { x: pointer.x, y: pointer.y };
        this.dragSelectedCards = new Set();
        this.checkCardSelection(pointer, false);
    }

    onPointerMove(pointer) {
        const canSelect = (this.gameLogic.phase === 'playing' && this.gameLogic.currentPlayer === 0) ||
                         (this.gameLogic.phase === 'burying' && this.gameLogic.dealerId === 0);
        if (!this.isDragging || !canSelect) return;
        if (this.isInDragArea(pointer)) {
            this.checkCardSelection(pointer, true);
        }
    }

    onPointerUp(pointer) {
        this.isDragging = false;
        this.dragSelectedCards = null;
    }

    checkCardSelection(pointer, drag = false) {
        const player = this.gameLogic.players[0];
        let hitSprite = null;
        const cardCount = player.cards.length;
        const sprites = Object.entries(this.cardSprites)
            .filter(([key]) => key.startsWith('0_'))
            .sort((a, b) => a[1].x - b[1].x);
        for (let si = 0; si < sprites.length; si++) {
            const [key, sprite] = sprites[si];
            const cardData = sprite.cardData;
            const cx = sprite.x;
            const baseY = cardData.baseY;
            const halfHeight = GameConfig.CARD_HEIGHT / 2;
            const offsetY = cardData.card.selected ? -30 : 0;
            const cardLeft = cx - GameConfig.CARD_WIDTH / 2;
            const cardRight = cx + GameConfig.CARD_WIDTH / 2;
            let visibleLeft, visibleRight;
            if (si < sprites.length - 1) {
                const nextCx = sprites[si + 1][1].x;
                visibleLeft = cardLeft;
                visibleRight = nextCx - GameConfig.CARD_WIDTH / 2;
            } else {
                visibleLeft = cardLeft;
                visibleRight = cardRight;
            }
            const isHit = pointer.x >= visibleLeft && pointer.x <= visibleRight &&
                         pointer.y >= (baseY + offsetY) - halfHeight && pointer.y <= (baseY + offsetY) + halfHeight;
            if (isHit) {
                hitSprite = sprite;
                break;
            }
        }
        if (hitSprite) {
            if (drag) {
                if (!this.dragSelectedCards.has(hitSprite) && !hitSprite.cardData.card.selected) {
                    this.dragSelectedCards.add(hitSprite);
                    this.selectCard(hitSprite, true);
                }
            } else {
                this.selectCard(hitSprite, false);
            }
        }
        this.highlightInvalidPatterns();
    }

    isInDragArea(pointer) {
        const dx = Math.abs(pointer.x - this.dragStartPos.x);
        const dy = Math.abs(pointer.y - this.dragStartPos.y);
        return dx > 5 || dy > 5;
    }

    selectCard(sprite, dragSelect = false) {
        const cardData = sprite.cardData;
        const card = cardData.card;
        if (dragSelect) {
            card.selected = true;
        } else {
            card.selected = !card.selected;
        }
        const targetY = card.selected ? cardData.baseY - 30 : cardData.baseY;
        this.tweens.add({
            targets: sprite,
            y: targetY,
            duration: 150,
            ease: 'Power2'
        });
        if (card.selected) {
            if (!this.selectedCards.includes(card)) {
                this.selectedCards.push(card);
            }
        } else {
            this.selectedCards = this.selectedCards.filter(c => c !== card);
        }
    }

    highlightInvalidPatterns() {
        const selected = this.gameLogic.players[0].cards.filter(c => c.selected);
        if (selected.length === 0) {
            this.hintText.setText('');
            return;
        }
        if (this.gameLogic.phase === 'burying' && this.gameLogic.dealerId === 0) {
            this.hintText.setText(`已选择 ${selected.length}/8 张牌扣底`);
            return;
        }
        const pattern = CardPattern.detectPattern(selected, this.gameLogic.currentLevel, this.gameLogic.mainSuit);
        if (!pattern) {
            this.hintText.setText('无效牌型');
        } else if (pattern.type === 'throw') {
            this.hintText.setText('甩牌需验证');
        } else {
            const typeNames = { single: '单张', pair: '对子', tractor: '拖拉机' };
            this.hintText.setText(`有效牌型: ${typeNames[pattern.type] || pattern.type}`);
        }
    }

    playSelectedCards() {
        if (this.gameLogic.phase === 'burying' && this.gameLogic.dealerId === 0) {
            const selected = this.gameLogic.players[0].cards.filter(c => c.selected);
            if (selected.length !== 8) {
                this.hintText.setText('请选择8张牌扣底');
                this.audioManager.playError();
                return;
            }
            this.gameLogic.buryCards(0, selected);
            this.audioManager.playCardPlay();
            this.gameLogic.players[0].clearSelection();
            this.selectedCards = [];
            this.playButton.setText('出牌 (空格)');
            this.time.delayedCall(500, () => {
                this.renderPlayerCards();
                this.updateUI();
                this.nextTurn();
            });
            return;
        }
        if (this.gameLogic.currentPlayer !== 0 || this.gameLogic.phase !== 'playing') return;
        const selected = this.gameLogic.players[0].cards.filter(c => c.selected);
        if (selected.length === 0) {
            this.hintText.setText('请选择要出的牌');
            this.audioManager.playError();
            return;
        }
        const success = this.gameLogic.playCards(0, selected);
        if (success) {
            this.audioManager.playCardPlay();
            this.animatePlayedCards(0, selected);
            this.gameLogic.players[0].clearSelection();
            this.selectedCards = [];
            this.time.delayedCall(500, () => {
                this.renderPlayerCards();
                this.updateUI();
                this.nextTurn();
            });
        } else {
            this.hintText.setText('出牌不符合规则');
            this.audioManager.playError();
        }
    }

    animatePlayedCards(playerId, cards) {
        const positions = [
            { x: 0, y: 80 },
            { x: 100, y: 0 },
            { x: 0, y: -80 },
            { x: -100, y: 0 }
        ];
        cards.forEach((card, i) => {
            const cardSprite = this.createCardSprite(card, positions[playerId].x + i * 25, positions[playerId].y, playerId, i);
            cardSprite.setScale(0.7);
            this.trickContainer.add(cardSprite);
            this.trickCards.push(cardSprite);
        });
    }

    nextTurn() {
        if (this.gameLogic.phase === 'scoring' || this.gameLogic.phase === 'gameOver') {
            this.showRoundResult();
            return;
        }
        if (this.gameLogic.trick.length === 0 && this.trickCards.length > 0) {
            this.trickCards.forEach(card => card.destroy());
            this.trickCards = [];
        }
        if (this.gameLogic.currentPlayer !== 0 && this.gameLogic.phase === 'playing') {
            this.time.delayedCall(1000, () => {
                this.aiPlay();
            });
        }
    }

    aiPlay() {
        const playerId = this.gameLogic.currentPlayer;
        if (playerId === 0 || this.gameLogic.phase !== 'playing') return;
        const player = this.gameLogic.players[playerId];
        let cardsToPlay = AIPlayer.selectCardsToPlay(player, this.gameLogic);
        if (!cardsToPlay || cardsToPlay.length === 0) {
            cardsToPlay = AIPlayer.selectSimpleFollow(player, this.gameLogic);
        }
        if (cardsToPlay && cardsToPlay.length > 0) {
            const pattern = CardPattern.detectPattern(cardsToPlay, this.gameLogic.currentLevel, this.gameLogic.mainSuit);
            if (pattern) {
                if (pattern.type === 'pair') this.audioManager.playPair();
                else if (pattern.type === 'tractor') this.audioManager.playTractor();
                else this.audioManager.playCardPlay();
            } else {
                this.audioManager.playCardPlay();
            }
            const success = this.gameLogic.playCards(playerId, cardsToPlay);
            if (success) {
                this.animatePlayedCards(playerId, cardsToPlay);
            } else {
                cardsToPlay = AIPlayer.selectSimpleFollow(player, this.gameLogic);
                if (cardsToPlay && cardsToPlay.length > 0) {
                    this.gameLogic.playCards(playerId, cardsToPlay);
                    this.animatePlayedCards(playerId, cardsToPlay);
                }
            }
            this.time.delayedCall(800, () => {
                this.renderPlayerCards();
                this.updateUI();
                this.nextTurn();
            });
        }
    }

    updateUI() {
        if (this.gameLogic.mainSuit) {
            const suitName = { spades: '黑桃', hearts: '红桃', clubs: '梅花', diamonds: '方块', no_trump: '无主' };
            this.mainSuitText.setText(`主花色: ${suitName[this.gameLogic.mainSuit] || this.gameLogic.mainSuit}`);
        } else {
            this.mainSuitText.setText('主花色: 未定');
        }
        this.levelText.setText(`当前等级: ${this.gameLogic.getLevelString(this.gameLogic.currentLevel)}`);
        this.scoreText.setText(`剩余分牌: ${this.gameLogic.getRemainingScore()}`);
        const phaseNames = {
            dealing: '发牌中',
            revealing: '亮主中',
            burying: '扣底牌中',
            playing: '出牌中',
            scoring: '计分中',
            gameOver: '游戏结束'
        };
        this.phaseText.setText(phaseNames[this.gameLogic.phase] || this.gameLogic.phase);
        if (this.gameLogic.phase === 'burying' && this.gameLogic.dealerId === 0) {
            this.playButton.setText('扣底 (选择8张)');
        } else {
            this.playButton.setText('出牌 (空格)');
        }
        this.playerNames.forEach((nameText, i) => {
            const player = this.gameLogic.players[i];
            const isCurrent = this.gameLogic.currentPlayer === i;
            const isDealer = player.isDealer;
            let text = ['你', '玩家右', '对家(队友)', '玩家左'][i];
            if (isDealer) text += ' (庄家)';
            if (isCurrent) text += ' ←';
            nameText.setText(text);
            nameText.setColor(isCurrent ? '#ffff00' : (i === 2 ? '#00ff00' : '#ffffff'));
        });
    }

    showRoundResult() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        const resultText = this.add.text(centerX, centerY, '', {
            font: 'bold 32px Microsoft YaHei',
            fill: '#ffffff'
        }).setOrigin(0.5);
        const dealerTeam = this.gameLogic.getCurrentDealerTeam();
        const oppTeam = dealerTeam === 'declarer' ? 'opponent' : 'declarer';
        const oppScore = this.gameLogic.roundScores[oppTeam];
        let result = '';
        if (oppScore === 0) {
            result = '庄家连升3级!';
            this.audioManager.playLevelUp();
        } else if (oppScore < 40) {
            result = '庄家连升2级!';
            this.audioManager.playLevelUp();
        } else if (oppScore < 80) {
            result = '庄家升1级!';
            this.audioManager.playLevelUp();
        } else if (oppScore < 120) {
            result = '轮换庄家!';
        } else {
            result = '抓分方升级!';
            this.audioManager.playWin();
        }
        resultText.setText(`本轮得分: ${oppScore}\n${result}`);
        this.time.delayedCall(3000, () => {
            resultText.destroy();
            this.trickCards.forEach(card => card.destroy());
            this.trickCards = [];
            if (this.gameLogic.phase !== 'gameOver') {
                this.gameLogic.startRound();
                this.time.delayedCall(500, () => {
                    this.renderPlayerCards();
                    this.updateUI();
                    this.nextTurn();
                });
            }
        });
    }

    update() {
    }
}
