const Game = {
    timerInterval: null,
    comboTimer: null,
    isProcessing: false,

    init() {
        initGameState();
        AudioManager.init();
        AnimationManager.init();
        UIManager.init();

        this.simulateLoading();
    },

    simulateLoading() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setTimeout(() => {
                    UIManager.showScreen('mainMenu');
                    AudioManager.playGameStart();
                }, 500);
            }
            UIManager.updateLoadingProgress(progress);
        }, 200);
    },

    startGame(levelNum) {
        if (levelNum > GameState.unlockedLevel) {
            return;
        }

        const level = GameConfig.LEVELS[levelNum - 1];
        resetLevelState(levelNum);

        GameState.board = GameLogic.generateBoard(level.rows, level.cols, level.iconCount);
        
        let attempts = 0;
        while (!GameLogic.findMatchablePair(GameState.board) && attempts < GameConfig.GAME.SHUFFLE_ATTEMPTS) {
            GameState.board = GameLogic.generateBoard(level.rows, level.cols, level.iconCount);
            attempts++;
        }

        UIManager.showScreen('game');
        UIManager.hideAllModals();
        UIManager.renderBoard(GameState.board);
        UIManager.updateLevel(levelNum);
        UIManager.updateScore(0);
        UIManager.updateTargetScore(level.targetScore);
        UIManager.updateTime(level.time);
        UIManager.updateCombo(0);
        UIManager.updateTools();

        GameState.isPlaying = true;
        this.startTimer();
    },

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        this.timerInterval = setInterval(() => {
            if (!GameState.isPaused && GameState.isPlaying) {
                GameState.timeLeft--;
                UIManager.updateTime(GameState.timeLeft);

                if (GameState.timeLeft <= 0) {
                    this.checkGameEnd();
                }
            }
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    handleCardClick(card) {
        if (!GameState.isPlaying || GameState.isPaused || this.isProcessing || card.matched) {
            return;
        }

        AudioManager.resume();

        if (!GameState.selectedCard) {
            GameState.selectedCard = card;
            UIManager.selectCard(card);
        } else if (GameState.selectedCard === card) {
            UIManager.deselectCard(card);
            GameState.selectedCard = null;
        } else {
            this.isProcessing = true;
            const firstCard = GameState.selectedCard;
            const secondCard = card;

            const path = GameLogic.canConnect(firstCard, secondCard, GameState.board);

            if (path) {
                UIManager.highlightPath(path);
                UIManager.matchCards(firstCard, secondCard, path);
                firstCard.matched = true;
                secondCard.matched = true;
                GameState.matchedPairs++;

                GameState.combo++;
                const scoreGain = GameLogic.calculateScore(GameState.combo);
                GameState.score += scoreGain;

                UIManager.updateScore(GameState.score);
                UIManager.updateCombo(GameState.combo);

                if (GameState.combo > 1 && firstCard.element) {
                    const center = GameLogic.getCardCenter(firstCard.element);
                    UIManager.showComboEffect(center.x, center.y - 30, GameState.combo);
                }

                if (this.comboTimer) {
                    clearTimeout(this.comboTimer);
                }
                this.comboTimer = setTimeout(() => {
                    GameState.combo = 0;
                    UIManager.updateCombo(0);
                }, 3000);

                setTimeout(() => {
                    this.isProcessing = false;
                    this.checkGameEnd();
                }, 800);
            } else {
                UIManager.noMatchCards(firstCard, secondCard);
                GameState.combo = 0;
                UIManager.updateCombo(0);
                this.isProcessing = false;
            }

            GameState.selectedCard = null;
        }
    },

    checkGameEnd() {
        const level = GameConfig.LEVELS[GameState.currentLevel - 1];

        if (GameLogic.checkWin(GameState.matchedPairs, GameState.totalPairs)) {
            this.stopTimer();
            GameState.isPlaying = false;

            const timeBonus = GameLogic.calculateTimeBonus(GameState.timeLeft);
            GameState.score += timeBonus;
            UIManager.updateScore(GameState.score);

            if (!GameState.completedLevels.includes(GameState.currentLevel)) {
                GameState.completedLevels.push(GameState.currentLevel);
            }

            if (GameState.currentLevel >= GameState.unlockedLevel && 
                GameState.currentLevel < GameConfig.LEVELS.length) {
                GameState.unlockedLevel = GameState.currentLevel + 1;
            }

            GameState.totalScore += GameState.score;
            if (GameState.score > GameState.highScore) {
                GameState.highScore = GameState.score;
            }

            saveGameState();

            setTimeout(() => {
                UIManager.showWin(GameState.currentLevel, GameState.score, timeBonus);
            }, 500);
        } else if (GameLogic.checkLose(GameState.timeLeft, GameState.score, level.targetScore)) {
            this.stopTimer();
            GameState.isPlaying = false;

            setTimeout(() => {
                UIManager.showLose(GameState.currentLevel, GameState.score, level.targetScore);
            }, 500);
        } else if (!GameLogic.findMatchablePair(GameState.board)) {
            GameState.board = GameLogic.shuffleBoard(GameState.board);
            UIManager.updateBoardDisplay();
        }
    },

    pauseGame() {
        if (!GameState.isPlaying) return;
        GameState.isPaused = true;
        UIManager.showModal('pause');
    },

    resumeGame() {
        GameState.isPaused = false;
        UIManager.hideModal('pause');
    },

    restartLevel() {
        UIManager.hideAllModals();
        this.startGame(GameState.currentLevel);
    },

    quitGame() {
        this.stopTimer();
        GameState.isPlaying = false;
        UIManager.hideAllModals();
        UIManager.showScreen('mainMenu');
    },

    nextLevel() {
        UIManager.hideModal('win');
        const nextLevelNum = GameState.currentLevel + 1;
        if (nextLevelNum <= GameConfig.LEVELS.length) {
            this.startGame(nextLevelNum);
        } else {
            UIManager.showScreen('mainMenu');
        }
    },

    useHint() {
        if (!GameState.isPlaying || GameState.isPaused || GameState.tools.hint <= 0) {
            return;
        }

        const pair = GameLogic.findMatchablePair(GameState.board);
        if (pair) {
            GameState.tools.hint--;
            UIManager.updateTools();
            UIManager.showHint(pair.card1, pair.card2);
        }
    },

    useShuffle() {
        if (!GameState.isPlaying || GameState.isPaused || GameState.tools.shuffle <= 0) {
            return;
        }

        GameState.tools.shuffle--;
        UIManager.updateTools();
        GameState.board = GameLogic.shuffleBoard(GameState.board);
        UIManager.updateBoardDisplay();
        UIManager.showShuffleAnimation();
    },

    useAddTime() {
        if (!GameState.isPlaying || GameState.isPaused || GameState.tools.addTime <= 0) {
            return;
        }

        GameState.tools.addTime--;
        GameState.timeLeft += GameConfig.TOOLS.ADD_TIME_SECONDS;
        UIManager.updateTools();
        UIManager.updateTime(GameState.timeLeft);
        UIManager.showAddTimeAnimation();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});

window.debugGame = {
    checkConnection: function(row1, col1, row2, col2) {
        const card1 = GameState.board[row1][col1];
        const card2 = GameState.board[row2][col2];
        console.log('Card1:', card1);
        console.log('Card2:', card2);
        
        if (card1.icon !== card2.icon) {
            console.log('Icons are different!');
            return null;
        }
        
        const path = GameLogic.canConnect(card1, card2, GameState.board);
        console.log('Path found:', path);
        return path;
    },
    
    findAllMatches: function() {
        const matches = [];
        for (let r1 = 1; r1 < GameState.board.length - 1; r1++) {
            for (let c1 = 1; c1 < GameState.board[0].length - 1; c1++) {
                const card1 = GameState.board[r1][c1];
                if (card1.matched) continue;
                
                for (let r2 = 1; r2 < GameState.board.length - 1; r2++) {
                    for (let c2 = 1; c2 < GameState.board[0].length - 1; c2++) {
                        if (r1 === r2 && c1 === c2) continue;
                        const card2 = GameState.board[r2][c2];
                        if (card2.matched) continue;
                        if (card1.icon !== card2.icon) continue;
                        
                        const path = GameLogic.canConnect(card1, card2, GameState.board);
                        if (path) {
                            matches.push({
                                from: {row: r1, col: c1, icon: card1.icon},
                                to: {row: r2, col: c2, icon: card2.icon},
                                path: path
                            });
                        }
                    }
                }
            }
        }
        console.log('Found', matches.length, 'matches:', matches);
        return matches;
    }
};