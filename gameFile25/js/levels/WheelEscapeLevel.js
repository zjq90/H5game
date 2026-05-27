import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class WheelEscapeLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'wheelEscape' });
    }

    create() {
        this.levelId = 5;
        this.score = 0;
        this.isGameOver = false;
        this.gameTime = 45;
        this.survivalTime = 0;
        this.hazardIndex = 0;
        this.isInvincible = false;
        this.invincibleTime = 0;

        this.canUseInvincible = gameState.hasSkill('invincible');

        this.createBackground();
        this.createWheel();
        this.createPlayer();
        this.createHazards();
        this.createUI();
        this.startGame();

        this.cursors = this.input.keyboard.createCursorKeys();

        this.input.keyboard.on('keydown-ESC', () => {
            if (!this.isGameOver) {
                this.endGame(false, '玩家退出');
            }
        });

        this.input.keyboard.on('keydown-SPACE', () => {
            if (this.canUseInvincible && !this.isInvincible) {
                this.activateInvincible();
            }
        });
    }

    createBackground() {
        const { width, height } = this.scale;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a0a2e, 0x2d1b4e, 0x1a0a2e, 0x16213e, 1);
        bg.fillRect(0, 0, width, height);

        const light = this.add.sprite(width / 2, 0, 'spotlight');
        light.setOrigin(0.5, 0);
        light.setScale(3);
        light.setAlpha(0.2);
        light.setBlendMode(Phaser.BlendModes.ADD);

        this.tweens.add({
            targets: light,
            angle: { from: -15, to: 15 },
            duration: 4000,
            yoyo: true,
            repeat: -1
        });

        for (let i = 0; i < 20; i++) {
            const gear = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.Between(20, 50),
                0x6c5ce7,
                0.1
            );
            this.tweens.add({
                targets: gear,
                angle: 360,
                duration: Phaser.Math.Between(5000, 10000),
                repeat: -1
            });
        }
    }

    createWheel() {
        const { width, height } = this.scale;

        this.wheelCenterX = width / 2;
        this.wheelCenterY = height / 2;
        this.wheelRadius = 250;
        this.wheelRotationSpeed = 0.015;
        this.currentAngle = 0;

        this.wheelContainer = this.add.container(this.wheelCenterX, this.wheelCenterY);

        const wheelBg = this.add.circle(0, 0, this.wheelRadius + 30, 0x2f3542);
        wheelBg.setStrokeStyle(5, 0x6c5ce7);
        this.wheelContainer.add(wheelBg);

        const wheel = this.add.sprite(0, 0, 'wheel');
        wheel.setScale(4);
        this.wheelContainer.add(wheel);

        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const spokeX = Math.cos(angle) * this.wheelRadius;
            const spokeY = Math.sin(angle) * this.wheelRadius;

            const spoke = this.add.line(0, 0, 0, 0, spokeX, spokeY, 0xffd93d, 0.5);
            spoke.setLineWidth(3);
            this.wheelContainer.add(spoke);
        }

        const pathRadius = this.wheelRadius - 50;
        const path = this.add.circle(0, 0, pathRadius, 0x000000, 0);
        path.setStrokeStyle(4, 0xffd93d, 0.6);
        this.wheelContainer.add(path);
        this.pathRadius = pathRadius;
    }

    createPlayer() {
        const startAngle = 0;
        const x = Math.cos(startAngle) * this.pathRadius;
        const y = Math.sin(startAngle) * this.pathRadius;

        this.player = this.add.sprite(x, y, gameState.getCharacterId());
        this.player.setScale(0.9);
        this.wheelContainer.add(this.player);

        this.playerAngle = startAngle;
        this.playerPathRadius = this.pathRadius;
    }

    createHazards() {
        this.hazards = [];
        this.hazardConfigs = [
            { startDelay: 3000, interval: 2500, type: 'spike' },
            { startDelay: 5000, interval: 3000, type: 'blade' },
            { startDelay: 8000, interval: 4000, type: 'fire' }
        ];
    }

    createUI() {
        const { width } = this.scale;

        this.uiContainer = this.add.container(0, 0);

        const bg = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.5);
        this.uiContainer.add(bg);

        this.levelTitle = this.add.text(width / 2, 30, '⚙️ 魔轮逃生', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#fd79a8',
            fontStyle: 'bold'
        });
        this.levelTitle.setOrigin(0.5);
        this.uiContainer.add(this.levelTitle);

        this.scoreText = this.add.text(20, 30, '得分: 0', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff'
        });
        this.uiContainer.add(this.scoreText);

        this.timeText = this.add.text(20, 60, '时间: 45s', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        this.uiContainer.add(this.timeText);

        if (this.canUseInvincible) {
            this.invincibleBtn = this.add.text(width - 120, 30, '空格 无敌', {
                fontFamily: 'Arial',
                fontSize: '16px',
                color: '#a29bfe'
            });
            this.invincibleBtn.setOrigin(1, 0.5);
            this.uiContainer.add(this.invincibleBtn);

            this.invincibleCooldown = this.add.text(width - 120, 55, '就绪', {
                fontFamily: 'Arial',
                fontSize: '12px',
                color: '#4cd137'
            });
            this.invincibleCooldown.setOrigin(1, 0.5);
            this.uiContainer.add(this.invincibleCooldown);
        }

        this.hintText = this.add.text(width / 2, 100, '← → 在轮盘上移动，躲避危险！空格释放无敌', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 15, y: 8 }
        });
        this.hintText.setOrigin(0.5);
        this.uiContainer.add(this.hintText);

        this.tweens.add({
            targets: this.hintText,
            alpha: { from: 1, to: 0.3 },
            duration: 1000,
            yoyo: true,
            repeat: 3,
            onComplete: () => this.hintText.destroy()
        });
    }

    startGame() {
        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            repeat: this.gameTime
        });

        this.hazardConfigs.forEach(config => {
            this.time.delayedCall(config.startDelay, () => {
                this.spawnHazard(config.type);
                this.time.addEvent({
                    delay: config.interval,
                    callback: () => this.spawnHazard(config.type),
                    callbackScope: this,
                    repeat: -1
                });
            });
        });

        this.time.addEvent({
            delay: 500,
            callback: this.addSurvivalScore,
            callbackScope: this,
            repeat: -1
        });
    }

    updateTimer() {
        if (this.isGameOver) return;

        this.gameTime--;
        this.timeText.setText(`时间: ${this.gameTime}s`);

        this.wheelRotationSpeed += 0.0002;

        if (this.gameTime <= 0) {
            this.win();
        }
    }

    addSurvivalScore() {
        if (this.isGameOver) return;
        this.survivalTime += 0.5;
        this.score += 5;
        this.updateUI();
    }

    spawnHazard(type) {
        if (this.isGameOver) return;

        const angle = Math.random() * Math.PI * 2;
        const hazard = this.add.container(0, 0);

        if (type === 'spike') {
            const spike = this.add.triangle(0, 0, -15, 15, 0, -20, 15, 15, 0xff6b6b);
            spike.setStrokeStyle(2, 0xffffff);
            hazard.add(spike);
        } else if (type === 'blade') {
            const blade = this.add.rectangle(0, 0, 50, 10, 0xc0c0c0);
            blade.setStrokeStyle(2, 0xffffff);
            hazard.add(blade);
        } else if (type === 'fire') {
            const fire = this.add.circle(0, 0, 20, 0xff4500);
            fire.setStrokeStyle(3, 0xffd700);
            hazard.add(fire);
        }

        hazard.angle = angle;
        hazard.type = type;
        hazard.speed = 0.03 + Math.random() * 0.02;

        const x = Math.cos(angle) * this.wheelRadius;
        const y = Math.sin(angle) * this.wheelRadius;
        hazard.setPosition(x, y);

        this.wheelContainer.add(hazard);
        this.hazards.push(hazard);
    }

    activateInvincible() {
        this.isInvincible = true;
        this.invincibleTime = 3;

        audioManager.playCollect();

        this.player.setTint(0x00ffff);

        this.tweens.add({
            targets: this.player,
            scale: 1.1,
            duration: 200,
            yoyo: true,
            repeat: -1
        });

        this.invincibleCooldown.setText('冷却中...');
        this.invincibleCooldown.setColor('#ff6b6b');

        this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.invincibleTime--;
                if (this.invincibleTime <= 0) {
                    this.deactivateInvincible();
                }
            },
            callbackScope: this,
            repeat: 2
        });
    }

    deactivateInvincible() {
        this.isInvincible = false;
        this.player.clearTint();
        this.tweens.killTweensOf(this.player);
        this.player.scale = 0.9;

        this.invincibleCooldown.setText('就绪');
        this.invincibleCooldown.setColor('#4cd137');

        this.canUseInvincible = false;
        this.invincibleBtn.setColor('#888888');
    }

    update() {
        if (this.isGameOver) return;

        this.updateWheelRotation();
        this.handleInput();
        this.updatePlayer();
        this.updateHazards();
        this.checkCollisions();
    }

    updateWheelRotation() {
        this.currentAngle += this.wheelRotationSpeed;
        this.wheelContainer.angle = Phaser.Math.RadToDeg(this.currentAngle);
    }

    handleInput() {
        if (this.cursors.left.isDown) {
            this.playerAngle -= 0.04;
        }
        if (this.cursors.right.isDown) {
            this.playerAngle += 0.04;
        }
    }

    updatePlayer() {
        const x = Math.cos(this.playerAngle) * this.playerPathRadius;
        const y = Math.sin(this.playerAngle) * this.playerPathRadius;

        this.player.setPosition(x, y);
        this.player.angle = Phaser.Math.RadToDeg(this.playerAngle) + 90;
    }

    updateHazards() {
        for (let i = this.hazards.length - 1; i >= 0; i--) {
            const hazard = this.hazards[i];
            hazard.angle += hazard.speed;

            const x = Math.cos(hazard.angle) * this.wheelRadius;
            const y = Math.sin(hazard.angle) * this.wheelRadius;
            hazard.setPosition(x, y);

            if (hazard.type === 'blade') {
                hazard.angle += 0.1;
            }
            if (hazard.type === 'fire') {
                const fireScale = 1 + Math.sin(this.time.now * 0.01) * 0.2;
                hazard.setScale(fireScale);
            }

            const traveled = Math.abs(hazard.angle) - this.currentAngle;
            if (traveled > Math.PI * 3) {
                hazard.destroy();
                this.hazards.splice(i, 1);
            }
        }
    }

    checkCollisions() {
        if (this.isInvincible) return;

        const playerBounds = this.player.getBounds();

        for (const hazard of this.hazards) {
            const hazardBounds = hazard.getBounds();
            if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, hazardBounds)) {
                this.hitHazard(hazard);
                return;
            }
        }
    }

    hitHazard(hazard) {
        if (this.isGameOver) return;
        this.isGameOver = true;

        audioManager.playHit();

        this.cameras.main.shake(500, 0.02);

        this.tweens.add({
            targets: this.player,
            alpha: 0,
            scale: 0.5,
            duration: 500
        });

        this.time.delayedCall(800, () => {
            this.endGame(false, `被${this.getHazardName(hazard.type)}击中了！`);
        });
    }

    getHazardName(type) {
        const names = { spike: '尖刺', blade: '刀刃', fire: '火焰' };
        return names[type] || type;
    }

    updateUI() {
        this.scoreText.setText(`得分: ${this.score}`);
    }

    win() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.score += 500;
        const stars = this.calculateStars();
        gameState.setLevelScore(this.levelId, this.score, stars);

        this.time.delayedCall(500, () => {
            this.endGame(true, `成功逃生！额外奖励 +500`, stars);
        });
    }

    calculateStars() {
        if (this.score >= 800 && this.survivalTime >= 40) return 3;
        if (this.score >= 500) return 2;
        return 1;
    }

    endGame(isWin, message, stars = 0) {
        this.scene.start('gameOver', {
            levelId: this.levelId,
            score: this.score,
            stars: stars,
            isWin: isWin,
            message: message
        });
    }
}
