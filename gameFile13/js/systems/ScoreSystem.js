class ScoreSystem {
    constructor(scene) {
        this.scene = scene;
        
        this.player1Score = 0;
        this.player2Score = 0;
        this.player1Games = 0;
        this.player2Games = 0;
        this.player1Sets = 0;
        this.player2Sets = 0;
        
        this.serving = 1;
        this.isTiebreak = false;
        this.tiebreakScore = [0, 0];
        
        this.pointNames = ['0', '15', '30', '40', 'AD'];
    }

    pointWonBy(player) {
        if (this.isTiebreak) {
            this.handleTiebreakPoint(player);
        } else {
            this.handleRegularPoint(player);
        }
        
        this.scene.soundSystem.playScore();
        this.updateUI();
    }

    handleRegularPoint(player) {
        if (player === 1) {
            this.player1Score++;
        } else {
            this.player2Score++;
        }
        
        if (this.checkGameEnd()) {
            this.gameWonBy(player);
        }
    }

    handleTiebreakPoint(player) {
        this.tiebreakScore[player - 1]++;
        
        const p1 = this.tiebreakScore[0];
        const p2 = this.tiebreakScore[1];
        
        if ((p1 >= 7 || p2 >= 7) && Math.abs(p1 - p2) >= 2) {
            this.gameWonBy(p1 > p2 ? 1 : 2);
            this.isTiebreak = false;
            this.tiebreakScore = [0, 0];
        }
        
        if ((p1 + p2) % 2 === 1) {
            this.serving = this.serving === 1 ? 2 : 1;
        }
    }

    checkGameEnd() {
        const p1 = this.player1Score;
        const p2 = this.player2Score;
        
        if (p1 >= 3 && p2 >= 3) {
            if (Math.abs(p1 - p2) >= 2) {
                return true;
            }
        } else if (p1 > 3 || p2 > 3) {
            return true;
        }
        
        return false;
    }

    gameWonBy(player) {
        if (player === 1) {
            this.player1Games++;
        } else {
            this.player2Games++;
        }
        
        this.player1Score = 0;
        this.player2Score = 0;
        
        this.scene.soundSystem.playPoint();
        
        if (this.checkSetEnd()) {
            this.setWonBy(player);
        } else if (this.player1Games === 6 && this.player2Games === 6) {
            this.isTiebreak = true;
        }
        
        this.serving = this.serving === 1 ? 2 : 1;
    }

    checkSetEnd() {
        const p1 = this.player1Games;
        const p2 = this.player2Games;
        
        if (p1 === 6 && p2 < 5) return true;
        if (p2 === 6 && p1 < 5) return true;
        if ((p1 === 7 || p2 === 7) && Math.abs(p1 - p2) >= 1) return true;
        
        return false;
    }

    setWonBy(player) {
        if (player === 1) {
            this.player1Sets++;
        } else {
            this.player2Sets++;
        }
        
        this.player1Games = 0;
        this.player2Games = 0;
        
        if (this.checkMatchEnd()) {
            this.scene.gameOver(player);
        }
    }

    checkMatchEnd() {
        return this.player1Sets >= 1 || this.player2Sets >= 1;
    }

    getDisplayScore(player) {
        if (this.isTiebreak) {
            return this.tiebreakScore[player - 1].toString();
        }
        
        const score = player === 1 ? this.player1Score : this.player2Score;
        const otherScore = player === 1 ? this.player2Score : this.player1Score;
        
        if (score >= 3 && otherScore >= 3) {
            if (score === otherScore) {
                return '40';
            } else if (score > otherScore) {
                return 'AD';
            } else {
                return '';
            }
        }
        
        return this.pointNames[Math.min(score, 3)];
    }

    getGames(player) {
        return player === 1 ? this.player1Games : this.player2Games;
    }

    getSets(player) {
        return player === 1 ? this.player1Sets : this.player2Sets;
    }

    updateUI() {
        if (this.scene.uiScene) {
            this.scene.uiScene.updateScore(this);
        }
    }

    reset() {
        this.player1Score = 0;
        this.player2Score = 0;
        this.player1Games = 0;
        this.player2Games = 0;
        this.player1Sets = 0;
        this.player2Sets = 0;
        this.isTiebreak = false;
        this.tiebreakScore = [0, 0];
        this.serving = 1;
        this.updateUI();
    }

    resetPoint() {
        this.player1Score = 0;
        this.player2Score = 0;
        this.isTiebreak = false;
        this.tiebreakScore = [0, 0];
        this.updateUI();
    }
}
