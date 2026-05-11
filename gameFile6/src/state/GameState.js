export class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.level = 1;
        this.score = 0;
        this.lives = 3;
        this.enemiesKilled = 0;
        this.enemiesRemaining = 0;
        this.isPaused = false;
        this.isGameOver = false;
        this.isLevelComplete = false;
        this.useRandomLevels = false;
        this.fireMode = 'single';
        this.powerLevel = 1;
        this.isInvincible = false;
        this.isClockActive = false;
        this.isShovelActive = false;
    }

    addScore(points) {
        this.score += points;
    }

    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.isGameOver = true;
        }
    }

    addLife() {
        this.lives = Math.min(this.lives + 1, 9);
    }

    upgradePower() {
        this.powerLevel = Math.min(this.powerLevel + 1, 4);
    }

    enemyKilled() {
        this.enemiesKilled++;
    }

    setPaused(paused) {
        this.isPaused = paused;
    }

    toggleFireMode() {
        this.fireMode = this.fireMode === 'single' ? 'auto' : 'single';
    }

    completeLevel() {
        this.isLevelComplete = true;
    }

    nextLevel() {
        this.level++;
        this.isLevelComplete = false;
        this.isInvincible = false;
        this.isClockActive = false;
        this.isShovelActive = false;
    }
}

export const gameState = new GameState();
