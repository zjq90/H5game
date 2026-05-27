class VictoryScene extends BaseScene {
    constructor(game) {
        super(game);
        this.animTimer = 0;
        this.score = 0;
        this.fireworks = [];
    }

    enter(params = {}) {
        super.enter(params);
        this.score = params.score || 0;
        this.animTimer = 0;
        this.fireworks = [];
        audioManager.playPowerup();
    }

    update(deltaTime) {
        this.animTimer += deltaTime;

        if (Math.random() < deltaTime * 2) {
            this.createFirework();
        }

        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const fw = this.fireworks[i];
            fw.timer += deltaTime;

            if (fw.exploded) {
                for (const spark of fw.sparks) {
                    spark.x += spark.vx;
                    spark.y += spark.vy;
                    spark.vy += 0.1;
                    spark.alpha -= deltaTime * 1.5;
                }
                if (fw.timer > 2) {
                    this.fireworks.splice(i, 1);
                }
            } else {
                fw.y += fw.vy;
                if (fw.y <= fw.targetY) {
                    fw.exploded = true;
                    fw.sparks = [];
                    for (let j = 0; j < 12; j++) {
                        const angle = (Math.PI * 2 * j) / 12;
                        fw.sparks.push({
                            x: fw.x,
                            y: fw.y,
                            vx: Math.cos(angle) * (2 + Math.random() * 2),
                            vy: Math.sin(angle) * (2 + Math.random() * 2),
                            alpha: 1
                        });
                    }
                }
            }
        }

        if (this.animTimer > 2 && (inputManager.isStartPressed() || inputManager.isKeyPressed('J') || inputManager.isKeyPressed('K'))) {
            this.game.resetGame();
            this.game.changeScene('MenuScene');
        }
    }

    createFirework() {
        this.fireworks.push({
            x: Helpers.randomRange(100, GameConfig.WIDTH - 100),
            y: GameConfig.HEIGHT,
            vy: -Helpers.randomRange(5, 8),
            targetY: Helpers.randomRange(100, 300),
            color: Helpers.randomChoice(['#FF4444', '#44FF44', '#4444FF', '#FFFF44', '#FF44FF', '#44FFFF']),
            exploded: false,
            sparks: [],
            timer: 0
        });
    }

    render(ctx) {
        ctx.fillStyle = '#0d1b2a';
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        for (const fw of this.fireworks) {
            if (!fw.exploded) {
                ctx.fillStyle = fw.color;
                ctx.beginPath();
                ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                for (const spark of fw.sparks) {
                    if (spark.alpha > 0) {
                        ctx.fillStyle = fw.color;
                        ctx.globalAlpha = spark.alpha;
                        ctx.beginPath();
                        ctx.arc(spark.x, spark.y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                ctx.globalAlpha = 1;
            }
        }

        ctx.save();
        ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 通关胜利! 🎉', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 80);
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '28px Arial';
        ctx.fillText(`最终分数: ${Helpers.formatScore(this.score)}`, GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 10);

        this.drawHappySnowman(ctx, GameConfig.WIDTH / 2 - 80, GameConfig.HEIGHT / 2 + 30, '#FF0000');
        this.drawHappySnowman(ctx, GameConfig.WIDTH / 2 + 80, GameConfig.HEIGHT / 2 + 30, '#0066FF');

        if (this.animTimer > 2) {
            const alpha = Math.min(1, (this.animTimer - 2) * 2);
            ctx.fillStyle = `rgba(200, 220, 240, ${alpha})`;
            ctx.font = '20px Arial';
            ctx.fillText('按 Enter / J / K 返回主菜单', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 40);
        }
    }

    drawHappySnowman(ctx, x, y, hatColor) {
        const bobY = Math.sin(this.animTimer * 3 + x * 0.1) * 5;

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CCCCCC';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(x, y + 20 + bobY, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y + bobY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y - 12 + bobY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = hatColor;
        ctx.fillRect(x - 12, y - 20 + bobY, 24, 4);
        ctx.fillRect(x - 8, y - 32 + bobY, 16, 12);

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x - 4, y - 14 + bobY, 2, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 14 + bobY, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y - 5 + bobY, 5, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = VictoryScene;
}