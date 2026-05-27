class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = GameConfig.WIDTH;
        this.canvas.height = GameConfig.HEIGHT;

        this.currentScene = null;
        this.scenes = new Map();
        this.gameState = GameState.MENU;
        this.score = 0;
        this.lives = 3;
        this.currentLevel = 1;
        this.maxUnlockedLevel = 1;
        this.twoPlayerMode = false;
        this.iceCores = 0;

        this.lastTime = 0;
        this.deltaTime = 0;

        this.particles = [];
        this.snowParticles = [];

        this.init();
    }

    init() {
        audioManager.init();
        this.createScenes();
        this.changeScene('BootScene');
        this.initSnowParticles();
        this.gameLoop();
    }

    createScenes() {
        this.scenes.set('BootScene', new BootScene(this));
        this.scenes.set('MenuScene', new MenuScene(this));
        this.scenes.set('LevelSelectScene', new LevelSelectScene(this));
        this.scenes.set('GameScene', new GameScene(this));
        this.scenes.set('BossScene', new BossScene(this));
        this.scenes.set('GameOverScene', new GameOverScene(this));
        this.scenes.set('VictoryScene', new VictoryScene(this));
    }

    changeScene(sceneName, params = {}) {
        if (this.currentScene) {
            this.currentScene.exit();
        }

        const scene = this.scenes.get(sceneName);
        if (scene) {
            this.currentScene = scene;
            this.currentScene.enter(params);
        }
    }

    initSnowParticles() {
        for (let i = 0; i < 50; i++) {
            this.snowParticles.push({
                x: Math.random() * GameConfig.WIDTH,
                y: Math.random() * GameConfig.HEIGHT,
                size: Math.random() * 3 + 1,
                speed: Math.random() * 1 + 0.5,
                opacity: Math.random() * 0.5 + 0.5
            });
        }
    }

    updateSnowParticles() {
        for (const particle of this.snowParticles) {
            particle.y += particle.speed;
            particle.x += Math.sin(particle.y * 0.01) * 0.5;

            if (particle.y > GameConfig.HEIGHT) {
                particle.y = -10;
                particle.x = Math.random() * GameConfig.WIDTH;
            }
        }
    }

    drawSnowParticles(ctx) {
        ctx.save();
        for (const particle of this.snowParticles) {
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
            ctx.fill();
        }
        ctx.restore();
    }

    addParticle(x, y, color, velocityX = 0, velocityY = 0, life = 60) {
        this.particles.push({
            x, y, color,
            velocityX, velocityY,
            life, maxLife: life,
            size: Math.random() * 4 + 2
        });
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.velocityX;
            p.y += p.velocityY;
            p.velocityY += 0.1;
            p.life--;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    drawParticles(ctx) {
        for (const p of this.particles) {
            const alpha = p.life / p.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    addScore(points) {
        this.score += points;
        return this.score;
    }

    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.gameOver();
        }
        return this.lives;
    }

    addLife() {
        this.lives++;
        return this.lives;
    }

    nextLevel() {
        this.currentLevel++;
        if (this.currentLevel > this.maxUnlockedLevel) {
            this.maxUnlockedLevel = this.currentLevel;
        }
        return this.currentLevel;
    }

    setLevel(level) {
        this.currentLevel = level;
        if (this.currentLevel > this.maxUnlockedLevel) {
            this.maxUnlockedLevel = this.currentLevel;
        }
    }

    gameOver() {
        this.changeScene('GameOverScene', { score: this.score });
    }

    victory() {
        this.changeScene('VictoryScene', { score: this.score });
    }

    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.currentLevel = 1;
        this.iceCores = 0;
        this.particles = [];
    }

    gameLoop(currentTime = 0) {
        this.deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.05);
        this.lastTime = currentTime;

        this.update();
        this.render();

        inputManager.update();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update() {
        this.updateSnowParticles();
        this.updateParticles();

        if (this.currentScene) {
            this.currentScene.update(this.deltaTime);
        }
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        if (this.currentScene) {
            this.currentScene.render(ctx);
        }

        this.drawSnowParticles(ctx);
        this.drawParticles(ctx);
    }

    getCanvas() {
        return this.canvas;
    }

    getContext() {
        return this.ctx;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}