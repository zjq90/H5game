class GameOverScene extends BaseScene {
    constructor(game) {
        super(game);
        this.animTimer = 0;
        this.score = 0;
    }

    enter(params = {}) {
        super.enter(params);
        this.score = params.score || 0;
        this.animTimer = 0;
        audioManager.playDefeat();
    }

    update(deltaTime) {
        this.animTimer += deltaTime;

        if (this.animTimer > 1 && (inputManager.isStartPressed() || inputManager.isKeyPressed('J') || inputManager.isKeyPressed('K'))) {
            this.game.resetGame();
            this.game.changeScene('MenuScene');
        }
    }

    render(ctx) {
        ctx.fillStyle = '#0d1b2a';
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        const centerY = GameConfig.HEIGHT / 2;

        ctx.save();
        ctx.shadowColor = 'rgba(255, 50, 50, 0.5)';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#FF4444';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', GameConfig.WIDTH / 2, centerY - 60);
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.fillText(`最终分数: ${Helpers.formatScore(this.score)}`, GameConfig.WIDTH / 2, centerY);

        this.drawSadSnowman(ctx, GameConfig.WIDTH / 2, centerY + 60);

        if (this.animTimer > 1) {
            const alpha = Math.min(1, (this.animTimer - 1) * 2);
            ctx.fillStyle = `rgba(200, 220, 240, ${alpha})`;
            ctx.font = '20px Arial';
            ctx.fillText('按 Enter / J / K 返回主菜单', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 60);
        }
    }

    drawSadSnowman(ctx, x, y) {
        ctx.fillStyle = '#CCCCCC';
        ctx.strokeStyle = '#999999';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(x, y + 20, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y - 12, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x - 4, y - 14, 2, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 14, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y - 5, 5, 1.1 * Math.PI, 1.9 * Math.PI);
        ctx.stroke();

        ctx.fillStyle = '#444444';
        ctx.fillRect(x - 10, y - 26, 20, 4);
        ctx.fillRect(x - 7, y - 36, 14, 10);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameOverScene;
}