import { GameConfig } from '../config/GameConfig.js';
import { Utils } from '../utils/Utils.js';

export class Bubble {
    constructor(scene, x, y, colorKey, radius = GameConfig.BUBBLE_RADIUS) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.colorKey = colorKey;
        this.color = GameConfig.COLORS[colorKey] || colorKey;
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
        this.active = true;
        this.attached = false;
        this.gridCol = -1;
        this.gridRow = -1;
        this.isSpecial = false;
        this.specialType = null;
        this.animating = false;
        this.animScale = 1;
        this.animAlpha = 1;
        this.particles = [];
        this.shakeOffset = { x: 0, y: 0 };
        this.shakeTime = 0;
        this.bounceAnim = 0;
        this.popAnim = 0;
        this.isPopping = false;
        this.dropAnim = 0;
        this.isDropping = false;
        this.dropVelocity = 0;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.glowIntensity = 0;
        this.isPlayer2 = false;
    }

    setVelocity(vx, vy) {
        this.vx = vx;
        this.vy = vy;
    }

    setGridPosition(col, row) {
        this.gridCol = col;
        this.gridRow = row;
        this.attached = true;
    }

    setSpecial(type) {
        this.isSpecial = true;
        this.specialType = type;
    }

    update(deltaTime) {
        if (!this.active) return;

        if (this.isDropping) {
            this.dropVelocity += 0.5;
            this.y += this.dropVelocity;
            this.rotation += this.rotationSpeed;
            this.dropAnim += deltaTime;
            this.animAlpha = Math.max(0, 1 - this.dropAnim / 1000);
            if (this.y > GameConfig.CANVAS_HEIGHT + this.radius * 2) {
                this.active = false;
            }
            return;
        }

        if (this.isPopping) {
            this.popAnim += deltaTime;
            const progress = Math.min(1, this.popAnim / 300);
            this.animScale = 1 + progress * 0.5;
            this.animAlpha = 1 - progress;
            if (progress >= 1) {
                this.active = false;
            }
            return;
        }

        if (this.shakeTime > 0) {
            this.shakeTime -= deltaTime;
            this.shakeOffset.x = (Math.random() - 0.5) * 4;
            this.shakeOffset.y = (Math.random() - 0.5) * 4;
        } else {
            this.shakeOffset.x = 0;
            this.shakeOffset.y = 0;
        }

        if (this.bounceAnim > 0) {
            this.bounceAnim -= deltaTime;
            const progress = this.bounceAnim / 200;
            this.animScale = 1 + Math.sin(progress * Math.PI) * 0.15;
        } else {
            this.animScale = 1;
        }

        if (!this.attached) {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x - this.radius < 0) {
                this.x = this.radius;
                this.vx = -this.vx;
                this.scene.onBubbleBounce();
            }
            if (this.x + this.radius > GameConfig.CANVAS_WIDTH) {
                this.x = GameConfig.CANVAS_WIDTH - this.radius;
                this.vx = -this.vx;
                this.scene.onBubbleBounce();
            }

            if (this.y - this.radius < 0) {
                this.y = this.radius;
                this.vy = 0;
                this.vx = 0;
            }
        }

        this.glowIntensity = 0.5 + Math.sin(Date.now() / 500) * 0.3;
    }

    render(ctx) {
        if (!this.active) return;

        const drawX = this.x + this.shakeOffset.x;
        const drawY = this.y + this.shakeOffset.y;
        const scale = this.animScale;
        const alpha = this.animAlpha;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(drawX, drawY);
        ctx.rotate(this.rotation);
        ctx.scale(scale, scale);

        if (this.isSpecial) {
            ctx.save();
            ctx.globalAlpha = this.glowIntensity * 0.5;
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius * 1.5);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius * 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        const mainGradient = ctx.createRadialGradient(
            -this.radius * 0.3, -this.radius * 0.3, 0,
            0, 0, this.radius
        );
        mainGradient.addColorStop(0, this.lightenColor(this.color, 50));
        mainGradient.addColorStop(0.5, this.color);
        mainGradient.addColorStop(1, this.darkenColor(this.color, 30));

        ctx.fillStyle = mainGradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(
            -this.radius * 0.3, -this.radius * 0.3,
            this.radius * 0.3, this.radius * 0.2,
            -0.5, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.strokeStyle = this.darkenColor(this.color, 40);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius - 1, 0, Math.PI * 2);
        ctx.stroke();

        if (this.isSpecial) {
            ctx.fillStyle = 'white';
            ctx.font = `bold ${this.radius}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            const icons = {
                'bomb': '💥',
                'shield': '🛡️',
                'lightning': '⚡',
                'mystery': '🎁',
                'crown': '👑'
            };
            ctx.fillText(icons[this.specialType] || '⭐', 0, 0);
        }

        ctx.restore();
    }

    lightenColor(hex, percent) {
        const rgb = Utils.hexToRgb(hex);
        if (!rgb) return hex;
        const amount = Math.floor(255 * percent / 100);
        return Utils.rgbToHex(
            Math.min(255, rgb.r + amount),
            Math.min(255, rgb.g + amount),
            Math.min(255, rgb.b + amount)
        );
    }

    darkenColor(hex, percent) {
        const rgb = Utils.hexToRgb(hex);
        if (!rgb) return hex;
        const amount = Math.floor(255 * percent / 100);
        return Utils.rgbToHex(
            Math.max(0, rgb.r - amount),
            Math.max(0, rgb.g - amount),
            Math.max(0, rgb.b - amount)
        );
    }

    shake(duration = 200) {
        this.shakeTime = duration;
    }

    bounce() {
        this.bounceAnim = 200;
    }

    pop() {
        if (this.isPopping) return;
        this.isPopping = true;
        this.popAnim = 0;
        this.attached = false;
        this.createPopParticles();
    }

    drop() {
        if (this.isDropping) return;
        this.isDropping = true;
        this.dropAnim = 0;
        this.attached = false;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    }

    createPopParticles() {
        const particleCount = 8;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = 2 + Math.random() * 3;
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: this.color,
                size: 4 + Math.random() * 4,
                life: 1
            });
        }
    }

    renderParticles(ctx) {
        if (this.particles.length === 0) return;

        ctx.save();
        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1;
            particle.life -= 0.03;

            if (particle.life <= 0) {
                this.particles.splice(index, 1);
                return;
            }

            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(
                this.x + particle.x,
                this.y + particle.y,
                particle.size * particle.life,
                0, Math.PI * 2
            );
            ctx.fill();
        });
        ctx.restore();
    }

    getBounds() {
        return {
            left: this.x - this.radius,
            right: this.x + this.radius,
            top: this.y - this.radius,
            bottom: this.y + this.radius
        };
    }

    collidesWith(other) {
        const dist = Utils.distance(this.x, this.y, other.x, other.y);
        return dist < this.radius + other.radius - 2;
    }
}

export default Bubble;
