class Ball {
    constructor(scene, x, y) {
        this.scene = scene;
        this.owner = null;
        this.goalAnimationPlaying = false;
        
        this.sprite = this.scene.add.circle(x, y, 10, 0xffffff);
        this.sprite.setStrokeStyle(2, 0x333333);
        
        this.pattern = this.scene.add.graphics();
        this.pattern.fillStyle(0x333333, 0.8);
        this.drawPattern();
        
        this.shadow = this.scene.add.ellipse(x + 2, y + 10, 14, 5, 0x000000, 0.25);
        
        this.velocity = { x: 0, y: 0 };
        this.lastTouchTeam = null;
        this.rotationSpeed = 0;
    }
    
    drawPattern() {
        this.pattern.clear();
        this.pattern.fillStyle(0x333333, 0.8);
        
        const hexagons = [
            { x: 0, y: 0, size: 3 },
            { x: 5, y: -3, size: 2.5 },
            { x: 5, y: 3, size: 2.5 },
            { x: -5, y: -3, size: 2.5 },
            { x: -5, y: 3, size: 2.5 },
            { x: 0, y: -6, size: 2.5 },
            { x: 0, y: 6, size: 2.5 }
        ];
        
        hexagons.forEach(hex => {
            this.pattern.fillStyle(0x333333, 0.9);
            this.drawHexagon(hex.x, hex.y, hex.size);
        });
    }
    
    drawHexagon(x, y, size) {
        this.pattern.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const hx = x + size * Math.cos(angle);
            const hy = y + size * Math.sin(angle);
            if (i === 0) {
                this.pattern.moveTo(hx, hy);
            } else {
                this.pattern.lineTo(hx, hy);
            }
        }
        this.pattern.closePath();
        this.pattern.fillPath();
    }
    
    update(time, delta) {
        if (GameState.isPaused) return;
        if (this.owner) {
            this.pattern.setPosition(this.sprite.x, this.sprite.y);
            this.shadow.setPosition(this.sprite.x + 2, this.sprite.y + 10);
            return;
        }
        
        const speed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.y * this.velocity.y);
        
        this.velocity.x *= GameConfig.FRICTION;
        this.velocity.y *= GameConfig.FRICTION;
        
        if (Math.abs(this.velocity.x) < 2) this.velocity.x = 0;
        if (Math.abs(this.velocity.y) < 2) this.velocity.y = 0;
        
        this.sprite.x += this.velocity.x * (delta / 1000);
        this.sprite.y += this.velocity.y * (delta / 1000);
        
        this.pattern.x = this.sprite.x;
        this.pattern.y = this.sprite.y;
        this.shadow.x = this.sprite.x + 2;
        this.shadow.y = this.sprite.y + 10;
        
        this.rotationSpeed = speed * 0.05;
        this.pattern.rotation += this.rotationSpeed * (delta / 1000);
        
        this.checkBounds();
        this.checkCollisions();
        this.checkGoal();
    }
    
    checkBounds() {
        const minX = GameConfig.PITCH_X;
        const maxX = GameConfig.PITCH_X + GameConfig.PITCH_WIDTH;
        const minY = GameConfig.PITCH_Y;
        const maxY = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT;
        
        if (this.sprite.x < minX || this.sprite.x > maxX) {
            if (this.sprite.y > minY + GameConfig.PITCH_HEIGHT / 2 - 90 &&
                this.sprite.y < minY + GameConfig.PITCH_HEIGHT / 2 + 90) {
                return;
            }
            this.velocity.x *= -0.7;
            this.sprite.x = Phaser.Math.Clamp(this.sprite.x, minX, maxX);
        }
        
        if (this.sprite.y < minY || this.sprite.y > maxY) {
            this.velocity.y *= -0.7;
            this.sprite.y = Phaser.Math.Clamp(this.sprite.y, minY, maxY);
        }
    }
    
    checkCollisions() {
        const allPlayers = [...this.scene.team1, ...this.scene.team2];
        
        for (const player of allPlayers) {
            if (player.hasBall) continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                player.container.x, player.container.y
            );
            
            const grabRadius = player.isSliding ? 40 : 25;
            
            if (dist < grabRadius && !this.owner) {
                const ballSpeed = Math.sqrt(
                    this.velocity.x * this.velocity.x + 
                    this.velocity.y * this.velocity.y
                );
                
                if (ballSpeed < 200 || player.role === 'gk') {
                    this.setOwner(player);
                    player.hasBall = true;
                    this.lastTouchTeam = player.team;
                } else {
                    const angle = Math.atan2(
                        this.sprite.y - player.container.y,
                        this.sprite.x - player.container.x
                    );
                    this.velocity.x = Math.cos(angle) * ballSpeed * 0.5;
                    this.velocity.y = Math.sin(angle) * ballSpeed * 0.5;
                }
            }
        }
    }
    
    checkGoal() {
        const goalY = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT / 2;
        const goalWidth = 160;
        
        if (this.sprite.x < GameConfig.PITCH_X + 8 &&
            this.sprite.y > goalY - goalWidth / 2 &&
            this.sprite.y < goalY + goalWidth / 2) {
            this.goalScored(2);
        }
        
        if (this.sprite.x > GameConfig.PITCH_X + GameConfig.PITCH_WIDTH - 8 &&
            this.sprite.y > goalY - goalWidth / 2 &&
            this.sprite.y < goalY + goalWidth / 2) {
            this.goalScored(1);
        }
    }
    
    goalScored(team) {
        if (this.goalAnimationPlaying) return;
        this.goalAnimationPlaying = true;
        
        if (team === 1) {
            GameState.score.team1++;
        } else {
            GameState.score.team2++;
        }
        
        this.scene.updateHUD();
        
        const goalText = this.scene.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2,
            '⚽ GOAL! ⚽',
            { 
                fontSize: '72px', 
                fill: '#00ff88', 
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        goalText.setOrigin(0.5);
        goalText.setScale(0);
        
        this.scene.tweens.add({
            targets: goalText,
            scale: 1.5,
            alpha: 0,
            duration: 2000,
            ease: 'Elastic.out',
            onComplete: () => {
                goalText.destroy();
                this.resetPosition();
                this.goalAnimationPlaying = false;
            }
        });
    }
    
    resetPosition() {
        this.sprite.x = GameConfig.PITCH_X + GameConfig.PITCH_WIDTH / 2;
        this.sprite.y = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT / 2;
        this.pattern.x = this.sprite.x;
        this.pattern.y = this.sprite.y;
        this.shadow.x = this.sprite.x + 2;
        this.shadow.y = this.sprite.y + 10;
        this.velocity.x = 0;
        this.velocity.y = 0;
        this.setOwner(null);
    }
    
    setOwner(player) {
        this.owner = player;
        if (player) {
            this.velocity.x = 0;
            this.velocity.y = 0;
        }
    }
    
    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
        }
        if (this.pattern) {
            this.pattern.destroy();
        }
        if (this.shadow) {
            this.shadow.destroy();
        }
    }
}
