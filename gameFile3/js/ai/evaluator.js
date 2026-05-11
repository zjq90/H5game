import { BOARD_SIZE, PLAYER } from '../game/board.js';

const PATTERNS = {
    FIVE: { score: 1000000, count: 5 },
    LIVE_FOUR: { score: 100000, count: 4 },
    RUSH_FOUR: { score: 10000, count: 4 },
    LIVE_THREE: { score: 1000, count: 3 },
    RUSH_THREE: { score: 100, count: 3 },
    LIVE_TWO: { score: 10, count: 2 },
    RUSH_TWO: { score: 1, count: 2 }
};

export class Evaluator {
    constructor() {
        this.directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];
    }

    evaluate(board, player) {
        let score = 0;
        const opponent = player === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;

        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (board.getStone(row, col) === player) {
                    score += this.evaluatePosition(board, row, col, player);
                } else if (board.getStone(row, col) === opponent) {
                    score -= this.evaluatePosition(board, row, col, opponent);
                }
            }
        }

        return score;
    }

    evaluatePosition(board, row, col, player) {
        let score = 0;

        for (const [dx, dy] of this.directions) {
            score += this.evaluateDirection(board, row, col, dx, dy, player);
        }

        return score;
    }

    evaluateDirection(board, row, col, dx, dy, player) {
        let count = 1;
        let emptyStart = 0;
        let emptyEnd = 0;

        let i = 1;
        while (true) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (!this.isValidPos(newRow, newCol)) break;
            
            const stone = board.getStone(newRow, newCol);
            if (stone === player) {
                count++;
            } else if (stone === PLAYER.EMPTY && emptyEnd === 0) {
                emptyEnd++;
            } else {
                break;
            }
            i++;
        }

        i = 1;
        while (true) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (!this.isValidPos(newRow, newCol)) break;
            
            const stone = board.getStone(newRow, newCol);
            if (stone === player) {
                count++;
            } else if (stone === PLAYER.EMPTY && emptyStart === 0) {
                emptyStart++;
            } else {
                break;
            }
            i++;
        }

        return this.calculateScore(count, emptyStart, emptyEnd);
    }

    calculateScore(count, emptyStart, emptyEnd) {
        if (count >= 5) return PATTERNS.FIVE.score;

        const hasEmptySide = emptyStart > 0 || emptyEnd > 0;
        const bothEmpty = emptyStart > 0 && emptyEnd > 0;

        if (count === 4) {
            if (bothEmpty) return PATTERNS.LIVE_FOUR.score;
            if (hasEmptySide) return PATTERNS.RUSH_FOUR.score;
            return 0;
        }

        if (count === 3) {
            if (bothEmpty) return PATTERNS.LIVE_THREE.score;
            if (hasEmptySide) return PATTERNS.RUSH_THREE.score;
            return 0;
        }

        if (count === 2) {
            if (bothEmpty) return PATTERNS.LIVE_TWO.score;
            if (hasEmptySide) return PATTERNS.RUSH_TWO.score;
            return 0;
        }

        return 0;
    }

    isValidPos(row, col) {
        return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
    }

    getCandidateMoves(board, range = 2) {
        const candidates = [];
        const checked = new Set();

        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (board.getStone(row, col) !== PLAYER.EMPTY) {
                    for (let dr = -range; dr <= range; dr++) {
                        for (let dc = -range; dc <= range; dc++) {
                            if (dr === 0 && dc === 0) continue;
                            const nr = row + dr;
                            const nc = col + dc;
                            const key = `${nr},${nc}`;

                            if (this.isValidPos(nr, nc) && 
                                board.getStone(nr, nc) === PLAYER.EMPTY && 
                                !checked.has(key)) {
                                checked.add(key);
                                candidates.push({ row: nr, col: nc });
                            }
                        }
                    }
                }
            }
        }

        if (candidates.length === 0) {
            candidates.push({ row: 7, col: 7 });
        }

        return candidates;
    }

    checkImmediateWin(board, player) {
        const candidates = this.getCandidateMoves(board, 2);
        
        for (const move of candidates) {
            board.placeStone(move.row, move.col, player);
            
            if (board.hasWinner(move.row, move.col, player)) {
                board.undoMove();
                return move;
            }
            
            board.undoMove();
        }

        return null;
    }
}
