import { GameConfig } from '../config/GameConfig.js';
import { Utils } from '../utils/Utils.js';

export class Powerup {
    constructor(scene, x, y, type) {
        this.scene = scene;
        this.x = Utils.clamp(x, 50, GameConfig.CANVAS_WIDTH - 50);
        this.y = y;
        this.type = type;
        this.active = true;
        this.radius = 20;
        this.vy = 1.5;
        this.rotation = 0;
        this.bounceAnim = Math.random() * Math.PI * 2;
        this.collected = false;
        this.collectAnim = 0;
        this.scale = 1;
        this.alpha = 1;
        this.glowIntensity = 0;
    }

    static getIcon(type) {
        const icons = {
            'bomb': '💥',
            'shield': '🛡️',
            'lightning': '⚡',
            'mystery': '🎁'
        };
        return icons[type] || '⭐';
    }

    static getName(type) {
        const names = {
            'bomb': '炸弹',
            'shield': '护盾',
            'lightning': '闪电',
            'mystery': '神秘'
        };
        return names[type] || '道具';
    }

    static getDescription(type) {
        const descriptions = {
            'bomb': '爆炸消除周围3x3范围的泡泡',
            'shield': '清除自身底部3行泡泡（防御）',
            'lightning': '消除整行泡泡并加速',
            'mystery': '随机效果：炸弹/清屏/加时'
        };
        return descriptions[type] || '特殊道具';
    }

    update(deltaTime, shooterX = null, shooterY = null) {
        if (!this.active) return;

        if (this.collected) {
            this.collectAnim += deltaTime;
            const progress = Math.min(1, this.collectAnim / 300);
            this.scale = 1 + progress * 0.5;
            this.alpha = 1 - progress;
            this.y -= 2;
            if (progress >= 1) {
                this.active = false;
            }
            return;
        }

        this.rotation += 0.02;
        this.bounceAnim += deltaTime * 0.01;
        this.glowIntensity = 0.5 + Math.sin(Date.now() / 300) * 0.5;

        if (shooterY !== null && shooterX !== null) {
            const distToShooter = Utils.distance(this.x, this.y, shooterX, shooterY);
            const attractRadius = 150;
            
            if (distToShooter < attractRadius) {
                const attractForce = (1 - distToShooter / attractRadius) * 0.3;
                this.x += (shooterX - this.x) * attractForce;
                this.y += (shooterY - this.y) * attractForce;
            } else {
                this.y += this.vy;
                this.x += Math.sin(this.bounceAnim) * 0.5;
            }
        } else {
            this.y += this.vy;
            this.x += Math.sin(this.bounceAnim) * 0.5;
        }

        if (this.y > GameConfig.CANVAS_HEIGHT + this.radius * 2) {
            this.active = false;
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);

        ctx.save();
        ctx.globalAlpha = this.glowIntensity * 0.6;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius * 2);
        gradient.addColorStop(0, this.getColor());
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const bgGradient = ctx.createRadialGradient(
            -this.radius * 0.3, -this.radius * 0.3, 0,
            0, 0, this.radius
        );
        bgGradient.addColorStop(0, this.lightenColor(this.getColor(), 40));
        bgGradient.addColorStop(0.7, this.getColor());
        bgGradient.addColorStop(1, this.darkenColor(this.getColor(), 30));

