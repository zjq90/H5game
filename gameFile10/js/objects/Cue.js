class Cue {
    constructor() {
        this.angle = 0;
        this.power = 0;
        this.maxPower = 15;
        this.isAiming = false;
        this.visible = true;
        this.length = 150;
        this.offsetDistance = 30;
    }

    setAngleFromMouse(cueBallX, cueBallY, mouseX, mouseY) {
        const dx = mouseX - cueBallX;
        const dy = mouseY - cueBallY;
        this.angle = Math.atan2(dy, dx);
    }

    setPowerFromDistance(distance) {
        this.power = Math.min(distance * 0.1, this.maxPower);
    }

    shoot(cueBall, spinX = 0, spinY = 0) {
        const shootAngle = this.angle + Math.PI;
        cueBall.applyImpulse(shootAngle, this.power, spinX, spinY);
    }

    draw(ctx, cueBallX, cueBallY) {
        if (!this.visible) return;

        ctx.save();
        ctx.translate(cueBallX, cueBallY);
        ctx.rotate(this.angle);

        const pullBack = this.power * 5;
        const startX = this.offsetDistance + pullBack;
        
        const gradient = ctx.createLinearGradient(startX, 0, startX + this.length, 0);
        gradient.addColorStop(0, '#8B4513');
        gradient.addColorStop(0.1, '#A0522D');
        gradient.addColorStop(0.5, '#DEB887');
        gradient.addColorStop(0.9, '#A0522D');
        gradient.addColorStop(1, '#8B4513');

        ctx.beginPath();
        ctx.moveTo(startX + this.length, -6);
        ctx.lineTo(startX, -3);
        ctx.lineTo(startX, 3);
        ctx.lineTo(startX + this.length, 6);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(startX, -2);
        ctx.lineTo(startX - 10, -2);
        ctx.lineTo(startX - 10, 2);
        ctx.lineTo(startX, 2);
        ctx.closePath();
        ctx.fillStyle = '#228B22';
        ctx.fill();

        if (this.isAiming && this.power > 0) {
            const powerPercent = this.power / this.maxPower;
            const powerColor = powerPercent < 0.5 ? '#4CAF50' : powerPercent < 0.8 ? '#FFC107' : '#F44336';
            
            ctx.fillStyle = powerColor;
            ctx.fillRect(startX, -15, this.length * powerPercent, 4);
            ctx.strokeStyle = '#333';
            ctx.strokeRect(startX, -15, this.length, 4);
        }

        ctx.restore();
    }

    drawAimLine(ctx, cueBallX, cueBallY, table, balls) {
        if (!this.visible || !this.isAiming) return;

        const shootAngle = this.angle + Math.PI;
        const points = Physics.predictTrajectory(
            { x: cueBallX, y: cueBallY },
            shootAngle,
            Math.max(this.power, 5),
            table,
            balls,
            2
        );

        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;

        if (points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(cueBallX, cueBallY);
            for (const point of points) {
                ctx.lineTo(point.x, point.y);
            }
            ctx.stroke();
        }

        ctx.setLineDash([]);

        for (let i = 0; i < points.length; i += 4) {
            ctx.beginPath();
            ctx.arc(points[i].x, points[i].y, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fill();
        }

        ctx.restore();
    }
}
