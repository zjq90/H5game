class Player {
    constructor(scene, side, isAI = false) {
        this.scene = scene;
        this.side = side;
        this.isAI = isAI;
        
        const court = GameConfig.court;
        if (side === 1) {
            this.x = court.x + 60;
            this.y = court.y + court.height / 2;
            this.color = 0x00ff88;
            this.darkColor = 0x00aa55;
        } else {
            this.x = court.x + court.width - 60;
            this.y = court.y + court.height / 2;
            this.color = 0xff6644;
            this.darkColor = 0xaa4422;
        }
        
        this.z = 0;
        this.speed = GameConfig.player.speed;
        this.stamina = GameConfig.player.maxStamina;
        this.maxStamina = GameConfig.player.maxStamina;
        
        this.isSwinging = false;
        this.swingStartTime = 0;
        this.swingDuration = GameConfig.timing.swingDuration;
        this.swingAngle = 0;
        this.power = 0;
        this.maxPower = 15;
        
        this.shotType = ShotType.FOREHAND;
        this.spinType = SpinType.FLAT;
        
        this.hitDirection = { x: 1, y: 0, z: 0.4 };
        
        this.facingRight = side === 1;
        
        this.isServing = false;
        this.serveState = ServeState.IDLE;
        this.serveTossHeight = 0;
        this.serveTossMax = 80;
        
        this.createSprites();
    }
    
    createSprites() {
        const ps = GameConfig.player.size;
        
        this.shadow = this.scene.add.ellipse(this.x, this.y + 5, ps * 1.2, ps * 0.4, 0x000000, 0.3);
        this.shadow.setDepth(1);
        
        this.body = this.scene.add.circle(this.x, this.y, ps, this.color);
        this.body.setStrokeStyle(3, this.darkColor);
        this.body.setDepth(10);
        
        this.head = this.scene.add.circle(this.x, this.y - ps * 0.8, ps * 0.6, 0xffe4c4);
        this.head.setStrokeStyle(2, 0x8b4513);
        this.head.setDepth(11);
        
        this.racketHandle = this.scene.add.rectangle(
            this.x + (this.facingRight ? 25 : -25),
            this.y,
            8, 40,
            0x8b4513
        );
        this.racketHandle.setDepth(12);
        
        this.racketHead = this.scene.add.ellipse(
            this.x + (this.facingRight ? 45 : -45),
            this.y,
            20, 28,
            0xdddddd
        );
        this.racketHead.setStrokeStyle(4, 0x1a1a2e);
        this.racketHead.setDepth(13);
        
        this.racketContainer = this.scene.add.container(0, 0, [this.racketHandle, this.racketHead]);
        
        this.nameText = this.scene.add.text(this.x, this.y - 55, isAI ? 'AI' : '玩家', {
            fontSize: '14px',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);
        this.nameText.setDepth(15);
    }
    
    update(input, ball) {
        if (this.isAI) return;
        
        this.updateMovement(input);
        this.updateSwing(ball);
        this.updateStamina();
        this.updateHitDirection(input, ball);
        this.updateSpritePositions();
    }
    
    updateMovement(input) {
        let dx = 0;
        let dy = 0;
        
        if (input.left) dx = -1;
        if (input.right) dx = 1;
        if (input.up) dy = -1;
        if (input.down) dy = 1;
        
        if (dx !== 0 && dy !== 0) {
            const factor = 1 / Math.sqrt(2);
            dx *= factor;
            dy *= factor;
        }
        
        if (dx > 0) this.facingRight = true;
        else if (dx < 0) this.facingRight = false;
        
        if (dx !== 0 || dy !== 0) {
            if (this.stamina > 0) {
                this.x += dx * this.speed;
                this.y += dy * this.speed;
                this.stamina -= GameConfig.player.staminaCost.run;
                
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
    
    updateSwing(ball) {
        if (this.isSwinging) {
            const elapsed = Date.now() - this.swingStartTime;
            const progress = Math.min(elapsed / this.swingDuration, 1);
            
            this.power = Math.sin(progress * Math.PI) * this.maxPower;
            
            try {
                const uiScene = this.scene.scene.get('UIScene');
                if (uiScene) {
                    uiScene.updatePowerMeter(this.power / this.maxPower * 100);
                }
            } catch(e) {}
            
            this.updateSwingAnimation(progress);
            
            if (elapsed > this.swingDuration) {
                this.finishSwing('miss');
            }
        }
    }
    
    updateSwingAnimation(progress) {
        const baseAngle = this.facingRight ? 0 : Math.PI;
        let swingOffset;
        
        if (this.shotType === ShotType.FOREHAND) {
            swingOffset = Math.sin(progress * Math.PI * 2) * Math.PI * 0.6;
        } else if (this.shotType === ShotType.BACKHAND) {
            swingOffset = Math.sin(progress * Math.PI * 2 + Math.PI) * Math.PI * 0.6;
        } else if (this.shotType === ShotType.SERVE) {
            swingOffset = -Math.PI / 2 + Math.sin(progress * Math.PI) * Math.PI;
        } else {
            swingOffset = Math.sin(progress * Math.PI * 2) * Math.PI * 0.4;
        }
        
        this.swingAngle = baseAngle + swingOffset;
    }
    
    updateStamina() {
        if (!this.isSwinging && this.stamina < this.maxStamina) {
            this.stamina += GameConfig.player.staminaRegen;
            this.stamina = Math.min(this.stamina, this.maxStamina);
        }
        
        try {
            const uiScene = this.scene.scene.get('UIScene');
            if (uiScene) {
                uiScene.updateStamina(this.side, this.stamina / this.maxStamina * 100);
            }
        } catch(e) {}
    }
    
    updateHitDirection(input, ball) {
        const court = GameConfig.court;
        
        let targetX = this.side === 1 ? court.x + court.width - 80 : court.x + 80;
        let targetY = this.y;
        
        if (input.up) targetY = court.y + 60;
        else if (input.down) targetY = court.y + court.height - 60;
        else if (ball && ball.active) {
            targetY = Phaser.Math.Clamp(ball.y, court.y + 40, court.y + court.height - 40);
        }
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        this.hitDirection = {
            x: dx / dist,
            y: dy / dist,
            z: 0.35 + (this.power / this.maxPower) * 0.35
        };
    }
    
    updateSpritePositions() {
        this.shadow.setPosition(this.x, this.y + 5);
        this.body.setPosition(this.x, this.y);
        this.head.setPosition(this.x, this.y - GameConfig.player.size * 0.8);
        this.nameText.setPosition(this.x, this.y - 55);
        
        const racketDistance = 35;
        const racketX = this.x + Math.cos(this.swingAngle) * racketDistance;
        const racketY = this.y + Math.sin(this.swingAngle) * racketDistance * 0.5;
        
        this.racketContainer.setPosition(racketX - this.x, racketY - this.y);
        this.racketContainer.setRotation(this.swingAngle + (this.facingRight ? 0 : Math.PI));
    }
    
    startSwing(ball) {
        if (this.isSwinging || this.stamina < GameConfig.player.staminaCost.hit) return;
        
        if (ball && ball.active) {
            const dx = ball.x - this.x;
            const dy = ball.y - this.y;
            
            if (this.side === 1 && dy > 0 || this.side === 2 && dy < 0) {
                this.shotType = ShotType.FOREHAND;
            } else {
                this.shotType = ShotType.BACKHAND;
            }
            
            if (ball.z > 60 && Math.abs(dx) < 80) {
                this.shotType = ShotType.SMASH;
            } else if (ball.z < 30 && Math.abs(dx) < 100) {
                this.shotType = ShotType.VOLLEY;
            }
        }
        
        this.isSwinging = true;
        this.swingStartTime = Date.now();
        this.stamina -= GameConfig.player.staminaCost.hit;
        
        try {
            const uiScene = this.scene.scene.get('UIScene');
            if (uiScene) {
                uiScene.showPowerMeter(true);
            }
        } catch(e) {}
        
        this.scene.soundSystem.playSwing();
    }
    
    startServe() {
        if (this.isServing || this.stamina < GameConfig.player.staminaCost.serve) return;
        
        this.isServing = true;
        this.serveState = ServeState.TOSS;
        this.shotType = ShotType.SERVE;
        this.serveTossHeight = 0;
        
        this.stamina -= GameConfig.player.staminaCost.serve;
    }
    
    updateServe(ball) {
        if (this.serveState === ServeState.TOSS) {
            this.serveTossHeight += 2;
            
            if (this.serveTossHeight >= this.serveTossMax) {
                this.serveState = ServeState.HIT;
                this.startSwing(ball);
            }
        }
    }
    
    hitServe(ball) {
        const court = GameConfig.court;
        const targetX = this.side === 1 ? court.x + court.width - 100 : court.x + 100;
        const targetY = this.y + (Math.random() - 0.5) * 100;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        ball.vx = (dx / dist) * GameConfig.physics.serveSpeed;
        ball.vy = (dy / dist) * GameConfig.physics.serveSpeed * 0.5;
        ball.vz = 12;
        ball.spin = this.getSpin() * 1.5;
        ball.lastHitBy = this.side;
        ball.bounceCount = 0;
        ball.hitNet = false;
        ball.active = true;
        
        this.serveState = ServeState.COMPLETE;
        this.isServing = false;
    }
    
    finishSwing(timing) {
        this.isSwinging = false;
        this.swingAngle = this.facingRight ? 0 : Math.PI;
        
        try {
            const uiScene = this.scene.scene.get('UIScene');
            if (uiScene) {
                uiScene.showPowerMeter(false);
                uiScene.showHitTiming(timing);
            }
        } catch(e) {}
        
        let powerMultiplier = 1;
        if (timing === 'perfect') powerMultiplier = 1.35;
        else if (timing === 'good') powerMultiplier = 1.15;
        else powerMultiplier = 0.75;
        
        this.power *= powerMultiplier;
    }
    
    getRacketPosition() {
        const racketDistance = GameConfig.player.racketLength;
        return {
            x: this.x + Math.cos(this.swingAngle) * racketDistance,
            y: this.y + Math.sin(this.swingAngle) * racketDistance * 0.5,
            z: this.z + 25 + (this.isSwinging ? this.power : 0)
        };
    }
    
    getHitDirection() {
        return this.hitDirection;
    }
    
    getSpin() {
        switch (this.spinType) {
            case SpinType.TOPSPIN: return 6;
            case SpinType.SLICE: return -5;
            default: return 0;
        }
    }
    
    reset() {
        const court = GameConfig.court;
        if (this.side === 1) {
            this.x = court.x + 60;
            this.y = court.y + court.height / 2;
        } else {
            this.x = court.x + court.width - 60;
            this.y = court.y + court.height / 2;
        }
        this.stamina = this.maxStamina;
        this.isSwinging = false;
        this.isServing = false;
        this.serveState = ServeState.IDLE;
        this.power = 0;
        this.updateSpritePositions();
    }
    
    destroy() {
        this.shadow.destroy();
        this.body.destroy();
        this.head.destroy();
        this.racketHandle.destroy();
        this.racketHead.destroy();
        this.racketContainer.destroy();
        this.nameText.destroy();
    }
}
