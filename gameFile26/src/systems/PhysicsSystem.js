class PhysicsSystem {
    constructor() {
        this.gravity = GameConfig.PHYSICS.GRAVITY;
        this.friction = GameConfig.PHYSICS.FRICTION;
        this.maxVelocityX = GameConfig.PHYSICS.MAX_VELOCITY_X;
        this.maxVelocityY = GameConfig.PHYSICS.MAX_VELOCITY_Y;
    }

    update(entity, platforms, deltaTime) {
        if (!entity.physicsEnabled) return;

        entity.velocityY += this.gravity;
        entity.velocityX *= this.friction;

        entity.velocityX = Helpers.clamp(entity.velocityX, -this.maxVelocityX, this.maxVelocityX);
        entity.velocityY = Helpers.clamp(entity.velocityY, -this.maxVelocityY, this.maxVelocityY);

        entity.x += entity.velocityX;
        entity.y += entity.velocityY;

        this.handleCollisions(entity, platforms);
        this.handleBounds(entity);
    }

    handleCollisions(entity, platforms) {
        entity.onGround = false;
        entity.onPlatform = null;

        for (const platform of platforms) {
            if (this.checkCollision(entity, platform)) {
                this.resolveCollision(entity, platform);
            }
        }
    }

    checkCollision(entity, platform) {
        return entity.x < platform.x + platform.width &&
               entity.x + entity.width > platform.x &&
               entity.y < platform.y + platform.height &&
               entity.y + entity.height > platform.y;
    }

    resolveCollision(entity, platform) {
        const overlapX = Math.min(
            entity.x + entity.width - platform.x,
            platform.x + platform.width - entity.x
        );
        const overlapY = Math.min(
            entity.y + entity.height - platform.y,
            platform.y + platform.height - entity.y
        );

        if (overlapX < overlapY) {
            if (entity.x < platform.x) {
                entity.x = platform.x - entity.width;
            } else {
                entity.x = platform.x + platform.width;
            }
            entity.velocityX = 0;
        } else {
            if (entity.y < platform.y) {
                entity.y = platform.y - entity.height;
                entity.velocityY = 0;
                entity.onGround = true;
                entity.onPlatform = platform;
            } else {
                entity.y = platform.y + platform.height;
                entity.velocityY = 0;
            }
        }
    }

    handleBounds(entity) {
        if (entity.x < 0) {
            entity.x = 0;
            entity.velocityX = 0;
        }
        if (entity.x + entity.width > GameConfig.WIDTH) {
            entity.x = GameConfig.WIDTH - entity.width;
            entity.velocityX = 0;
        }
        if (entity.y > GameConfig.HEIGHT) {
            entity.y = GameConfig.HEIGHT - entity.height;
            entity.velocityY = 0;
            entity.onGround = true;
        }
    }

    checkRectCollision(rect1, rect2) {
        return Helpers.rectCollision(rect1, rect2);
    }

    checkCircleRectCollision(cx, cy, radius, rect) {
        return Helpers.rectCircleCollision(rect, cx, cy, radius);
    }

    applyForce(entity, forceX, forceY) {
        entity.velocityX += forceX;
        entity.velocityY += forceY;
    }

    applyImpulse(entity, impulseX, impulseY) {
        entity.velocityX += impulseX;
        entity.velocityY += impulseY;
    }

    updateIceSculpture(iceSculpture, platforms, enemies) {
        if (!iceSculpture.isRolling) return;

        iceSculpture.velocityY += this.gravity * 1.5;
        
        const slopeAngle = this.getSlopeAngle(iceSculpture, platforms);
        if (slopeAngle !== 0) {
            const slopeForce = Math.sin(slopeAngle) * GameConfig.PHYSICS.SLOPE_SPEED_MULTIPLIER;
            iceSculpture.velocityX += slopeForce * iceSculpture.direction;
        }

        iceSculpture.x += iceSculpture.velocityX * iceSculpture.direction;
        iceSculpture.y += iceSculpture.velocityY;

        iceSculpture.rollDistance += Math.abs(iceSculpture.velocityX);

        for (const platform of platforms) {
            if (this.checkCollision(iceSculpture, platform)) {
                this.resolveIceSculptureCollision(iceSculpture, platform);
            }
        }

        if (iceSculpture.x < 0 || iceSculpture.x + iceSculpture.width > GameConfig.WIDTH) {
            iceSculpture.direction *= -1;
            iceSculpture.x = Math.max(0, Math.min(GameConfig.WIDTH - iceSculpture.width, iceSculpture.x));
        }

        this.checkEnemyCollisions(iceSculpture, enemies);
    }

    getSlopeAngle(iceSculpture, platforms) {
        const checkY = iceSculpture.y + iceSculpture.height + 5;
        const leftX = iceSculpture.x;
        const rightX = iceSculpture.x + iceSculpture.width;

        let leftOnGround = false;
        let rightOnGround = false;

        for (const platform of platforms) {
            if (leftX >= platform.x && leftX <= platform.x + platform.width &&
                checkY >= platform.y && checkY <= platform.y + 20) {
                leftOnGround = true;
            }
            if (rightX >= platform.x && rightX <= platform.x + platform.width &&
                checkY >= platform.y && checkY <= platform.y + 20) {
                rightOnGround = true;
            }
        }

        if (leftOnGround && !rightOnGround) return -0.3;
        if (!leftOnGround && rightOnGround) return 0.3;
        return 0;
    }

    resolveIceSculptureCollision(iceSculpture, platform) {
        const overlapY = iceSculpture.y + iceSculpture.height - platform.y;
        if (overlapY < 20 && overlapY > 0 && iceSculpture.velocityY > 0) {
            iceSculpture.y = platform.y - iceSculpture.height;
            iceSculpture.velocityY = 0;
            iceSculpture.onGround = true;
        }
    }

    checkEnemyCollisions(iceSculpture, enemies) {
        if (iceSculpture.rollDistance < GameConfig.PHYSICS.ICE_SCULPTURE_MIN_ROLL_DISTANCE * GameConfig.TILE_SIZE) {
            return;
        }

        for (const enemy of enemies) {
            if (enemy.state === EnemyState.DEAD || enemy.state === EnemyState.FROZEN) continue;
            
            if (this.checkCollision(iceSculpture, enemy)) {
                enemy.die();
                iceSculpture.chainCount++;
            }
        }
    }

    checkFallTrigger(iceSculpture, startY) {
        const fallDistance = iceSculpture.y - startY;
        if (fallDistance >= GameConfig.PHYSICS.ICE_SCULPTURE_FALL_TRIGGER * GameConfig.TILE_SIZE) {
            iceSculpture.velocityY += 5;
            iceSculpture.velocityX *= 1.2;
            return true;
        }
        return false;
    }
}

const physicsSystem = new PhysicsSystem();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhysicsSystem;
}