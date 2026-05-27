class PowerUp {
    constructor(game, type, x, y, config = null) {
        this.game = game;
        this.type = type;
        this.x = x;
        this.y = y;
        
        const powerUpConfig = config || this.getPowerUpConfig(type);
        this.name = powerUpConfig.name;
        this.effect = powerUpConfig.effect;
        this.value = powerUpConfig.value;
        this.duration = powerUpConfig.duration;
        this.color = powerUpConfig.color;

        this.width = 24;
        this.height = 24;
        this.active = true;
        this.collected = false;
        
        this.floatTimer = 0;
        this.baseY = y;
        this.sparkTimer = 0;
    }

    getPowerUpConfig(type) {
        const configs = {
            red_potion: GameConfig.POWERUPS.RED_POTION,
            blue_potion: GameConfig.POWERUPS.BLUE_POTION,
            yellow_potion: GameConfig.POWERUPS.YELLOW_POTION,
            sushi: GameConfig.POWERUPS.SUSHI,
            ice_core: GameConfig.POWERUPS.ICE_CORE
        };
        return configs[type] || GameConfig.POWERUPS.RED_POTION;
    }

    update(deltaTime) {
        if (!this.active) return;

        this.floatTimer += deltaTime;
        this.y = this.baseY + Math.sin(this.floatTimer * 3) * 5;

        this.sparkTimer += deltaTime;
    }

    checkPlayerCollision(player) {
        if (!this.active || this.collected) return false;

        const playerBounds = player.getBounds();
        const powerUpBounds = this.getBounds();

        if (Helpers.rectCollision(playerBounds, powerUpBounds)) {
            this.collect(player);
            return true;
        }
        return false;
    }

    collect(player) {
        this.collected = true;
        this.active = false;

        switch (this.effect) {
            case 'speed':
                player.addPowerUp('speed', this.value, this.duration);
                break;
            case 'power':
                player.addPowerUp('power', this.value, this.duration);
                break;
            case 'range':
                player.addPowerUp('range', this.value, this.duration);
                break;
            case 'score':
                this.game.addScore(this.value);
                break;
            case 'boss_weakness':
                this.game.iceCores++;
                break;
        }

        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            this.game.addParticle(
                this.x + this.width / 2,
                this.y + this.height / 2,
                this.color,
                Math.cos(angle) * 3,
                Math.sin(angle) * 3,
                20
            );
        }

        audioManager.playPowerup();
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        this.renderGlow(ctx, centerX, centerY);
        this.renderItem(ctx, centerX, centerY);
        this.renderSparks(ctx, centerX, centerY);

        ctx.restore();
    }

    renderGlow(ctx, centerX, centerY) {
        const glowRadius = 18 + Math.sin(this.floatTimer * 4) * 3;
        const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
        glow.addColorStop(0, this.color + '44');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
    }

    renderItem(ctx, centerX, centerY) {
        switch (this.type) {
            case 'red_potion':
            case 'blue_potion':
            case 'yellow_potion':
                this.renderPotion(ctx, centerX, centerY);
                break;
            case 'sushi':
                this.renderSushi(ctx, centerX, centerY);
                break;
            case 'ice_core':
                this.renderIceCore(ctx, centerX, centerY);
                break;
        }
    }

    renderPotion(ctx, centerX, centerY) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(centerX - 4, centerY - 8);
        ctx.lineTo(centerX - 4, centerY - 2);
        ctx.lineTo(centerX - 7, centerY + 2);
        ctx.lineTo(centerX - 7, centerY + 8);
        ctx.lineTo(centerX + 7, centerY + 8);
        ctx.lineTo(centerX + 7, centerY + 2);
        ctx.lineTo(centerX + 4, centerY - 2);
        ctx.lineTo(centerX + 4, centerY - 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(centerX - 3, centerY - 10, 6, 3);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(centerX - 5, centerY + 1, 3, 5);
    }

    renderSushi(ctx, centerX, centerY) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY - 2, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#2E8B57';
        ctx.fillRect(centerX - 1, centerY + 1, 2, 6);
    }

    renderIceCore(ctx, centerX, centerY) {
        const pulseScale = 1 + Math.sin(this.floatTimer * 5) * 0.1;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(pulseScale, pulseScale);
        ctx.rotate(this.floatTimer * 2);

        ctx.fillStyle = '#00FFFF';
        ctx.strokeStyle = '#00CCCC';
        ctx.lineWidth = 2;

        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
            const x = Math.cos(angle) * 10;
            const y = Math.sin(angle) * 10;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(-2, -2, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    renderSparks(ctx, centerX, centerY) {
        if (Math.floor(this.sparkTimer * 10) % 3 === 0) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 15 + Math.random() * 5;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(
                centerX + Math.cos(angle) * dist,
                centerY + Math.sin(angle) * dist,
                1, 0, Math.PI * 2
            );
            ctx.fill();
        }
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
    module.exports = PowerUp;
}