const UIManager = {
    screens: {},
    modals: {},

    init() {
        this.screens = {
            loading: document.getElementById('loading-screen'),
            mainMenu: document.getElementById('main-menu'),
            levelSelect: document.getElementById('level-select'),
            game: document.getElementById('game-screen'),
            rank: document.getElementById('rank-screen'),
            user: document.getElementById('user-screen')
        };

        this.modals = {
            pause: document.getElementById('pause-modal'),
            win: document.getElementById('win-modal'),
            lose: document.getElementById('lose-modal')
        };

        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('btn-start').addEventListener('click', () => {
            AudioManager.playClick();
            Game.startGame(1);
        });

        document.getElementById('btn-levels').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('levelSelect');
            this.renderLevelGrid();
        });

        document.getElementById('btn-rank').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('rank');
        });

        document.getElementById('btn-user').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('user');
            this.updateUserStats();
        });

        document.getElementById('btn-back-menu').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('mainMenu');
        });

        document.getElementById('btn-back-rank').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('mainMenu');
        });

        document.getElementById('btn-back-user').addEventListener('click', () => {
            AudioManager.playClick();
            this.showScreen('mainMenu');
        });

        document.getElementById('btn-pause').addEventListener('click', () => {
            AudioManager.playClick();
            Game.pauseGame();
        });

        document.getElementById('btn-resume').addEventListener('click', () => {
            AudioManager.playClick();
            Game.resumeGame();
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            AudioManager.playClick();
            Game.restartLevel();
        });

        document.getElementById('btn-quit').addEventListener('click', () => {
            AudioManager.playClick();
            Game.quitGame();
        });

        document.getElementById('btn-next-level').addEventListener('click', () => {
            AudioManager.playClick();
            Game.nextLevel();
        });

        document.getElementById('btn-win-menu').addEventListener('click', () => {
            AudioManager.playClick();
            this.hideModal('win');
            this.showScreen('mainMenu');
        });

        document.getElementById('btn-retry').addEventListener('click', () => {
            AudioManager.playClick();
            Game.restartLevel();
        });

        document.getElementById('btn-lose-menu').addEventListener('click', () => {
            AudioManager.playClick();
            this.hideModal('lose');
            this.showScreen('mainMenu');
        });

        document.getElementById('btn-hint').addEventListener('click', () => {
            AudioManager.playClick();
            Game.useHint();
        });

        document.getElementById('btn-shuffle').addEventListener('click', () => {
            AudioManager.playClick();
            Game.useShuffle();
        });

        document.getElementById('btn-addtime').addEventListener('click', () => {
            AudioManager.playClick();
            Game.useAddTime();
        });
    },

    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            if (screen) {
                screen.style.display = 'none';
                screen.classList.remove('active');
            }
        });

        const screen = this.screens[screenName];
        if (screen) {
            AnimationManager.fadeIn(screen);
        }
    },

    showModal(modalName) {
        const modal = this.modals[modalName];
        if (modal) {
            modal.classList.add('active');
        }
    },

    hideModal(modalName) {
        const modal = this.modals[modalName];
        if (modal) {
            modal.classList.remove('active');
        }
    },

    hideAllModals() {
        Object.values(this.modals).forEach(modal => {
            if (modal) {
                modal.classList.remove('active');
            }
        });
    },

    renderLevelGrid() {
        const levelGrid = document.getElementById('level-grid');
        levelGrid.innerHTML = '';

        GameConfig.LEVELS.forEach((level, index) => {
            const levelNum = index + 1;
            const isUnlocked = levelNum <= GameState.unlockedLevel;
            const isCompleted = GameState.completedLevels.includes(levelNum);

            const card = document.createElement('div');
            card.className = `level-card ${isCompleted ? 'completed' : ''} ${!isUnlocked ? 'locked' : ''}`;
            card.innerHTML = `
                <span class="level-num">${levelNum}</span>
                <span class="level-info">${level.name}</span>
            `;

            if (isUnlocked) {
                card.addEventListener('click', () => {
                    AudioManager.playClick();
                    Game.startGame(levelNum);
                });
            }

            levelGrid.appendChild(card);
        });
    },

    renderBoard(board) {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        const rows = board.length - 2;
        const cols = board[0].length - 2;

        const cardGrid = document.createElement('div');
        cardGrid.className = 'card-grid';
        cardGrid.style.gridTemplateColumns = `repeat(${cols}, 60px)`;
        cardGrid.style.gridTemplateRows = `repeat(${rows}, 80px)`;

        for (let r = 1; r <= rows; r++) {
            for (let c = 1; c <= cols; c++) {
                const cardData = board[r][c];
                const card = document.createElement('div');
                card.className = `card ${cardData.matched ? 'matched empty' : ''}`;
                card.dataset.row = r;
                card.dataset.col = c;
                card.innerHTML = `<span class="card-icon">${cardData.icon}</span>`;

                if (!cardData.matched) {
                    card.addEventListener('click', () => {
                        Game.handleCardClick(cardData);
                    });
                }

                cardData.element = card;
                cardGrid.appendChild(card);
            }
        }

        gameBoard.appendChild(cardGrid);
    },

    updateBoardDisplay() {
        for (let r = 1; r < GameState.board.length - 1; r++) {
            for (let c = 1; c < GameState.board[0].length - 1; c++) {
                const cardData = GameState.board[r][c];
                if (cardData && cardData.element) {
                    const iconElement = cardData.element.querySelector('.card-icon');
                    if (iconElement) {
                        iconElement.textContent = cardData.icon;
                    }
                    if (cardData.matched) {
                        cardData.element.classList.add('matched', 'empty');
                    } else {
                        cardData.element.classList.remove('matched', 'empty');
                    }
                }
            }
        }
    },

    selectCard(card) {
        if (card && card.element) {
            card.element.classList.add('selected');
            AudioManager.playSelect();
        }
    },

    deselectCard(card) {
        if (card && card.element) {
            card.element.classList.remove('selected');
        }
    },

    matchCards(card1, card2, path) {
        const boardElement = document.querySelector('.card-grid');
        const screenPoints = GameLogic.convertPathToScreenPoints(path, boardElement);
        AnimationManager.drawConnectionPath(screenPoints, GameConfig.COLORS.SUCCESS);

        setTimeout(() => {
            if (card1.element) {
                card1.element.classList.add('matched');
                const center1 = GameLogic.getCardCenter(card1.element);
                AnimationManager.createMatchParticles(center1.x, center1.y);
            }
            if (card2.element) {
                card2.element.classList.add('matched');
                const center2 = GameLogic.getCardCenter(card2.element);
                AnimationManager.createMatchParticles(center2.x, center2.y);
            }
            AudioManager.playMatch();

            setTimeout(() => {
                if (card1.element) card1.element.classList.add('empty');
                if (card2.element) card2.element.classList.add('empty');
            }, 500);
        }, 300);
    },

    noMatchCards(card1, card2) {
        if (card1 && card1.element) {
            AnimationManager.shakeElement(card1.element);
            card1.element.classList.remove('selected');
        }
        if (card2 && card2.element) {
            AnimationManager.shakeElement(card2.element);
            card2.element.classList.remove('selected');
        }
        AudioManager.playNoMatch();
    },

    updateScore(score) {
        document.getElementById('current-score').textContent = score;
    },

    updateTime(time) {
        document.getElementById('time-left').textContent = Math.max(0, time);
    },

    updateLevel(level) {
        document.getElementById('current-level').textContent = level;
    },

    updateTargetScore(target) {
        document.getElementById('target-score').textContent = target;
    },

    updateCombo(combo) {
        document.getElementById('combo-count').textContent = combo;
        if (combo > 1) {
            AudioManager.playCombo(combo);
        }
    },

    updateTools() {
        document.getElementById('hint-count').textContent = GameState.tools.hint;
        document.getElementById('shuffle-count').textContent = GameState.tools.shuffle;
        document.getElementById('addtime-count').textContent = GameState.tools.addTime;

        document.getElementById('btn-hint').disabled = GameState.tools.hint <= 0;
        document.getElementById('btn-shuffle').disabled = GameState.tools.shuffle <= 0;
        document.getElementById('btn-addtime').disabled = GameState.tools.addTime <= 0;
    },

    showWin(level, score, reward) {
        document.getElementById('win-level').textContent = level;
        document.getElementById('win-score').textContent = score;
        document.getElementById('win-reward').textContent = `+${reward}`;
        this.showModal('win');
        AudioManager.playWin();
    },

    showLose(level, score, target) {
        document.getElementById('lose-level').textContent = level;
        document.getElementById('lose-score').textContent = score;
        document.getElementById('lose-target').textContent = target;
        this.showModal('lose');
        AudioManager.playLose();
    },

    updateUserStats() {
        document.getElementById('user-levels').textContent = GameState.completedLevels.length;
        document.getElementById('user-total-score').textContent = GameState.totalScore;
    },

    updateLoadingProgress(progress) {
        const loadingProgress = document.querySelector('.loading-progress');
        if (loadingProgress) {
            loadingProgress.style.width = `${progress}%`;
        }
    },

    showHint(card1, card2) {
        if (card1 && card1.element) {
            card1.element.classList.add('hint');
        }
        if (card2 && card2.element) {
            card2.element.classList.add('hint');
        }
        AudioManager.playHint();

        setTimeout(() => {
            if (card1 && card1.element) {
                card1.element.classList.remove('hint');
            }
            if (card2 && card2.element) {
                card2.element.classList.remove('hint');
            }
        }, 2000);
    },

    showShuffleAnimation() {
        AudioManager.playShuffle();
    },

    showAddTimeAnimation() {
        AudioManager.playAddTime();
        const timeElement = document.getElementById('time-left');
        AnimationManager.pulseElement(timeElement);
    },

    showComboEffect(x, y, combo) {
        AnimationManager.showComboPopup(x, y, combo);
    },

    highlightPath(path) {
        if (!path) return;
        
        console.log('Highlighting path:', path);
        
        path.forEach(point => {
            const card = document.querySelector(`[data-row="${point.row}"][data-col="${point.col}"]`);
            if (card) {
                card.style.boxShadow = '0 0 15px 5px #ff0000';
                setTimeout(() => {
                    card.style.boxShadow = '';
                }, 2000);
            }
        });
    }
};