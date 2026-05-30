import { GameConfig } from '../config/GameConfig.js';
import { Utils } from '../utils/Utils.js';
import { Bubble } from './Bubble.js';

export class Shooter {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.angle = -Math.PI / 2;
        this.minAngle = Math.PI + 0.1;
        this.maxAngle = -Math.PI - 0.1;
        this.currentBubble = null;
        this.nextBubble = null;
        this.canShoot = true;
        this.shootCooldown = 300;
        this.lastShootTime = 0;
        this.aimLineLength = 200;
        this.availableColors = [];
        this.shootAnim = 0;
        this.recoilAnim = 0;
        this.power = 1;
        this.isPlayer2 = false;
        this.inverted = false;
    }

    setAvailableColors(colors) {
        this.availableColors = colors;
        this.generateBubbles();
    }

    generateBubbles() {
        if (!this.currentBubble) {
            this.currentBubble = this.createBubble();
        }
        if (!this.nextBubble) {
            this.nextBubble = this.createBubble();
        }
    }

    createBubble() {
        const colorKey = Utils.randomChoice(this.availableColors);
        const bubble = new Bubble(
            this.scene,
            this.x,
            this.y,
            colorKey
        );
        bubble.attached = true;
        return bubble;
    }

    setInverted(inverted) {
        this.inverted = inverted;
    }

    updateAngle(mouseX, mouseY) {
        let targetAngle = Utils.getAngle(this.x, this.y, mouseX, mouseY);
        
        if (this.inverted) {
            targetAngle = targetAngle + Math.PI;
            if (targetAngle > Math.PI) targetAngle -= Math.PI * 2;
        }
        
        const minAngle = this.inverted ? 0.1 : -Math.PI + 0.1;
        const maxAngle = this.inverted ? Math.PI - 0.1 : -0.1;
        
        this.angle = Utils.clamp(targetAngle, minAngle, maxAngle);
    }

    shoot() {
        if (!this.canShoot || !this.currentBubble) return null;

        const now = Date.now();
        if (now - this.lastShootTime < this.shootCooldown) return null;

        this.lastShootTime = now;
        this.canShoot = false;
        this.shootAnim = 200;
        this.recoilAnim = 300;

        const bubble = this.currentBubble;
        bubble.attached = false;
        bubble.x = this.x;
        bubble.y = this.y;
        bubble.isPlayer2 = this.isPlayer2;

        const speed = GameConfig.BUBBLE_SPEED * this.power;
        bubble.setVelocity(
            Math.cos(this.angle) * speed,
            Math.sin(this.angle) * speed
        );

        this.currentBubble = this.nextBubble;
        this.nextBubble = this.createBubble();

        this.scene.onBubbleShoot(bubble, this.isPlayer2);

        setTimeout(() => {
            this.canShoot = true;
        }, this.shootCooldown);

        return bubble;
    }

    update(deltaTime) {
        if (this.shootAnim > 0) {
            this.shootAnim -= deltaTime;
        }
        if (this.recoilAnim > 0) {
            this.recoilAnim -= deltaTime;
        }

        if (this.currentBubble) {
            this.currentBubble.x = this.x;
            this.currentBubble.y = this.y;
            this.currentBubble.update(deltaTime);
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const recoilOffset = this.recoilAnim > 0 ? Math.sin(this.recoilAnim / 300 * Math.PI) * 10 : 0;
        ctx.translate(Math.cos(this.angle) * recoilOffset, Math.sin(this.angle) * recoilOffset);

        this.renderAimLine(ctx);

        ctx.rotate(this.angle + Math.PI / 2);

        const scale = this.shootAnim > 0 ? 1 + Math.sin(this.shootAnim / 200 * Math.PI) * 0.2 : 1;
        ctx.scale(scale, scale);

        const baseGradient = ctx.createLinearGradient(-30, 0, 30, 0);
        baseGradient.addColorStop(0, '#4a5568');
        baseGradient.addColorStop(0.5, '#718096');
        baseGradient.addColorStop(1, '#4a5568');

        ctx.fillStyle = baseGradient;
        ctx.beginPath();
        ctx.roundRect(-25, -10, 50, 20, 5);
        ctx.fill();

        const barrelGradient = ctx.createLinearGradient(-15, -40, 15, 0);
        barrelGradient.addColorStop(0, '#2d3748');
        barrelGradient.addColorStop(0.5, '#4a5568');
        barrelGradient.addColorStop(1, '#2d3748');

        ctx.fillStyle = barrelGradient;
        ctx.beginPath();
        ctx.roundRect(-15, -45, 30, 40, 8);
        ctx.fill();

        ctx.fillStyle = '#1a202c';
        ctx.beginPath();
        ctx.arc(0, -45, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, -45, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1a202c';
        ctx.beginPath();
        ctx.arc(0, -45, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (this.currentBubble) {
            this.currentBubble.render(ctx);
        }
    }

    renderAimLine(ctx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);

        const endX = this.x + Math.cos(this.angle) * this.aimLineLength;
        const endY = this.y + Math.sin(this.angle) * this.aimLineLength;

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(endX, endY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    renderNextBubblePreview(ctx, x, y) {
        if (!this.nextBubble) return;

        ctx.save();
        ctx.globalAlpha = 0.8;
        
        const previewBubble = new Bubble(
            this.scene,
            x,
            y,
            this.nextBubble.colorKey,
            15
        );
        previewBubble.render(ctx);
        
        ctx.restore();
    }

    swapBubbles() {
        if (this.currentBubble && this.nextBubble) {
            const temp = this.currentBubble;
            this.currentBubble = this.nextBubble;
            this.nextBubble = temp;
            this.scene.onBubbleSwap();
        }
    }

    setPower(power) {
        this.power = power;
    }

    getCurrentColor() {
        return this.currentBubble ? this.currentBubble.colorKey : null;
    }

    getNextColor() {
        return this.nextBubble ? this.nextBubble.colorKey : null;
    }

    reset() {
        this.currentBubble = null;
        this.nextBubble = null;
        this.canShoot = true;
        this.angle = this.inverted ? Math.PI / 2 : -Math.PI / 2;
        this.generateBubbles();
    }
}

export default Shooter;
