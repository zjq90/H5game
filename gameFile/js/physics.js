class PhysicsEngine {
    constructor() {
        this.gravity = CONFIG.GRAVITY;
        this.friction = CONFIG.FRICTION;
        this.bounce = CONFIG.BOUNCE;
        this.airResistance = CONFIG.AIR_RESISTANCE;
        this.minVelocity = 0.05;
    }

    update(fruits, canvasWidth, canvasHeight) {
        for (let i = 0; i < fruits.length; i++) {
            const fruit = fruits[i];
            if (fruit.merged || fruit.toRemove) continue;

            if (!fruit.currentFruit) {
                fruit.vy += this.gravity;
                fruit.vx *= this.airResistance;

                const maxVel = CONFIG.MAX_VELOCITY;
                fruit.vx = Math.max(-maxVel, Math.min(maxVel, fruit.vx));
                fruit.vy = Math.max(-maxVel, Math.min(maxVel, fruit.vy));

                fruit.x += fruit.vx;
                fruit.y += fruit.vy;
            }

            this.checkWallCollision(fruit, canvasWidth, canvasHeight);
        }

        this.checkFruitCollisions(fruits);
        this.applyDamping(fruits);
    }

    checkWallCollision(fruit, canvasWidth, canvasHeight) {
        const r = fruit.radius;

        if (fruit.x - r < 0) {
            fruit.x = r;
            if (Math.abs(fruit.vx) > 0.5) {
                fruit.vx = -fruit.vx * this.bounce;
            } else {
                fruit.vx = 0;
            }
        } else if (fruit.x + r > canvasWidth) {
            fruit.x = canvasWidth - r;
            if (Math.abs(fruit.vx) > 0.5) {
                fruit.vx = -fruit.vx * this.bounce;
            } else {
                fruit.vx = 0;
            }
        }

        if (fruit.y + r > canvasHeight) {
            fruit.y = canvasHeight - r;
            if (Math.abs(fruit.vy) > 1.0) {
                fruit.vy = -fruit.vy * this.bounce;
            } else {
                fruit.vy = 0;
            }
            fruit.vx *= this.friction;
            
            if (Math.abs(fruit.vx) < this.minVelocity) {
                fruit.vx = 0;
            }
        }
    }

    checkFruitCollisions(fruits) {
        const merges = [];

        for (let i = 0; i < fruits.length; i++) {
            for (let j = i + 1; j < fruits.length; j++) {
                const fruit1 = fruits[i];
                const fruit2 = fruits[j];

                if (fruit1.merged || fruit2.merged || fruit1.toRemove || fruit2.toRemove) {
                    continue;
                }

                const dx = fruit2.x - fruit1.x;
                const dy = fruit2.y - fruit1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = fruit1.radius + fruit2.radius;

                if (distance < minDistance) {
                    if (fruit1.level === fruit2.level && !fruit1.currentFruit && !fruit2.currentFruit) {
                        if (this.shouldMerge(fruit1, fruit2, distance, minDistance)) {
                            merges.push({ fruit1, fruit2 });
                        } else {
                            this.resolveCollision(fruit1, fruit2, dx, dy, distance, minDistance);
                        }
                    } else {
                        this.resolveCollision(fruit1, fruit2, dx, dy, distance, minDistance);
                    }
                }
            }
        }

        return merges;
    }

    shouldMerge(fruit1, fruit2, distance, minDistance) {
        const overlap = minDistance - distance;
        const relativeVelocity = Math.sqrt(
            Math.pow(fruit1.vx - fruit2.vx, 2) + 
            Math.pow(fruit1.vy - fruit2.vy, 2)
        );
        
        const overlapThreshold = minDistance * 0.15;
        
        if (overlap > overlapThreshold && relativeVelocity < 5.0) {
            return true;
        }
        
        if (overlap > minDistance * 0.3) {
            return true;
        }
        
        if (distance < minDistance * 0.95 && relativeVelocity < 0.5) {
            return true;
        }
        
        return false;
    }

    resolveCollision(fruit1, fruit2, dx, dy, distance, minDistance) {
        if (distance === 0) {
            distance = 0.001;
        }

        const overlap = minDistance - distance;
        const nx = dx / distance;
        const ny = dy / distance;

        const totalRadius = fruit1.radius + fruit2.radius;
        const ratio1 = fruit2.radius / totalRadius;
        const ratio2 = fruit1.radius / totalRadius;

        const separationForce = 1.02;
        fruit1.x -= nx * overlap * ratio1 * separationForce;
        fruit1.y -= ny * overlap * ratio1 * separationForce;
        fruit2.x += nx * overlap * ratio2 * separationForce;
        fruit2.y += ny * overlap * ratio2 * separationForce;

        const dvx = fruit1.vx - fruit2.vx;
        const dvy = fruit1.vy - fruit2.vy;
        const dvn = dvx * nx + dvy * ny;

        if (dvn > 0) {
            const damping = 0.9;
            fruit1.vx *= damping;
            fruit1.vy *= damping;
            fruit2.vx *= damping;
            fruit2.vy *= damping;
            return;
        }

        const restitution = this.bounce * 0.8;
        const mass1 = fruit1.radius * fruit1.radius;
        const mass2 = fruit2.radius * fruit2.radius;
        const totalMass = mass1 + mass2;

        const impulse = -(1 + restitution) * dvn * mass1 * mass2 / totalMass;

        fruit1.vx += impulse * nx / mass1;
        fruit1.vy += impulse * ny / mass1;
        fruit2.vx -= impulse * nx / mass2;
        fruit2.vy -= impulse * ny / mass2;

        const tangentForce = 0.05;
        const tx = -ny;
        const ty = nx;
        const dvt = dvx * tx + dvy * ty;

        fruit1.vx -= dvt * tangentForce * tx;
        fruit1.vy -= dvt * tangentForce * ty;
        fruit2.vx += dvt * tangentForce * tx;
        fruit2.vy += dvt * tangentForce * ty;

        if (Math.abs(fruit1.vx) < this.minVelocity) fruit1.vx = 0;
        if (Math.abs(fruit1.vy) < this.minVelocity) fruit1.vy = 0;
        if (Math.abs(fruit2.vx) < this.minVelocity) fruit2.vx = 0;
        if (Math.abs(fruit2.vy) < this.minVelocity) fruit2.vy = 0;
    }

    applyDamping(fruits) {
        for (const fruit of fruits) {
            if (fruit.currentFruit) continue;

            const isOnGround = fruit.y + fruit.radius >= (window.gameInstance?.canvas?.height || 1000) - 1;
            
            if (isOnGround) {
                fruit.vx *= 0.95;
                if (Math.abs(fruit.vy) < 0.3) {
                    fruit.vy = 0;
                }
            }

            if (Math.abs(fruit.vx) < this.minVelocity) {
                fruit.vx = 0;
            }
            if (Math.abs(fruit.vy) < this.minVelocity && isOnGround) {
                fruit.vy = 0;
            }
        }
    }

    checkGameOver(fruits, deadLineY) {
        for (const fruit of fruits) {
            if (fruit.currentFruit || fruit.merged || fruit.toRemove) continue;

            if (fruit.y - fruit.radius <= deadLineY) {
                let settled = true;
                let movingCount = 0;
                for (const f of fruits) {
                    if (!f.currentFruit && !f.merged && !f.toRemove) {
                        const speed = Math.sqrt(f.vx * f.vx + f.vy * f.vy);
                        if (speed > 0.3) {
                            movingCount++;
                            if (movingCount > 3) {
                                settled = false;
                                break;
                            }
                        }
                    }
                }

                if (settled) {
                    return true;
                }
            }
        }
        return false;
    }

    isSettled(fruits) {
        let totalEnergy = 0;
        let fruitCount = 0;

        for (const fruit of fruits) {
            if (fruit.currentFruit || fruit.merged || fruit.toRemove) continue;
            
            fruitCount++;
            const speed = Math.sqrt(fruit.vx * fruit.vx + fruit.vy * fruit.vy);
            totalEnergy += speed;
        }

        if (fruitCount === 0) return true;

        const avgEnergy = totalEnergy / fruitCount;
        return avgEnergy < 0.2;
    }

    checkMerges(fruits) {
        const merges = [];
        const processed = new Set();

        for (let i = 0; i < fruits.length; i++) {
            for (let j = i + 1; j < fruits.length; j++) {
                const f1 = fruits[i];
                const f2 = fruits[j];

                if (processed.has(f1) || processed.has(f2)) continue;
                if (f1.currentFruit || f2.currentFruit) continue;
                if (f1.merged || f2.merged || f1.toRemove || f2.toRemove) continue;
                if (f1.level !== f2.level) continue;
                if (f1.level >= FRUITS.length - 1) continue;

                const dx = f2.x - f1.x;
                const dy = f2.y - f1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = f1.radius + f2.radius;

                if (this.shouldMerge(f1, f2, distance, minDistance)) {
                    merges.push({ fruit1: f1, fruit2: f2 });
                    processed.add(f1);
                    processed.add(f2);
                }
            }
        }

        return merges;
    }
}
