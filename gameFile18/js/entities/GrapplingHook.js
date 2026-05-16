class GrapplingHook {
    constructor(scene, player, x, y) {
        this.scene = scene;
        this.player = player;
        this.originX = x;
        this.originY = y;
        this.endX = x;
        this.endY = y;
        this.state = HookState.SWINGING;
        this.angle = 0;
        this.swingDirection = 1;
        this.ropeLength = 0;
        this.maxRopeLength = 500;
        this.caughtItem = null;
        this.velocityX = 0;
        this.velocityY = 0;
        
        this.createGraphics();
        this.createAngleIndicator();
    }

    createGraphics() {
        this.rope = this.scene.add.graphics();
        this.hook = this.scene.add.graphics();
        this.drawHook();
    }

    createAngleIndicator() {
        this.angleIndicator = this.scene.add.graphics();
    }

    drawHook() {
        if (isNaN(this.endX) || isNaN(this.endY)) {
            this.endX = this.originX;
            this.endY = this.originY;
            this.velocityX = 0;
            this.velocityY = 0;
        }
        
        this.hook.clear();
        this.hook.fillStyle(0x696969);
        this.hook.beginPath();
        this.hook.arc(this.endX, this.endY, 10, 0, Math.PI * 2);
        this.hook.fill();
        
        this.hook.lineStyle(3, 0x696969);
        this.hook.beginPath();
        this.hook.arc(this.endX + 5, this.endY, 8, 0.5 * Math.PI, 1.5 * Math.PI);
        this.hook.stroke();
    }

    update(time, delta) {
        this.updateAngleIndicator();
        
        switch (this.state) {
            case HookState.SWINGING:
                this.updateSwinging(delta);
                break;
            case HookState.SHOOTING:
                this.updateShooting(delta);
                break;
            case HookState.RETURNING:
                this.updateReturning(delta);
                break;
        }
        
        this.drawRope();
        this.drawHook();
    }

    updateSwinging(delta) {
        const safeDelta = delta || 16.67;
        const swingSpeed = this.player.getSwingSpeed();
        this.angle += this.swingDirection * swingSpeed * safeDelta * 0.0012;
        
        if (this.angle > Math.PI * 0.45) {
            this.angle = Math.PI * 0.45;
            this.swingDirection = -1;
        } else if (this.angle < -Math.PI * 0.45) {
            this.angle = -Math.PI * 0.45;
            this.swingDirection = 1;
        }
        
        this.ropeLength = 30;
        this.endX = this.originX + Math.sin(this.angle) * this.ropeLength;
        this.endY = this.originY + Math.cos(this.angle) * this.ropeLength;
    }

    updateShooting(delta) {
        const safeDelta = delta || 16.67;
        this.velocityY += GameConfig.physics.gravity * safeDelta * 0.01;
        
        this.endX += this.velocityX * safeDelta * 0.06;
        this.endY += this.velocityY * safeDelta * 0.06;
        
        this.ropeLength = Helpers.distance(this.originX, this.originY, this.endX, this.endY);
        
        if (this.ropeLength > this.maxRopeLength) {
            this.returnToStart();
        }
        
        if (this.endX < 0 || this.endX > GameConfig.width || 
            this.endY < 0 || this.endY > GameConfig.height) {
            this.returnToStart();
        }
        
        const durability = this.player.getDurability();
        if (this.ropeLength > 300 && Math.random() < durability) {
            this.breakRope();
        }
    }

    updateReturning(delta) {
        const safeDelta = delta || 16.67;
        const dx = this.originX - this.endX;
        const dy = this.originY - this.endY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 5) {
            this.resetToSwinging();
            return;
        }
        
        let returnSpeed = GameConfig.physics.returnSpeed * (safeDelta / 16.67);
        if (this.caughtItem) {
            const weightRatio = this.caughtItem.weight / this.player.getGrabPower();
            returnSpeed *= Math.max(0.3, 1 - weightRatio * 0.5);
        }
        
        this.endX += (dx / dist) * returnSpeed;
        this.endY += (dy / dist) * returnSpeed;
        
        if (this.caughtItem) {
            this.caughtItem.x = this.endX;
            this.caughtItem.y = this.endY;
        }
    }

    shoot() {
        if (this.state !== HookState.SWINGING) return;
        
        this.state = HookState.SHOOTING;
        const shootAngle = this.angle;
        
        this.velocityX = Math.sin(shootAngle) * GameConfig.physics.hookSpeed;
        this.velocityY = Math.cos(shootAngle) * GameConfig.physics.hookSpeed;
    }

    returnToStart() {
        this.state = HookState.RETURNING;
    }

    resetToSwinging() {
        if (this.caughtItem) {
            this.handleCaughtItem();
        }
        
        this.state = HookState.SWINGING;
        this.velocityX = 0;
        this.velocityY = 0;
        this.caughtItem = null;
    }

    breakRope() {
        this.state = HookState.BROKEN;
        
        if (this.caughtItem) {
            this.caughtItem.destroy();
            this.caughtItem = null;
        }
        
        this.scene.time.delayedCall(1000, () => {
            this.state = HookState.SWINGING;
            this.resetToSwinging();
        });
    }

    catchItem(item) {
        if (this.state !== HookState.SHOOTING) return false;
        
        if (item.weight > this.player.getGrabPower()) {
            return false;
        }
        
        this.caughtItem = item;
        this.caughtItem.caught = true;
        this.returnToStart();
        
        return true;
    }

    handleCaughtItem() {
        if (!this.caughtItem) return;
        
        switch (this.caughtItem.type) {
            case 'bomb':
                this.scene.effects.createExplosion(this.originX, this.originY);
                this.scene.effects.screenShake();
                this.player.loseLife();
                break;
                
            case 'magnet':
                this.scene.activateMagnet();
                break;
                
            default:
                this.player.addScore(this.caughtItem.score);
                this.scene.effects.createSparkles(this.endX, this.endY, this.caughtItem.color);
                this.scene.effects.screenShake(3);
        }
        
        this.caughtItem.destroy();
        this.caughtItem = null;
    }

    drawRope() {
        if (isNaN(this.endX) || isNaN(this.endY)) {
            this.endX = this.originX;
            this.endY = this.originY;
            this.velocityX = 0;
            this.velocityY = 0;
        }
        
        this.rope.clear();
        this.rope.lineStyle(3, 0x8B4513);
        this.rope.beginPath();
        this.rope.moveTo(this.originX, this.originY);
        
        if (this.state === HookState.SHOOTING) {
            const midX = (this.originX + this.endX) / 2;
            const midY = (this.originY + this.endY) / 2 + this.ropeLength * 0.1;
            if (!isNaN(midX) && !isNaN(midY) && !isNaN(this.endX) && !isNaN(this.endY)) {
                this.rope.quadraticCurveTo(midX, midY, this.endX, this.endY);
            }
        } else {
            this.rope.lineTo(this.endX, this.endY);
        }
        
        this.rope.stroke();
    }

    updateAngleIndicator() {
        if (!this.scene.showGuide || this.state !== HookState.SWINGING) {
            this.angleIndicator.clear();
            return;
        }
        
        this.angleIndicator.clear();
        this.angleIndicator.lineStyle(2, 0x00FF00, 0.5);
        
        const indicatorLength = 150;
        const endX = this.originX + Math.sin(this.angle) * indicatorLength;
        const endY = this.originY + Math.cos(this.angle) * indicatorLength;
        
        this.angleIndicator.beginPath();
        this.angleIndicator.moveTo(this.originX, this.originY);
        this.angleIndicator.lineTo(endX, endY);
        this.angleIndicator.stroke();
        
        this.angleIndicator.lineStyle(1, 0xFFFF00, 0.3);
        for (let i = -3; i <= 3; i++) {
            const angle = this.angle + i * 0.1;
            const x = this.originX + Math.sin(angle) * indicatorLength;
            const y = this.originY + Math.cos(angle) * indicatorLength;
            this.angleIndicator.beginPath();
            this.angleIndicator.moveTo(this.originX, this.originY);
            this.angleIndicator.lineTo(x, y);
            this.angleIndicator.stroke();
        }
    }

    destroy() {
        this.rope.destroy();
        this.hook.destroy();
        this.angleIndicator.destroy();
    }
}