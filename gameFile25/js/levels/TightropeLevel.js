import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class TightropeLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'tightrope' });
    }

    create() {
        this.levelId = 0;
        this.score = 0;
        this.isGameOver = false;
        this.balance = 50;
        this.distance = 0;
        this.targetDistance = 1000;
        this.speed = 2;
        this.canDoubleJump = gameState.hasSkill('doubleJump');
        this.doubleJumpUsed = false;

        const charStats = gameState.getCharacterStats();
        this.balanceMultiplier = charStats ? charStats.balance : 1;

        this.createBackground();
        this.createRope();
        this.createPlayer();
        this.createUI();
        this.createObstacles();

        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        this.input.keyboard.on('keydown-ESC', () => {
            if (!this.isGameOver) {
                this.endGame(false, '玩家退出');
            }
        });
    }

    createBackground() {
        const { width, height } = this.scale;

        const skyGradient = this.add.graphics();
        skyGradient.fillGradientStyle(0x1a1a2e, 0x16213e, 0x2d1b4e, 0x1a1a2e, 1);
        skyGradient.fillRect(0, 0, width, height);

        for (let i = 0; i < 30; i++) {
            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height * 0.6),
                Phaser.Math.Between(1, 3),
                0xffffff,
                Phaser.Math.FloatBetween(0.3, 0.8)
            );
            this.tweens.add({
                targets: star,
                alpha: { from: star.alpha * 0.5, to: star.alpha },
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }

        const platformL = this.add.rectangle(80, 400, 160, 40, 0x8b4513);
        platformL.setStrokeStyle(2, 0xffd700);

        const platformR = this.add.rectangle(width - 80, 400, 160, 40, 0x8b4513);
        platformR.setStrokeStyle(2, 0xffd700);

        const poleL = this.add.rectangle(80, 550, 30, 300, 0x654321);
        const poleR = this.add.rectangle(width - 80, 550, 30, 300, 0x654321);

        const spotL = this.add.sprite(80, 100, 'spotlight');
        spotL.setOrigin(0.5, 0);
        spotL.setAngle(-45);
        spotL.setAlpha(0.3);

        const spotR = this.add.sprite(width - 80, 100, 'spotlight');
        spotR.setOrigin(0.5, 0);
        spotR.setAngle(45);
        spotR.setAlpha(0.3);
    }

    createRope() {
        const { width } = this.scale;

        this.rope = this.add.container(0, 0);

        const ropeGraphic = this.add.graphics();
        ropeGraphic.lineStyle(6, 0xd4a373, 1);
        ropeGraphic.beginPath();
        ropeGraphic.moveTo(160, 400);

        for (let i = 160; i <= width - 160; i += 10) {
            const wave = Math.sin(i * 0.02) * 3;
            ropeGraphic.lineTo(i, 400 + wave);
        }
        ropeGraphic.strokePath();

        this.rope.add(ropeGraphic);
        this.ropeY = 400;
    }

    createPlayer() {
        const charId = gameState.getCharacterId();
        this.player = this.add.sprite(200, 350, charId);
        this.player.setScale(1.2);
        this.playerStartX = 200;
        this.playerEndX = this.scale.width - 200;

        this.balanceIndicator = this.add.circle(200, 320, 8, 0x4cd137);
        this.balanceIndicator.setStrokeStyle(2, 0xffffff);
    }

    createUI() {
        const { width } = this.scale;

        this.uiContainer = this.add.container(0, 0);

        const bg = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.5);
        this.uiContainer.add(bg);

        this.levelTitle = this.add.text(width / 2, 30, '🎪 高空走索', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        this.levelTitle.setOrigin(0.5);
        this.uiContainer.add(this.levelTitle);

        const balanceBg = this.add.rectangle(width / 2, 80, 400, 25, 0x2f3542, 0.8);
        balanceBg.setStrokeStyle(2, 0x888888);
        this.uiContainer.add(balanceBg);

        this.balanceBar = this.add.rectangle(width / 2, 80, 390, 21, 0x4cd137);
        this.uiContainer.add(this.balanceBar);

        const centerLine = this.add.rectangle(width / 2, 80, 4, 25, 0xffffff);
        this.uiContainer.add(centerLine);

        this.balanceText = this.add.text(width / 2, 80, '平衡', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffffff'
        });
        this.balanceText.setOrigin(0.5);
        this.uiContainer.add(this.balanceText);

        this.scoreText = this.add.text(20, 30, '得分: 0', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff'
        });
        this.uiContainer.add(this.scoreText);

        const progressBg = this.add.rectangle(width - 150, 30, 200, 25, 0x2f3542, 0.8);
        progressBg.setStrokeStyle(2, 0x4cd137);
        this.uiContainer.add(progressBg);

        this.progressFill = this.add.rectangle(width - 150, 30, 50, 21, 0x4cd137);
        this.uiContainer.add(this.progressFill);

        this.hintText = this.add.text(width / 2, 120, '← → 调整平衡，空格跳跃', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 15, y: 8 }
        });
        this.hintText.setOrigin(0.5);
        this.uiContainer.add(this.hintText);

        if (this.canDoubleJump) {
            this.doubleJumpText = this.add.text(width - 100, 70, '🦘 二段跳可用', {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#a29bfe'
            });
            this.doubleJumpText.setOrigin(1, 0.5);
            this.uiContainer.add(this.doubleJumpText);
        }

        this.tweens.add({
            targets: this.hintText,
            alpha: { from: 1, to: 0.3 },
            duration: 1000,
            yoyo: true,
            repeat: 3,
            onComplete: () => this.hintText.destroy()
        });
    }

    createObstacles() {
        this.obstacles = this.physics.add.group();

        const obstacleCount = 5;
        for (let i = 0; i < obstacleCount; i++) {
            const x = 300 + i * 180;
            const type = i % 3;

            if (type === 0) {
                const bird = this.add.circle(x, 300, 20, 0xff6b6b);
                bird.setStrokeStyle(2, 0xffffff);
                bird.name = 'bird';
                this.obstacles.add(bird);

                this.tweens.add({
                    targets: bird,
                    y: 280,
                    duration: 1000 + i * 200,
                    yoyo: true,
                    repeat: -1
                });
            } else if (type === 1) {
                const wind = this.add.circle(x, 380, 25, 0x487eb0, 0.5);
                wind.name = 'wind';
                this.obstacles.add(wind);

                this.tweens.add({
                    targets: wind,
                    x: x + 30,
                    duration: 800 + i * 150,
                    yoyo: true,
                    repeat: -1
                });
            } else {
                const flag = this.add.sprite(x, 350, 'flag');
                flag.setScale(0.8);
                flag.name = 'flag';
            }
        }
    }

    update() {
        if (this.isGameOver) return;

        this.handleInput();
        this.updateBalance();
        this.updatePlayer();
        this.updateProgress();
        this.checkCollisions();
    }

    handleInput() {
        if (this.cursors.left.isDown) {
            this.balance -= 1.5 * this.balanceMultiplier;
        }
        if (this.cursors.right.isDown) {
            this.balance += 1.5 * this.balanceMultiplier;
        }

        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            if (this.player.y >= 345) {
                this.jump();
            } else if (this.canDoubleJump && !this.doubleJumpUsed) {
                this.jump();
                this.doubleJumpUsed = true;
                if (this.doubleJumpText) {
                    this.doubleJumpText.setColor('#888888');
                }
            }
        }
    }

    jump() {
        audioManager.playJump();
        this.tweens.add({
            targets: this.player,
            y: this.player.y - 80,
            duration: 300,
            ease: 'Quad.out',
            yoyo: true,
            onComplete: () => {
                this.doubleJumpUsed = false;
                if (this.doubleJumpText) {
                    this.doubleJumpText.setColor('#a29bfe');
                }
            }
        });
    }

    updateBalance() {
        const drift = Math.sin(this.distance * 0.01) * 0.3;
        this.balance += drift;

        this.balance = Phaser.Math.Clamp(this.balance, 0, 100);

        const { width } = this.scale;
        const barX = (this.balance / 100 - 0.5) * 390;
        this.balanceBar.x = width / 2 + barX;

        const tilt = (this.balance - 50) / 50 * 20;
        this.player.angle = tilt;
        this.balanceIndicator.x = this.player.x;

        const balanceColor = this.balance > 25 && this.balance < 75 ? 0x4cd137 :
                            (this.balance > 10 && this.balance < 90 ? 0xffd93d : 0xff6b6b);
        this.balanceBar.setFillStyle(balanceColor);
        this.balanceIndicator.setFillStyle(balanceColor);

        if (this.balance <= 5 || this.balance >= 95) {
            this.fall();
        }
    }

    updatePlayer() {
        this.distance += this.speed;
        const progress = this.distance / this.targetDistance;
        const newX = this.playerStartX + progress * (this.playerEndX - this.playerStartX);
        this.player.x = newX;
        this.balanceIndicator.x = newX;

        if (this.player.x >= this.playerEndX - 20) {
            this.win();
        }

        const wave = Math.sin(this.distance * 0.05) * 2;
        this.player.y = 350 + wave;
    }

    updateProgress() {
        const progress = Math.min(this.distance / this.targetDistance, 1);
        this.progressFill.width = 190 * progress;
        this.progressFill.x = (this.scale.width - 150) - (1 - progress) * 95;

        this.score = Math.floor(this.distance);
        this.scoreText.setText(`得分: ${this.score}`);
    }

    checkCollisions() {
        const playerBounds = this.player.getBounds();

        this.obstacles.getChildren().forEach(obstacle => {
            if (obstacle.name === 'bird' || obstacle.name === 'wind') {
                const obstacleBounds = obstacle.getBounds();
                if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, obstacleBounds)) {
                    if (obstacle.name === 'bird') {
                        this.balance -= 15;
                        obstacle.destroy();
                        audioManager.playHit();
                    } else if (obstacle.name === 'wind') {
                        this.balance += 10;
                    }
                }
            }
        });
    }

    fall() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.tweens.add({
            targets: this.player,
            y: this.scale.height + 100,
            angle: 720,
            duration: 1500,
            ease: 'Quad.in'
        });

        this.time.delayedCall(1500, () => {
            this.endGame(false, '失去平衡摔落！');
        });
    }

    win() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.score += 500;
        const stars = this.calculateStars();
        gameState.setLevelScore(this.levelId, this.score, stars);

        this.time.delayedCall(500, () => {
            this.endGame(true, `到达终点！额外奖励 +500`, stars);
        });
    }

    calculateStars() {
        if (this.score >= 1200) return 3;
        if (this.score >= 1000) return 2;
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
