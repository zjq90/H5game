class Deck {
    constructor() {
        this.cards = [];
        this.init();
    }

    init() {
        this.cards = [];
        for (let i = 0; i < 2; i++) {
            for (const suit of GameConfig.SUITS) {
                for (const rank of GameConfig.RANKS) {
                    this.cards.push(new Card(suit, rank, false, null, i));
                }
            }
            this.cards.push(new Card(null, null, true, 'big', i));
            this.cards.push(new Card(null, null, true, 'small', i));
        }
    }

    shuffle(seed = Date.now()) {
        let random = this.seededRandom(seed);
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
        return this;
    }

    seededRandom(seed) {
        return function() {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    deal() {
        const players = [[], [], [], []];
        const bottom = [];
        for (let i = 0; i < 25; i++) {
            for (let j = 0; j < 4; j++) {
                players[j].push(this.cards.pop());
            }
        }
        for (let i = 0; i < 8; i++) {
            bottom.push(this.cards.pop());
        }
        return { players, bottom };
    }

    getCards() {
        return this.cards;
    }
}
