class Card {
    constructor(suit, rank) {
        this.suit = suit;
        this.rank = rank;
        this.value = GameConfig.RANK_VALUES[rank];
        this.score = GameConfig.RANK_SCORES[rank];
        this.id = `${rank}${suit}`;
        this.faceUp = false;
        this.sprite = null;
    }

    toString() {
        return this.id;
    }

    createSprite(scene, x, y, faceUp = false) {
        this.faceUp = faceUp;
        const container = scene.add.container(x, y);
        
        const cardBg = scene.add.rectangle(
            0, 0, 
            GameConfig.CARD_WIDTH, 
            GameConfig.CARD_HEIGHT, 
            faceUp ? 0xffffff : GameConfig.COLORS.CARD_BACK
        );
        cardBg.setStrokeStyle(2, 0x333333);
        cardBg.setOrigin(0.5);
        
        container.add(cardBg);
        container.cardBg = cardBg;
        
        if (faceUp) {
            this.createCardFront(scene, container);
        } else {
            this.createCardBack(scene, container);
        }
        
        container.setSize(GameConfig.CARD_WIDTH, GameConfig.CARD_HEIGHT);
        this.sprite = container;
        
        return container;
    }

    createCardFront(scene, container) {
        const color = GameConfig.SUIT_COLORS[this.suit];
        const colorNum = parseInt(color.replace('#', ''), 16);
        
        const rankText = scene.add.text(-GameConfig.CARD_WIDTH / 2 + 8, -GameConfig.CARD_HEIGHT / 2 + 5, this.rank, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: color,
            fontWeight: 'bold'
        });
        rankText.setOrigin(0, 0);
        
        const suitText = scene.add.text(-GameConfig.CARD_WIDTH / 2 + 8, -GameConfig.CARD_HEIGHT / 2 + 22, this.suit, {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: color
        });
        suitText.setOrigin(0, 0);
        
        const centerSuit = scene.add.text(0, 0, this.suit, {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: color
        });
        centerSuit.setOrigin(0.5);
        
        const rankText2 = scene.add.text(GameConfig.CARD_WIDTH / 2 - 8, GameConfig.CARD_HEIGHT / 2 - 5, this.rank, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: color,
            fontWeight: 'bold'
        });
        rankText2.setOrigin(1, 1);
        rankText2.setAngle(180);
        
        const suitText2 = scene.add.text(GameConfig.CARD_WIDTH / 2 - 8, GameConfig.CARD_HEIGHT / 2 - 22, this.suit, {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: color
        });
        suitText2.setOrigin(1, 1);
        suitText2.setAngle(180);
        
        container.add([rankText, suitText, centerSuit, rankText2, suitText2]);
        container.frontElements = [rankText, suitText, centerSuit, rankText2, suitText2];
    }

    createCardBack(scene, container) {
        const pattern = scene.add.rectangle(0, 0, GameConfig.CARD_WIDTH - 10, GameConfig.CARD_HEIGHT - 10, 0x2e5a8a);
        pattern.setStrokeStyle(2, 0x1e3a5f);
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 4; j++) {
                const dot = scene.add.circle(
                    -20 + i * 20,
                    -30 + j * 20,
                    3,
                    0x4a90d9
                );
                container.add(dot);
            }
        }
        
        container.add(pattern);
        container.backPattern = pattern;
    }

    flip(scene, onComplete = null) {
        if (!this.sprite) return;
        
        audioManager.playCardFlip();
        
        scene.tweens.add({
            targets: this.sprite,
            scaleX: 0,
            duration: 150,
            ease: 'Linear',
            onComplete: () => {
                this.faceUp = !this.faceUp;
                this.sprite.cardBg.fillColor = this.faceUp ? 0xffffff : GameConfig.COLORS.CARD_BACK;
                
                if (this.sprite.frontElements) {
                    this.sprite.frontElements.forEach(el => el.setVisible(this.faceUp));
                }
                if (this.sprite.backPattern) {
                    this.sprite.backPattern.setVisible(!this.faceUp);
                }
                
                if (this.faceUp && !this.sprite.frontElements) {
                    this.createCardFront(scene, this.sprite);
                }
                
                scene.tweens.add({
                    targets: this.sprite,
                    scaleX: 1,
                    duration: 150,
                    ease: 'Linear',
                    onComplete: onComplete
                });
            }
        });
    }

    moveTo(scene, x, y, duration = 300, onComplete = null) {
        if (!this.sprite) return;
        
        scene.tweens.add({
            targets: this.sprite,
            x: x,
            y: y,
            duration: duration,
            ease: 'Cubic.easeOut',
            onComplete: onComplete
        });
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }

    static createDeck() {
        const deck = [];
        for (const suit of GameConfig.SUITS) {
            for (const rank of GameConfig.RANKS) {
                deck.push(new Card(suit, rank));
            }
        }
        return deck;
    }

    static createShuffledDeck() {
        return Helpers.shuffleArray(Card.createDeck());
    }
}