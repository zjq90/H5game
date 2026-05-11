export const BOARD_SIZE = 15;

export const PLAYER = {
    BLACK: 1,
    WHITE: 2,
    EMPTY: 0
};

export class Board {
    constructor() {
        this.reset();
    }

    reset() {
        this.grid = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(PLAYER.EMPTY));
        this.moveHistory = [];
        this.lastMove = null;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
    }

    getStone(row, col) {
        if (!this.isValidPosition(row, col)) return null;
        return this.grid[row][col];
    }

    placeStone(row, col, player) {
        if (!this.isValidPosition(row, col)) return false;
        if (this.grid[row][col] !== PLAYER.EMPTY) return false;

        this.grid[row][col] = player;
        this.moveHistory.push({ row, col, player });
        this.lastMove = { row, col, player };
        return true;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return null;

        const lastMove = this.moveHistory.pop();
        this.grid[lastMove.row][lastMove.col] = PLAYER.EMPTY;
        
        if (this.moveHistory.length > 0) {
            const prev = this.moveHistory[this.moveHistory.length - 1];
            this.lastMove = { row: prev.row, col: prev.col, player: prev.player };
        } else {
            this.lastMove = null;
        }

        return lastMove;
    }

    getMoveCount() {
        return this.moveHistory.length;
    }

    getMoveHistory() {
        return [...this.moveHistory];
    }

    hasWinner(row, col, player) {
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];

        for (const [dx, dy] of directions) {
            let count = 1;

            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (!this.isValidPosition(newRow, newCol)) break;
                if (this.grid[newRow][newCol] !== player) break;
                count++;
            }

            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (!this.isValidPosition(newRow, newCol)) break;
                if (this.grid[newRow][newCol] !== player) break;
                count++;
            }

            if (count >= 5) {
                return true;
            }
        }

        return false;
    }

    isFull() {
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (this.grid[row][col] === PLAYER.EMPTY) {
                    return false;
                }
            }
        }
        return true;
    }

    getWinningLine(row, col, player) {
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];

        for (const [dx, dy] of directions) {
            const line = [{ row, col }];

            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (!this.isValidPosition(newRow, newCol)) break;
                if (this.grid[newRow][newCol] !== player) break;
                line.push({ row: newRow, col: newCol });
            }

            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (!this.isValidPosition(newRow, newCol)) break;
                if (this.grid[newRow][newCol] !== player) break;
                line.unshift({ row: newRow, col: newCol });
            }

            if (line.length >= 5) {
                return line;
            }
        }

        return null;
    }
}
