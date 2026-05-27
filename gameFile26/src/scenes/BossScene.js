class BossScene extends BaseScene {
    constructor(game) {
        super(game);
        this.players = [];
        this.boss = null;
        this.snowballs = [];
        this.powerUps = [];
        this.platforms = [];
        
        this.levelNumber = 10;
        this.paused = false;
        this.gameTime = 0;
        this.bossDefeated = false;
        this.victoryTimer = 0;
        this.droppedIceCores = [];
    }

    enter(params = {}) {
        super.enter(params);
        this.levelNumber = params.level || 10;
        this.paused = false;
        this.gameTime = 0;
        this.bossDefeated = false;
        this.victoryTimer = 0;
        this.droppedIceCores = [];

        this.players = [];
        this.snowballs = [];
        this.powerUps = [];
        this.platforms = [];

        this.platforms.push(new Platform(0, GameConfig.HEIGHT - 40, GameConfig.WIDTH, 40, 'ground'));

        const pw = 160;
        const ph = 25;
        this.platforms.push(new Platform(50, GameConfig.HEIGHT - 160, pw, ph, 'ice'));
        this.platforms.push(new Platform(GameConfig.WIDTH - 50 - pw, GameConfig.HEIGHT - 160, pw, ph, 'ice'));
        this.platforms.push(new Platform(200, GameConfig.HEIGHT - 270, pw, ph, 'ice'));
        this.platforms.push(new Platform(GameConfig.WIDTH - 200 - pw, GameConfig.HEIGHT - 270, pw, ph, 'ice'));
        this.platforms.push(new Platform(50, GameConfig.HEIGHT - 380, pw, ph, 'ice'));
        this.platforms.push(new Platform(GameConfig.WIDTH - 50 - pw, GameConfig.HEIGHT - 380, pw, ph, 'ice'));
        this.platforms.push(new Platform(GameConfig.WIDTH / 2 - pw / 2, GameConfig.HEIGHT - 480, pw, ph, 'ice'));

        const p1 = new Player(this.game, GameConfig.PLAYERS.PLAYER1, 1);
        p1.y = GameConfig.HEIGHT - 100;
        this.players.push(p1);

        if (this.game.twoPlayerMode) {
            const p2 = new Player(this.game, GameConfig.PLAYERS.PLAYER2, 2);
            p2.x = 150;
            p2.y = GameConfig.HEIGHT - 100;
            this.players.push(p2);
        }

        this.boss = new Boss(this.game, 'ice_demon', GameConfig.WIDTH / 2 - 40, 80);
        
        this.addPowerUpArea();

        audioManager.playBossBattle();
    }

    addPowerUpArea() {
        this.powerUps.push(new PowerUp(this.game, 'red_potion', 120, GameConfig.HEIGHT - 200));
        this.powerUps.push(new PowerUp(this.game, 'blue_potion', GameConfig.WIDTH - 180, GameConfig.HEIGHT - 200));
    }

    update(deltaTime) {
        if (this.paused) {
            if (inputManager.isPausePressed()) {
                this.paused = false;
            }
            return;
        }

        if (inputManager.isPausePressed()) {
            this.paused = true;
            return;
        }

        if (this.bossDefeated) {
            this.victoryTimer += deltaTime;
            if (this.victoryTimer > 4) {
                this.game.nextLevel();
                if (this.game.currentLevel > GameConfig.LEVELS.TOTAL_LEVELS) {
                    this.game.victory();
                } else {
                    this.game.changeScene('GameScene', { level: this.game.currentLevel });
                }
            }
            return;
        }

        this.gameTime += deltaTime;

        const p1Input = inputManager.getPlayer1Input();
        if (this.players[0]) {
            this.players[0].update(deltaTime, p1Input, this.platforms, this.snowballs);
        }

        if (this.players[1]) {
            const p2Input = inputManager.getPlayer2Input();
            this.players[1].update(deltaTime, p2Input, this.platforms, this.snowballs);
        }

        for (const snowball of this.snowballs) {
            snowball.update(deltaTime, this.platforms, []);
        }
        this.snowballs = this.snowballs.filter(s => s.active);

        if (this.boss && this.boss.active) {
            this.boss.update(deltaTime, this.platforms, this.players, this.snowballs);

            const iceCore = this.boss.getPendingIceCore();
            if (iceCore) {
                this.droppedIceCores.push(iceCore);
            }
        }

        for (const iceCore of this.droppedIceCores) {
            iceCore.update(deltaTime);
            for (const player of this.players) {
                iceCore.checkPlayerCollision(player);
            }
            if (this.game.iceCores > 0 && this.boss && this.boss.active) {
                this.boss.activateWeakness();
                this.game.iceCores = 0;
            }
        }
        this.droppedIceCores = this.droppedIceCores.filter(ic => ic.active);

        for (const powerUp of this.powerUps) {
            powerUp.update(deltaTime);
            for (const player of this.players) {
                powerUp.checkPlayerCollision(player);
            }
        }
        this.powerUps = this.powerUps.filter(p => p.active);

        for (const platform of this.platforms) {
            platform.update(deltaTime);
        }

        if (this.boss && !this.boss.active && !this.bossDefeated) {
            this.bossDefeated = true;
            this.victoryTimer = 0;
            this.game.addScore(10000 + Math.floor(this.gameTime * 100));
        }

        if (this.players.every(p => p.health <= 0) || this.game.lives <= 0) {
            this.game.loseLife();
            if (this.game.lives > 0) {
                this.game.changeScene('BossScene', { level: this.levelNumber });
            }
        }
    }

    render(ctx) {
        this.renderBossBackground(ctx);

        for (const platform of this.platforms) {
            platform.render(ctx);
        }

        for (const powerUp of this.powerUps) {
            powerUp.render(ctx);
        }

        for (const iceCore of this.droppedIceCores) {
            iceCore.render(ctx);
        }

        for (const snowball of this.snowballs) {
            snowball.render(ctx);
        }

        for (const player of this.players) {
            player.render(ctx);
        }

        if (this.boss && this.boss.active) {
            this.boss.render(ctx);
        }

        this.renderBossHUD(ctx);

        if (this.paused) {
            this.renderPauseOverlay(ctx);
        }

        if (this.bossDefeated) {
            this.renderBossDefeated(ctx);
        }
    }

    renderBossBackground(ctx) {
        const gradient = ctx.createLinearGradient(0, 0, 0, GameConfig.HEIGHT);
        gradient.addColorStop(0, '#0a0a2e');
        gradient.addColorStop(0.5, '#1a1a4e');
        gradient.addColorStop(1, '#0a0a2e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        ctx.fillStyle = 'rgba(0, 100, 200, 0.05)';
        for (let i = 0; i < 20; i++) {
            const x = (i * 60 + this.gameTime * 10) % (GameConfig.WIDTH + 100) - 50;
            ctx.beginPath();
            ctx.arc(x, 50 + Math.sin(i + this.gameTime * 2) * 30, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(100, 0, 200, 0.1)';
        ctx.beginPath();
        ctx.arc(GameConfig.WIDTH / 2, 50, 150 + Math.sin(this.gameTime) * 20, 0, Math.PI * 2);
        ctx.fill();
    }

    renderBossHUD(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.beginPath();
        ctx.roundRect(10, 5, 350, 40, 5);
        ctx.fill();

        ctx.fillStyle = '#FF6666';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`💀 BOSS战 - 关卡 ${this.levelNumber}`, 20, 30);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`分数: ${Helpers.formatScore(this.game.score)}`, 240, 30);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.beginPath();
        ctx.roundRect(GameConfig.WIDTH - 200, 5, 190, 40, 5);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'right';
        ctx.fillText(`❤ x${this.game.lives}  ⏱ ${Helpers.formatTime(this.gameTime)}`, GameConfig.WIDTH - 20, 30);

        if (this.game.iceCores > 0) {
            ctx.fillStyle = '#00FFFF';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`冰核 x${this.game.iceCores} (可激活BOSS弱点!)`, GameConfig.WIDTH / 2, 55);
        }

        ctx.fillStyle = 'rgba(255, 255, 200, 0.7)';
        ctx.font = '13px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('提示: W+J向上投掷 | Boss下冲时是攻击好时机', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 8);
    }

    renderPauseOverlay(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('暂停', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 20);

        ctx.font = '20px Arial';
        ctx.fillText('按 ESC 继续', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 + 20);
    }

    renderBossDefeated(ctx) {
        const alpha = Math.min(1, this.victoryTimer / 1);
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.5})`;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('👑 BOSS击败! 👑', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 20);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.fillText(`获得冰核! 分数: ${Helpers.formatScore(this.game.score)}`, GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 + 20);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = BossScene;
}