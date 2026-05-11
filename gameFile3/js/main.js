import { PLAYER } from './game/board.js';
import { GameState, GAME_STATUS } from './game/gameState.js';
import { AIPlayer } from './ai/aiPlayer.js';
import { Renderer } from './ui/renderer.js';
import { SoundManager } from './audio/soundManager.js';

class Game {
    constructor() {
        this.gameState = new GameState();
        this.aiPlayer = new AIPlayer('medium');
        this.renderer = null;
        this.soundManager = new SoundManager();
        
        this.isAIThinking = false;
        this.scale = 1;
        
        this.init();
    }

    init() {
        const canvas = document.getElementById('game-board');
        this.renderer = new Renderer(canvas);
        
        this.setupEventListeners();
        this.updateUI();
        this.renderBoard();
    }

    setupEventListeners() {
        const canvas = document.getElementById('game-board');
        
        canvas.addEventListener('click', (e) => this.handleBoardClick(e));
        
        canvas.addEventListener('touchstart', (e) => this.handleTouch(e), { passive: false });
        canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
        
        document.getElementById('btn-undo').addEventListener('click', () => this.handleUndo());
        document.getElementById('btn-restart').addEventListener('click', () => this.handleRestart());
        document.getElementById('btn-history').addEventListener('click', () => this.handleHistory());
        document.getElementById('btn-sound').addEventListener('click', () => this.handleSoundToggle());
        document.getElementById('btn-play-again').addEventListener('click', () => this.handlePlayAgain());
        document.getElementById('btn-close-history').addEventListener('click', () => this.handleCloseHistory());
        
        document.getElementById('difficulty').addEventListener('change', (e) => this.handleDifficultyChange(e));
        
        document.getElementById('zoom').addEventListener('input', (e) => this.handleZoom(e));
        
        window.addEventListener('resize', () => this.handleResize());
        
        document.addEventListener('click', () => this.soundManager.init(), { once: true });
    }

    handleBoardClick(e) {
        if (this.isAIThinking) return;
        if (this.gameState.isGameOver()) return;
        if (!this.gameState.isPlayerTurn()) return;

        const pos = this.renderer.getPosition(e.clientX, e.clientY);
        if (pos) {
            this.makePlayerMove(pos.row, pos.col);
        }
    }

    handleTouch(e) {
        e.preventDefault();
        
        if (this.isAIThinking) return;
        if (this.gameState.isGameOver()) return;
        if (!this.gameState.isPlayerTurn()) return;

        const touch = e.touches[0];
        const pos = this.renderer.getPosition(touch.clientX, touch.clientY);
        if (pos) {
            this.makePlayerMove(pos.row, pos.col);
        }
    }

    makePlayerMove(row, col) {
        const moveMade = this.gameState.makeMove(row, col);
        
        if (!moveMade) return;

        this.soundManager.playStone();
        this.renderBoard();
        this.updateUI();

        if (this.gameState.isGameOver()) {
            this.handleGameOver();
            return;
        }

        this.requestAIMove();
    }

    async requestAIMove() {
        if (this.isAIThinking) return;
        if (this.gameState.isGameOver()) return;

        this.isAIThinking = true;
        this.updateUI();

        await this.delay(200);

        setTimeout(() => {
            try {
                const move = this.aiPlayer.getMove(this.gameState.board, PLAYER.WHITE);
                
                if (move && this.gameState.makeMove(move.row, move.col)) {
                    this.soundManager.playStone();
                    this.renderBoard();
                    this.updateUI();

                    if (this.gameState.isGameOver()) {
                        this.handleGameOver();
                    }
                }
            } catch (err) {
                console.error('AI error:', err);
            } finally {
                this.isAIThinking = false;
                this.updateUI();
            }
        }, 0);
    }

    handleUndo() {
        if (this.gameState.getMoveCount() === 0) return;
        if (this.isAIThinking) return;

        this.soundManager.playUndo();

        this.gameState.undoMove();

        if (this.gameState.getMoveCount() > 0 && !this.gameState.isPlayerTurn()) {
            this.gameState.undoMove();
        }

        this.renderBoard();
        this.updateUI();
    }

    handleRestart() {
        this.soundManager.playClick();
        this.gameState.reset();
        this.renderBoard();
        this.updateUI();
        this.hideModals();
    }

    handleHistory() {
        this.soundManager.playClick();
        this.showHistoryModal();
    }

