class Player {
    constructor(name, coins = GameConfig.INITIAL_COINS, isAI = false) {
        this.id = Helpers.generateId();
        this.name = name;
        this.coins = coins;
        this.isAI = isAI;
        this.cards = [];
        this.currentBet = 0;
        this.totalBet = 0;
        this.folded = false;
        this.isDealer = false;
        this.position = 0;
        this.handResult = null;
        this.x = 0;
        this.y = 0;
        this.uiElements = {};
    }

    addCard(card) {
        this.cards.push(card);
    }

    clearCards() {
        this.cards.forEach(card => card.destroy());
        this.cards = [];
        this.handResult = null;
    }

    placeBet(amount) {
        const actualBet = Math.min(amount, this.coins);
        this.coins -= actualBet;
        this.currentBet += actualBet;
        this.totalBet += actualBet;
        return actualBet;
    }

    call(currentBet) {
        const amountToCall = currentBet - this.currentBet;
        if (amountToCall > 0 && this.coins >= amountToCall) {
            return this.placeBet(amountToCall);
        }
        return 0;
    }

    raise(currentBet, raiseAmount) {
        const totalBet = currentBet + raiseAmount;
        const amountToBet = totalBet - this.currentBet;
        if (this.coins >= amountToBet) {
            return this.placeBet(amountToBet);
        }
        return 0;
    }

    fold() {
        this.folded = true;
    }

    allIn() {
        return this.placeBet(this.coins);
    }

    win(amount) {
        this.coins += amount;
    }

    lose() {
    }

    resetForNewRound() {
        this.clearCards();
        this.currentBet = 0;
        this.totalBet = 0;
        this.folded = false;
        this.isDealer = false;
    }

    calculateHand() {
        this.handResult = GameLogic.calculateHand(this.cards);
        return this.handResult;
    }

    canCall(currentBet) {
        return this.coins >= (currentBet - this.currentBet);
    }

    canRaise(currentBet, minRaise) {
        return this.coins >= (currentBet - this.currentBet + minRaise);
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    createUI(scene) {
        const container = scene.add.container(this.x, this.y);
        
        const bg = scene.add.rectangle(0, 0, 150, 80, 0x000000, 0.7);
        bg.setStrokeStyle(2, 0x4a90d9);
        bg.setOrigin(0.5);
        
        const nameText = scene.add.text(0, -25, this.name, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontWeight: 'bold'
        });
        nameText.setOrigin(0.5);
        
        const coinsText = scene.add.text(0, 0, `💰 ${this.coins}`, {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#ffd700'
        });
        coinsText.setOrigin(0.5);
        
        const betText = scene.add.text(0, 25, `下注: ${this.currentBet}`, {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        });
        betText.setOrigin(0.5);
        
        container.add([bg, nameText, coinsText, betText]);
        container.setSize(150, 80);
        
        this.uiElements = {
            container: container,
            bg: bg,
            nameText: nameText,
            coinsText: coinsText,
            betText: betText
        };
        
        return container;
    }

    updateUI() {
        if (this.uiElements.coinsText) {
            this.uiElements.coinsText.setText(`💰 ${this.coins}`);
        }
        if (this.uiElements.betText) {
            this.uiElements.betText.setText(`下注: ${this.currentBet}`);
        }
        if (this.uiElements.bg) {
            if (this.folded) {
                this.uiElements.bg.setStrokeStyle(2, 0x666666);
            } else {
                this.uiElements.bg.setStrokeStyle(2, 0x4a90d9);
            }
        }
    }

    highlightWinner(scene) {
        if (this.uiElements.bg) {
            this.uiElements.bg.setStrokeStyle(3, 0xffd700);
            scene.tweens.add({
                targets: this.uiElements.bg,
                scaleX: 1.1,
                scaleY: 1.1,
                yoyo: true,
                duration: 300,
                repeat: 3
            });
        }
    }

    destroyUI() {
        if (this.uiElements.container) {
            this.uiElements.container.destroy();
            this.uiElements = {};
        }
    }
}