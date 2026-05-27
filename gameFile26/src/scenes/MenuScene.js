class MenuScene extends BaseScene {
    constructor(game) {
        super(game);
        this.selectedOption = 0;
        this.options = ['单人游戏', '双人协作', '关卡选择', 'BOSS挑战'];
        this.titleBobTimer = 0;
        this.menuAnimTimer = 0;
        this.stars = [];
        
        for (let i = 0; i < 20; i++) {
            this.stars.push({
                x: Math.random() * GameConfig.WIDTH,
                y: Math.random() * GameConfig.HEIGHT,
                size: Math.random() * 2 + 1,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    }

    enter(params) {
        super.enter(params);
        this.selectedOption = 0;
    }

    update(deltaTime) {
        this.titleBobTimer += deltaTime;
        this.menuAnimTimer += deltaTime;

        if (inputManager.isKeyPressed('W') || inputManager.isKeyPressed('ARROWUP')) {
            this.selectedOption = (this.selectedOption - 1 + this.options.length) % this.options.length;
            audioManager.playTone(400, 0.05, 'sine', 0.1);
        }
        if (inputManager.isKeyPressed('S') || inputManager.isKeyPressed('ARROWDOWN')) {
            this.selectedOption = (this.selectedOption + 1) % this.options.length;
            audioManager.playTone(400, 0.05, 'sine', 0.1);
        }

        if (inputManager.isStartPressed() || inputManager.isKeyPressed('J') || inputManager.isKeyPressed('K')) {
            this.selectOption();
        }
    }

    selectOption() {
        audioManager.playTone(600, 0.1, 'sine', 0.2);
        
        switch (this.selectedOption) {
            case 0:
                this.game.twoPlayerMode = false;
                this.game.changeScene('LevelSelectScene', { mode: 'single' });
                break;
            case 1:
                this.game.twoPlayerMode = true;
                this.game.changeScene('LevelSelectScene', { mode: 'coop' });
                break;
            case 2:
                this.game.changeScene('LevelSelectScene', { mode: 'select' });
                break;
            case 3:
                this.game.changeScene('LevelSelectScene', { mode: 'boss' });
                break;
        }
    }

    render(ctx) {
        this.renderBackground(ctx);
        this.renderTitle(ctx);
        this.renderMenuOptions(ctx);
        this.renderControls(ctx);
    }

    renderBackground(ctx) {
        const gradient = ctx.createLinearGradient(0, 0, 0, GameConfig.HEIGHT);
        gradient.addColorStop(0, '#1a3a5c');
        gradient.addColorStop(0.5, '#2c5aa0');
        gradient.addColorStop(1, '#0d1b2a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        for (const star of this.stars) {
            const alpha = 0.3 + Math.sin(this.menuAnimTimer * 2 + star.twinkle) * 0.3;
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, GameConfig.HEIGHT - 100);
        for (let x = 0; x <= GameConfig.WIDTH; x += 20) {
            ctx.lineTo(x, GameConfig.HEIGHT - 100 + Math.sin(x * 0.02 + this.menuAnimTimer) * 10);
        }
        ctx.lineTo(GameConfig.WIDTH, GameConfig.HEIGHT);
        ctx.lineTo(0, GameConfig.HEIGHT);
        ctx.fill();

        const auroraGrad = ctx.createLinearGradient(0, 30, GameConfig.WIDTH, 80);
        auroraGrad.addColorStop(0, 'rgba(0, 255, 128, 0.1)');
        auroraGrad.addColorStop(0.3, 'rgba(0, 128, 255, 0.15)');
        auroraGrad.addColorStop(0.7, 'rgba(128, 0, 255, 0.1)');
        auroraGrad.addColorStop(1, 'rgba(0, 255, 128, 0.05)');
        ctx.fillStyle = auroraGrad;
        ctx.fillRect(0, 30, GameConfig.WIDTH, 60);
    }

    renderTitle(ctx) {
        const bobY = Math.sin(this.titleBobTimer * 2) * 8;
        const centerY = 120 + bobY;

        ctx.save();
        ctx.shadowColor = 'rgba(135, 206, 235, 0.5)';
        ctx.shadowBlur = 20;

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⛄ 雪人兄弟 ⛄', GameConfig.WIDTH / 2, centerY);

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#87CEEB';
        ctx.font = '20px Arial';
        ctx.fillText('SNOWMAN BROS', GameConfig.WIDTH / 2, centerY + 30);
        ctx.restore();

        this.drawMenuSnowman(ctx, GameConfig.WIDTH / 2 - 160, centerY - 70, '#FF0000');
        this.drawMenuSnowman(ctx, GameConfig.WIDTH / 2 + 120, centerY - 70, '#0066FF');
    }

    drawMenuSnowman(ctx, x, y, hatColor) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CCCCCC';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(x, y + 40, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y + 20, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y + 5, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = hatColor;
        ctx.fillRect(x - 12, y - 6, 24, 4);
        ctx.fillRect(x - 8, y - 18, 16, 12);

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x - 3, y + 3, 1.5, 0, Math.PI * 2);
        ctx.arc(x + 3, y + 3, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(x, y + 7, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    renderMenuOptions(ctx) {
        const startY = 260;
        const optionHeight = 55;

        for (let i = 0; i < this.options.length; i++) {
            const y = startY + i * optionHeight;
            const isSelected = i === this.selectedOption;
            const hoverOffset = isSelected ? Math.sin(this.menuAnimTimer * 3) * 3 : 0;

            if (isSelected) {
                ctx.save();
                ctx.shadowColor = 'rgba(135, 206, 235, 0.5)';
                ctx.shadowBlur = 15;

                const gradient = ctx.createLinearGradient(
                    GameConfig.WIDTH / 2 - 150, y,
                    GameConfig.WIDTH / 2 + 150, y
                );
                gradient.addColorStop(0, 'rgba(135, 206, 235, 0.2)');
                gradient.addColorStop(0.5, 'rgba(135, 206, 235, 0.3)');
                gradient.addColorStop(1, 'rgba(135, 206, 235, 0.2)');
                ctx.fillStyle = gradient;
                
                ctx.beginPath();
                ctx.roundRect(GameConfig.WIDTH / 2 - 150, y - 18 + hoverOffset, 300, 40, 10);
                ctx.fill();

                ctx.strokeStyle = '#87CEEB';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(GameConfig.WIDTH / 2 - 150, y - 18 + hoverOffset, 300, 40, 10);
                ctx.stroke();

                ctx.restore();

                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 24px Arial';
                ctx.fillText('▶ ' + this.options[i] + ' ◀', GameConfig.WIDTH / 2, y + 8 + hoverOffset);
            } else {
                ctx.fillStyle = 'rgba(200, 220, 240, 0.7)';
                ctx.font = '22px Arial';
                ctx.fillText(this.options[i], GameConfig.WIDTH / 2, y + 8);
            }
        }
    }

    renderControls(ctx) {
        ctx.fillStyle = 'rgba(200, 220, 240, 0.5)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('W/S/↑/↓: 选择  |  Enter/J/K: 确认', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 40);
        ctx.fillText('游戏操作: WASD移动  J投掷  K跳跃', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 20);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MenuScene;
}