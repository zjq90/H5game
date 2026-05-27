import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class JugglingLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'juggling' });
    }

    create() {
        this.levelId = 3;
        this.score = 0;
        this.isGameOver = false;
        this.gameTime = 60;
        this.balls = [];
        this.ballsCaught = 0;
        this.ballsDropped = 0;
        this.combo = 0;
        this.maxCombo = 0;

        const charStats = gameState.getCharacterStats();
        this.errorTolerance = charStats ? charStats.errorTolerance : 1;

        this.createBackground();
        this.createJuggler();
        this.createUI();
        this.startGame();

        this.cursors = this.input.keyboard.createCursorKeys();

        this.input.keyboard.on('keydown-ESC', () => {
            if (!this.isGameOver) {
                this.endGame(false, '玩家退出');
            }
        });

        this.input.keyboard.on('keydown-ONE', () => this.catchBall(0));
        this.input.keyboard.on('keydown-TWO', () => this.catchBall(1));
        this.input.keyboard.on('keydown-THREE', () => this.catchBall(2));
        this.input.keyboard.on('keydown-FOUR', () => this.catchBall(3));
    }

    createBackground() {
        const { width, height } = this.scale;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a1a2e, 0x2d1b4e, 0x16213e, 0x2d1b4e, 1);
        bg.fillRect(0, 0, width, height);

        const curtain = this.add.graphics();
        for (let i = 0; i < 20; i++) {
            const x = i * (width / 20);
            curtain.fillStyle(i % 2 === 0 ? 0x8b0000 : 0xb22222, 0.6);
            curtain.fillRect(x, 0, width / 20, 200);
        }

        const spot = this.add.sprite(width / 2, 50, 'spotlight');
        spot.setOrigin(0.5, 0);
        spot.setScale(2);
        spot.setAlpha(0.2);
        spot.setBlendMode(Phaser.BlendModes.ADD);

        this.tweens.add({
            targets: spot,
            angle: { from: -10, to: 10 },
            duration: 3000,
            yoyo: true,
            repeat: -1
        });
    }

    createJuggler() {
        const { width, height } = this.scale;

        this.juggler = this.add.sprite(width / 2, height - 150, gameState.getCharacterId());
        this.juggler.setScale(2);
        this.jugglerY = height - 150;

        this.catchZones = [];
        const zoneY = height - 200;
        const zoneSpacing = 120;
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0];
        const keys = ['1', '2', '3', '4'];

        for (let i = 0; i < 4; i++) {
            const x = width / 2 - 180 + i * zoneSpacing;
            const zone = this.add.container(x, zoneY);

            const circle = this.add.circle(0, 0, 35, colors[i], 0.3);
            circle.setStrokeStyle(3, colors[i]);
            zone.add(circle);

            const keyText = this.add.text(0, 0, keys[i], {
                fontFamily: 'Arial',
                fontSize: '28px',
                color: '#ffffff',
                fontStyle: 'bold'
            });
            keyText.setOrigin(0.5);
            zone.add(keyText);

            zone.active = false;
            zone.color = colors[i];
            this.catchZones.push(zone);
        }
    }

    createUI() {
        const { width } = this.scale;

        this.uiContainer = this.add.container(0, 0);

        const bg = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.5);
        this.uiContainer.add(bg);

        this.levelTitle = this.add.text(width / 2, 30, '🎾 杂耍抛球', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#487eb0',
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

        this.timeText = this.add.text(20, 60, '时间: 60s', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        this.uiContainer.add(this.timeText);

        this.comboText = this.add.text(width - 100, 30, '连击: 0', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ff6b6b',
            fontStyle: 'bold'
        });
        this.comboText.setOrigin(1, 0.5);
        this.uiContainer.add(this.comboText);

        this.statsText = this.add.text(width - 100, 60, '接住: 0 | 掉落: 0', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#cccccc'
        });
        this.statsText.setOrigin(1, 0.5);
        this.uiContainer.add(this.statsText);

        this.hintText = this.add.text(width / 2, 120, '按 1/2/3/4 键接住对应位置的球！', {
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

        this.time.addEvent({
            delay: 1500,
            callback: this.spawnBall,
            callbackScope: this,
            repeat: -1
        });
    }

    updateTimer() {
        if (this.isGameOver) return;

        this.gameTime--;
        this.timeText.setText(`时间: ${this.gameTime}s`);

        if (this.gameTime <= 0) {
            this.win();
        }
    }

    spawnBall() {
        if (this.isGameOver) return;

        const { width, height } = this.scale;
        const zoneIndex = Phaser.Math.Between(0, 3);
        const ballColors = ['ball_red', 'ball_yellow', 'ball_green', 'ball_blue'];
        const zoneSpacing = 120;

        const startX = width / 2 - 180 + zoneIndex * zoneSpacing;
        const startY = 100;

        const ball = this.add.sprite(startX, startY, ballColors[zoneIndex]);
        ball.setScale(0.8);
        ball.zoneIndex = zoneIndex;
        ball.velocityY = 2;
        ball.caught = false;

        this.balls.push(ball);

        this.catchZones[zoneIndex].active = true;
        this.tweens.add({
            targets: this.catchZones[zoneIndex],
            scale: 1.2,
            duration: 200,
            yoyo: true
        });
    }

    update() {
        if (this.isGameOver) return;

        this.updateBalls();
        this.updateJugglerAnimation();
    }

    updateBalls() {
        const { height } = this.scale;
        const catchY = height - 200;
        const tolerance = 50 * this.errorTolerance;

        for (let i = this.balls.length - 1; i >= 0; i--) {
            const ball = this.balls[i];

            ball.velocityY += 0.15;
            ball.y += ball.velocityY;
            ball.angle += ball.velocityY * 2;

            if (ball.y > catchY + tolerance && !ball.caught) {
                this.dropBall(ball, i);
            }
        }
    }

    updateJugglerAnimation() {
        const breathe = Math.sin(this.time.now * 0.005) * 3;
        this.juggler.scaleY = 2 + breathe * 0.05;
        this.juggler.scaleX = 2 - breathe * 0.05;
    }

    catchBall(zoneIndex) {
        if (this.isGameOver) return;

        const zone = this.catchZones[zoneIndex];
        if (!zone.active) return;

        const { height } = this.scale;
        const catchY = height - 200;
        const catchRange = 80 * this.errorTolerance;

        for (let i = this.balls.length - 1; i >= 0; i--) {
            const ball = this.balls[i];
            if (ball.zoneIndex === zoneIndex && !ball.caught) {
                const distance = Math.abs(ball.y - catchY);
                if (distance < catchRange) {
                    this.successCatch(ball, i, distance);
                    return;
                }
            }
        }

        audioManager.playHit();
        this.combo = 0;
        this.updateComboDisplay();
    }

    successCatch(ball, ballIndex, distance) {
        ball.caught = true;
        this.ballsCaught++;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);

        const perfectBonus = distance < 30 ? 50 : 0;
        const comboBonus = Math.min(this.combo * 10, 100);
        const points = 100 + perfectBonus + comboBonus;
        this.score += points;

        audioManager.playCollect();

        this.tweens.add({
            targets: ball,
            scale: 0,
            alpha: 0,
            y: ball.y - 50,
            duration: 300,
            onComplete: () => {
                ball.destroy();
                this.balls.splice(ballIndex, 1);
            }
        });

        this.showScorePopup(ball.x, ball.y, `+${points}`);
        this.catchZones[ball.zoneIndex].active = false;

        this.catchZones[ball.zoneIndex].each(child => {
            if (child.type === 'Circle') {
                this.tweens.add({
                    targets: child,
                    scale: 1.5,
                    alpha: 0.5,
                    duration: 200,
                    yoyo: true
                });
            }
        });

        this.juggler.scale = 2.2;
        this.tweens.add({
            targets: this.juggler,
            scale: 2,
            duration: 200
        });

        this.updateUI();
    }

    dropBall(ball, ballIndex) {
        this.ballsDropped++;
        this.combo = 0;

        audioManager.playFailure();

        this.showScorePopup(ball.x, ball.y, '掉落！', '#ff6b6b');
        this.catchZones[ball.zoneIndex].active = false;

        ball.setTint(0x888888);
        this.tweens.add({
            targets: ball,
            y: this.scale.height + 50,
            angle: 360,
            duration: 1000,
            onComplete: () => {
                ball.destroy();
                this.balls.splice(ballIndex, 1);
            }
        });

        this.updateUI();
    }

    showScorePopup(x, y, text, color = '#4cd137') {
        const popup = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        });
        popup.setOrigin(0.5);

        this.tweens.add({
            targets: popup,
            y: y - 50,
            alpha: 0,
            duration: 800,
            onComplete: () => popup.destroy()
        });
    }

    updateComboDisplay() {
        this.comboText.setText(`连击: ${this.combo}`);

        if (this.combo >= 10) {
            this.comboText.setColor('#ffd93d');
            this.comboText.setFontSize('28px');
        } else if (this.combo >= 5) {
            this.comboText.setColor('#4cd137');
            this.comboText.setFontSize('24px');
        } else {
            this.comboText.setColor('#ff6b6b');
            this.comboText.setFontSize('20px');
        }
    }

    updateUI() {
        this.scoreText.setText(`得分: ${this.score}`);
        this.statsText.setText(`接住: ${this.ballsCaught} | 掉落: ${this.ballsDropped}`);
        this.updateComboDisplay();
    }

    win() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.score += 200;
        const stars = this.calculateStars();
        gameState.setLevelScore(this.levelId, this.score, stars);

        this.time.delayedCall(500, () => {
            this.endGame(true, `完美杂耍！额外奖励 +200`, stars);
        });
    }

    calculateStars() {
        const dropRate = this.ballsDropped / (this.ballsCaught + this.ballsDropped || 1);
        if (dropRate <= 0.1 && this.maxCombo >= 10) return 3;
        if (dropRate <= 0.3) return 2;
        return 1;
    }

    endGame(isWin, message, stars = 0) {
        this.scene.start('gameOver', {
            levelId: this.levelId,
            score: this.score,
            stars: stars,
            isWin: isWin,
            message: message || `接住 ${this.ballsCaught} 个，掉落 ${this.ballsDropped} 个`
        });
    }
}
