class Fruit {
    constructor(x, y, level, currentFruit = false) {
        const config = FRUITS[level];
        this.x = x;
        this.y = y;
        this.level = level;
        this.radius = config.radius;
        this.color = config.color;
        this.emoji = config.emoji;
        this.name = config.name;
        
        this.vx = 0;
        this.vy = 0;
        
        this.currentFruit = currentFruit;
        this.merged = false;
        this.toRemove = false;
        this.mergeAnimation = 0;
        
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    }

    draw(ctx, canvasScale = 1) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (this.mergeAnimation > 0) {
            const scale = 1 + Math.sin(this.mergeAnimation * Math.PI) * 0.3;
            ctx.scale(scale, scale);
        }

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        
        const gradient = ctx.createRadialGradient(
            -this.radius * 0.3, -this.radius * 0.3, 0,
            0, 0, this.radius
        );
        gradient.addColorStop(0, this.lightenColor(this.color, 30));
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 20));
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = this.darkenColor(this.color, 30);
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.3, -this.radius * 0.3, this.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(-this.rotation);
        ctx.font = `${this.radius * 1.2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, 0, 0);

        ctx.restore();

        if (this.mergeAnimation > 0) {
            this.mergeAnimation -= 0.05;
        }

        this.rotation += this.rotationSpeed;
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1);
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return '#' + (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1);
    }

    updatePosition(x) {
        if (this.currentFruit) {
            this.x = x;
        }
    }

    drop() {
        this.currentFruit = false;
        this.vy = 2;
    }
}

function getRandomFruitLevel() {
    const levels = CONFIG.INITIAL_LEVELS;
    return levels[Math.floor(Math.random() * levels.length)];
}

function getNextFruitLevel(currentLevel) {
    if (currentLevel >= FRUITS.length - 1) {
        return null;
    }
    return currentLevel + 1;
}
