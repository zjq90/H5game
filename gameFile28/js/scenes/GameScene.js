import { GameConfig, ControlsConfig } from '../config/GameConfig.js';
import { getLevel } from '../config/LevelsConfig.js';
import { Utils } from '../utils/Utils.js';
import { soundManager } from '../utils/SoundManager.js';
import { BubbleGrid } from '../core/BubbleGrid.js';
import { Shooter } from '../objects/Shooter.js';
import { PowerupManager, Powerup } from '../objects/Powerup.js';

export class GameScene {
    constructor(canvas, isTwoPlayer = false) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isTwoPlayer = isTwoPlayer;
        
        this.gameState = 'menu';
        this.currentLevel = 1;
        this.levelConfig = null;
        this.score = 0;
        this.player2Score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.shotsFired = 0;
        this.timeRemaining = 0;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.running = false;
        this.animationId = null;
        
        this.bubbleGrid = null;
        this.player2Grid = null;
        this.shooter = null;
        this.player2Shooter = null;
        this.powerupManager = null;
        
        this.activeBubbles = [];
        this.particles = [];
        this.floatingTexts = [];
        
        this.mouseX = GameConfig.CANVAS_WIDTH / 2;
        this.mouseY = GameConfig.CANVAS_HEIGHT - 100;
        this.player2MouseX = GameConfig.CANVAS_WIDTH / 2;
        this.player2MouseY = 100;
        
        this.snowflakes = [];
        this.theme = GameConfig.THEMES.DEFAULT;
        