    handleSoundToggle() {
        const enabled = this.soundManager.toggle();
        this.soundManager.playClick();
        
        const btn = document.getElementById('btn-sound');
        btn.textContent = `音效：${enabled ? '开' : '关'}`;
    }

    handlePlayAgain() {
        this.soundManager.playClick();
        this.gameState.reset();
        this.renderBoard();
        this.updateUI();
        this.hideModals();
    }

    handleCloseHistory() {
        this.soundManager.playClick();
        this.hideModals();
    }

    handleDifficultyChange(e) {
        const difficulty = e.target.value;
        this.aiPlayer.setDifficulty(difficulty);
        this.gameState.setDifficulty(difficulty);
        
        if (this.gameState.getMoveCount() === 0) {
            this.soundManager.playClick();
            this.updateUI();
        } else {
            this.soundManager.playClick();
            this.updateUI();
        }
    }

    handleZoom(e) {
        const value = parseFloat(e.target.value);
        this.scale = value;
        this.renderer.setScale(value);
        this.renderBoard();
        document.getElementById('zoom-value').textContent = `${Math.round(value * 100)}%`;
    }

    handleResize() {
        this.renderBoard();
    }

    handleGameOver() {
        const winner = this.gameState.getWinner();
        
        if (winner === PLAYER.BLACK) {
            this.soundManager.playWin();
        } else if (winner === PLAYER.WHITE) {
            this.soundManager.playLose();
        }
        
        setTimeout(() => {
            this.showGameOverModal();
        }, 300);
        
        this.updateUI();
    }

    updateUI() {
        const turnColor = document.getElementById('turn-color');
        
        if (this.gameState.isGameOver()) {
            turnColor.textContent = '游戏结束';
            turnColor.style.background = '#e74c3c';
        } else if (this.isAIThinking) {
            turnColor.textContent = 'AI 思考中...';
            turnColor.style.background = '#95a5a6';
        } else {
            if (this.gameState.isPlayerTurn()) {
                turnColor.textContent = '黑棋（玩家）';
                turnColor.style.background = '#333';
            } else {
                turnColor.textContent = '白棋（AI）';
                turnColor.style.background = '#ecf0f1';
                turnColor.style.color = '#333';
            }
        }

        const difficultyText = document.getElementById('difficulty-text');
        const difficultyMap = {
            easy: '简单',
            medium: '中等',
            hard: '困难',
            expert: '专家'
        };
        difficultyText.textContent = difficultyMap[this.gameState.difficulty] || '中等';

        const undoBtn = document.getElementById('btn-undo');
        undoBtn.disabled = this.gameState.getMoveCount() === 0 || this.isAIThinking;
    }

    renderBoard() {
        this.renderer.render(this.gameState.board, this.gameState);
    }

    showGameOverModal() {
        const modal = document.getElementById('game-over-modal');
        const winnerText = document.getElementById('winner-text');
        const resultText = document.getElementById('game-result');

        if (this.gameState.status === GAME_STATUS.DRAW) {
            resultText.textContent = '平局！';
            winnerText.textContent = '棋盘已满，没有人获胜';
        } else {
            const winner = this.gameState.getWinner();
            resultText.textContent = '游戏结束';
            winnerText.textContent = winner === PLAYER.BLACK 
                ? '恭喜你获胜！' 
                : 'AI 获胜，再接再厉！';
        }

        modal.classList.add('active');
    }

    showHistoryModal() {
        const modal = document.getElementById('history-modal');
        const historyList = document.getElementById('history-list');
        const history = this.gameState.getMoveHistory();

        if (history.length === 0) {
            historyList.innerHTML = '<div class="history-item">暂无记录</div>';
        } else {
            historyList.innerHTML = history.map((move, index) => {
                const colLabel = String.fromCharCode(65 + move.col);
                const rowLabel = move.row + 1;
                const playerClass = move.player === PLAYER.BLACK ? 'player-black' : 'player-white';
                const playerName = move.player === PLAYER.BLACK ? '黑棋' : '白棋';
                const moveNumber = Math.floor(index / 2) + 1;
                
                return `
                    <div class="history-item">
                        <span class="move-number">${moveNumber}.</span>
                        <span class="${playerClass}">${playerName}</span>
                        <span> (${colLabel}${rowLabel})</span>
                    </div>
                `;
            }).join('');
        }

        modal.classList.add('active');
    }

    hideModals() {
        document.getElementById('game-over-modal').classList.remove('active');
        document.getElementById('history-modal').classList.remove('active');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
