class AITeamManager {
    constructor(scene, team) {
        this.scene = scene;
        this.team = team;
        this.players = team === 1 ? scene.team1 : scene.team2;
    }
    
    update(delta) {
        const ball = this.scene.ball;
        if (!ball) return;
        
        const hasPossession = ball.owner && ball.owner.team === this.team;
        
        if (hasPossession && ball.owner.team === 2) {
            this.updateAttackingAI(ball.owner);
        }
        
        if (!hasPossession && this.team === 1) {
            this.updateDefendingAI();
        }
    }
    
    updateAttackingAI(ballOwner) {
        if (!ballOwner || !ballOwner.hasBall) return;
        
        const goalX = this.team === 1 ? 
            GameConfig.PITCH_X + GameConfig.PITCH_WIDTH : 
            GameConfig.PITCH_X;
        
        const distToGoal = Math.abs(goalX - ballOwner.container.x);
        
        if (distToGoal < 220 && Math.random() < 0.02) {
            ballOwner.shoot();
            return;
        }
        
        if (Math.random() < 0.012) {
            const teammate = this.findBestPassTarget(ballOwner);
            if (teammate) {
                ballOwner.passTo(teammate);
            }
        }
    }
    
    updateDefendingAI() {
        const ball = this.scene.ball;
        const ballOwner = ball.owner;
        
        if (!ballOwner || ballOwner.team === this.team) return;
        
        const nearestPlayer = this.findNearestPlayerToBall();
        if (nearestPlayer && nearestPlayer.role !== 'gk') {
            const distToBall = Phaser.Math.Distance.Between(
                nearestPlayer.container.x, nearestPlayer.container.y,
                ball.sprite.x, ball.sprite.y
            );
            
            if (distToBall < 50 && Math.random() < 0.008) {
                nearestPlayer.slide();
            }
        }
    }
    
    findBestPassTarget(player) {
        let bestTarget = null;
        let bestScore = -1000;
        
        for (const mate of this.players) {
            if (mate === player || mate.hasBall || mate.role === 'gk') continue;
            
            const dist = Phaser.Math.Distance.Between(
                player.container.x, player.container.y,
                mate.container.x, mate.container.y
            );
            
            if (dist < 60 || dist > 350) continue;
            
            const goalDir = this.team === 1 ? 1 : -1;
            const forwardness = (mate.container.x - player.container.x) * goalDir;
            const distFactor = 1 - (dist / 400);
            const score = forwardness * distFactor;
            
            if (score > bestScore) {
                bestScore = score;
                bestTarget = mate;
            }
        }
        
        return bestTarget;
    }
    
    findNearestPlayerToBall() {
        let nearest = null;
        let minDist = Infinity;
        const ball = this.scene.ball;
        
        for (const player of this.players) {
            if (player.role === 'gk') continue;
            
            const dist = Phaser.Math.Distance.Between(
                player.container.x, player.container.y,
                ball.sprite.x, ball.sprite.y
            );
            
            if (dist < minDist) {
                minDist = dist;
                nearest = player;
            }
        }
        
        return nearest;
    }
}
