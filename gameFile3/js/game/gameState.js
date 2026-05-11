import { Board, PLAYER } from './board.js';

export const GAME_STATUS = {
    PLAYING: 'playing',
    BLACK_WINS: 'black_wins',
    WHITE_WINS: 'white_wins',
    DRAW: 'draw'
};

export class GameState {
    constructor() {
        this.board = new Board();
        this.currentPlayer = PLAYER.BLACK;
        this.status = GAME_STATUS.PLAYING;
        this.winningLine = null;
        this.difficulty = 'medium';
    }

    reset() {
        this.board.reset();
        this.currentPlayer = PLAYER.BLACK;
        this.status = GAME_STATUS.PLAYING;
        this.winningLine = null;
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }

    makeMove(row, col) {
        if (this.status !== GAME_STATUS.PLAYING) {
            return false;
        }

        const placed = this.board.placeStone(row, col, this.currentPlayer);
        if (!placed) return false;

        if (this.board.hasWinner(row, col, this.currentPlayer)) {
            this.winningLine = this.board.getWinningLine(row, col, this.currentPlayer);
            this.status = this.currentPlayer === PLAYER.BLACK 
                ? GAME_STATUS.BLACK_WINS 
                : GAME_STATUS.WHITE_WINS;
            return true;
        }

        if (this.board.isFull()) {
            this.status = GAME_STATUS.DRAW;
            return true;
        }

        this.currentPlayer = this.currentPlayer === PLAYER.BLACK 
            ? PLAYER.WHITE 
            : PLAYER.BLACK;

        return true;
    }

    undoMove() {
        if (this.board.getMoveCount() === 0) return null;

        const undoneMove = this.board.undoMove();
        if (undoneMove) {
            this.currentPlayer = undoneMove.player;
            this.status = GAME_STATUS.PLAYING;
            this.winningLine = null;
        }
        return undoneMove;
    }

    isGameOver() {
        return this.status !== GAME_STATUS.PLAYING;
    }

    getWinner() {
        if (this.status === GAME_STATUS.BLACK_WINS) return PLAYER.BLACK;
        if (this.status === GAME_STATUS.WHITE_WINS) return PLAYER.WHITE;
        return null;
    }

    getMoveHistory() {
        return this.board.getMoveHistory();
    }

    getMoveCount() {
        return this.board.getMoveCount();
    }

    isPlayerTurn() {
        return this.currentPlayer === PLAYER.BLACK;
    }
}
