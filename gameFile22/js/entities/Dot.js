class Dot {
    constructor(x, y, isLarge = false) {
        this.x = x;
        this.y = y;
        this.isLarge = isLarge;
        this.collected = false;
        this.animFrame = 0;
        this.animTimer = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
    }
    
    update(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 0.2) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
        this.bobOffset += deltaTime * 3;
    }
    
    render(ctx, offsetX, offsetY, theme) {
        if (this.collected) return;
        
        const pixelX = this.x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + offsetX;
        const pixelY = this.y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2 + offsetY;
        
        const bob = Math.sin(this.bobOffset) * 2;
        const dotY = pixelY + bob;
        
        ctx.save();
        
        if (this.isLarge) {
            const pulse = 1 + Math.sin(this.bobOffset * 2) * 0.2;
            const radius = GameConfig.TILE_SIZE * 0.25 * pulse;
            
            const gradient = ctx.createRadialGradient(pixelX, dotY, 0, pixelX, dotY, radius * 1.5);
            gradient.addColorStop(0, theme.accentColor || GameConfig.COLORS.LARGE_DOT);
            gradient.addColorStop(0.5, theme.dotColor || GameConfig.COLORS.DOT);
            gradient.addColorStop(1, 'transparent');
            
            ctx.beginPath();
            ctx.arc(pixelX, dotY, radius * 1.5, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(pixelX, dotY, radius, 0, Math.PI * 2);
            ctx.fillStyle = theme.accentColor || GameConfig.COLORS.LARGE_DOT;
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(pixelX - radius * 0.3, dotY - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.globalAlpha = 0.6;
            ctx.fill();
        } else {
            const radius = GameConfig.TILE_SIZE * 0.12;
            
            ctx.beginPath();
            ctx.arc(pixelX, dotY, radius, 0, Math.PI * 2);
            ctx.fillStyle = theme.dotColor || GameConfig.COLORS.DOT;
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(pixelX - radius * 0.3, dotY - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.globalAlpha = 0.5;
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            y: this.y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            radius: this.isLarge ? GameConfig.TILE_SIZE * 0.3 : GameConfig.TILE_SIZE * 0.15
        };
    }
    
    getScore() {
        return this.isLarge ? GameConfig.DOT.LARGE_DOT_SCORE : GameConfig.DOT.SMALL_SCORE;
    }
    
    collect() {
        this.collected = true;
        return this.getScore();
    }
}