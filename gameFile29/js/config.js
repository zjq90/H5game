const GameConfig = {
    CARD_WIDTH: 80,
    CARD_HEIGHT: 120,
    CARD_SPACING: 25,
    TOTAL_CARDS: 108,
    CARDS_PER_PLAYER: 25,
    BOTTOM_CARDS: 8,
    TOTAL_SCORE: 200,
    INITIAL_LEVEL: 2,
    MAX_LEVEL: 14,
    SUITS: ['spades', 'hearts', 'clubs', 'diamonds'],
    SUIT_SYMBOLS: { spades: '♠', hearts: '♥', clubs: '♣', diamonds: '♦' },
    SUIT_COLORS: { spades: '#000000', hearts: '#ff0000', clubs: '#000000', diamonds: '#ff0000' },
    RANKS: ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'],
    RANK_VALUES: { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 },
    SCORE_CARDS: { '5': 5, '10': 10, 'K': 10 },
    PLAYER_POSITIONS: ['bottom', 'right', 'top', 'left'],
    TEAMS: { 0: 'declarer', 1: 'opponent', 2: 'declarer', 3: 'opponent' }
};