        this.init();
    }

    init() {
        this.canvas.width = GameConfig.CANVAS_WIDTH;
        this.canvas.height = GameConfig.CANVAS_HEIGHT;
        
        this.bubbleGrid = new BubbleGrid(this);
        this.shooter = new Shooter(this, GameConfig.CANVAS_WIDTH / 2, GameConfig.CANVAS_HEIGHT - 80);
        this.powerupManager = new PowerupManager(this);
        
        if (this.isTwoPlayer) {
            this.player2Grid = new BubbleGrid(this, 0, 50, true);
            this.player2Shooter = new Shooter(this, GameConfig.CANVAS_WIDTH / 2, 80);
            this.player2Shooter.setInverted(true);
            this.player2Shooter.isPlayer2 = true;
            this.powerupManager.setTwoPlayer(true);
        }
        
        this.setupEventListeners();
        soundManager.init();
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = (e.clientX - rect.left) * (GameConfig.CANVAS_WIDTH / rect.width);
            this.mouseY = (e.clientY - rect.top) * (GameConfig.CANVAS_HEIGHT / rect.height);
            
            if (this.shooter) {
                this.shooter.updateAngle(this.mouseX, this.mouseY);
            }
        });

        this.canvas.addEventListener('click', (e) => {
            if (this.gameState !== 'playing') return;
            
            soundManager.resumeContext();
            soundManager.playClick();
            
            if (this.shooter && this.shooter.canShoot) {
                const bubble = this.shooter.shoot();
                if (bubble) {
                    this.activeBubbles.push(bubble);
                    this.shotsFired++;
                }
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.code === ControlsConfig.PAUSE) {
                e.preventDefault();
                if (this.gameState === 'playing') {
                    this.pause();
                } else if (this.gameState === 'paused') {
                    this.resume();
                }
                return;
            }

            if (this.gameState !== 'playing') return;

            const keyMap = {
                [ControlsConfig.POWERUP_1]: 'bomb',
                [ControlsConfig.POWERUP_2]: 'shield',
                [ControlsConfig.POWERUP_3]: 'lightning',
                [ControlsConfig.POWERUP_4]: 'mystery'
            };

            if (keyMap[e.key]) {
                e.preventDefault();
                this.powerupManager.usePowerup(keyMap[e.key], 1);
            }

            if (this.isTwoPlayer) {
                const p2KeyMap = {
                    [ControlsConfig.P2_POWERUP_1]: 'bomb',
                    [ControlsConfig.P2_POWERUP_2]: 'shield'
                };

                if (p2KeyMap[e.code]) {
                    e.preventDefault();
                    this.powerupManager.usePowerup(p2KeyMap[e.code], 2);
                }
            }
        });

        if (this.isTwoPlayer) {
            document.addEventListener('mousemove', (e) => {
                const rect = this.canvas.getBoundingClientRect();
                this.player2MouseX = (e.clientX - rect.left) * (GameConfig.CANVAS_WIDTH / rect.width);
                this.player2MouseY = (e.clientY - rect.top) * (GameConfig.CANVAS_HEIGHT / rect.height);
                
                if (this.player2Shooter && e.clientY < window.innerHeight / 2) {
                    this.player2Shooter.updateAngle(this.player2MouseX, this.player2MouseY);
                }
            });

            this.canvas.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                if (this.gameState !== 'playing') return;
                
                if (this.player2Shooter && this.player2Shooter.canShoot) {
                    const bubble = this.player2Shooter.shoot();
                    if (bubble) {
                        this.activeBubbles.push(bubble);
                    }
                }
            });
        }
    }

    startGame(levelId = 1) {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        this.running = false;
        
        this.currentLevel = levelId;
        this.levelConfig = getLevel(levelId);
        this.theme = GameConfig.THEMES[this.levelConfig.theme] || GameConfig.THEMES.DEFAULT;
        
        this.score = 0;
        this.player2Score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.shotsFired = 0;
        this.activeBubbles = [];
        this.particles = [];
        this.floatingTexts = [];
        this.timeRemaining = this.levelConfig.timeLimit || 0;
        
        this.bubbleGrid.init(this.levelConfig);
        this.shooter.setAvailableColors(this.levelConfig.colors);
        this.shooter.reset();
        this.powerupManager.reset();
        
        if (this.isTwoPlayer) {
            this.player2Grid.init(this.levelConfig);
            this.player2Shooter.setAvailableColors(this.levelConfig.colors);
            this.player2Shooter.reset();
        }
        
        this.gameState = 'playing';
        this.running = true;
        this.lastTime = performance.now();
        
        if (this.theme.snowflakes) {
            this.createSnowflakes();
        }
        
        this.gameLoop();
    }

    createSnowflakes() {
        this.snowflakes = [];
        for (let i = 0; i < 50; i++) {
            this.snowflakes.push({
                x: Math.random() * GameConfig.CANVAS_WIDTH,
                y: Math.random() * GameConfig.CANVAS_HEIGHT,
                size: 10 + Math.random() * 15,
                speed: 0.5 + Math.random() * 1.5,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.02 + Math.random() * 0.03
            });
        }
    }

    gameLoop(currentTime = performance.now()) {
        if (!this.running) return;
        
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(this.deltaTime);
        this.render();
        
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        if (this.levelConfig.timeLimit) {
            this.timeRemaining -= deltaTime / 1000;
            if (this.timeRemaining <= 0) {
                this.timeRemaining = 0;
                this.onGameOver('time');
                return;
            }
        }

        if (this.shooter) {
            this.shooter.update(deltaTime);
        }

        if (this.isTwoPlayer && this.player2Shooter) {
            this.player2Shooter.update(deltaTime);
        }

        this.activeBubbles.forEach((bubble, index) => {
            bubble.update(deltaTime);
            
            if (!bubble.attached) {
                const isPlayer2Bubble = bubble.isPlayer2;
                
                this.powerupManager.checkBubbleCollision(bubble, isPlayer2Bubble ? 2 : 1);
                
                if (isPlayer2Bubble && this.isTwoPlayer) {
                    const p2Collision = this.player2Grid.checkCollision(bubble);
                    if (p2Collision || bubble.y + bubble.radius >= GameConfig.CANVAS_HEIGHT) {
                        const result = this.player2Grid.attachBubble(bubble);
                        if (result) {
                            soundManager.playPop();
                            p2Collision?.bounce();
                            this.player2Score += 10;
                        }
                    }
                } else {
                    const collision = this.bubbleGrid.checkCollision(bubble);
                    if (collision || bubble.y - bubble.radius <= 0) {
                        const result = this.bubbleGrid.attachBubble(bubble);
                        if (result) {
                            soundManager.playPop();
                            collision?.bounce();
                        }
                    }
                    
                    if (this.isTwoPlayer) {
                        const p2Collision = this.player2Grid.checkCollision(bubble);
                        if (p2Collision) {
                            const result = this.player2Grid.attachBubble(bubble);
                            if (result) {
                                soundManager.playPop();
                                p2Collision.bounce();
                                this.player2Score += 10;
                            }
                        }
                    }
                }
            }
        });

        this.activeBubbles = this.activeBubbles.filter(b => b.active && !b.attached);

        this.bubbleGrid.update(deltaTime);
        
        if (this.isTwoPlayer) {
            this.player2Grid.update(deltaTime);
        }

        if (this.isTwoPlayer) {
            this.powerupManager.update(
                deltaTime, 
                this.shooter.x, this.shooter.y,
                this.player2Shooter.x, this.player2Shooter.y
            );
            this.powerupManager.checkCollections(
                this.player2Shooter.x, this.player2Shooter.y, GameConfig.BUBBLE_RADIUS, 2
            );
        } else {
            this.powerupManager.update(deltaTime, this.shooter.x, this.shooter.y);
        }

        this.powerupManager.checkCollections(
            this.shooter.x, this.shooter.y, GameConfig.BUBBLE_RADIUS, 1
        );

        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1;
            particle.life -= deltaTime / 1000;
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });

        this.floatingTexts.forEach((text, index) => {
            text.y -= 1;
            text.life -= deltaTime / 1000;
            if (text.life <= 0) {
                this.floatingTexts.splice(index, 1);
            }
        });

        if (this.theme.snowflakes) {
            this.snowflakes.forEach(sf => {
                sf.y += sf.speed;
                sf.wobble += sf.wobbleSpeed;
                sf.x += Math.sin(sf.wobble) * 0.5;
                if (sf.y > GameConfig.CANVAS_HEIGHT) {
                    sf.y = -sf.size;
                    sf.x = Math.random() * GameConfig.CANVAS_WIDTH;
                }
            });
        }

        if (this.bubbleGrid.isEmpty()) {
            this.onLevelComplete();
        }
    }

    render() {
        this.ctx.clearRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
        
        this.renderBackground();

        if (this.theme.snowflakes) {
            this.renderSnowflakes();
        }

        if (this.isTwoPlayer) {
            this.player2Grid.render(this.ctx);
        }

        this.bubbleGrid.render(this.ctx);

        this.activeBubbles.forEach(bubble => {
            bubble.render(this.ctx);
        });

        this.powerupManager.render(this.ctx);

        if (this.isTwoPlayer) {
            this.player2Shooter.render(this.ctx);
        }

        this.shooter.render(this.ctx);

        this.renderParticles();
        this.renderFloatingTexts();

        if (this.gameState === 'playing') {
            this.updateHUD();
        }
    }

    renderBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, GameConfig.CANVAS_HEIGHT);
        gradient.addColorStop(0, this.theme.background[0]);
        gradient.addColorStop(1, this.theme.background[1]);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);

        this.ctx.save();
        this.ctx.globalAlpha = 0.1;
        for (let i = 0; i < 10; i++) {
            this.ctx.beginPath();
            this.ctx.arc(
                Math.sin(Date.now() / 2000 + i) * 100 + GameConfig.CANVAS_WIDTH / 2,
                Math.cos(Date.now() / 3000 + i) * 50 + GameConfig.CANVAS_HEIGHT / 2,
                50 + i * 10,
                0, Math.PI * 2
            );
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fill();
        }
        this.ctx.restore();
    }

    renderSnowflakes() {
        this.ctx.save();
        this.ctx.fillStyle = 'white';
        this.snowflakes.forEach(sf => {
            this.ctx.font = `${sf.size}px Arial`;
            this.ctx.fillText('❄', sf.x, sf.y);
        });
        this.ctx.restore();
    }

    renderParticles() {
        this.ctx.save();
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.restore();
    }

    renderFloatingTexts() {
        this.ctx.save();
        this.floatingTexts.forEach(text => {
            this.ctx.globalAlpha = text.life;
            this.ctx.fillStyle = text.color;
            this.ctx.font = `bold ${text.size}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
            this.ctx.shadowBlur = 4;
            this.ctx.fillText(text.text, text.x, text.y);
        });
        this.ctx.restore();
    }

    updateHUD() {
        document.getElementById('score-value').textContent = Utils.formatScore(this.score);
        document.getElementById('level-value').textContent = this.currentLevel;
        document.getElementById('combo-value').textContent = `x${Math.max(1, this.combo)}`;

        const nextColor = this.shooter.getNextColor();
        if (nextColor) {
            document.getElementById('next-bubble-preview').style.background = GameConfig.COLORS[nextColor];
        }

        if (this.isTwoPlayer) {
            document.getElementById('p2-score-value').textContent = Utils.formatScore(this.player2Score);
        }

        if (this.levelConfig.timeLimit) {
            const timeEl = document.createElement('span');
            timeEl.id = 'time-display';
            timeEl.textContent = `⏱️ ${Math.ceil(this.timeRemaining)}s`;
            if (!document.getElementById('time-display')) {
                document.querySelector('.hud-left').appendChild(timeEl);
            }
        }
    }

    updatePowerupUI(player = 1) {
        const prefix = player === 1 ? '' : 'p2-';
        const powerups = ['bomb', 'shield', 'lightning', 'mystery'];
        
        powerups.forEach((type, index) => {
            const countEl = document.getElementById(`${prefix}powerup-${index + 1}-count`);
            if (countEl) {
                countEl.textContent = this.powerupManager.getPowerupCount(type, player);
            }
        });
    }

    onBubbleShoot(bubble, isPlayer2 = false) {
        soundManager.playShoot();
    }

    onBubbleBounce() {
        soundManager.playBounce();
    }

    onBubbleSwap() {
        soundManager.playClick();
    }

    onBubblesPopped(count, baseScore, centerX, centerY) {
        this.combo++;
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }
        
        const comboMultiplier = 1 + (this.combo - 1) * GameConfig.COMBO_MULTIPLIER;
        const finalScore = Math.floor(baseScore * comboMultiplier);
        
        this.score += finalScore;
        
        this.addFloatingText(
            centerX || GameConfig.CANVAS_WIDTH / 2,
            centerY || GameConfig.CANVAS_HEIGHT / 2,
            `+${finalScore}`,
            '#FFD700',
            32
        );

        if (this.combo >= 3) {
            soundManager.playCombo(this.combo);
            this.addFloatingText(
                centerX || GameConfig.CANVAS_WIDTH / 2,
                (centerY || GameConfig.CANVAS_HEIGHT / 2) - 40,
                `${this.combo}连击!`,
                '#FF6B6B',
                24
            );
        }

        setTimeout(() => {
            this.combo = Math.max(0, this.combo - 1);
        }, 2000);
    }

    onBubblesDropped(count, score) {
        this.score += score;
        this.addFloatingText(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2 + 40,
            `掉落 +${score}!`,
            '#4ECDC4',
            24
        );
    }

    onCrownPopped() {
        this.score += 500;
        this.addFloatingText(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2,
            '👑 皇冠 +500!',
            '#FFD700',
            36
        );
        soundManager.playPowerup();
    }

    spawnPowerup(x = null, y = null) {
        const spawnX = x !== null ? x : Utils.randomInt(100, GameConfig.CANVAS_WIDTH - 100);
        const spawnY = y !== null ? y : Utils.randomInt(200, 400);
        this.powerupManager.spawnPowerup(spawnX, spawnY);
    }

    onPowerupCollected(type, player = 1) {
        soundManager.playPowerup();
        this.addFloatingText(
            player === 1 ? this.shooter.x : this.player2Shooter.x,
            player === 1 ? this.shooter.y - 50 : this.player2Shooter.y + 50,
            `获得 ${Powerup.getName(type)}!`,
            '#A855F7',
            20
        );
    }

    activateBombPowerup(player = 1) {
        const grid = player === 1 ? this.bubbleGrid : this.player2Grid;
        const bottomRow = grid.getBottomRow();
        if (bottomRow >= 0) {
            const midCol = Math.floor(grid.cols / 2);
            grid.explodeBomb(midCol, bottomRow, 2);
        }
        soundManager.playAttack();
    }

    activateShieldPowerup(player = 1) {
        const grid = player === 1 ? this.bubbleGrid : this.player2Grid;
        const removed = grid.removeRandomBubbles(15);
        this.score += removed * GameConfig.SCORE_PER_BUBBLE;
        soundManager.playDefend();
    }

    activateLightningPowerup(player = 1) {
        const grid = player === 1 ? this.bubbleGrid : this.player2Grid;
        const bottomRow = grid.getBottomRow();
        if (bottomRow >= 0) {
            grid.clearRow(bottomRow);
        }
        soundManager.playAttack();
    }

    activateMysteryPowerup(player = 1) {
        const effects = ['bomb', 'shield', 'lightning', 'bonus'];
        const effect = Utils.randomChoice(effects);
        
        switch (effect) {
            case 'bomb':
                this.activateBombPowerup(player);
                break;
            case 'shield':
                this.activateShieldPowerup(player);
                break;
            case 'lightning':
                this.activateLightningPowerup(player);
                break;
            case 'bonus':
                const bonus = 500;
                this.score += bonus;
                this.addFloatingText(
                    GameConfig.CANVAS_WIDTH / 2,
                    GameConfig.CANVAS_HEIGHT / 2,
                    `🎁 奖励 +${bonus}!`,
                    '#A855F7',
                    28
                );
                break;
        }
    }

    addFloatingText(x, y, text, color = '#ffffff', size = 24) {
        this.floatingTexts.push({
            x, y, text, color, size,
            life: 1.5
        });
    }

    addParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 2 + Math.random() * 3;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color,
                size: 3 + Math.random() * 4,
                life: 1
            });
        }
    }

    onWarning() {
        this.addFloatingText(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.WARNING_LINE_Y,
            '⚠️ 警告! ⚠️',
            '#FF0000',
            32
        );
    }

    onGameOver(loserPlayer = 1, reason = 'line') {
        if (this.gameState === 'gameover') return;
        
        this.gameState = 'gameover';
        this.running = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        soundManager.playGameOver();
        
        let title = '';
        let scoreText = '';
        
        if (this.isTwoPlayer) {
            const winner = loserPlayer === 1 ? '玩家2' : '玩家1';
            title = `🎉 ${winner} 获胜! 🎉`;
            scoreText = `P1得分: ${Utils.formatScore(this.score)} | P2得分: ${Utils.formatScore(this.player2Score)}`;
        } else {
            title = reason === 'time' ? '时间到!' : '游戏结束';
            scoreText = `最终得分: ${Utils.formatScore(this.score)} | 最高连击: ${this.maxCombo}`;
        }
        
        document.getElementById('game-over-title').textContent = title;
        document.getElementById('final-score').textContent = scoreText;
        document.getElementById('game-over').classList.remove('hidden');
        document.getElementById('hud').classList.add('hidden');
        
        if (this.isTwoPlayer) {
            document.getElementById('player2-hud').classList.add('hidden');
        }
    }

    onLevelComplete() {
        this.gameState = 'levelcomplete';
        this.running = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        soundManager.playLevelComplete();
        
        const bonusScore = Math.max(0, Math.floor(this.timeRemaining * 10));
        this.score += bonusScore;
        
        const unlockedLevel = Math.min(this.currentLevel + 1, 25);
        localStorage.setItem('unlockedLevel', Math.max(unlockedLevel, parseInt(localStorage.getItem('unlockedLevel') || '1')));
        
        document.getElementById('game-over-title').textContent = 
            `🎉 关卡 ${this.currentLevel} 完成! 🎉`;
        document.getElementById('final-score').textContent = 
            `得分: ${Utils.formatScore(this.score)} | 时间奖励: +${bonusScore} | 最高连击: ${this.maxCombo}`;
        document.getElementById('game-over').classList.remove('hidden');
        document.getElementById('hud').classList.add('hidden');
        
        if (this.isTwoPlayer) {
            document.getElementById('player2-hud').classList.add('hidden');
        }
    }

    pause() {
        if (this.gameState !== 'playing') return;
        
        this.gameState = 'paused';
        this.running = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        document.getElementById('pause-menu').classList.remove('hidden');
    }

    resume() {
        if (this.gameState !== 'paused') return;
        
        this.gameState = 'playing';
        this.running = true;
        this.lastTime = performance.now();
        
        document.getElementById('pause-menu').classList.add('hidden');
        this.gameLoop();
    }

    restart() {
        document.getElementById('pause-menu').classList.add('hidden');
        document.getElementById('game-over').classList.add('hidden');
        this.startGame(this.currentLevel);
        document.getElementById('hud').classList.remove('hidden');
        
        if (this.isTwoPlayer) {
            document.getElementById('player2-hud').classList.remove('hidden');
        }
    }

    returnToMenu() {
        this.gameState = 'menu';
        this.running = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        document.getElementById('pause-menu').classList.add('hidden');
        document.getElementById('game-over').classList.add('hidden');
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('player2-hud').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
    }

    destroy() {
        this.running = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

export default GameScene;
