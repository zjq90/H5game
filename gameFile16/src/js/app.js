class MahjongGame {
    constructor() {
        this.game = null;
        this.selectedRule = 'sichuan';
        this.selectedDifficulty = 'normal';
        this.currentActions = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        audioManager.init();
        
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
            document.getElementById('menu-screen').classList.remove('hidden');
        }, 1500);
    }

    setupEventListeners() {
        document.querySelectorAll('.rule-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.rule-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedRule = e.target.dataset.rule;
            });
        });

        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedDifficulty = e.target.dataset.diff;
            });
        });

        document.getElementById('start-game').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('btn-chi').addEventListener('click', () => {
            this.performAction('chi');
        });

        document.getElementById('btn-peng').addEventListener('click', () => {
            this.performAction('peng');
        });

        document.getElementById('btn-gang').addEventListener('click', () => {
            this.performAction('gang');
        });

        document.getElementById('btn-hu').addEventListener('click', () => {
            this.performAction('hu');
        });

        document.getElementById('btn-guo').addEventListener('click', () => {
            this.performAction('pass');
        });

        document.getElementById('btn-suggest').addEventListener('click', () => {
            this.showSuggestion();
        });

        document.getElementById('hu-continue').addEventListener('click', () => {
            this.hideHuPopup();
            this.backToMenu();
        });

        document.addEventListener('showActionButtons', (e) => {
            this.showActionButtons(e.detail.actions);
        });

        document.addEventListener('gameHu', (e) => {
            this.showHuPopup(e.detail);
        });

        document.addEventListener('gameDraw', () => {
            this.showDrawPopup();
        });

        document.addEventListener('updateUI', () => {
            this.updateGameInfo();
        });
    }

    startGame() {
        console.log('🎮 开始游戏，玩法:', this.selectedRule, '难度:', this.selectedDifficulty);
        
        document.getElementById('menu-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.remove('hidden');

        if (this.game) {
            this.game.destroy(true);
        }

        window.gameConfig = {
            ruleType: this.selectedRule,
            difficulty: this.selectedDifficulty
        };

        const config = {
            type: Phaser.AUTO,
            width: 1200,
            height: 700,
            parent: 'phaser-game',
            scene: [GameScene],
            backgroundColor: 0x1a5f1a
        };

        try {
            this.game = new Phaser.Game(config);
            
            this.game.events.once('start', () => {
                console.log('✅ Phaser 游戏已启动');
            });

        } catch (error) {
            console.error('❌ 游戏初始化失败:', error);
            alert('游戏初始化失败，请刷新页面重试');
        }

        this.updateGameInfo();
    }

    showActionButtons(actions) {
        console.log('🔘 显示操作按钮:', actions.map(a => a.action));
        this.currentActions = actions;
        this.actionPerformed = false;

        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.classList.add('disabled');
            btn.style.transform = 'scale(1)';
            btn.style.boxShadow = 'none';
        });

        actions.forEach(action => {
            const btnId = `btn-${action.action}`;
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.classList.remove('disabled');
                btn.style.animation = 'pulse 1s infinite';
            }
        });

        const guoBtn = document.getElementById('btn-guo');
        guoBtn.classList.remove('disabled');
        
        const actionNames = {
            'chi': '吃',
            'peng': '碰',
            'gang': '杠',
            'hu': '胡'
        };
        
        const availableActions = actions.map(a => actionNames[a.action] || a.action).join('、');
        console.log(`💡 可以执行的操作: ${availableActions} 或 过`);
    }

    performAction(actionType) {
        if (this.actionPerformed) {
            console.log('⚠️ 操作已执行，忽略重复点击');
            return;
        }

        if (!this.currentActions || this.currentActions.length === 0) {
            console.log('⚠️ 没有可执行的操作');
            return;
        }

        let action = this.currentActions.find(a => a.action === actionType);
        
        if (!action) {
            if (actionType === 'pass') {
                action = { action: 'pass' };
            } else {
                console.log(`⚠️ 不支持的操作: ${actionType}`);
                return;
            }
        }

        console.log(`🎯 玩家执行操作: ${actionType}`);
        this.actionPerformed = true;

        const gameScene = this.game.scene.getScene('GameScene');
        if (gameScene && gameScene.gameState) {
            gameScene.events.emit('actionSelected', {
                action,
                tile: gameScene.gameState.lastDiscardedTile
            });
        }

        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.classList.add('disabled');
        });
    }

    showSuggestion() {
        const gameScene = this.game.scene.getScene('GameScene');
        if (gameScene) {
            gameScene.highlightSuggestedTile();
        }
    }

    updateGameInfo() {
        try {
            const gameScene = this.game.scene.getScene('GameScene');
            if (gameScene && gameScene.gameState) {
                const gameState = gameScene.gameState;
                const currentPlayer = gameState.players[gameState.currentPlayerIndex];
                
                document.getElementById('round-count').textContent = gameState.roundNumber;
                document.getElementById('tiles-left').textContent = gameState.deck.length;
                document.getElementById('dealer-name').textContent = 
                    currentPlayer ? (currentPlayer.playerName || '玩家') : '玩家';
            }
        } catch (e) {
            console.warn('⚠️ 更新游戏信息失败:', e);
        }
    }

    showHuPopup(detail) {
        try {
            const { winnerIndex, result } = detail;
            const popup = document.getElementById('hu-popup');
            const playerNames = ['你', '南家', '北家', '东家'];

            const playerName = playerNames[winnerIndex] || `玩家${winnerIndex + 1}`;
            document.getElementById('hu-title').textContent = 
                winnerIndex === 0 ? '恭喜你胡了！' : `${playerName}胡了！`;
            
            document.getElementById('hu-type').textContent = `牌型: ${result.type}`;
            document.getElementById('hu-fans').textContent = `${result.fan}番`;

            popup.classList.remove('hidden');
        } catch (e) {
            console.error('❌ 显示胡牌弹窗失败:', e);
        }
    }

    showDrawPopup() {
        const popup = document.getElementById('hu-popup');
        document.getElementById('hu-title').textContent = '流局！';
        document.getElementById('hu-type').textContent = '牌已用完';
        document.getElementById('hu-fans').textContent = '';
        popup.classList.remove('hidden');
    }

    hideHuPopup() {
        document.getElementById('hu-popup').classList.add('hidden');
    }

    backToMenu() {
        if (this.game) {
            this.game.destroy(true);
            this.game = null;
        }

        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('menu-screen').classList.remove('hidden');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.mahjongGame = new MahjongGame();
});