class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.collected = false;
        this.animFrame = 0;
        this.animTimer = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.spawnTime = Date.now();
        this.lifetime = 15000;
    }
    
    update(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 0.15) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
        this.bobOffset += deltaTime * 2;
        
        if (Date.now() - this.spawnTime > this.lifetime) {
            this.collected = true;
        }
    }
    
    render(ctx, offsetX, offsetY) {
        if (this.collected) return;
        
        const pixelX = this.x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + offsetX;
        const pixelY = this.y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + offsetY;
        
        const bob = Math.sin(this.bobOffset) * 3;
        const finalY = pixelY + bob;
        const pulse = 1 + Math.sin(this.bobOffset * 3) * 0.1;
        
        ctx.save();
        
        const alpha = 0.3 + Math.sin(this.bobOffset * 2) * 0.2;
        ctx.globalAlpha = alpha;
        const glowRadius = GameConfig.TILE_SIZE * 0.4 * pulse;
        const gradient = ctx.createRadialGradient(pixelX, finalY, 0, pixelX, finalY, glowRadius);
        gradient.addColorStop(0, this.getColor());
        gradient.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(pixelX, finalY, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.globalAlpha = 1;
        
        switch (this.type) {
            case GameConfig.POWERUP.SPEED_BOOTS:
                this.renderSpeedBoots(ctx, pixelX, finalY, pulse);
                break;
            case GameConfig.POWERUP.INVISIBLE_CLOAK:
                this.renderInvisibleCloak(ctx, pixelX, finalY, pulse);
                break;
            case GameConfig.POWERUP.FREEZE_ENEMY:
                this.renderFreezeEnemy(ctx, pixelX, finalY, pulse);
                break;
            case GameConfig.POWERUP.DOUBLE_SCORE:
                this.renderDoubleScore(ctx, pixelX, finalY, pulse);
                break;
        }
        
        ctx.restore();
    }
    
    renderSpeedBoots(ctx, x, y, pulse) {
        const size = GameConfig.TILE_SIZE * 0.3 * pulse;
        
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(x - size * 0.3, y + size * 0.3, size * 0.6, size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + size * 0.3, y + size * 0.3, size * 0.6, size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.moveTo(x - size * 0.8, y - size * 0.2);
        ctx.lineTo(x - size * 1.2, y - size * 0.5);
        ctx.lineTo(x - size * 0.4, y - size * 0.5);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x - size * 0.2, y - size * 0.2);
        ctx.lineTo(x - size * 0.6, y - size * 0.5);
        ctx.lineTo(x + size * 0.2, y - size * 0.5);
        ctx.closePath();
        ctx.fill();
    }
    
    renderInvisibleCloak(ctx, x, y, pulse) {
        const size = GameConfig.TILE_SIZE * 0.35 * pulse;
        
        ctx.fillStyle = 'rgba(147, 112, 219, 0.7)';
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.quadraticCurveTo(x + size, y - size * 0.3, x + size * 0.8, y + size * 0.5);
        ctx.quadraticCurveTo(x, y + size, x - size * 0.8, y + size * 0.5);
        ctx.quadraticCurveTo(x - size, y - size * 0.3, x, y - size);
        ctx.fill();
        
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    
    renderFreezeEnemy(ctx, x, y, pulse) {
        const size = GameConfig.TILE_SIZE * 0.35 * pulse;
        
        ctx.fillStyle = '#00bfff';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const px = x + Math.cos(angle) * size;
            const py = y + Math.sin(angle) * size;
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#87ceeb';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * size * 0.8, y + Math.sin(angle) * size * 0.8);
            ctx.stroke();
        }
        
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - size * 0.2, y - size * 0.2, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
    }
    
    renderDoubleScore(ctx, x, y, pulse) {
        const size = GameConfig.TILE_SIZE * 0.3 * pulse;
        
        ctx.fillStyle = '#ffa500';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
            const innerAngle = angle + Math.PI / 5;
            const outerX = x + Math.cos(angle) * size;
            const outerY = y + Math.sin(angle) * size;
            const innerX = x + Math.cos(innerAngle) * size * 0.5;
            const innerY = y + Math.sin(innerAngle) * size * 0.5;
            
            if (i === 0) {
                ctx.moveTo(outerX, outerY);
            } else {
                ctx.lineTo(outerX, outerY);
            }
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${size * 0.6}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('×2', x, y);
    }
    
    getColor() {
        switch (this.type) {
            case GameConfig.POWERUP.SPEED_BOOTS:
                return GameConfig.COLORS.POWERUP_SPEED;
            case GameConfig.POWERUP.INVISIBLE_CLOAK:
                return GameConfig.COLORS.POWERUP_INVISIBLE;
            case GameConfig.POWERUP.FREEZE_ENEMY:
                return GameConfig.COLORS.POWERUP_FREEZE;
            case GameConfig.POWERUP.DOUBLE_SCORE:
                return GameConfig.COLORS.POWERUP_DOUBLE;
            default:
                return '#fff';
        }
    }
    
    getName() {
        switch (this.type) {
            case GameConfig.POWERUP.SPEED_BOOTS:
                return '加速鞋';
            case GameConfig.POWERUP.INVISIBLE_CLOAK:
                return '隐形披风';
            case GameConfig.POWERUP.FREEZE_ENEMY:
                return '冰冻魔法';
            case GameConfig.POWERUP.DOUBLE_SCORE:
                return '双倍得分';
            default:
                return '道具';
        }
    }
    
    getBounds() {
        return {
            x: this.x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            y: this.y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            radius: GameConfig.TILE_SIZE * 0.35
        };
    }
    
    collect() {
        this.collected = true;
        AudioManager.playSound('powerup');
        return this.type;
    }
}