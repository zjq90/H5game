class AI {
    constructor(difficulty = 'amateur') {
        this.setDifficulty(difficulty);
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        switch (difficulty) {
            case 'beginner':
                this.accuracy = 0.5;
                this.powerMultiplier = 0.7;
                this.thinkTime = 1000;
                break;
            case 'amateur':
                this.accuracy = 0.7;
                this.powerMultiplier = 0.85;
                this.thinkTime = 800;
                break;
            case 'professional':
                this.accuracy = 0.85;
                this.powerMultiplier = 1.0;
                this.thinkTime = 600;
                break;
            case 'master':
                this.accuracy = 0.95;
                this.powerMultiplier = 1.1;
                this.thinkTime = 400;
                break;
        }
    }

    calculateShot(cueBall, balls, table, playerBallType) {
        const targetBalls = this.getTargetBalls(balls, playerBallType);
        let bestShot = null;
        let bestScore = -Infinity;

        for (const targetBall of targetBalls) {
            for (const pocket of table.pockets) {
                const shot = this.calculateShotToPocket(cueBall, targetBall, pocket, table);
                if (shot) {
                    const score = this.evaluateShot(shot, targetBall, balls, playerBallType);
                    if (score > bestScore) {
                        bestScore = score;
                        bestShot = shot;
                    }
                }
            }
        }

        if (!bestShot) {
            bestShot = this.calculateSafetyShot(cueBall, balls, table);
        }

        return bestShot;
    }

    getTargetBalls(balls, playerBallType) {
        return balls.filter(ball => {
            if (ball.isPotted || ball.isCueBall()) return false;
            if (playerBallType === null && !ball.isEightBall()) return true;
            if (playerBallType === 'solid' && ball.isSolid()) return true;
            if (playerBallType === 'striped' && ball.isStriped()) return true;
            if (playerBallType && this.areAllTargetBallsPotted(balls, playerBallType) && ball.isEightBall()) return true;
            return false;
        });
    }

    areAllTargetBallsPotted(balls, playerBallType) {
        return balls.every(ball => {
            if (playerBallType === 'solid' && ball.isSolid()) return ball.isPotted;
            if (playerBallType === 'striped' && ball.isStriped()) return ball.isPotted;
            return true;
        });
    }

    calculateShotToPocket(cueBall, targetBall, pocket, table) {
        const angleToPocket = Math.atan2(pocket.y - targetBall.y, pocket.x - targetBall.x);
        const ghostBallX = targetBall.x - Math.cos(angleToPocket) * Physics.BALL_RADIUS * 2;
        const ghostBallY = targetBall.y - Math.sin(angleToPocket) * Physics.BALL_RADIUS * 2;

        const aimAngle = Math.atan2(ghostBallY - cueBall.y, ghostBallX - cueBall.x);
        
        const distance = Math.sqrt(
            Math.pow(cueBall.x - ghostBallX, 2) + 
            Math.pow(cueBall.y - ghostBallY, 2)
        );
        const power = Math.min(distance * 0.08 + 3, 12) * this.powerMultiplier;

        const offsetAngle = (Math.random() - 0.5) * (1 - this.accuracy) * 0.3;
        const finalAngle = aimAngle + offsetAngle;

        return {
            angle: finalAngle,
            power: power,
            targetBall: targetBall,
            pocket: pocket,
            spinX: (Math.random() - 0.5) * 2,
            spinY: (Math.random() - 0.5) * 2
        };
    }

    evaluateShot(shot, targetBall, balls, playerBallType) {
        let score = 0;
        const distanceToPocket = Math.sqrt(
            Math.pow(targetBall.x - shot.pocket.x, 2) +
            Math.pow(targetBall.y - shot.pocket.y, 2)
        );
        score += (500 - distanceToPocket) * 0.1;

        if (targetBall.isEightBall()) {
            if (this.areAllTargetBallsPotted(balls, playerBallType)) {
                score += 200;
            } else {
                score -= 500;
            }
        }

        score -= shot.power * 2;

        return score;
    }

    calculateSafetyShot(cueBall, balls, table) {
        let bestAngle = 0;
        let bestDistance = 0;

        for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
            const testX = cueBall.x + Math.cos(angle) * 200;
            const testY = cueBall.y + Math.sin(angle) * 200;
            
            const playArea = table.getPlayArea();
            if (testX > playArea.left && testX < playArea.right &&
                testY > playArea.top && testY < playArea.bottom) {
                
                let minDist = Infinity;
                for (const ball of balls) {
                    if (ball.isPotted || ball.isCueBall()) continue;
                    const dist = Math.sqrt(Math.pow(testX - ball.x, 2) + Math.pow(testY - ball.y, 2));
                    minDist = Math.min(minDist, dist);
                }
                
                if (minDist > bestDistance) {
                    bestDistance = minDist;
                    bestAngle = angle;
                }
            }
        }

        return {
            angle: bestAngle,
            power: 5 + Math.random() * 3,
            spinX: 0,
            spinY: 0,
            isSafety: true
        };
    }

    async takeTurn(cueBall, balls, table, playerBallType, callback) {
        await new Promise(resolve => setTimeout(resolve, this.thinkTime));
        const shot = this.calculateShot(cueBall, balls, table, playerBallType);
        callback(shot);
    }
}
