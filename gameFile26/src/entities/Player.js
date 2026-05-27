class Player {
    constructor(game, playerConfig, playerNumber) {
        this.game = game;
        this.config = playerConfig;
        this.playerNumber = playerNumber;
        
        this.x = playerConfig.startX;
        this.y = playerConfig.startY;
        this.width = 40;
        this.height = 60;
        
        this.velocityX = 0;
        this.velocityY = 0;
        
        this.direction = Direction.RIGHT;
        this.state = PlayerState.IDLE;
        
        this.physicsEnabled = true;
        this.onGround = false;
        this.onPlatform = null;
        
        this.health = 1;
        this.lives = 3;
        this.score = 0;
        
        this.lastThrowTime = 0;
        this.throwCooldown = GameConfig.PLAYERS.THROW_COOLDOWN;
        this.invincible = false;
        this.invincibleTime = 0;
        
        this.powerUps = new Map();
        this.snowballSpeed = 1;
        this.snowballPower = 1;
        this.snowballRange = 1;
        
        this.animFrame = 0;
        this.animTimer = 0;
        
        this.expression = 'normal';
        this.expressionTimer = 0;
    }

    update(deltaTime, input, platforms, snowballs) {
        this.updatePowerUps(deltaTime);
        
        if (this.invincible) {
            this.invincibleTime -= deltaTime * 1000;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }

        this.handleInput(input);
        physicsSystem.update(this, platforms, deltaTime);
        this.updateAnimation(deltaTime);
        this.updateExpression(deltaTime);

        if (input.throw && this.canThrow()) {
            this.throwSnowball(snowballs);
        }
    }

    handleInput(input) {
        const speed = GameConfig.PLAYERS.SPEED * (this.powerUps.has('speed') ? this.powerUps.get('speed').value : 1);

        if (input.left) {
            this.velocityX = -speed;
            this.direction = Direction.LEFT;
            this.state = PlayerState.WALKING;
        } else if (input.right) {
            this.velocityX = speed;
            this.direction = Direction.RIGHT;
            this.state = PlayerState.WALKING;
        } else {
            if (this.onGround) {
                this.state = PlayerState.IDLE;
            }
        }

        if (input.jump && this.onGround) {
            this.velocityY = GameConfig.PLAYERS.JUMP_FORCE;
            this.state = PlayerState.JUMPING;
            this.onGround = false;
            audioManager.playJump();
        }
    }

    canThrow() {
        const now = Date.now();
        return now - this.lastThrowTime >= this.throwCooldown;
    }

    throwSnowball(snowballs) {
        this.lastThrowTime = Date.now();
        this.state = PlayerState.THROWING;

        const speed = GameConfig.SNOWBALL.SPEED * this.snowballSpeed;
        const power = this.snowballPower;
        const range = this.snowballRange;

        let throwVx = this.direction * speed;
        let throwVy = -4;

        const input = this.playerNumber === 1 ? inputManager.getPlayer1Input() : inputManager.getPlayer2Input();
        if (input.up) {
            throwVx = this.direction * speed * 0.4;
            throwVy = -speed * 0.9;
        } else if (input.down && !this.onGround) {
            throwVx = this.direction * speed * 0.3;
            throwVy = speed * 0.6;
        }

        const snowball = new Snowball(
            this.game,
            this.x + this.width / 2,
            this.y + this.height / 2,
            throwVx,
            throwVy,
            power,
            range,
            this.playerNumber
        );

        snowballs.push(snowball);
        audioManager.playThrow();

        this.setExpression('surprised', 500);
    }

    updatePowerUps(deltaTime) {
        for (const [type, powerUp] of this.powerUps) {
            powerUp.remainingTime -= deltaTime * 1000;
            if (powerUp.remainingTime <= 0) {
                this.removePowerUp(type);
            }
        }
    }

    addPowerUp(type, value, duration) {
        this.powerUps.set(type, {
            value: value,
            remainingTime: duration,
            maxTime: duration
        });

        switch (type) {
            case 'speed':
                this.snowballSpeed = value;
                break;
            case 'power':
                this.snowballPower = value;
                break;
            case 'range':
                this.snowballRange = value;
                break;
        }

        this.setExpression('happy', 1000);
    }

    removePowerUp(type) {
        this.powerUps.delete(type);
        
        switch (type) {
            case 'speed':
                this.snowballSpeed = 1;
                break;
            case 'power':
                this.snowballPower = 1;
                break;
            case 'range':
                this.snowballRange = 1;
                break;
        }
    }

    takeDamage() {
        if (this.invincible) return false;

        this.health--;
        this.invincible = true;
        this.invincibleTime = GameConfig.PLAYERS.INVINCIBLE_TIME;
        this.state = PlayerState.HIT;
        this.setExpression('scared', 1000);
        
        audioManager.playHit();
        return true;
    }

    setExpression(expression, duration) {
        this.expression = expression;
        this.expressionTimer = duration;
    }

    updateExpression(deltaTime) {
        if (this.expressionTimer > 0) {
            this.expressionTimer -= deltaTime * 1000;
            if (this.expressionTimer <= 0) {
                this.expression = 'normal';
            }
        }
    }

    updateAnimation(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 0.1) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    render(ctx) {
        ctx.save();
        
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        this.drawSnowmanBody(ctx, centerX, centerY);
        this.drawHat(ctx, centerX);
        this.drawFace(ctx, centerX, centerY - 10);
        this.drawArms(ctx, centerX, centerY);
        
        ctx.restore();

        this.renderPowerUpIndicators(ctx);
    }

    drawSnowmanBody(ctx, centerX, centerY) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CCCCCC';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(centerX, centerY + 15, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, centerY - 5, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, centerY - 20, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX, centerY + 10, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX, centerY + 20, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawHat(ctx, centerX) {
        ctx.fillStyle = this.config.hatColor;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;

        ctx.fillRect(centerX - 15, this.y - 5, 30, 5);
        ctx.fillRect(centerX - 10, this.y - 20, 20, 15);
        ctx.strokeRect(centerX - 15, this.y - 5, 30, 5);
        ctx.strokeRect(centerX - 10, this.y - 20, 20, 15);
    }

    drawFace(ctx, centerX, centerY) {
        const eyeOffset = this.expression === 'scared' ? 2 : 0;
        
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX - 4, centerY + eyeOffset, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 4, centerY + eyeOffset, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(centerX, centerY + 5, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        
        if (this.expression === 'happy') {
            ctx.arc(centerX, centerY + 8, 5, 0.1 * Math.PI, 0.9 * Math.PI);
        } else if (this.expression === 'surprised') {
            ctx.arc(centerX, centerY + 10, 3, 0, Math.PI * 2);
        } else if (this.expression === 'scared') {
            ctx.arc(centerX, centerY + 12, 4, 0.1 * Math.PI, 0.9 * Math.PI);
        } else {
            ctx.arc(centerX, centerY + 8, 4, 0.2 * Math.PI, 0.8 * Math.PI);
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 150, 150, 0.5)';
        ctx.beginPath();
        ctx.ellipse(centerX - 8, centerY + 3, 3, 2, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX + 8, centerY + 3, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    drawArms(ctx, centerX, centerY) {
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        const armAngle = this.state === PlayerState.THROWING ? 
            (this.direction === Direction.RIGHT ? -0.5 : 0.5) : 
            Math.sin(this.animFrame * Math.PI / 2) * 0.2;

        ctx.save();
        ctx.translate(centerX, centerY);
        
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(-25, -10 + armAngle * 20);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(25, -10 - armAngle * 20);
        ctx.stroke();

        ctx.restore();
    }

    renderPowerUpIndicators(ctx) {
        let yOffset = 0;
        for (const [type, powerUp] of this.powerUps) {
            const progress = powerUp.remainingTime / powerUp.maxTime;
            let color = '#FFFFFF';
            
            switch (type) {
                case 'speed': color = '#FF4444'; break;
                case 'power': color = '#4444FF'; break;
                case 'range': color = '#FFFF44'; break;
            }

            ctx.fillStyle = color;
            ctx.fillRect(this.x - 5, this.y - 15 - yOffset, 30 * progress, 4);
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x - 5, this.y - 15 - yOffset, 30, 4);
            
            yOffset += 7;
        }
    }

    reset() {
        this.x = this.config.startX;
        this.y = this.config.startY;
        this.velocityX = 0;
        this.velocityY = 0;
        this.direction = Direction.RIGHT;
        this.state = PlayerState.IDLE;
        this.health = 1;
        this.invincible = false;
        this.invincibleTime = 0;
        this.powerUps.clear();
        this.snowballSpeed = 1;
        this.snowballPower = 1;
        this.snowballRange = 1;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Player;
}