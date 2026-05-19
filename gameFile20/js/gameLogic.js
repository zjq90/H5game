const GameLogic = {
    generateBoard(rows, cols, iconCount) {
        const totalCards = rows * cols;
        const pairsNeeded = totalCards / 2;
        const icons = GameConfig.CARD_ICONS.slice(0, iconCount);
        
        let cards = [];
        for (let i = 0; i < pairsNeeded; i++) {
            const icon = icons[i % icons.length];
            cards.push(icon, icon);
        }
        
        cards = this.shuffleArray(cards);
        
        const board = [];
        for (let r = 0; r < rows + 2; r++) {
            board[r] = [];
            for (let c = 0; c < cols + 2; c++) {
                if (r === 0 || r === rows + 1 || c === 0 || c === cols + 1) {
                    board[r][c] = null;
                } else {
                    board[r][c] = {
                        icon: cards[(r - 1) * cols + (c - 1)],
                        row: r,
                        col: c,
                        matched: false,
                        element: null
                    };
                }
            }
        }
        
        return board;
    },

    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    },

    canConnect(card1, card2, board) {
        if (!card1 || !card2 || card1 === card2 || 
            card1.icon !== card2.icon || card1.matched || card2.matched) {
            return null;
        }

        const path = this.findPath(card1, card2, board);
        return path;
    },

    findPath(card1, card2, board) {
        const r1 = card1.row, c1 = card1.col;
        const r2 = card2.row, c2 = card2.col;

        let path = this.checkZeroTurn(r1, c1, r2, c2, board);
        if (path) return path;

        path = this.checkOneTurn(r1, c1, r2, c2, board);
        if (path) return path;

        path = this.checkTwoTurns(r1, c1, r2, c2, board);
        if (path) return path;

        return null;
    },

    isLineClear(r1, c1, r2, c2, board) {
        if (r1 === r2) {
            const minC = Math.min(c1, c2);
            const maxC = Math.max(c1, c2);
            for (let c = minC + 1; c < maxC; c++) {
                const cell = board[r1][c];
                if (cell !== null && cell !== undefined && !cell.matched) {
                    return false;
                }
            }
            return true;
        }

        if (c1 === c2) {
            const minR = Math.min(r1, r2);
            const maxR = Math.max(r1, r2);
            for (let r = minR + 1; r < maxR; r++) {
                const cell = board[r][c1];
                if (cell !== null && cell !== undefined && !cell.matched) {
                    return false;
                }
            }
            return true;
        }

        return false;
    },

    checkZeroTurn(r1, c1, r2, c2, board) {
        if (r1 !== r2 && c1 !== c2) return null;

        if (this.isLineClear(r1, c1, r2, c2, board)) {
            return [
                { row: r1, col: c1 },
                { row: r2, col: c2 }
            ];
        }
        return null;
    },

    checkOneTurn(r1, c1, r2, c2, board) {
        const corner1 = { row: r1, col: c2 };
        if (this.isLineClear(r1, c1, corner1.row, corner1.col, board) &&
            this.isLineClear(corner1.row, corner1.col, r2, c2, board)) {
            return [
                { row: r1, col: c1 },
                corner1,
                { row: r2, col: c2 }
            ];
        }

        const corner2 = { row: r2, col: c1 };
        if (this.isLineClear(r1, c1, corner2.row, corner2.col, board) &&
            this.isLineClear(corner2.row, corner2.col, r2, c2, board)) {
            return [
                { row: r1, col: c1 },
                corner2,
                { row: r2, col: c2 }
            ];
        }

        return null;
    },

    checkTwoTurns(r1, c1, r2, c2, board) {
        const maxRow = board.length - 1;
        const maxCol = board[0].length - 1;

        for (let c = 0; c <= maxCol; c++) {
            const mid1 = { row: r1, col: c };
            const mid2 = { row: r2, col: c };
            
            if (this.isLineClear(r1, c1, mid1.row, mid1.col, board) &&
                this.isLineClear(mid1.row, mid1.col, mid2.row, mid2.col, board) &&
                this.isLineClear(mid2.row, mid2.col, r2, c2, board)) {
                return [
                    { row: r1, col: c1 },
                    mid1,
                    mid2,
                    { row: r2, col: c2 }
                ];
            }
        }

        for (let r = 0; r <= maxRow; r++) {
            const mid1 = { row: r, col: c1 };
            const mid2 = { row: r, col: c2 };
            
            if (this.isLineClear(r1, c1, mid1.row, mid1.col, board) &&
                this.isLineClear(mid1.row, mid1.col, mid2.row, mid2.col, board) &&
                this.isLineClear(mid2.row, mid2.col, r2, c2, board)) {
                return [
                    { row: r1, col: c1 },
                    mid1,
                    mid2,
                    { row: r2, col: c2 }
                ];
            }
        }

        return null;
    },

    isPassable(row, col, board) {
        const cell = board[row][col];
        return cell === null || cell.matched;
    },

    findMatchablePair(board) {
        const unmatchedCards = [];
        for (let r = 1; r < board.length - 1; r++) {
            for (let c = 1; c < board[0].length - 1; c++) {
                if (board[r][c] && !board[r][c].matched) {
                    unmatchedCards.push(board[r][c]);
                }
            }
        }

        for (let i = 0; i < unmatchedCards.length; i++) {
            for (let j = i + 1; j < unmatchedCards.length; j++) {
                const path = this.canConnect(unmatchedCards[i], unmatchedCards[j], board);
                if (path) {
                    return { card1: unmatchedCards[i], card2: unmatchedCards[j], path: path };
                }
            }
        }

        return null;
    },

    shuffleBoard(board) {
        const unmatchedCards = [];
        const positions = [];

        for (let r = 1; r < board.length - 1; r++) {
            for (let c = 1; c < board[0].length - 1; c++) {
                if (board[r][c] && !board[r][c].matched) {
                    unmatchedCards.push(board[r][c].icon);
                    positions.push({ row: r, col: c });
                }
            }
        }

        const shuffledIcons = this.shuffleArray(unmatchedCards);

        positions.forEach((pos, index) => {
            board[pos.row][pos.col].icon = shuffledIcons[index];
        });

        let attempts = 0;
        while (!this.findMatchablePair(board) && attempts < GameConfig.GAME.SHUFFLE_ATTEMPTS) {
            const reshuffledIcons = this.shuffleArray(unmatchedCards);
            positions.forEach((pos, index) => {
                board[pos.row][pos.col].icon = reshuffledIcons[index];
            });
            attempts++;
        }

        return board;
    },

    calculateScore(combo) {
        let baseScore = GameConfig.SCORING.BASE_SCORE;
        if (combo > 1) {
            baseScore *= Math.pow(GameConfig.SCORING.COMBO_MULTIPLIER, combo - 1);
        }
        return Math.floor(baseScore);
    },

    calculateTimeBonus(timeLeft) {
        return timeLeft * GameConfig.SCORING.TIME_BONUS_PER_SECOND;
    },

    checkWin(matchedPairs, totalPairs) {
        return matchedPairs >= totalPairs;
    },

    checkLose(timeLeft, score, targetScore) {
        return timeLeft <= 0 && score < targetScore;
    },

    getCardCenter(cardElement) {
        const rect = cardElement.getBoundingClientRect();
        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
    },

    convertPathToScreenPoints(path, boardElement) {
        const screenPoints = [];
        const boardRect = boardElement.getBoundingClientRect();

        path.forEach(point => {
            const cardElement = document.querySelector(`[data-row="${point.row}"][data-col="${point.col}"]`);
            if (cardElement) {
                const center = this.getCardCenter(cardElement);
                screenPoints.push(center);
            } else {
                const cardWidth = 60 + 8;
                const cardHeight = 80 + 8;
                const x = boardRect.left + (point.col - 1) * cardWidth + cardWidth / 2;
                const y = boardRect.top + (point.row - 1) * cardHeight + cardHeight / 2;
                screenPoints.push({ x, y });
            }
        });

        return screenPoints;
    }
};