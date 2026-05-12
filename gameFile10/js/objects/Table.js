class Table {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        
        this.left = x;
        this.right = x + width;
        this.top = y;
        this.bottom = y + height;
        
        this.cushionWidth = 20;
        this.railWidth = 30;
        
        this.pockets = this.createPockets();
    }

    createPockets() {
        const pocketRadius = 28;
        return [
            { x: this.left, y: this.top, radius: pocketRadius },
            { x: this.left + this.width / 2, y: this.top - 5, radius: pocketRadius - 3 },
            { x: this.right, y: this.top, radius: pocketRadius },
            { x: this.left, y: this.bottom, radius: pocketRadius },
            { x: this.left + this.width / 2, y: this.bottom + 5, radius: pocketRadius - 3 },
            { x: this.right, y: this.bottom, radius: pocketRadius }
        ];
    }

    draw(ctx) {
        this.drawRails(ctx);
        this.drawCushions(ctx);
        this.drawFelt(ctx);
        this.drawPockets(ctx);
        this.drawMarkings(ctx);
    }

    drawRails(ctx) {
        const railGradient = ctx.createLinearGradient(
            this.x - this.railWidth,
            this.y - this.railWidth,
            this.x + this.width + this.railWidth,
            this.y + this.height + this.railWidth
        );
        railGradient.addColorStop(0, '#8B4513');
        railGradient.addColorStop(0.3, '#A0522D');
        railGradient.addColorStop(0.5, '#DEB887');
        railGradient.addColorStop(0.7, '#A0522D');
        railGradient.addColorStop(1, '#8B4513');

        ctx.fillStyle = railGradient;
        ctx.fillRect(
            this.x - this.railWidth,
            this.y - this.railWidth,
            this.width + this.railWidth * 2,
            this.height + this.railWidth * 2
        );

        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 3;
        ctx.strokeRect(
            this.x - this.railWidth,
            this.y - this.railWidth,
            this.width + this.railWidth * 2,
            this.height + this.railWidth * 2
        );
    }

    drawCushions(ctx) {
        const cushionGradient = ctx.createLinearGradient(
            this.left, this.top, this.left, this.bottom
        );
        cushionGradient.addColorStop(0, '#228B22');
        cushionGradient.addColorStop(0.5, '#32CD32');
        cushionGradient.addColorStop(1, '#228B22');

        ctx.fillStyle = '#1a6b1a';
        
        ctx.beginPath();
        ctx.moveTo(this.left, this.top);
        ctx.lineTo(this.left + this.cushionWidth, this.top + this.cushionWidth);
        ctx.lineTo(this.left + this.cushionWidth, this.bottom - this.cushionWidth);
        ctx.lineTo(this.left, this.bottom);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.right, this.top);
        ctx.lineTo(this.right - this.cushionWidth, this.top + this.cushionWidth);
        ctx.lineTo(this.right - this.cushionWidth, this.bottom - this.cushionWidth);
        ctx.lineTo(this.right, this.bottom);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.left, this.top);
        ctx.lineTo(this.left + this.cushionWidth, this.top + this.cushionWidth);
        ctx.lineTo(this.right - this.cushionWidth, this.top + this.cushionWidth);
        ctx.lineTo(this.right, this.top);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.left, this.bottom);
        ctx.lineTo(this.left + this.cushionWidth, this.bottom - this.cushionWidth);
        ctx.lineTo(this.right - this.cushionWidth, this.bottom - this.cushionWidth);
        ctx.lineTo(this.right, this.bottom);
        ctx.closePath();
        ctx.fill();
    }

    drawFelt(ctx) {
        const feltGradient = ctx.createRadialGradient(
            this.left + this.width / 2,
            this.top + this.height / 2,
            0,
            this.left + this.width / 2,
            this.top + this.height / 2,
            this.width / 2
        );
        feltGradient.addColorStop(0, '#2E8B57');
        feltGradient.addColorStop(0.7, '#228B22');
        feltGradient.addColorStop(1, '#1a6b1a');

        ctx.fillStyle = feltGradient;
        ctx.fillRect(
            this.left + this.cushionWidth,
            this.top + this.cushionWidth,
            this.width - this.cushionWidth * 2,
            this.height - this.cushionWidth * 2
        );

        ctx.fillStyle = 'rgba(0,0,0,0.03)';
        for (let i = 0; i < 50; i++) {
            const x = this.left + this.cushionWidth + Math.random() * (this.width - this.cushionWidth * 2);
            const y = this.top + this.cushionWidth + Math.random() * (this.height - this.cushionWidth * 2);
            ctx.fillRect(x, y, 2, 2);
        }
    }

    drawPockets(ctx) {
        for (const pocket of this.pockets) {
            const shadowGradient = ctx.createRadialGradient(
                pocket.x, pocket.y, 0,
                pocket.x, pocket.y, pocket.radius + 10
            );
            shadowGradient.addColorStop(0, 'rgba(0,0,0,0.8)');
            shadowGradient.addColorStop(0.5, 'rgba(0,0,0,0.4)');
            shadowGradient.addColorStop(1, 'rgba(0,0,0,0)');
            
            ctx.beginPath();
            ctx.arc(pocket.x, pocket.y, pocket.radius + 10, 0, Math.PI * 2);
            ctx.fillStyle = shadowGradient;
            ctx.fill();

            const pocketGradient = ctx.createRadialGradient(
                pocket.x - 5, pocket.y - 5, 0,
                pocket.x, pocket.y, pocket.radius
            );
            pocketGradient.addColorStop(0, '#333');
            pocketGradient.addColorStop(0.7, '#111');
            pocketGradient.addColorStop(1, '#000');

            ctx.beginPath();
            ctx.arc(pocket.x, pocket.y, pocket.radius, 0, Math.PI * 2);
            ctx.fillStyle = pocketGradient;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(pocket.x, pocket.y, pocket.radius, 0, Math.PI * 2);
            ctx.strokeStyle = '#8B4513';
            ctx.lineWidth = 4;
            ctx.stroke();
        }
    }

    drawMarkings(ctx) {
        const headStringX = this.left + this.width * 0.25 + this.cushionWidth;
        
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 10]);
        ctx.beginPath();
        ctx.moveTo(headStringX, this.top + this.cushionWidth);
        ctx.lineTo(headStringX, this.bottom - this.cushionWidth);
        ctx.stroke();
        ctx.setLineDash([]);

        const footSpotX = this.left + this.width * 0.75 + this.cushionWidth;
        const footSpotY = this.top + this.height / 2;
        
        ctx.beginPath();
        ctx.arc(footSpotX, footSpotY, 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fill();
    }

    getPlayArea() {
        return {
            left: this.left + this.cushionWidth + Physics.BALL_RADIUS,
            right: this.right - this.cushionWidth - Physics.BALL_RADIUS,
            top: this.top + this.cushionWidth + Physics.BALL_RADIUS,
            bottom: this.bottom - this.cushionWidth - Physics.BALL_RADIUS
        };
    }
}
