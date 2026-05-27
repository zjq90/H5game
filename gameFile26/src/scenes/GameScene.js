class GameScene extends BaseScene {
    constructor(game) {
        super(game);
        this.players = [];
        this.enemies = [];
        this.snowballs = [];
        this.iceSculptures = [];
        this.powerUps = [];
        this.platforms = [];
        this.projectiles = [];

        this.levelNumber = 1;
        this.levelType = 'snow_mountain';
        this.mode = 'single';
        this.levelComplete = false;
        this.levelCompleteTimer = 0;
        this.paused = false;
        this.gameTime = 0;
        this.levelClearCountdown = null;

        this.wind = { x: 0, y: 0 };
        this.windTimer = 0;
        this.lavaTimers = [];

        this.bgElements = [];
        this.deerX = -100;
        this.deerTimer = 0;
    }

    enter(params = {}) {
        super.enter(params);
        this.levelNumber = params.level || 1;
        this.mode = params.mode || 'single';
        this.levelType = Helpers.getLevelType(this.levelNumber);
        this.levelComplete = false;
        this.levelCompleteTimer = 0;
        this.paused = false;
        this.gameTime = 0;
        this.wind = { x: 0, y: 0 };
        this.windTimer = 0;
        this.lavaTimers = [];

        this.players = [];
        this.enemies = [];
        this.snowballs = [];
        this.iceSculptures = [];
        this.powerUps = [];
        this.platforms = [];
        this.projectiles = [];

        this.generateLevel();
        this.generateBackgroundElements();
    }

    generateLevel() {
        this.platforms = [];
        this.enemies = [];
        this.powerUps = [];

        this.platforms.push(new Platform(0, GameConfig.HEIGHT - 40, GameConfig.WIDTH, 40, 'ground'));

        const maxJumpH = 200;
        const layers = 4 + Math.floor(this.levelNumber / 8);
        const layerGap = Math.min(maxJumpH - 20, (GameConfig.HEIGHT - 120) / layers);

        const platformLayers = [];
        for (let layer = 1; layer <= layers; layer++) {
            const y = GameConfig.HEIGHT - 40 - layer * layerGap;
            const platformCount = 1 + Math.floor(Math.random() * 2);
            const layerPlatforms = [];
            for (let p = 0; p < platformCount; p++) {
                const width = Helpers.randomInt(120, 220);
                const x = Helpers.randomInt(40, GameConfig.WIDTH - width - 40);
                const isBreakable = this.levelType === 'ice_cave' && Math.random() > 0.7;
                const type = this.levelType === 'ice_cave' ? 'ice' : 'platform';
                const platform = new Platform(x, y, width, 30, type, isBreakable);
                this.platforms.push(platform);
                layerPlatforms.push(platform);
            }
            if (layerPlatforms.length > 0) {
                platformLayers.push({ y: y, platforms: layerPlatforms });
            }
        }

        this.generateEnemies(platformLayers);
        this.generatePowerups(platformLayers);

        const p1 = new Player(this.game, GameConfig.PLAYERS.PLAYER1, 1);
        p1.y = GameConfig.HEIGHT - 100;
        this.players.push(p1);

        if (this.mode === 'coop' || this.game.twoPlayerMode) {
            const p2 = new Player(this.game, GameConfig.PLAYERS.PLAYER2, 2);
            p2.x = 150;
            p2.y = GameConfig.HEIGHT - 100;
            this.players.push(p2);
        }
    }

    generateEnemies(platformLayers) {
        const types = ['snow_monster'];
        if (this.levelNumber > 10) types.push('flying_snow');
        if (this.levelNumber > 20) types.push('lava_monster');

        const totalEnemies = Math.min(3 + Math.floor(this.levelNumber / 3), 8);
        let placed = 0;

        for (let i = platformLayers.length - 1; i >= 0 && placed < totalEnemies; i--) {
            const layer = platformLayers[i];
            for (const platform of layer.platforms) {
                if (placed >= totalEnemies) break;
                if (Math.random() < 0.7) {
                    const type = Helpers.randomChoice(types);
                    if (type === 'flying_snow') {
                        const enemy = new Enemy(
                            this.game, type,
                            platform.x + platform.width / 2 - 20,
                            layer.y - Helpers.randomInt(80, 150)
                        );
                        enemy.floatY = layer.y - Helpers.randomInt(80, 120);
                        this.enemies.push(enemy);
                    } else {
                        const enemy = new Enemy(
                            this.game, type,
                            platform.x + Helpers.randomInt(10, platform.width - 50),
                            layer.y - 40
                        );
                        this.enemies.push(enemy);
                    }
                    placed++;
                }
            }
        }

        const groundEnemies = Math.max(0, totalEnemies - placed);
        for (let i = 0; i < groundEnemies; i++) {
            const type = Helpers.randomChoice(types.filter(t => t !== 'flying_snow'));
            const enemy = new Enemy(
                this.game, type,
                Helpers.randomInt(200, GameConfig.WIDTH - 250),
                GameConfig.HEIGHT - 80
            );
            this.enemies.push(enemy);
        }
    }

    generatePowerups(platformLayers) {
        const count = Helpers.randomInt(1, 3);
        const types = ['red_potion', 'blue_potion', 'yellow_potion', 'sushi'];
        const weights = [0.4, 0.3, 0.2, 0.1];

        for (let i = 0; i < count; i++) {
            const rand = Math.random();
            let cumulative = 0;
            let selectedType = types[0];
            for (let j = 0; j < types.length; j++) {
                cumulative += weights[j];
                if (rand < cumulative) {
                    selectedType = types[j];
                    break;
                }
            }

            if (platformLayers.length > 0 && Math.random() < 0.7) {
                const layer = Helpers.randomChoice(platformLayers);
                const platform = Helpers.randomChoice(layer.platforms);
                const x = platform.x + Helpers.randomInt(20, platform.width - 40);
                const y = layer.y - 30;
                this.powerUps.push(new PowerUp(this.game, selectedType, x, y));
            } else {
                const x = Helpers.randomInt(100, GameConfig.WIDTH - 150);
                const y = GameConfig.HEIGHT - 70;
                this.powerUps.push(new PowerUp(this.game, selectedType, x, y));
            }
        }
    }

    generateBackgroundElements() {
        this.bgElements = [];
        for (let i = 0; i < 8; i++) {
            this.bgElements.push({
                type: 'tree',
                x: Helpers.randomInt(30, GameConfig.WIDTH - 30),
                y: Helpers.randomInt(GameConfig.HEIGHT - 200, GameConfig.HEIGHT - 60),
                size: Helpers.randomInt(40, 80)
            });
        }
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

        if (this.levelComplete) {
            this.levelCompleteTimer += deltaTime;
            if (this.levelCompleteTimer > 3) {
                this.game.nextLevel();
                if (Helpers.isBossLevel(this.game.currentLevel)) {
                    this.game.changeScene('BossScene', { level: this.game.currentLevel });
                } else {
                    this.game.changeScene('GameScene', { level: this.game.currentLevel, mode: this.mode });
                }
            }
            return;
        }

        this.gameTime += deltaTime;
        this.updateWind(deltaTime);
        this.updateDeer(deltaTime);

        const p1Input = inputManager.getPlayer1Input();
        if (this.players[0]) {
            this.players[0].update(deltaTime, p1Input, this.platforms, this.snowballs);
        }

        if (this.players[1]) {
            const p2Input = inputManager.getPlayer2Input();
            this.players[1].update(deltaTime, p2Input, this.platforms, this.snowballs);
        }

        for (const snowball of this.snowballs) {
            snowball.update(deltaTime, this.platforms, this.enemies);
            if (this.levelType === 'storm_canyon') {
                snowball.x += this.wind.x * 0.3;
            }
        }
        this.snowballs = this.snowballs.filter(s => s.active);

        for (const enemy of this.enemies) {
            enemy.update(deltaTime, this.platforms, this.players);
        }

        for (const iceSculpture of this.iceSculptures) {
            iceSculpture.update(deltaTime, this.platforms, this.enemies);
            for (const player of this.players) {
                iceSculpture.checkPlayerCollision(player);
            }
        }
        this.iceSculptures = this.iceSculptures.filter(i => i.active);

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
        this.platforms = this.platforms.filter(p => p.active);

        this.handleEnemyFreeze();
        this.handleEnemyPlayerCollision();
        this.handleLavaGround(deltaTime);

        const aliveEnemies = this.enemies.filter(e => e.state !== EnemyState.DEAD && e.state !== EnemyState.FROZEN);
        const allEnemiesCleared = aliveEnemies.length === 0;

        if (allEnemiesCleared && !this.levelComplete) {
            if (!this.levelClearCountdown) {
                this.levelClearCountdown = 3;
            }
            this.levelClearCountdown -= deltaTime;
            
            if (this.iceSculptures.length === 0 || this.levelClearCountdown <= 0) {
                this.levelComplete = true;
                this.levelCompleteTimer = 0;
                this.game.addScore(5000 + Math.floor(this.gameTime * 100));
            }
        }
    }

    updateWind(deltaTime) {
        if (this.levelType !== 'storm_canyon') {
            this.wind = { x: 0, y: 0 };
            return;
        }

        this.windTimer += deltaTime;
        this.wind.x = Math.sin(this.windTimer * 0.5) * 3;
        this.wind.y = Math.cos(this.windTimer * 0.3) * 0.5;
    }

    updateDeer(deltaTime) {
        this.deerTimer += deltaTime;
        if (this.deerTimer > 15) {
            this.deerTimer = 0;
            this.deerX = -50;
        }
        if (this.deerX > -40) {
            this.deerX += 30 * deltaTime;
        }
    }

    handleEnemyFreeze() {
        for (const enemy of this.enemies) {
            if (enemy.state === EnemyState.FROZEN && !enemy.frozen) {
                continue;
            }
            if (enemy.state === EnemyState.FROZEN && enemy.frozen) {
                enemy.frozen = false;
                const iceSculpture = new IceSculpture(this.game, enemy);
                this.iceSculptures.push(iceSculpture);
                enemy.state = EnemyState.DEAD;
            }
        }
    }

    handleEnemyPlayerCollision() {
        for (const enemy of this.enemies) {
            if (enemy.state === EnemyState.DEAD || enemy.state === EnemyState.FROZEN) continue;

            for (const player of this.players) {
                if (Helpers.rectCollision(player.getBounds(), enemy.getBounds())) {
                    player.takeDamage();
                }
            }
        }
    }

    handleLavaGround(deltaTime) {
        if (this.levelType !== 'lava_dungeon') return;

        this.lavaTimers.push(0);
        for (let i = this.lavaTimers.length - 1; i >= 0; i--) {
            this.lavaTimers[i] += deltaTime;
            if (this.lavaTimers[i] > 3) {
                this.lavaTimers.splice(i, 1);
            }
        }

        if (Math.random() < deltaTime * 0.5) {
            const lavaX = Helpers.randomInt(0, GameConfig.WIDTH);
            this.projectiles.push({
                x: lavaX,
                y: GameConfig.HEIGHT - 45,
                width: 30,
                height: 20,
                timer: 0,
                maxTime: 1.5
            });
        }

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.timer += deltaTime;
            if (proj.timer > proj.maxTime) {
                this.projectiles.splice(i, 1);
                continue;
            }
            for (const player of this.players) {
                if (proj.timer < 0.5 && Helpers.rectCollision(player.getBounds(), proj)) {
                    player.takeDamage();
                }
            }
        }
    }

    render(ctx) {
        this.renderBackground(ctx);
        this.renderBackgroundElements(ctx);

        for (const platform of this.platforms) {
            platform.render(ctx);
        }

        for (const powerUp of this.powerUps) {
            powerUp.render(ctx);
        }

        for (const iceSculpture of this.iceSculptures) {
            iceSculpture.render(ctx);
        }

        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }

        for (const snowball of this.snowballs) {
            snowball.render(ctx);
        }

        for (const player of this.players) {
            player.render(ctx);
        }

        this.renderLavaProjectiles(ctx);
        this.renderWindEffect(ctx);
        this.renderHUD(ctx);

        if (this.paused) {
            this.renderPauseOverlay(ctx);
        }

        if (this.levelClearCountdown && this.levelClearCountdown > 0 && !this.levelComplete) {
            this.renderLevelClearCountdown(ctx);
        }

        if (this.levelComplete) {
            this.renderLevelComplete(ctx);
        }
    }

    renderBackground(ctx) {
        const gradient = ctx.createLinearGradient(0, 0, 0, GameConfig.HEIGHT);
        
        switch (this.levelType) {
            case 'snow_mountain':
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(0.6, '#B0E0E6');
                gradient.addColorStop(1, '#FFFFFF');
                break;
            case 'ice_cave':
                gradient.addColorStop(0, '#1a3a5c');
                gradient.addColorStop(0.5, '#2c5aa0');
                gradient.addColorStop(1, '#4a7ab5');
                break;
            case 'storm_canyon':
                gradient.addColorStop(0, '#4a4a5c');
                gradient.addColorStop(0.5, '#6a6a7c');
                gradient.addColorStop(1, '#8a8a9c');
                break;
            case 'lava_dungeon':
                gradient.addColorStop(0, '#2a0a0a');
                gradient.addColorStop(0.5, '#4a1a0a');
                gradient.addColorStop(1, '#6a2a0a');
                break;
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        if (this.levelType === 'ice_cave') {
            ctx.fillStyle = 'rgba(100, 200, 255, 0.1)';
            for (let i = 0; i < 10; i++) {
                const x = (i * 120 + this.gameTime * 5) % (GameConfig.WIDTH + 100) - 50;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x + 5, 30 + Math.sin(i + this.gameTime) * 10);
                ctx.lineTo(x - 5, 30 + Math.sin(i + this.gameTime) * 10);
                ctx.fill();
            }
        }
    }

    renderBackgroundElements(ctx) {
        for (const elem of this.bgElements) {
            if (elem.type === 'tree') {
                ctx.fillStyle = '#5C4033';
                ctx.fillRect(elem.x - 4, elem.y, 8, elem.size * 0.6);

                ctx.fillStyle = '#2E8B57';
                ctx.beginPath();
                ctx.moveTo(elem.x, elem.y - elem.size * 0.3);
                ctx.lineTo(elem.x - elem.size * 0.4, elem.y + 5);
                ctx.lineTo(elem.x + elem.size * 0.4, elem.y + 5);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.moveTo(elem.x, elem.y - elem.size * 0.3);
                ctx.lineTo(elem.x - elem.size * 0.15, elem.y - elem.size * 0.1);
                ctx.lineTo(elem.x + elem.size * 0.15, elem.y - elem.size * 0.1);
                ctx.closePath();
                ctx.fill();
            }
        }

        if (this.deerX > -50) {
            ctx.fillStyle = '#8B6914';
            ctx.fillRect(this.deerX, GameConfig.HEIGHT - 80, 20, 15);
            ctx.fillRect(this.deerX + 15, GameConfig.HEIGHT - 75, 15, 10);
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.deerX + 25, GameConfig.HEIGHT - 78, 8, 6);
        }
    }

    renderLavaProjectiles(ctx) {
        for (const proj of this.projectiles) {
            const alpha = 1 - proj.timer / proj.maxTime;
            ctx.fillStyle = `rgba(255, 100, 0, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(proj.x, proj.y);
            ctx.lineTo(proj.x - proj.width / 2, proj.y + proj.height);
            ctx.lineTo(proj.x + proj.width / 2, proj.y + proj.height);
            ctx.closePath();
            ctx.fill();

            if (proj.timer < 0.5) {
                ctx.fillStyle = `rgba(255, 255, 0, ${alpha * 0.8})`;
                ctx.beginPath();
                ctx.arc(proj.x, proj.y, 10, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    renderWindEffect(ctx) {
        if (this.levelType !== 'storm_canyon') return;

        ctx.strokeStyle = 'rgba(200, 200, 255, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
            const x = (i * 120 + this.gameTime * 100 * Math.sign(this.wind.x)) % GameConfig.WIDTH;
            const y = 100 + i * 60;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + this.wind.x * 20, y + 5);
            ctx.stroke();
        }
    }

    renderHUD(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.roundRect(10, 5, 280, 35, 5);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        
        const levelTypeName = {
            snow_mountain: '雪山阶梯',
            ice_cave: '冰洞迷宫',
            storm_canyon: '风暴峡谷',
            lava_dungeon: '熔岩地牢'
        };
        
        ctx.fillText(`关卡 ${this.levelNumber} - ${levelTypeName[this.levelType]}`, 20, 28);
        ctx.fillText(`分数: ${Helpers.formatScore(this.game.score)}`, 200, 28);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.roundRect(GameConfig.WIDTH - 200, 5, 190, 35, 5);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'right';
        ctx.fillText(`❤ x${this.game.lives}  ⏱ ${Helpers.formatTime(this.gameTime)}`, GameConfig.WIDTH - 20, 28);

        for (let i = 0; i < this.players.length; i++) {
            const player = this.players[i];
            const hudX = 10 + i * 160;
            const hudY = GameConfig.HEIGHT - 30;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.roundRect(hudX, hudY, 150, 25, 5);
            ctx.fill();

            ctx.fillStyle = player.config.hatColor;
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(`${player.config.name}`, hudX + 10, hudY + 17);
        }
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

    renderLevelClearCountdown(ctx) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.beginPath();
        ctx.roundRect(GameConfig.WIDTH / 2 - 150, 60, 300, 50, 10);
        ctx.fill();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`🎯 敌人已清除! ${Math.ceil(this.levelClearCountdown)}秒后进入下一关`, GameConfig.WIDTH / 2, 92);
        ctx.restore();
    }

    renderLevelComplete(ctx) {
        const alpha = Math.min(1, this.levelCompleteTimer / 1);
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.5})`;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 关卡完成! 🎉', GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 20);

        ctx.font = '20px Arial';
        ctx.fillText(`分数: ${Helpers.formatScore(this.game.score)}`, GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 + 20);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameScene;
}