class Ball {
    constructor(x, y, number, color) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.number = number;
        this.color = color;
        this.isPotted = false;
        this.isMoving = false;
        this.spinX = 0;
        this.spinY = 0;
        this.radius = Physics.BALL_RADIUS;
        this.pocketAnimProgress = 0;
    }

    applyImpulse(angle, power, spinX = 0, spinY = 0) {
        this.vx = Math.cos(angle) * power;
        this.vy = Math.sin(angle) * power;
        this.spinX = spinX;
        this.spinY = spinY;
        this.isMoving = true;
    }

    stop() {
        this.vx = 0;
        this.vy = 0;
        this.spinX = 0;
        this.spinY = 0;
        this.isMoving = false;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.spinX = 0;
        this.spinY = 0;
        this.isPotted = false;
        this.isMoving = false;
        this.pocketAnimProgress = 0;
    }

    draw(ctx) {
        if (this.isPotted) {
            this.pocketAnimProgress = Math.min(1, this.pocketAnimProgress + 0.05);
            const scale = 1 - this.pocketAnimProgress;
            const alpha = 1 - this.pocketAnimProgress;
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(this.pocketX || this.x, this.pocketY || this.y);
            ctx.scale(scale, scale);
            this.drawBall(ctx, 0, 0);
            ctx.restore();
            return;
        }

        this.drawBall(ctx, this.x, this.y);
    }

    drawBall(ctx, x, y) {
        ctx.save();
        
        const gradient = ctx.createRadialGradient(x - 4, y - 4, 0, x, y, this.radius);
        gradient.addColorStop(0, this.lightenColor(this.color, 30));
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 40));
        
        ctx.beginPath();
        ctx.arc(x, y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        if (this.number !== 0) {
            ctx.beginPath();
            ctx.arc(x, y, this.radius * 0.55, 0, Math.PI * 2);
            ctx.fillStyle = 'white';
            ctx.fill();
            
            ctx.fillStyle = '#333';
            ctx.font = `bold ${this.radius * 0.6}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.number.toString(), x, y);
        } else {
            ctx.beginPath();
            ctx.arc(x - 2, y - 2, this.radius * 0.15, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,200,0.6)';
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(x + 2, y + 2, this.radius * 0.12, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(200,0,0,0.5)';
            ctx.fill();
        }
        
        ctx.beginPath();
        ctx.arc(x - this.radius * 0.4, y - this.radius * 0.4, this.radius * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fill();
        
        ctx.restore();
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `rgb(${R},${G},${B})`;
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `rgb(${R},${G},${B})`;
    }

    isSolid() {
        return this.number > 0 && this.number <= 7;
    }

    isStriped() {
        return this.number >= 9 && this.number <= 15;
    }

    isEightBall() {
        return this.number === 8;
    }

    isCueBall() {
        return this.number === 0;
    }
}
