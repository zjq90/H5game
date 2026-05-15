class MahjongTile {
    constructor(suit, value, id) {
        this.suit = suit;
        this.value = value;
        this.id = id;
        this.isHidden = false;
        this.isSelected = false;
        this.isJustPlayed = false;
    }

    static get SUITS() {
        return {
            WAN: 'wan',
            TIAO: 'tiao',
            TONG: 'tong',
            FENG: 'feng',
            JIAN: 'jian'
        };
    }

    static get WIND_TILES() {
        return ['东', '南', '西', '北'];
    }

    static get DRAGON_TILES() {
        return ['中', '发', '白'];
    }

    getCharacter() {
        if (this.suit === MahjongTile.SUITS.WAN) {
            return this.value + '万';
        } else if (this.suit === MahjongTile.SUITS.TIAO) {
            return this.value + '条';
        } else if (this.suit === MahjongTile.SUITS.TONG) {
            return this.value + '筒';
        } else if (this.suit === MahjongTile.SUITS.FENG) {
            return MahjongTile.WIND_TILES[this.value - 1];
        } else if (this.suit === MahjongTile.SUITS.JIAN) {
            return MahjongTile.DRAGON_TILES[this.value - 1];
        }
        return '';
    }

    getSuitName() {
        const names = {
            [MahjongTile.SUITS.WAN]: '万子',
            [MahjongTile.SUITS.TIAO]: '条子',
            [MahjongTile.SUITS.TONG]: '筒子',
            [MahjongTile.SUITS.FENG]: '风牌',
            [MahjongTile.SUITS.JIAN]: '箭牌'
        };
        return names[this.suit] || '';
    }

    isHonor() {
        return this.suit === MahjongTile.SUITS.FENG || this.suit === MahjongTile.SUITS.JIAN;
    }

    isSimple() {
        return !this.isHonor();
    }

    isTerminal() {
        return this.isSimple() && (this.value === 1 || this.value === 9);
    }

    equals(other) {
        return this.suit === other.suit && this.value === other.value;
    }

    compareTo(other) {
        const suitOrder = [
            MahjongTile.SUITS.WAN,
            MahjongTile.SUITS.TIAO,
            MahjongTile.SUITS.TONG,
            MahjongTile.SUITS.FENG,
            MahjongTile.SUITS.JIAN
        ];
        const thisSuitIndex = suitOrder.indexOf(this.suit);
        const otherSuitIndex = suitOrder.indexOf(other.suit);
        if (thisSuitIndex !== otherSuitIndex) {
            return thisSuitIndex - otherSuitIndex;
        }
        return this.value - other.value;
    }

    clone() {
        const tile = new MahjongTile(this.suit, this.value, this.id);
        tile.isHidden = this.isHidden;
        tile.isSelected = this.isSelected;
        return tile;
    }

    static createFullDeck() {
        const deck = [];
        let id = 0;
        for (let copy = 0; copy < 4; copy++) {
            for (const suit of [MahjongTile.SUITS.WAN, MahjongTile.SUITS.TIAO, MahjongTile.SUITS.TONG]) {
                for (let value = 1; value <= 9; value++) {
                    deck.push(new MahjongTile(suit, value, id++));
                }
            }
            for (let value = 1; value <= 4; value++) {
                deck.push(new MahjongTile(MahjongTile.SUITS.FENG, value, id++));
            }
            for (let value = 1; value <= 3; value++) {
                deck.push(new MahjongTile(MahjongTile.SUITS.JIAN, value, id++));
            }
        }
        return deck;
    }

    static shuffle(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MahjongTile;
}