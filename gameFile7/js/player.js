class Player {
    constructor(scene, x, y, team, role, index) {
        this.scene = scene;
        this.team = team;
        this.role = role;
        this.index = index;
        this.isPlayerControlled = false;
        
        this.attributes = this.generateAttributes();
        
        const teamColor = team === 1 ? 
            GameConfig.TEAMS[GameState.selectedTeam].color : 
            GameConfig.TEAMS[GameState.opponentTeam].color;
        
        this.createPlayerSprite(x, y, teamColor, role);
        
        this.velocity = { x: 0, y: 0 };
        this.targetVelocity = { x: 0, y: 0 };
        this.targetPosition = { x, y };
        this.homePosition = { x, y };
        
        this.hasBall = false;
        this.isSliding = false;
        this.slideTimer = 0;
        this.stamina = 100;
        this.reactionTimer = 0;
        this.ballControlTimer = 0;
        
        this.lastPassTime = 0;
        this.lastShotTime = 0;
    }
    
    createPlayerSprite(x, y, teamColor, role) {
        this.container = this.scene.add.container(x, y);
        
        this.bodySprite = this.scene.add.circle(0, 0, 14, teamColor);
        this.bodySprite.setStrokeStyle(3, 0xffffff);
        
        this.headSprite = this.scene.add.circle(0, -6, 7, 0xffdbac);
        this.headSprite.setStrokeStyle(1, 0x333333);
        
        this.eyes = this.scene.add.graphics();
        this.eyes.fillStyle(0x333333, 1);
        this.eyes.fillCircle(-2, -7, 1.5);
        this.eyes.fillCircle(2, -7, 1.5);
        
        this.hair = this.scene.add.graphics();
        this.hair.fillStyle(0x4a3728, 1);
        this.hair.fillCircle(0, -9, 4);
        
        this.jerseyNumber = this.scene.add.text(0, 2, (this.index + 1).toString(), {
            fontSize: '10px',
            fill: '#ffffff',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        
        if (role === 'gk') {
            this.bodySprite.setFillStyle(0xff4444);
            this.gkGloves = this.scene.add.graphics();
            this.gkGloves.fillStyle(0xffff00, 1);
            this.gkGloves.fillCircle(-10, 0, 4);
            this.gkGloves.fillCircle(10, 0, 4);
            this.container.add(this.gkGloves);
        }
        
        this.roleIcon = this.scene.add.text(0, -20, this.getRoleIcon(), {
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0.5);
        
        this.container.add([this.bodySprite, this.headSprite, this.eyes, this.hair, this.jerseyNumber, this.roleIcon]);
        
        this.selectionRing = this.scene.add.circle(0, 0, 20);
        this.selectionRing.setStrokeStyle(3, 0x00ff88);
        this.selectionRing.setAlpha(0);
        this.container.add(this.selectionRing);
    }
    
    getRoleIcon() {
        const icons = {
            'gk': '🧤',
            'rb': '🛡️',
            'lb': '🛡️',
            'cb': '🛡️',
            'cm': '⚽',
            'rm': '🏃',
            'lm': '🏃',
            'rw': '🔥',
            'lw': '🔥',
            'st': '⭐'
        };
        return icons[this.role] || '⚽';
    }
    
    generateAttributes() {
        const base = GameConfig.ROLE_ATTRIBUTES[this.role] || GameConfig.ROLE_ATTRIBUTES['cm'];
        return {
            speed: Math.max(30, Math.min(100, base.speed + (Math.random() - 0.5) * 20)),
            shoot: Math.max(20, Math.min(100, base.shoot + (Math.random() - 0.5) * 20)),
            pass: Math.max(30, Math.min(100, base.pass + (Math.random() - 0.5) * 20)),
            dribble: Math.max(20, Math.min(100, base.dribble + (Math.random() - 0.5) * 20)),
            defend: Math.max(20, Math.min(100, base.defend + (Math.random() - 0.5) * 20)),
            stamina: Math.max(50, Math.min(100, base.stamina + (Math.random() - 0.5) * 20))
        };
    }
    
    update(time, delta) {
        if (GameState.isPaused) return;
        
        if (this.isSliding) {
            this.slideTimer -= delta;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
                this.container.setScale(1);
                this.container.angle = 0;
            }
            return;
        }
        
        if (this.stamina < 100 && !this.isPlayerControlled) {
            this.stamina = Math.min(100, this.stamina + delta * 0.01);
        }
        
        if (this.isPlayerControlled) {
            this.handlePlayerControl();
        } else {
            this.updateAI(delta);
        }
        
        this.applyPhysics(delta);
        
        if (this.hasBall && this.scene.ball) {
            this.ballControlTimer += delta;
            const forward = this.getForwardDirection();
            this.scene.ball.sprite.x = this.container.x + forward.x * 18;
            this.scene.ball.sprite.y = this.container.y + forward.y * 18;
            this.scene.ball.pattern.x = this.scene.ball.sprite.x;
            this.scene.ball.pattern.y = this.scene.ball.sprite.y;
            this.scene.ball.shadow.x = this.scene.ball.sprite.x + 2;
            this.scene.ball.shadow.y = this.scene.ball.sprite.y + 10;
        }
        
        if (this.isPlayerControlled) {
            this.selectionRing.setAlpha(0.8);
        } else {
            this.selectionRing.setAlpha(0);
        }
    }
    
    handlePlayerControl() {
        const cursors = this.scene.cursors;
        const speed = (this.attributes.speed / 100) * GameConfig.PLAYER_SPEED;
        
        let dx = 0, dy = 0;
        if (cursors.left.isDown) dx -= 1;
        if (cursors.right.isDown) dx += 1;
        if (cursors.up.isDown) dy -= 1;
        if (cursors.down.isDown) dy += 1;
        
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707;
            dy *= 0.707;
        }
        
        this.targetVelocity.x = dx * speed;
        this.targetVelocity.y = dy * speed;
        
        if (Phaser.Input.Keyboard.JustDown(this.scene.keyA)) {
            if (this.hasBall) {
                this.passToNearest();
            } else {
                this.scene.selectNearestPlayerToBall();
            }
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.scene.keyS)) {
            if (this.hasBall) {
                this.shoot();
            }
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.scene.keyD)) {
            if (!this.hasBall) {
                this.slide();
            }
        }
    }
    
    updateAI(delta) {
        const ball = this.scene.ball;
        
        if (!ball) return;
        
        let targetX = this.homePosition.x;
        let targetY = this.homePosition.y;
        
        const ballOwner = ball.owner;
        const myTeamHasBall = ballOwner && ballOwner.team === this.team;
        
        if (this.role === 'gk') {
            targetX = this.homePosition.x;
            targetY = Phaser.Math.Clamp(
                this.homePosition.y + (ball.sprite.y - this.homePosition.y) * 0.4,
                GameConfig.PITCH_Y + 50,
                GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT - 50
            );
        } else if (myTeamHasBall) {
            if (['st', 'rw', 'lw'].includes(this.role)) {
                const goalX = this.team === 1 ? 
                    GameConfig.PITCH_X + GameConfig.PITCH_WIDTH : 
                    GameConfig.PITCH_X;
                targetX = goalX - 100;
                targetY = Phaser.Math.Clamp(
                    ball.sprite.y + (Math.random() - 0.5) * 100,
                    GameConfig.PITCH_Y + 30,
                    GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT - 30
                );
            } else {
                const supportPos = this.getSupportPosition(ballOwner);
                targetX = supportPos.x;
                targetY = supportPos.y;
            }
        } else {
            const toBall = {
                x: ball.sprite.x - this.container.x,
                y: ball.sprite.y - this.container.y
            };
            const distToBall = Math.sqrt(toBall.x * toBall.x + toBall.y * toBall.y);
            
            if (distToBall < 250 && ['st', 'cm', 'rm', 'lm', 'rw', 'lw'].includes(this.role)) {
                targetX = ball.sprite.x;
                targetY = ball.sprite.y;
            } else if (this.role === 'cb' || this.role === 'rb' || this.role === 'lb') {
                targetX = this.homePosition.x;
                targetY = this.homePosition.y;
            }
        }
        
        const toTarget = {
            x: targetX - this.container.x,
            y: targetY - this.container.y
        };
        const dist = Math.sqrt(toTarget.x * toTarget.x + toTarget.y * toTarget.y);
        
        if (dist > 5) {
            const speedMultiplier = this.team === 1 ? 0.6 : 0.7;
            const speed = (this.attributes.speed / 100) * GameConfig.PLAYER_SPEED * speedMultiplier;
            this.targetVelocity.x = (toTarget.x / dist) * speed;
            this.targetVelocity.y = (toTarget.y / dist) * speed;
        } else {
            this.targetVelocity.x = 0;
            this.targetVelocity.y = 0;
        }
        
        this.aiDecisionMaking(ball, delta);
    }
    
    getSupportPosition(ballOwner) {
        const angle = Math.atan2(
            this.homePosition.y - ballOwner.container.y,
            this.homePosition.x - ballOwner.container.x
        );
        return {
            x: ballOwner.container.x + Math.cos(angle) * 80,
            y: ballOwner.container.y + Math.sin(angle) * 80
        };
    }
    
    aiDecisionMaking(ball, delta) {
        if (this.reactionTimer > 0) {
            this.reactionTimer -= delta;
            return;
        }
        
        const distToBall = Phaser.Math.Distance.Between(
            this.container.x, this.container.y,
            ball.sprite.x, ball.sprite.y
        );
        
        const ballOwner = ball.owner;
        
        if (!ballOwner && distToBall < 25) {
            this.takeBall();
            this.reactionTimer = 500;
        } else if (ballOwner && ballOwner.team !== this.team) {
            if (distToBall < 35 && this.attributes.defend > 40) {
                this.attemptTackle(ballOwner);
                this.reactionTimer = 1000;
            }
        } else if (this.hasBall && this.team === 2) {
            this.aiWithBall();
        }
    }
    
    aiWithBall() {
        const goalX = this.team === 1 ? 
            GameConfig.PITCH_X + GameConfig.PITCH_WIDTH : 
            GameConfig.PITCH_X;
        
        const distToGoal = Math.abs(goalX - this.container.x);
        
        if (distToGoal < 250 && this.attributes.shoot > 50) {
            if (Math.random() < 0.025) {
                this.shoot();
                return;
            }
        }
        
        if (Math.random() < 0.015) {
            const teammate = this.findOpenTeammate();
            if (teammate) {
                this.passTo(teammate);
            }
        }
    }
    
    findOpenTeammate() {
        const teammates = this.team === 1 ? this.scene.team1 : this.scene.team2;
        let bestMate = null;
        let bestScore = -1000;
        
        for (const mate of teammates) {
            if (mate === this || mate.hasBall) continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.container.x, this.container.y,
                mate.container.x, mate.container.y
            );
            
            if (dist < 60 || dist > 400) continue;
            
            const goalDir = this.team === 1 ? 1 : -1;
            const forwardness = (mate.container.x - this.container.x) * goalDir;
            const distFactor = 1 - (dist / 400);
            const score = forwardness * distFactor;
            
            if (score > bestScore) {
                bestScore = score;
                bestMate = mate;
            }
        }
        
        return bestMate;
    }
    
    passToNearest() {
        const teammates = this.team === 1 ? this.scene.team1 : this.scene.team2;
        let nearest = null;
        let minDist = Infinity;
        
        for (const mate of teammates) {
            if (mate === this || mate.hasBall || mate.role === 'gk') continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.container.x, this.container.y,
                mate.container.x, mate.container.y
            );
            
            if (dist < minDist && dist < 300) {
                minDist = dist;
                nearest = mate;
            }
        }
        
        if (nearest) {
            this.passTo(nearest);
        }
    }
    
    applyPhysics(delta) {
        this.velocity.x += (this.targetVelocity.x - this.velocity.x) * GameConfig.TURN_FACTOR;
        this.velocity.y += (this.targetVelocity.y - this.velocity.y) * GameConfig.TURN_FACTOR;
        
        this.velocity.x *= GameConfig.INERTIA_FACTOR;
        this.velocity.y *= GameConfig.INERTIA_FACTOR;
        
        if (Math.abs(this.velocity.x) < 1) this.velocity.x = 0;
        if (Math.abs(this.velocity.y) < 1) this.velocity.y = 0;
        
        this.container.x += this.velocity.x * (delta / 1000);
        this.container.y += this.velocity.y * (delta / 1000);
        
        this.container.x = Phaser.Math.Clamp(
            this.container.x,
            GameConfig.PITCH_X + 15,
            GameConfig.PITCH_X + GameConfig.PITCH_WIDTH - 15
        );
        this.container.y = Phaser.Math.Clamp(
            this.container.y,
            GameConfig.PITCH_Y + 15,
            GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT - 15
        );
    }
    
    getForwardDirection() {
        if (Math.abs(this.velocity.x) < 5 && Math.abs(this.velocity.y) < 5) {
            const goalDir = this.team === 1 ? 1 : -1;
            return { x: goalDir, y: 0 };
        }
        const mag = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.y * this.velocity.y);
        return { x: this.velocity.x / mag, y: this.velocity.y / mag };
    }
    
    takeBall() {
        if (this.scene.ball) {
            this.scene.ball.setOwner(this);
            this.hasBall = true;
            this.ballControlTimer = 0;
        }
    }
    
    releaseBall() {
        this.hasBall = false;
        if (this.scene.ball && this.scene.ball.owner === this) {
            this.scene.ball.setOwner(null);
        }
    }
    
    passTo(target) {
        if (!this.scene.ball || !this.hasBall) return;
        
        this.releaseBall();
        
        const dir = {
            x: target.container.x - this.container.x,
            y: target.container.y - this.container.y
        };
        const dist = Math.sqrt(dir.x * dir.x + dir.y * dir.y);
        
        const passSpeed = GameConfig.PASS_SPEED * (this.attributes.pass / 100);
        this.scene.ball.velocity.x = (dir.x / dist) * passSpeed;
        this.scene.ball.velocity.y = (dir.y / dist) * passSpeed;
    }
    
    shoot() {
        if (!this.scene.ball || !this.hasBall) return;
        
        this.releaseBall();
        
        const goalX = this.team === 1 ? 
            GameConfig.PITCH_X + GameConfig.PITCH_WIDTH : 
            GameConfig.PITCH_X;
        const goalY = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT / 2;
        
        const accuracy = this.attributes.shoot / 100;
        const spread = (1 - accuracy) * 100;
        const randomOffset = (Math.random() - 0.5) * spread;
        const targetY = goalY + randomOffset;
        
        const dir = {
            x: goalX - this.container.x,
            y: targetY - this.container.y
        };
        const dist = Math.sqrt(dir.x * dir.x + dir.y * dir.y);
        
        const shootSpeed = GameConfig.SHOOT_SPEED * (0.6 + accuracy * 0.4);
        this.scene.ball.velocity.x = (dir.x / dist) * shootSpeed;
        this.scene.ball.velocity.y = (dir.y / dist) * shootSpeed;
    }
    
    slide() {
        if (this.isSliding || this.stamina < 25) return;
        
        this.isSliding = true;
        this.slideTimer = 500;
        this.stamina -= 25;
        this.container.setScale(1.4, 0.6);
        
        const forward = this.getForwardDirection();
        this.velocity.x = forward.x * GameConfig.PLAYER_SPEED * 2;
        this.velocity.y = forward.y * GameConfig.PLAYER_SPEED * 2;
        
        if (this.scene.ball && !this.hasBall) {
            const dist = Phaser.Math.Distance.Between(
                this.container.x, this.container.y,
                this.scene.ball.sprite.x, this.scene.ball.sprite.y
            );
            if (dist < 45) {
                if (this.scene.ball.owner) {
                    this.scene.ball.owner.releaseBall();
                }
                this.scene.ball.velocity.x *= -0.6;
                this.scene.ball.velocity.y *= -0.6;
            }
        }
    }
    
    attemptTackle(target) {
        const successChance = (this.attributes.defend / 100) * 0.7;
        if (Math.random() < successChance && target.hasBall) {
            target.releaseBall();
            this.scene.ball.velocity.x *= 0.4;
            this.scene.ball.velocity.y *= 0.4;
        }
    }
    
    destroy() {
        if (this.container) {
            this.container.destroy();
        }
    }
}
