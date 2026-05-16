class Collectible {
    constructor(scene, type, x, y) {
        this.scene = scene;
        this.type = type;
        this.x = x;
        this.y = y;
        this.caught = false;
        this.magnetTarget = null;
        
        const config = GameConfig.items[type];
        this.score = config.score;
        this.weight = config.weight;
        this.color = config.color;
        this.size = config.size;
        this.speed = config.speed || 0;
        
        if (this.speed > 0) {
            this.moveDirection = Math.random() > 0.5 ? 1 : -1;
        }
        
        this.createGraphics();
    }

    createGraphics() {
        this.graphics = this.scene.add.graphics();
        
        switch (this.type) {
            case 'gold':
                this.drawGold();
                break;
            case 'silver':
                this.drawSilver();
                break;
            case 'gem':
                this.drawGem();
                break;
            case 'diamond':
                this.drawDiamond();
                break;
            case 'bomb':
                this.drawBomb();
                break;
            case 'magnet':
                this.drawMagnet();
                break;
            case 'rock':
                this.drawRock();
                break;
            default:
                this.drawDefault();
        }
        
        this.graphics.x = this.x;
        this.graphics.y = this.y;
    }

    drawGold() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        this.graphics.moveTo(0, -this.size);
        this.graphics.lineTo(this.size, -this.size * 0.3);
        this.graphics.lineTo(this.size * 0.7, this.size);
        this.graphics.lineTo(-this.size * 0.7, this.size);
        this.graphics.lineTo(-this.size, -this.size * 0.3);
        this.graphics.closePath();
        this.graphics.fill();
        
        this.graphics.lineStyle(2, 0xB8860B);
        this.graphics.stroke();
        
        this.addSparkle();
    }

    drawSilver() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        this.graphics.moveTo(0, -this.size);
        this.graphics.lineTo(this.size * 0.8, -this.size * 0.2);
        this.graphics.lineTo(this.size * 0.5, this.size);
        this.graphics.lineTo(-this.size * 0.5, this.size);
        this.graphics.lineTo(-this.size * 0.8, -this.size * 0.2);
        this.graphics.closePath();
        this.graphics.fill();
        
        this.graphics.lineStyle(2, 0x808080);
        this.graphics.stroke();
    }

    drawGem() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const px = Math.cos(angle) * this.size;
            const py = Math.sin(angle) * this.size;
            if (i === 0) {
                this.graphics.moveTo(px, py);
            } else {
                this.graphics.lineTo(px, py);
            }
        }
        this.graphics.closePath();
        this.graphics.fill();
        
        this.graphics.lineStyle(2, 0x008B8B);
        this.graphics.stroke();
        
        this.addSparkle();
    }

    drawDiamond() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        this.graphics.moveTo(0, -this.size * 1.2);
        this.graphics.lineTo(this.size, 0);
        this.graphics.lineTo(0, this.size * 1.2);
        this.graphics.lineTo(-this.size, 0);
        this.graphics.closePath();
        this.graphics.fill();
        
        this.graphics.lineStyle(2, 0x9370DB);
        this.graphics.stroke();
        
        this.addSparkle();
        this.addSparkle(-5, -5);
        this.addSparkle(5, 5);
    }

    drawBomb() {
        this.graphics.fillStyle(0x333333);
        this.graphics.beginPath();
        this.graphics.arc(0, 0, this.size, 0, Math.PI * 2);
        this.graphics.fill();
        
        this.graphics.lineStyle(3, 0x8B4513);
        this.graphics.beginPath();
        this.graphics.moveTo(0, -this.size);
        this.graphics.quadraticCurveTo(10, -this.size - 10, 5, -this.size - 15);
        this.graphics.stroke();
        
        this.graphics.fillStyle(0xFF4500);
        this.graphics.beginPath();
        this.graphics.arc(5, -this.size - 15, 5, 0, Math.PI * 2);
        this.graphics.fill();
        
        this.spark = this.scene.add.graphics();
        this.spark.x = this.x;
        this.spark.y = this.y;
        this.updateSpark();
    }

    drawMagnet() {
        this.graphics.lineStyle(this.size * 0.4, 0xFF0000);
        this.graphics.beginPath();
        this.graphics.arc(0, 0, this.size, Math.PI, Math.PI * 2);
        this.graphics.stroke();
        
        this.graphics.lineStyle(this.size * 0.4, 0x0000FF);
        this.graphics.beginPath();
        this.graphics.moveTo(-this.size, 0);
        this.graphics.lineTo(-this.size, this.size * 0.5);
        this.graphics.moveTo(this.size, 0);
        this.graphics.lineTo(this.size, this.size * 0.5);
        this.graphics.stroke();
    }

    drawRock() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        this.graphics.moveTo(-this.size, -this.size * 0.3);
        this.graphics.lineTo(-this.size * 0.6, -this.size);
        this.graphics.lineTo(this.size * 0.5, -this.size * 0.8);
        this.graphics.lineTo(this.size, -this.size * 0.2);
        this.graphics.lineTo(this.size * 0.7, this.size * 0.6);
        this.graphics.lineTo(-this.size * 0.3, this.size);
        this.graphics.closePath();
        this.graphics.fill();
        
        this.graphics.lineStyle(2, 0x4a4a4a);
        this.graphics.stroke();
    }

    drawDefault() {
        this.graphics.fillStyle(this.color);
        this.graphics.beginPath();
        this.graphics.arc(0, 0, this.size, 0, Math.PI * 2);
        this.graphics.fill();
    }

    addSparkle(offsetX = 0, offsetY = 0) {
        const sparkle = this.scene.add.graphics();
        sparkle.x = this.x + offsetX;
        sparkle.y = this.y + offsetY;
        sparkle.fillStyle(0xFFFFFF, 0.8);
        sparkle.beginPath();
        sparkle.arc(0, 0, 3, 0, Math.PI * 2);
        sparkle.fill();
        
        this.scene.tweens.add({
            targets: sparkle,
            alpha: 0,
            scale: 0.5,
            duration: 500,
            yoyo: true,
            repeat: -1,
            hold: 1000
        });
        
        return sparkle;
    }

    updateSpark() {
        if (!this.spark) return;
        
        this.spark.clear();
        this.spark.fillStyle(0xFF4500);
        this.spark.beginPath();
        this.spark.arc(5, -this.size - 15, 5 + Math.random() * 2, 0, Math.PI * 2);
        this.spark.fill();
        
        this.scene.time.delayedCall(100, () => this.updateSpark());
    }

    update(time, delta) {
        if (this.caught) return;
        
        const safeDelta = delta || 16.67;
        if (this.speed > 0) {
            this.x += this.speed * this.moveDirection * safeDelta * 0.05;
            this.graphics.x = this.x;
            
            if (this.x < this.size || this.x > GameConfig.width - this.size) {
                this.moveDirection *= -1;
            }
        }
        
        if (this.magnetTarget) {
            const dx = this.magnetTarget.x - this.x;
            const dy = this.magnetTarget.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 5) {
                this.x += (dx / dist) * 8;
                this.y += (dy / dist) * 8;
                this.graphics.x = this.x;
                this.graphics.y = this.y;
            }
        }
        
        if (this.spark) {
            this.spark.x = this.x;
            this.spark.y = this.y;
        }
    }

    setMagnetTarget(target) {
        this.magnetTarget = target;
    }

    checkCollision(hook) {
        if (this.caught) return false;
        return Helpers.checkCollision(
            { x: this.x, y: this.y },
            { x: hook.endX, y: hook.endY },
            this.size,
            10
        );
    }

    destroy() {
        this.graphics.destroy();
        if (this.spark) {
            this.spark.destroy();
        }
    }
}