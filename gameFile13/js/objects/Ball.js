class Ball {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.z = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.spin = 0;
        this.radius = 10;
        this.active = false;
        this.bounceCount = 0;
        this.lastHitBy = null;
        this.lastBounceTime = 0;
        this.hitNet = false;
        this.rotation = 0;
        
        this.createSprites();
    }
    
    createSprites() {
        this.shadow = this.scene.add.ellipse(
            this.x, this.y,
            this.radius * 2.5, this.radius,
            0x000000, 0.3
        );
        this.shadow.setDepth(1);
        
        this.sprite = this.scene.add.circle(
            this.x, this.y - this.z * 0.6,
            this.radius, 0xd4af37
        );
        this.sprite.setStrokeStyle(2, 0x8b7355);
        this.sprite.setDepth(100);
        
        this.stitch1 = this.scene.add.line(
            0, 0,
            -this.radius, 0, this.radius, 0,
            0x8b7355
        ).setOrigin(0.5);
        this.stitch1.setDepth(101);
        
        this.stitch2 = this.scene.add.line(
            0, 0,
            0, -this.radius, 0, this.radius,
            0x8b7355
        ).setOrigin(0.5);
        this.stitch2.setDepth(101);
        
        this.ballContainer = this.scene.add.container(
            this.x, this.y - this.z * 0.6,
            [this.sprite, this.stitch1, this.stitch2]
        );
        
        this.trajectoryGraphics = this.scene.add.graphics();
        this.trajectoryGraphics.setDepth(50);
    }
    
    update() {
        if (!this.active) return;
        
        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;
        
        this.vz -= GameConfig.physics.gravity;
        
        this.vx *= GameConfig.physics.airResistance;
        this.vy *= GameConfig.physics.airResistance;
        
        if (this.spin !== 0) {
            this.vy += this.spin * GameConfig.physics.spinFactor * 0.08;
            this.rotation += this.spin * 0.05;
        }
        
        this.checkBounce();
        this.checkNet();
        
        this.updateSpritePositions();
    }
    
    checkBounce() {
        const court = GameConfig.court;
        
        if (this.z <= this.radius && this.vz < 0) {
            const onCourt = 
                this.x >= court.x && 
                this.x <= court.x + court.width &&
                this.y >= court.y && 
                this.y <= court.y + court.height;
            
            if (onCourt) {
                this.z = this.radius;
                this.vz = -this.vz * GameConfig.physics.bounceFactor;
                this.vx *= GameConfig.physics.bounceFactor;
                this.vy *= GameConfig.physics.bounceFactor;
                
                if (this.spin > 0) {
                    this.vx += this.spin * GameConfig.physics.spinFactor * 0.3;
                    this.vy += this.spin * 0.1;
                } else if (this.spin < 0) {
                    this.vx *= 0.95;
                    this.vy -= Math.abs(this.spin) * 0.05;
                }
                
                this.bounceCount++;
                this.lastBounceTime = Date.now();
                this.scene.soundSystem.playBounce();
                
                if (this.scene.gameScene) {
                    this.scene.gameScene.checkBallLanding(this);
                }
            }
        }
        
        if (this.z < -30) {
            this.active = false;
            if (this.scene.gameScene) {
                this.scene.gameScene.onBallOut(this);
            }
        }
    }
    
    checkNet() {
        const court = GameConfig.court;
        const netX = court.x + court.width / 2;
        const netTop = court.netHeight;
        
        if (Math.abs(this.x - netX) < this.radius + 8) {
            if (this.y >= court.y - 10 && this.y <= court.y + court.height + 10) {
                if (this.z <= netTop + this.radius && this.z > 0) {
                    if (this.vx > 0) {
                        this.x = netX - this.radius - 10;
                    } else {
                        this.x = netX + this.radius + 10;
                    }
                    this.vx = -this.vx * 0.25;
                    this.vz *= 0.4;
                    this.vy *= 0.8;
                    this.hitNet = true;
                    this.scene.soundSystem.playNet();
                }
            }
        }
    }
    
    updateSpritePositions() {
        const visualZ = this.z * 0.6;
        
        this.shadow.setPosition(this.x, this.y);
        const shadowScale = Math.max(0.4, 1 - this.z / 150);
        this.shadow.setScale(shadowScale, shadowScale * 0.4);
        
        this.ballContainer.setPosition(this.x, this.y - visualZ);
        
        const ballScale = Math.max(0.85, 1 - this.z / 300);
        this.ballContainer.setScale(ballScale);
        this.ballContainer.setRotation(this.rotation);
    }
    
    serve(fromSide, serveSpeed = null) {
        const court = GameConfig.court;
        const speed = serveSpeed || GameConfig.physics.serveSpeed;
        
        if (fromSide === 1) {
            this.x = court.x + 50;
            this.y = court.y + court.height / 2;
            this.vx = speed;
        } else {
            this.x = court.x + court.width - 50;
            this.y = court.y + court.height / 2;
            this.vx = -speed;
        }
        
        this.z = 50;
        this.vy = (Math.random() - 0.5) * 3;
        this.vz = 10;
        this.spin = (Math.random() - 0.5) * 4;
        this.active = true;
        this.bounceCount = 0;
        this.lastHitBy = fromSide;
        this.hitNet = false;
        this.rotation = 0;
    }
    
    reset() {
        this.active = false;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.spin = 0;
        this.bounceCount = 0;
        this.hitNet = false;
        this.rotation = 0;
        this.trajectoryGraphics.clear();
    }
    
    showTrajectory(show) {
        this.trajectoryGraphics.clear();
        
        if (!show || !this.active) return;
        
        const trajectory = this.calculateTrajectory();
        
        if (trajectory.length < 2) return;
        
        this.trajectoryGraphics.lineStyle(2, 0x00ff88, 0.4);
        
        for (let i = 0; i < trajectory.length - 1; i++) {
            const p1 = trajectory[i];
            const p2 = trajectory[i + 1];
            this.trajectoryGraphics.lineBetween(
                p1.x, p1.y - p1.z * 0.6,
                p2.x, p2.y - p2.z * 0.6
            );
        }
        
        const last = trajectory[trajectory.length - 1];
        if (last.isBounce) {
            this.trajectoryGraphics.fillStyle(0xff0000, 0.6);
            this.trajectoryGraphics.fillCircle(last.x, last.y, 8);
        }
    }
    
    calculateTrajectory(steps = 80) {
        const trajectory = [];
        let tempBall = {
            x: this.x,
            y: this.y,
            z: this.z,
            vx: this.vx,
            vy: this.vy,
            vz: this.vz,
            spin: this.spin
        };
        
        const court = GameConfig.court;
        
        for (let i = 0; i < steps; i++) {
            tempBall.vx *= GameConfig.physics.airResistance;
            tempBall.vy *= GameConfig.physics.airResistance;
            tempBall.vz -= GameConfig.physics.gravity;
            
            if (tempBall.spin !== 0) {
                tempBall.vy += tempBall.spin * GameConfig.physics.spinFactor * 0.08;
            }
            
            tempBall.x += tempBall.vx;
            tempBall.y += tempBall.vy;
            tempBall.z += tempBall.vz;
            
            if (tempBall.z <= this.radius) {
                const onCourt = 
                    tempBall.x >= court.x && 
                    tempBall.x <= court.x + court.width &&
                    tempBall.y >= court.y && 
                    tempBall.y <= court.y + court.height;
                
                if (onCourt) {
                    trajectory.push({ 
                        x: tempBall.x, 
                        y: tempBall.y, 
                        z: 0, 
                        isBounce: true 
                    });
                    break;
                }
            }
            
            if (i % 3 === 0) {
                trajectory.push({ 
                    x: tempBall.x, 
                    y: tempBall.y, 
                    z: tempBall.z, 
                    isBounce: false 
                });
            }
        }
        
        return trajectory;
    }
    
    destroy() {
        this.sprite.destroy();
        this.shadow.destroy();
        this.stitch1.destroy();
        this.stitch2.destroy();
        this.ballContainer.destroy();
        this.trajectoryGraphics.destroy();
    }
}
