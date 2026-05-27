import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class TrampolineLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'trampoline' });
    }

    create() {
        this.levelId = 4;
        this.score = 0;
        this.isGameOver = false;
        this.trampolineIndex = 0;
        this.isCharging = false;
        this.chargePower = 0;
        this.isFlying = false;
        this.trampolinesPassed = 0;
        this.totalTrampolines = 8;

        this.createBackground();
        this.createTrampolines();
        this.createPlayer();
        this.createObstacles();
        this.createUI();

        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        this.input.keyboard.on('keydown-ESC', () => {
            if (!this.isGameOver) {
                this.endGame(false, '玩家退出');
            }
        });
    }

    createBackground() {
        const { width, height } = this.scale;

        const sky = this.add.graphics();
        sky.fillGradientStyle(0x87ceeb, 0xb0e0e6, 0x98d8c8, 0xb0e0e6, 1);
        sky.fillRect(0, 0, width, height);

        for (let i = 0; i < 6; i++) {
            this.createCloud(Phaser.Math.Between(100, width - 100), 50 + i * 60);
        }

        const ground = this.add.rectangle(width / 2, height - 30, width, 60, 0x8b4513);

        const grass = this.add.rectangle(width / 2, height - 60, width, 30, 0x228b22);
    }

    createCloud(x, y) {
        const cloud = this.add.container(x, y);
        for (let i = 0; i < 4; i++) {
            const circle = this.add.circle(
                i * 25 - 35,
                Phaser.Math.Between(-10, 10),
                Phaser.Math.Between(18, 25),
                0xffffff,
                0.8
            );
            cloud.add(circle);
        }

        this.tweens.add({
            targets: cloud,
            x: x + 30,
            duration: 6000 + Phaser.Math.Between(0, 2000),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }

    createTrampolines() {
        this.trampolines = [];
        const { width, height } = this.scale;

        const positions = [
            { x: 150, y: height - 100 },
            { x: 350, y: height - 150 },
            { x: 550, y: height - 200 },
            { x: 700, y: height - 150 },
            { x: 850, y: height - 250 },
            { x: 1000, y: height - 200 },
            { x: 1100, y: height - 300 },
            { x: 1180, y: height - 250 }
        ];

        positions.forEach((pos, index) => {
            this.createTrampoline(pos.x, pos.y, index);
        });

        this.currentTrampoline = this.trampolines[0];
    }

    createTrampoline(x, y, index) {
        const trampoline = this.add.container(x, y);

        const mat = this.add.sprite(0, 0, 'trampoline');
        mat.setOrigin(0.5, 0.5);
        trampoline.add(mat);

        const number = this.add.text(0, 25, `${index + 1}`, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        number.setOrigin(0.5);
        trampoline.add(number);

        const legs = this.add.rectangle(-35, 15, 8, 25, 0x654321);
        trampoline.add(legs);
        const legs2 = this.add.rectangle(35, 15, 8, 25, 0x654321);
        trampoline.add(legs2);

        trampoline.mat = mat;
        trampoline.index = index;
        trampoline.xPos = x;
        trampoline.yPos = y;

        this.trampolines.push(trampoline);
    }

    createPlayer() {
        const startPos = this.trampolines[0];

        this.player = this.add.sprite(startPos.xPos, startPos.yPos - 40, gameState.getCharacterId());
        this.player.setScale(1.2);

        this.playerVelocityY = 0;
        this.playerVelocityX = 0;
    }

    createObstacles() {
        this.obstacles = [];
        const { height } = this.scale;

        const obstaclePositions = [
            { x: 450, y: height - 300, type: 'ring' },
            { x: 780, y: height - 350, type: 'ring' },
            { x: 1050, y: height - 400, type: 'ring' }
        ];

        obstaclePositions.forEach(pos => {
            this.createObstacle(pos.x, pos.y, pos.type);
        });
    }

    createObstacle(x, y, type) {
        const obstacle = this.add.container(x, y);

        const ring = this.add.sprite(0, 0, 'hoop');
        ring.setScale(0.8);
        obstacle.add(ring);

        const points = this.add.text(0, 0, '+50', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffd93d',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 2
        });
        points.setOrigin(0.5);
        obstacle.add(points);

        obstacle.passed = false;
        obstacle.xPos = x;
        obstacle.yPos = y;

        this.obstacles.push(obstacle);

        this.tweens.add({
            targets: obstacle,
            y: y + 30,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }

    createUI() {
        const { width } = this.scale;

        this.uiContainer = this.add.container(0, 0);

        const bg = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.5);
        this.uiContainer.add(bg);

        this.levelTitle = this.add.text(width / 2, 30, '🤸 蹦床穿越', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#a29bfe',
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

        this.progressText = this.add.text(20, 60, `蹦床: 0/${this.totalTrampolines}`, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        this.uiContainer.add(this.progressText);

        const chargeBg = this.add.rectangle(width - 120, 45, 200, 35, 0x2f3542, 0.8);
        chargeBg.setStrokeStyle(2, 0xff6b6b);
        this.uiContainer.add(chargeBg);

        this.chargeBar = this.add.rectangle(width - 120, 45, 50, 31, 0xff6b6b);
        this.uiContainer.add(this.chargeBar);

        this.chargeText = this.add.text(width - 120, 45, '蓄力', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        this.chargeText.setOrigin(0.5);
        this.uiContainer.add(this.chargeText);

        this.hintText = this.add.text(width / 2, 100, '按住空格蓄力，松开跳跃！力度越大跳得越高', {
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

    update() {
        if (this.isGameOver) return;

        if (!this.isFlying) {
            this.handleCharging();
        } else {
            this.updateFlight();
        }
    }

    handleCharging() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isCharging && !this.isFlying) {
            this.startCharging();
        }

        if (this.spaceKey.isUp && this.isCharging) {
            this.releaseJump();
        }

        if (this.isCharging) {
            this.updateCharge();
        }
    }

    startCharging() {
        this.isCharging = true;
        this.chargePower = 10;
        audioManager.playCharge();

        if (this.currentTrampoline) {
            this.tweens.add({
                targets: this.currentTrampoline.mat,
                scaleY: 0.6,
                duration: 500
            });
        }
    }

    updateCharge() {
        this.chargePower += 1;
        if (this.chargePower > 100) {
            this.chargePower = 100;
        }

        const { width } = this.scale;
        this.chargeBar.width = 190 * (this.chargePower / 100);
        this.chargeBar.x = (width - 120) - (1 - this.chargePower / 100) * 95;

        const color = this.chargePower < 40 ? 0x4cd137 :
                      this.chargePower < 70 ? 0xffd93d : 0xff6b6b;
        this.chargeBar.setFillStyle(color);

        this.player.scaleY = 1.2 - (this.chargePower / 100) * 0.4;
        this.player.scaleX = 1.2 + (this.chargePower / 100) * 0.3;
    }

    releaseJump() {
        if (!this.isCharging) return;

        this.isCharging = false;
        this.isFlying = true;

        audioManager.playJump();

        if (this.currentTrampoline) {
            this.tweens.add({
                targets: this.currentTrampoline.mat,
                scaleY: 1,
                duration: 200
            });
        }

        const jumpPower = 5 + (this.chargePower / 100) * 15;
        const forwardPower = 2 + (this.chargePower / 100) * 5;

        this.playerVelocityY = -jumpPower * 4;
        this.playerVelocityX = forwardPower;

        this.player.scaleY = 1.2;
        this.player.scaleX = 1.2;

        this.createJumpParticles();
    }

    createJumpParticles() {
        for (let i = 0; i < 8; i++) {
            const particle = this.add.circle(
                this.player.x + Phaser.Math.Between(-30, 30),
                this.player.y + 20,
                6,
                0xffffff,
                0.8
            );

            this.tweens.add({
                targets: particle,
                y: particle.y + 30,
                x: particle.x + Phaser.Math.Between(-20, 20),
                scale: 0,
                alpha: 0,
                duration: 400
            });
        }
    }

    updateFlight() {
        this.playerVelocityY += 0.3;
        this.player.y += this.playerVelocityY;
        this.player.x += this.playerVelocityX;
        this.player.angle += 3;

        this.checkObstacleCollision();
        this.checkTrampolineLanding();
        this.checkBounds();
    }

    checkObstacleCollision() {
        const playerBounds = this.player.getBounds();

        this.obstacles.forEach(obstacle => {
            if (!obstacle.passed) {
                const obstacleBounds = obstacle.getBounds();
                if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, obstacleBounds)) {
                    this.passObstacle(obstacle);
                }
            }
        });
    }

    passObstacle(obstacle) {
        obstacle.passed = true;
        this.score += 50;

        audioManager.playCollect();

        this.showScorePopup(obstacle.xPos, obstacle.yPos, '+50');

        this.tweens.add({
            targets: obstacle,
            scale: 1.5,
            alpha: 0,
            duration: 300
        });

        this.updateUI();
    }

    checkTrampolineLanding() {
        const nextIndex = this.trampolineIndex + 1;
        if (nextIndex >= this.trampolines.length) {
            if (this.player.y > this.scale.height - 100) {
                this.landOnGround();
            }
            return;
        }

        const nextTrampoline = this.trampolines[nextIndex];
        const dx = this.player.x - nextTrampoline.xPos;
        const dy = this.player.y - nextTrampoline.yPos;

        if (Math.abs(dx) < 50 && dy > -30 && dy < 20 && this.playerVelocityY > 0) {
            this.landOnTrampoline(nextTrampoline);
        }
    }

    landOnTrampoline(trampoline) {
        this.trampolineIndex++;
        this.trampolinesPassed++;
        this.currentTrampoline = trampoline;
        this.isFlying = false;

        this.player.x = trampoline.xPos;
        this.player.y = trampoline.yPos - 40;
        this.player.angle = 0;
        this.playerVelocityY = 0;
        this.playerVelocityX = 0;

        this.score += 100;

        audioManager.playJump();

        this.tweens.add({
            targets: trampoline.mat,
            scaleY: 0.7,
            duration: 150,
            yoyo: true
        });

        this.showScorePopup(trampoline.xPos, trampoline.yPos - 60, '+100');
        this.updateUI();

        if (this.trampolineIndex >= this.totalTrampolines - 1) {
            this.time.delayedCall(500, () => this.win());
        }
    }

    landOnGround() {
        this.isFlying = false;
        this.win();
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
            y: y - 40,
            alpha: 0,
            duration: 800,
            onComplete: () => popup.destroy()
        });
    }

    checkBounds() {
        const { width, height } = this.scale;

        if (this.player.y > height + 50) {
            this.fall();
        }

        if (this.player.x > width + 50 || this.player.x < -50) {
            this.fall();
        }
    }

    fall() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.time.delayedCall(500, () => {
            this.endGame(false, '摔落了！再试一次吧！');
        });
    }

    win() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.score += 300;
        const stars = this.calculateStars();
        gameState.setLevelScore(this.levelId, this.score, stars);

        this.time.delayedCall(500, () => {
            this.endGame(true, `完美跳跃！额外奖励 +300`, stars);
        });
    }

    calculateStars() {
        if (this.score >= 1200 && this.trampolinesPassed >= this.totalTrampolines) return 3;
        if (this.score >= 800) return 2;
        return 1;
    }

    updateUI() {
        this.scoreText.setText(`得分: ${this.score}`);
        this.progressText.setText(`蹦床: ${this.trampolinesPassed}/${this.totalTrampolines}`);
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
