class AIOpponent extends Player {
    constructor(scene, side, difficulty = 'medium') {
        super(scene, side, true);
        
        const difficultyLevels = {
            easy: { speedMult: 0.65, reaction: 0.7, accuracy: 0.6 },
            medium: { speedMult: 0.85, reaction: 0.85, accuracy: 0.8 },
            hard: { speedMult: 1.0, reaction: 1.0, accuracy: 0.95 }
        };
        
        this.settings = difficultyLevels[difficulty] || difficultyLevels.medium;
        this.reactionDelay = 600 / this.settings.reaction;
        
        this.targetPosition = { x: this.x, y: this.y };
        this.predictedLanding = null;
        this.decisionMade = false;
        this.isServingBall = false;
    }

    updateAI(ball) {
        if (!ball.active && !this.isServingBall) {
            this.returnToBasePosition();
            this.updateSpritePositions();
            return;
        }

        if (ball.lastHitBy !== this.side && ball.active) {
            if (!this.decisionMade) {
                this.scene.time.delayedCall(this.reactionDelay, () => {
                    this.predictBallLanding(ball);
                    this.decisionMade = true;
                });
            }

            this.moveToIntercept(ball);
            this.checkSwingOpportunity(ball);
        } else {
            this.returnToBasePosition();
        }

        this.updateStamina();
        this.updateSpritePositions();
    }

    predictBallLanding(ball) {
        const court = this.scene.tennisCourt.court;
        
        let predictedX = ball.x + ball.vx * 30;
        let predictedY = ball.y + ball.vy * 25;
        
        const margin = 30;
        predictedX = Phaser.Math.Clamp(
            predictedX,
            court.x + margin,
            court.x + court.width - margin
        );
        predictedY = Phaser.Math.Clamp(
            predictedY,
            court.y + margin,
            court.y + court.height - margin
        );
        
        const randomOffsetX = (Math.random() - 0.5) * 80 * (1 - this.settings.accuracy);
        const randomOffsetY = (Math.random() - 0.5) * 80 * (1 - this.settings.accuracy);
        
        this.predictedLanding = {
            x: predictedX + randomOffsetX,
            y: predictedY + randomOffsetY
        };
    }

    moveToIntercept(ball) {
        const target = this.predictedLanding || { x: ball.x, y: ball.y };
        
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 5) {
            if (this.stamina > 0) {
                const speed = (this.speed * this.settings.speedMult) * 0.9;
                this.x += (dx / dist) * speed;
                this.y += (dy / dist) * speed;
                this.stamina -= GameConfig.player.staminaCost.run * 0.8;
                
                const court = GameConfig.court;
                if (this.side === 1) {
                    this.x = Phaser.Math.Clamp(this.x, court.x, court.x + court.width / 2 - 10);
                } else {
                    this.x = Phaser.Math.Clamp(this.x, court.x + court.width / 2 + 10, court.x + court.width);
                }
                this.y = Phaser.Math.Clamp(this.y, court.y + 20, court.y + court.height - 20);
            }
        }
    }

    returnToBasePosition() {
        const court = GameConfig.court;
        const baseX = this.side === 1 ? 
            court.x + court.width * 0.2 : 
            court.x + court.width * 0.8;
        const baseY = court.y + court.height / 2;
        
        const dx = baseX - this.x;
        const dy = baseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 8) {
            this.x += (dx / dist) * this.speed * 0.7;
            this.y += (dy / dist) * this.speed * 0.7;
        }
        
        this.predictedLanding = null;
        this.decisionMade = false;
    }

    checkSwingOpportunity(ball) {
        if (ball.lastHitBy === this.side || this.isSwinging) return;
        
        const racketPos = this.getRacketPosition();
        const dx = ball.x - racketPos.x;
        const dy = ball.y - racketPos.y;
        const dz = ball.z - racketPos.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        const hitDistance = 55 * this.settings.accuracy;
        
        if (distance < hitDistance) {
            this.startAISwing(ball);
        }
    }

    startAISwing(ball) {
        this.isSwinging = true;
        this.swingStartTime = Date.now();
        this.stamina -= GameConfig.player.staminaCost.hit;
        
        this.scene.soundSystem.playSwing();
        
        const swingDuration = GameConfig.timing.swingDuration;
        const hitDelay = swingDuration * (0.3 + Math.random() * 0.4 * this.settings.accuracy);
        
        this.scene.time.delayedCall(hitDelay, () => {
            this.hitAIBall(ball);
        });
    }

    hitAIBall(ball) {
        const court = GameConfig.court;
        
        const targetOptions = [
            { x: court.x + court.width * 0.15, y: court.y + court.height * 0.15, weight: 2 },
            { x: court.x + court.width * 0.15, y: court.y + court.height * 0.85, weight: 2 },
            { x: court.x + court.width * 0.3, y: court.y + court.height * 0.5, weight: 1 }
        ];
        
        let totalWeight = targetOptions.reduce((sum, t) => sum + t.weight, 0);
        let random = Math.random() * totalWeight;
        let selectedTarget = targetOptions[0];
        
        for (let target of targetOptions) {
            random -= target.weight;
            if (random <= 0) {
                selectedTarget = target;
                break;
            }
        }
        
        const randomOffsetX = (Math.random() - 0.5) * 60 * (1 - this.settings.accuracy);
        const randomOffsetY = (Math.random() - 0.5) * 60 * (1 - this.settings.accuracy);
        
        const targetX = selectedTarget.x + randomOffsetX;
        const targetY = selectedTarget.y + randomOffsetY;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const baseSpeed = 6 + Math.random() * 4 * this.settings.accuracy;
        
        ball.vx = (dx / dist) * baseSpeed;
        ball.vy = (dy / dist) * baseSpeed * 0.6;
        ball.vz = 7 + Math.random() * 3;
        ball.spin = (Math.random() - 0.3) * 4;
        ball.lastHitBy = this.side;
        ball.bounceCount = 0;
        ball.hitNet = false;
        ball.active = true;
        
        this.scene.soundSystem.playHit();
        this.finishSwing('good');
    }

    startServe() {
        if (this.isServing || this.stamina < GameConfig.player.staminaCost.serve) return;
        
        this.isServing = true;
        this.isServingBall = true;
        this.stamina -= GameConfig.player.staminaCost.serve;
        
        this.scene.time.delayedCall(800 + Math.random() * 400, () => {
            this.executeServe();
        });
    }

    executeServe() {
        const court = GameConfig.court;
        
        const targetX = this.side === 1 ? court.x + court.width * 0.75 : court.x + court.width * 0.25;
        const targetY = court.y + court.height * (0.3 + Math.random() * 0.4);
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const serveSpeed = GameConfig.physics.serveSpeed * (0.7 + Math.random() * 0.3 * this.settings.accuracy);
        
        const ball = this.scene.ball;
        ball.vx = (dx / dist) * serveSpeed;
        ball.vy = (dy / dist) * serveSpeed * 0.5;
        ball.vz = 9 + Math.random() * 2;
        ball.spin = (Math.random() - 0.5) * 3;
        ball.lastHitBy = this.side;
        ball.bounceCount = 0;
        ball.hitNet = false;
        ball.active = true;
        
        this.scene.soundSystem.playHit();
        this.scene.soundSystem.playServe();
        
        this.isServing = false;
        this.isServingBall = false;
    }

    reset() {
        super.reset();
        this.predictedLanding = null;
        this.decisionMade = false;
        this.isServingBall = false;
    }
}
