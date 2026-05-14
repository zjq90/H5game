class PhysicsSystem {
    constructor(scene) {
        this.scene = scene;
        this.gravity = GameConfig.physics.gravity;
        this.airResistance = GameConfig.physics.airResistance;
        this.bounceFactor = GameConfig.physics.bounceFactor;
        this.spinFactor = GameConfig.physics.spinFactor;
    }

    updateBall(ball) {
        if (!ball.active) return;

        ball.vx *= this.airResistance;
        ball.vy *= this.airResistance;
        ball.vz -= this.gravity;

        if (ball.spin !== 0) {
            ball.vx += ball.spin * this.spinFactor * 0.1;
        }

        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.z += ball.vz;

        this.checkCourtCollision(ball);
        this.checkNetCollision(ball);
        this.checkBoundaryCollision(ball);
    }

    checkCourtCollision(ball) {
        const court = GameConfig.court;
        
        if (ball.z <= ball.radius && ball.z > -ball.radius) {
            const onCourt = 
                ball.x >= court.x && 
                ball.x <= court.x + court.width &&
                ball.y >= court.y && 
                ball.y <= court.y + court.height;

            if (onCourt) {
                ball.z = ball.radius;
                ball.vz = -ball.vz * this.bounceFactor;
                ball.vx *= this.bounceFactor;
                ball.vy *= this.bounceFactor;
                
                if (ball.spin > 0) {
                    ball.vx += ball.spin * this.spinFactor;
                } else if (ball.spin < 0) {
                    ball.vx += ball.spin * this.spinFactor * 0.5;
                }

                ball.bounceCount++;
                ball.lastBounceTime = Date.now();
                this.scene.soundSystem.playBounce();

                if (this.scene.gameScene) {
                    this.scene.gameScene.checkBallLanding(ball);
                }
            }
        }
    }

    checkNetCollision(ball) {
        const court = GameConfig.court;
        const netX = court.x + court.width / 2;
        const netTop = court.netHeight;

        if (Math.abs(ball.x - netX) < ball.radius + 5) {
            if (ball.y >= court.y && ball.y <= court.y + court.height) {
                if (ball.z <= netTop + ball.radius && ball.z > 0) {
                    if (ball.vx > 0) {
                        ball.x = netX - ball.radius - 5;
                    } else {
                        ball.x = netX + ball.radius + 5;
                    }
                    ball.vx = -ball.vx * 0.3;
                    ball.vz *= 0.5;
                    ball.hitNet = true;
                    this.scene.soundSystem.playNet();
                }
            }
        }
    }

    checkBoundaryCollision(ball) {
        const court = GameConfig.court;
        const margin = 100;

        if (ball.z < -50 || 
            ball.y < court.y - margin || 
            ball.y > court.y + court.height + margin) {
            ball.active = false;
            if (this.scene.gameScene) {
                this.scene.gameScene.onBallOut(ball);
            }
        }
    }

    calculateTrajectory(ball, steps = 100) {
        const trajectory = [];
        let tempBall = {
            x: ball.x,
            y: ball.y,
            z: ball.z,
            vx: ball.vx,
            vy: ball.vy,
            vz: ball.vz,
            spin: ball.spin,
            radius: ball.radius
        };

        for (let i = 0; i < steps; i++) {
            tempBall.vx *= this.airResistance;
            tempBall.vy *= this.airResistance;
            tempBall.vz -= this.gravity;
            
            if (tempBall.spin !== 0) {
                tempBall.vx += tempBall.spin * this.spinFactor * 0.1;
            }

            tempBall.x += tempBall.vx;
            tempBall.y += tempBall.vy;
            tempBall.z += tempBall.vz;

            if (tempBall.z <= tempBall.radius) {
                trajectory.push({ x: tempBall.x, y: tempBall.y, z: 0, isBounce: true });
                break;
            }

            if (i % 3 === 0) {
                trajectory.push({ x: tempBall.x, y: tempBall.y, z: tempBall.z, isBounce: false });
            }
        }

        return trajectory;
    }

    checkRacketCollision(ball, player) {
        const racketPos = player.getRacketPosition();
        const dx = ball.x - racketPos.x;
        const dy = ball.y - racketPos.y;
        const dz = ball.z - racketPos.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        const hitRadius = ball.radius + player.racketRadius;

        if (distance < hitRadius && player.isSwinging) {
            return {
                hit: true,
                distance: distance,
                normal: { x: dx / distance, y: dy / distance, z: dz / distance }
            };
        }

        return { hit: false };
    }

    applyHit(ball, player, hitData, power, spin) {
        const direction = player.getHitDirection();
        
        ball.vx = direction.x * power * 1.5;
        ball.vy = direction.y * power * 0.8;
        ball.vz = direction.z * power * 0.5 + 8;
        ball.spin = spin;
        ball.lastHitBy = player.side;
        ball.bounceCount = 0;
        ball.hitNet = false;
    }
}