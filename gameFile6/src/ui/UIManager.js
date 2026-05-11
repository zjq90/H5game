export class UIManager {
    constructor(scene) {
        this.scene = scene;
        this.pauseOverlay = null;
    }

    create() {
        return this;
    }

    update(gameState) {
        const statScore = document.getElementById('stat-score');
        const statLevel = document.getElementById('stat-level');
        const statLives = document.getElementById('stat-lives');
        const statKills = document.getElementById('stat-kills');
        
        if (statScore) statScore.textContent = gameState.score;
        if (statLevel) statLevel.textContent = gameState.level;
        if (statLives) statLives.textContent = gameState.lives;
        if (statKills) statKills.textContent = gameState.enemiesKilled;
    }

    showPause() {
        if (!this.pauseOverlay) {
            this.pauseOverlay = document.createElement('div');
            this.pauseOverlay.style.position = 'absolute';
            this.pauseOverlay.style.top = '0';
            this.pauseOverlay.style.left = '0';
            this.pauseOverlay.style.width = '100%';
            this.pauseOverlay.style.height = '100%';
            this.pauseOverlay.style.background = 'rgba(0, 0, 0, 0.7)';
            this.pauseOverlay.style.display = 'flex';
            this.pauseOverlay.style.justifyContent = 'center';
            this.pauseOverlay.style.alignItems = 'center';
            this.pauseOverlay.style.zIndex = '100';
            this.pauseOverlay.style.borderRadius = '8px';
            
            const pauseText = document.createElement('div');
            pauseText.textContent = 'PAUSED';
            pauseText.style.fontSize = '48px';
            pauseText.style.color = '#ffffff';
            pauseText.style.fontWeight = 'bold';
            pauseText.style.letterSpacing = '8px';
            
            this.pauseOverlay.appendChild(pauseText);
            
            const gameContainer = document.getElementById('game-container');
            if (gameContainer) {
                gameContainer.appendChild(this.pauseOverlay);
            }
        }
        this.pauseOverlay.style.display = 'flex';
    }

    hidePause() {
        if (this.pauseOverlay) {
            this.pauseOverlay.style.display = 'none';
        }
    }

    destroy() {
        if (this.pauseOverlay && this.pauseOverlay.parentNode) {
            this.pauseOverlay.parentNode.removeChild(this.pauseOverlay);
        }
    }
}
