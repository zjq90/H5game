export class Arrow {
    constructor(scene, x, y, angle, damage, isPlayer, isSkill = false, speed = 500) {
        this.scene = scene;
        this.damage = damage;
        this.isPlayer = isPlayer;
        this.isSkill = isSkill;
        this.speed = speed;
        this.active = true;
        this.hasPoison = false;
        this.hasExplosion = false;
        
        this.x = x;
        this.y = y;
        this.angle = angle;
        
        const headColor = isSkill ? 0xffd700 : (isPlayer ? 0x00ff00 : 0xff0000);
        const shaftColor = isSkill ? 0xffaa00 : (isPlayer ? 0x00cc00 : 0xcc0000);
        
        this.arrowHead = scene.add.triangle(
            x, y,
            0, 0,
            -10, -5,
            -10, 5,
            headColor
        );
        this.arrowHead.setRotation(angle);
        this.arrowHead.setStrokeStyle(isSkill ? 2 : 1, 0xffffff);
        
        this.arrowShaft = scene.add.line(
            0, 0,
            x, y,
            x - Math.cos(angle) * 30, y - Math.sin(angle) * 30,
            shaftColor
        );
        this.arrowShaft.setLineWidth(isSkill ? 4 : 3);
        
        if (isSkill) {
            this.glow = scene.add.circle(x, y, 15, 0xffd700, 0.3);
        }
        
        this.velocityX = Math.cos(angle) * speed;
        this.velocityY = Math.sin(angle) * speed;
        
        this.trail = [];
        this.createTrail();
    }

    createTrail() {
        for (let i = 0; i < 4; i++) {
            const trail = this.scene.add.circle(
                this.x, 
                this.y, 
                4 - i * 0.8, 
                this.isPlayer ? 0x00ff00 : 0xff0000,
                0.6 - i * 0.12
            );
            this.trail.push(trail);
        }
    }

    update(delta) {
        if (!this.active) return;
        
        const gravity = 250;
        this.velocityY += gravity * delta / 1000;
        
        this.angle = Math.atan2(this.velocityY, this.velocityX);
        
        this.x += this.velocityX * delta / 1000;
        this.y += this.velocityY * delta / 1000;
        
        this.arrowHead.setPosition(this.x, this.y);
        this.arrowHead.setRotation(this.angle);
        
        this.arrowShaft.setTo(
            this.x, this.y,
            this.x - Math.cos(this.angle) * 30,
            this.y - Math.sin(this.angle) * 30
        );
        
        if (this.glow) {
            this.glow.setPosition(this.x, this.y);
        }
        
        this.updateTrail();
        
        if (this.x < -50 || this.x > this.scene.game.config.width + 50 ||
            this.y < -50 || this.y > this.scene.game.config.height + 50) {
            this.destroy();
        }
    }

    updateTrail() {
        for (let i = this.trail.length - 1; i > 0; i--) {
            this.trail[i].setPosition(this.trail[i - 1].x, this.trail[i - 1].y);
        }
        if (this.trail.length > 0) {
            this.trail[0].setPosition(this.x, this.y);
        }
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    hit() {
        this.active = false;
        this.createHitEffect();
        this.destroy();
    }

    createHitEffect() {
        const particles = this.scene.add.particles(this.x, this.y, {
            color: [this.isPlayer ? 0x00ff00 : 0xff0000, 0xffff00],
            size: { min: 4, max: 10 },
            speed: { min: 60, max: 180 },
            lifespan: 400,
            quantity: 12,
            gravityY: 150
        });
        
        setTimeout(() => particles.destroy(), 500);
    }

    destroy() {
        this.active = false;
        this.arrowHead.destroy();
        this.arrowShaft.destroy();
        if (this.glow) {
            this.glow.destroy();
        }
        this.trail.forEach(t => t.destroy());
        this.trail = [];
    }
}
