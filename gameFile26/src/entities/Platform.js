class Platform {
    constructor(x, y, width, height, type = 'normal', breakable = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.breakable = breakable;
        
        this.active = true;
        this.breakTimer = 0;
        this.breakDuration = 500;
        this.isBreaking = false;
        this.shakeAmount = 0;
        
        this.animTimer = 0;
    }

    update(deltaTime) {
        if (!this.active) return;

        this.animTimer += deltaTime;

        if (this.isBreaking) {
            this.breakTimer += deltaTime * 1000;
            this.shakeAmount = Math.sin(this.breakTimer * 0.1) * 3;

            if (this.breakTimer >= this.breakDuration) {
                this.active = false;
            }
        }
    }

    startBreaking() {
        if (!this.breakable || this.isBreaking) return;
        this.isBreaking = true;
        this.breakTimer = 0;
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();

        const offsetX = this.isBreaking ? this.shakeAmount : 0;

        switch (this.type) {
            case 'ground':
                this.renderGround(ctx, offsetX);
                break;
            case 'platform':
                this.renderPlatform(ctx, offsetX);
                break;
            case 'ice':
                this.renderIce(ctx, offsetX);
                break;
        }

        if (this.breakable) {
            this.renderBreakIndicator(ctx);
        }

        ctx.restore();
    }

    renderGround(ctx, offsetX) {
        ctx.fillStyle = '#8B6914';
        ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.x + offsetX, this.y, this.width, 8);

        ctx.fillStyle = '#A0A0A0';
        for (let i = 0; i < this.width; i += 20) {
            ctx.fillRect(this.x + i + offsetX, this.y + 2, 10, 4);
        }
    }

    renderPlatform(ctx, offsetX) {
        ctx.fillStyle = '#6B8E23';
        ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);

        ctx.fillStyle = '#7CCD7C';
        ctx.fillRect(this.x + offsetX, this.y, this.width, 4);

        ctx.strokeStyle = '#556B2F';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + offsetX, this.y, this.width, this.height);

        ctx.fillStyle = '#FFFFFF';
        for (let i = 0; i < this.width - 10; i += 30) {
            ctx.fillRect(this.x + i + 5 + offsetX, this.y + 1, 15, 2);
        }
    }

    renderIce(ctx, offsetX) {
        ctx.fillStyle = 'rgba(150, 220, 255, 0.8)';
        ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);

        ctx.fillStyle = 'rgba(200, 240, 255, 0.6)';
        ctx.fillRect(this.x + offsetX, this.y, this.width, 3);

        ctx.strokeStyle = 'rgba(100, 180, 255, 0.8)';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + offsetX, this.y, this.width, this.height);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(this.x + 5 + offsetX, this.y + 5, this.width * 0.4, 2);
        ctx.fillRect(this.x + 10 + offsetX, this.y + 12, this.width * 0.3, 2);
    }

    renderBreakIndicator(ctx) {
        ctx.strokeStyle = 'rgba(255, 100, 100, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
        ctx.setLineDash([]);
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Platform;
}