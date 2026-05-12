class Physics {
    static get FRICTION() { return 0.98; }
    static get BALL_RADIUS() { return 14; }
    static get TABLE_FRICTION() { return 0.98; }
    static get MIN_VELOCITY() { return 0.05; }
    static get RESTITUTION() { return 0.9; }
    static get SPIN_FACTOR() { return 0.3; }

    static updateBall(ball) {
        if (ball.isPotted) return;

        ball.vx *= this.FRICTION;
        ball.vy *= this.FRICTION;

        if (ball.spinX !== 0 || ball.spinY !== 0) {
            ball.vx += ball.spinX * this.SPIN_FACTOR * 0.1;
            ball.vy += ball.spinY * this.SPIN_FACTOR * 0.1;
            ball.spinX *= 0.99;
            ball.spinY *= 0.99;
        }

        ball.x += ball.vx;
        ball.y += ball.vy;

        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (speed < this.MIN_VELOCITY) {
            ball.vx = 0;
            ball.vy = 0;
            ball.isMoving = false;
        } else {
            ball.isMoving = true;
        }
    }

    static checkBallCollision(ball1, ball2) {
        if (ball1.isPotted || ball2.isPotted) return false;

        const dx = ball2.x - ball1.x;
        const dy = ball2.y - ball1.y;
        const distanceSq = dx * dx + dy * dy;
        const minDist = this.BALL_RADIUS * 2;
        const minDistSq = minDist * minDist;

        if (distanceSq < minDistSq && distanceSq > 0.0001) {
            const distance = Math.sqrt(distanceSq);
            const nx = dx / distance;
            const ny = dy / distance;

            const dvx = ball1.vx - ball2.vx;
            const dvy = ball1.vy - ball2.vy;

            const dvn = dvx * nx + dvy * ny;

            if (dvn > 0) {
                const overlap = minDist - distance;
                if (overlap > 0) {
                    const separationRatio = 1.01;
                    const moveX = overlap * nx * separationRatio;
                    const moveY = overlap * ny * separationRatio;
                    
                    if (ball1.isMoving && ball2.isMoving) {
                        ball1.x -= moveX * 0.5;
                        ball1.y -= moveY * 0.5;
                        ball2.x += moveX * 0.5;
                        ball2.y += moveY * 0.5;
                    } else if (ball1.isMoving) {
                        ball1.x -= moveX;
                        ball1.y -= moveY;
                    } else if (ball2.isMoving) {
                        ball2.x += moveX;
                        ball2.y += moveY;
                    } else {
                        ball1.x -= overlap * 0.5 * nx;
                        ball1.y -= overlap * 0.5 * ny;
                        ball2.x += overlap * 0.5 * nx;
                        ball2.y += overlap * 0.5 * ny;
                    }
                }
                return false;
            }

            const restitution = this.RESTITUTION;
            const impulse = -(1 + restitution) * dvn / 2;

            ball1.vx += impulse * nx * 0.95;
            ball1.vy += impulse * ny * 0.95;
            ball2.vx -= impulse * nx * 0.95;
            ball2.vy -= impulse * ny * 0.95;

            const overlap = minDist - distance;
            if (overlap > 0) {
                const separationRatio = 1.0;
                ball1.x -= overlap * nx * separationRatio * 0.5;
                ball1.y -= overlap * ny * separationRatio * 0.5;
                ball2.x += overlap * nx * separationRatio * 0.5;
                ball2.y += overlap * ny * separationRatio * 0.5;
            }

            ball1.isMoving = true;
            ball2.isMoving = true;

            return true;
        }
        return false;
    }

    static checkWallCollision(ball, table) {
        if (ball.isPotted) return false;

        const radius = this.BALL_RADIUS;
        let collided = false;

        if (ball.x - radius < table.left) {
            if (ball.vx < 0) {
                ball.vx = -ball.vx * this.RESTITUTION;
                collided = true;
            }
            ball.x = Math.max(ball.x, table.left + radius + 0.1);
        } else if (ball.x + radius > table.right) {
            if (ball.vx > 0) {
                ball.vx = -ball.vx * this.RESTITUTION;
                collided = true;
            }
            ball.x = Math.min(ball.x, table.right - radius - 0.1);
        }

        if (ball.y - radius < table.top) {
            if (ball.vy < 0) {
                ball.vy = -ball.vy * this.RESTITUTION;
                collided = true;
            }
            ball.y = Math.max(ball.y, table.top + radius + 0.1);
        } else if (ball.y + radius > table.bottom) {
            if (ball.vy > 0) {
                ball.vy = -ball.vy * this.RESTITUTION;
                collided = true;
            }
            ball.y = Math.min(ball.y, table.bottom - radius - 0.1);
        }

        if (collided) {
            ball.isMoving = true;
        }

        return collided;
    }

    static checkPocket(ball, pockets) {
        if (ball.isPotted) return false;

        const pocketRadius = 25;
        for (const pocket of pockets) {
            const dx = ball.x - pocket.x;
            const dy = ball.y - pocket.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < pocketRadius) {
                ball.isPotted = true;
                ball.vx = 0;
                ball.vy = 0;
                ball.pocketX = pocket.x;
                ball.pocketY = pocket.y;
                return true;
            }
        }
        return false;
    }

    static predictTrajectory(ball, angle, power, table, balls, bounces = 2) {
        const points = [];
        let x = ball.x;
        let y = ball.y;
        let vx = Math.cos(angle) * power;
        let vy = Math.sin(angle) * power;
        let currentBounces = 0;

        const radius = this.BALL_RADIUS;

        for (let i = 0; i < 500 && currentBounces <= bounces; i++) {
            vx *= this.FRICTION;
            vy *= this.FRICTION;
            x += vx;
            y += vy;

            if (i % 5 === 0) {
                points.push({ x, y });
            }

            if (x - radius < table.left || x + radius > table.right) {
                vx = -vx * this.RESTITUTION;
                x = x - radius < table.left ? table.left + radius : table.right - radius;
                currentBounces++;
            }

            if (y - radius < table.top || y + radius > table.bottom) {
                vy = -vy * this.RESTITUTION;
                y = y - radius < table.top ? table.top + radius : table.bottom - radius;
                currentBounces++;
            }

            const speed = Math.sqrt(vx * vx + vy * vy);
            if (speed < this.MIN_VELOCITY) break;
        }

        return points;
    }

    static areAnyBallsMoving(balls) {
        for (const ball of balls) {
            if (ball.isMoving && !ball.isPotted) {
                return true;
            }
        }
        return false;
    }
}