        ctx.fillStyle = bgGradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius - 2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'white';
        ctx.font = `bold ${this.radius}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Powerup.getIcon(this.type), 0, 0);

        ctx.restore();
    }

    getColor() {
        const colors = {
            'bomb': '#FF6B6B',
            'shield': '#4ECDC4',
            'lightning': '#FFD93D',
            'mystery': '#A855F7'
        };
        return colors[this.type] || '#888888';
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

    collect() {
        if (this.collected) return;
        this.collected = true;
        this.collectAnim = 0;
    }

    checkCollision(x, y, radius) {
        const dist = Utils.distance(this.x, this.y, x, y);
        return dist < this.radius + radius;
    }

    getBounds() {
        return {
            left: this.x - this.radius,
            right: this.x + this.radius,
            top: this.y - this.radius,
            bottom: this.y + this.radius
        };
    }
}

export class PowerupManager {
    constructor(scene) {
        this.scene = scene;
        this.powerups = [];
        this.playerPowerups = {
            1: { bomb: 0, shield: 0, lightning: 0, mystery: 0 },
            2: { bomb: 0, shield: 0, lightning: 0, mystery: 0 }
        };
        this.isTwoPlayer = false;
    }

    setTwoPlayer(isTwoPlayer) {
        this.isTwoPlayer = isTwoPlayer;
    }

    spawnPowerup(x, y) {
        const types = ['bomb', 'shield', 'lightning', 'mystery'];
        const weights = [0.35, 0.3, 0.25, 0.1];
        
        let random = Math.random();
        let type = types[0];
        let cumulative = 0;
        
        for (let i = 0; i < types.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                type = types[i];
                break;
            }
        }

        const powerup = new Powerup(this.scene, x, y, type);
        this.powerups.push(powerup);
        return powerup;
    }

    addPowerup(type, player = 1) {
        if (this.playerPowerups[player]) {
            this.playerPowerups[player][type]++;
            this.scene.updatePowerupUI(player);
        }
    }

    usePowerup(type, player = 1) {
        if (!this.playerPowerups[player] || this.playerPowerups[player][type] <= 0) {
            return false;
        }

        this.playerPowerups[player][type]--;
        this.scene.updatePowerupUI(player);
        this.activatePowerup(type, player);
        return true;
    }

    activatePowerup(type, player) {
        switch (type) {
            case 'bomb':
                this.scene.activateBombPowerup(player);
                break;
            case 'shield':
                this.scene.activateShieldPowerup(player);
                break;
            case 'lightning':
                this.scene.activateLightningPowerup(player);
                break;
            case 'mystery':
                this.scene.activateMysteryPowerup(player);
                break;
        }
    }

    getPowerupCount(type, player = 1) {
        return this.playerPowerups[player] ? this.playerPowerups[player][type] : 0;
    }

    checkCollections(playerX, playerY, playerRadius, player = 1) {
        const collectRadius = playerRadius * 3;
        
        this.powerups.forEach(powerup => {
            if (!powerup.collected) {
                if (powerup.checkCollision(playerX, playerY, collectRadius)) {
                    powerup.collect();
                    this.addPowerup(powerup.type, player);
                    this.scene.onPowerupCollected(powerup.type, player);
                }
            }
        });
    }

    checkBubbleCollision(bubble, player = 1) {
        for (const powerup of this.powerups) {
            if (!powerup.collected && powerup.checkCollision(bubble.x, bubble.y, bubble.radius)) {
                powerup.collect();
                this.addPowerup(powerup.type, player);
                this.scene.onPowerupCollected(powerup.type, player);
                return true;
            }
        }
        return false;
    }

    update(deltaTime, shooterX = null, shooterY = null, shooter2X = null, shooter2Y = null) {
        this.powerups.forEach(powerup => {
            let targetX = shooterX;
            let targetY = shooterY;
            
            if (shooter2X !== null && shooter2Y !== null) {
                const distTo1 = Utils.distance(powerup.x, powerup.y, shooterX, shooterY);
                const distTo2 = Utils.distance(powerup.x, powerup.y, shooter2X, shooter2Y);
                if (distTo2 < distTo1) {
                    targetX = shooter2X;
                    targetY = shooter2Y;
                }
            }
            
            powerup.update(deltaTime, targetX, targetY);
        });

        this.powerups = this.powerups.filter(p => p.active);
    }

    render(ctx) {
        this.powerups.forEach(powerup => {
            powerup.render(ctx);
        });
    }

    reset() {
        this.powerups = [];
        this.playerPowerups = {
            1: { bomb: 0, shield: 0, lightning: 0, mystery: 0 },
            2: { bomb: 0, shield: 0, lightning: 0, mystery: 0 }
        };
    }
}

export default PowerupManager;
