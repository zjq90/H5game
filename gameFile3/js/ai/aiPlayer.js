import { PLAYER } from '../game/board.js';
import { Evaluator } from './evaluator.js';

const DIFFICULTY_CONFIG = {
    easy: {
        depth: 1,
        randomFactor: 0.4,
        candidateRange: 1
    },
    medium: {
        depth: 2,
        randomFactor: 0.15,
        candidateRange: 2
    },
    hard: {
        depth: 3,
        randomFactor: 0.05,
        candidateRange: 2
    },
    expert: {
        depth: 4,
        randomFactor: 0,
        candidateRange: 2
    }
};

export class AIPlayer {
    constructor(difficulty = 'medium') {
        this.evaluator = new Evaluator();
        this.setDifficulty(difficulty);
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        this.config = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.medium;
    }

    getMove(board, aiPlayer = PLAYER.WHITE) {
        if (Math.random() < this.config.randomFactor) {
            return this.getRandomMove(board);
        }

        const immediateWin = this.evaluator.checkImmediateWin(board, aiPlayer);
        if (immediateWin) {
            return immediateWin;
        }

        const opponent = aiPlayer === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;
        const immediateBlock = this.evaluator.checkImmediateWin(board, opponent);
        if (immediateBlock) {
            return immediateBlock;
        }

        const result = this.minimax(
            board,
            this.config.depth,
            -Infinity,
            Infinity,
            true,
            aiPlayer
        );

        return result.move;
    }

    getRandomMove(board) {
        const candidates = this.evaluator.getCandidateMoves(board, 1);
        if (candidates.length === 0) {
            return { row: 7, col: 7 };
        }
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    minimax(board, depth, alpha, beta, isMaximizing, aiPlayer) {
        const opponent = aiPlayer === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;

        if (depth === 0 || this.isTerminal(board)) {
            return { score: this.evaluator.evaluate(board, aiPlayer) };
        }

        const currentPlayer = isMaximizing ? aiPlayer : opponent;
        const candidates = this.evaluator.getCandidateMoves(board, this.config.candidateRange);

        if (candidates.length === 0) {
            return { score: this.evaluator.evaluate(board, aiPlayer) };
        }

        this.sortCandidates(board, candidates, currentPlayer);

        let bestMove = candidates[0];

        if (isMaximizing) {
            let maxScore = -Infinity;

            for (const move of candidates) {
                board.placeStone(move.row, move.col, currentPlayer);
                const result = this.minimax(board, depth - 1, alpha, beta, false, aiPlayer);
                board.undoMove();

                if (result.score > maxScore) {
                    maxScore = result.score;
                    bestMove = move;
                }

                alpha = Math.max(alpha, maxScore);
                if (beta <= alpha) break;
            }

            return { move: bestMove, score: maxScore };
        } else {
            let minScore = Infinity;

            for (const move of candidates) {
                board.placeStone(move.row, move.col, currentPlayer);
                const result = this.minimax(board, depth - 1, alpha, beta, true, aiPlayer);
                board.undoMove();

                if (result.score < minScore) {
                    minScore = result.score;
                    bestMove = move;
                }

                beta = Math.min(beta, minScore);
                if (beta <= alpha) break;
            }

            return { move: bestMove, score: minScore };
        }
    }

    sortCandidates(board, candidates, player) {
        candidates.sort((a, b) => {
            board.placeStone(a.row, a.col, player);
            const scoreA = this.evaluator.evaluate(board, player);
            board.undoMove();

            board.placeStone(b.row, b.col, player);
            const scoreB = this.evaluator.evaluate(board, player);
            board.undoMove();

            return scoreB - scoreA;
        });
    }

    isTerminal(board) {
        const history = board.getMoveHistory();
        if (history.length === 0) return false;

        const lastMove = history[history.length - 1];
        if (board.hasWinner(lastMove.row, lastMove.col, lastMove.player)) {
            return true;
        }

        return board.isFull();
    }
}
