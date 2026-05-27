class BootScene extends BaseScene {
    constructor(game) {
        super(game);
        this.loadingProgress = 0;
        this.loadingComplete = false;
        this.loadTimer = 0;
    }

    enter(params) {
        super.enter(params);
        this.loadingProgress = 0;
        this.loadingComplete = false;
        this.loadTimer = 0;
    }

    update(deltaTime) {
        this.loadTimer += deltaTime;
        this.loadingProgress = Math.min(1, this.loadTimer / 2);

        if (this.loadingProgress >= 1 && !this.loadingComplete) {
            this.loadingComplete = true;
            
            setTimeout(() => {
                const loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.classList.add('hidden');
                }
                this.game.changeScene('MenuScene');
            }, 500);
        }
    }

    render(ctx) {
        ctx.fillStyle = '#0d1b2a';
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⛄ 雪人兄弟 ⛄', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 40);

        ctx.fillStyle = '#87CEEB';
        ctx.font = '24px Arial';
        ctx.fillText('Snowman Bros', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 + 10);

        ctx.fillStyle = '#333333';
        ctx.fillRect(GameConfig.WIDTH / 2 - 150, GameConfig.HEIGHT / 2 + 40, 300, 8);

        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(GameConfig.WIDTH / 2 - 150, GameConfig.HEIGHT / 2 + 40, 300 * this.loadingProgress, 8);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '16px Arial';
        ctx.fillText(`${Math.floor(this.loadingProgress * 100)}%`, GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 + 70);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = BootScene;
}