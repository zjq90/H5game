import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class AnimalJumpLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'animalJump' });
    }

    create() {
        this.levelId = 1;
        this.score = 0;
        this.isGameOver = false;
        this.gameSpeed = 4;
        this.hoopsPassed = 0;
        this.totalHoops = 10;
        this.canFlip = false;

        const charStats = gameState.getCharacterStats();
        this.jumpMultiplier = charStats ? charStats.jump : 1;

        this.createBackground();
        this.createArena();
        this.createLion();
        this.createHoops();
        this.createUI();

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

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x2d1b4e, 0x1a1a2e, 0x16213e, 0x1a1a2e, 1);
        bg.fillRect(0, 0, width, height);

        const ring = this.add.graphics();
        ring.lineStyle(8, 0xffd93d, 1);
        ring.strokeEllipse(width / 2, height - 100, width * 0.8, 100);

        for (let i = 0; i < 20; i++) {
            const light = this.add.circle(
                (i / 20) * width * 0.8 + width * 0.1,
                height - 100,
                5,
                0xffffff,
                0.8
            );
            this.tweens.add({
                targets: light,
                alpha: { from: 0.4, to: 1 },
                duration: 500 + i * 50,
                yoyo: true,
                repeat: -1
            });
        }

        const audienceY = height - 160;
        for (let i = 0; i < 40; i++) {
            const x = Phaser.Math.Between(50, width - 50);
            const color = Phaser.Utils.Array.GetRandom([0xff6b6b, 0x4cd137, 0x487eb0, 0xffd93d]);
            const person = this.add.circle(x, audienceY, 15, color, 0.7);
            this.tweens.add({
                targets: person,
                y: audienceY - 10,
                duration: Phaser.Math.Between(800, 1500),
                yoyo: true,
                repeat: -1
            });
        }
    }

    createArena() {
        const { width, height } = this.scale;

        this.groundY = height - 120;
        const ground = this.add.rectangle(width / 2, this.groundY + 30, width, 60, 0x8b4513);
        ground.setStrokeStyle(4, 0xffd93d);

        this.platformStart = 100;
        this.platformEnd = width - 100;
    }

    createLion() {
        const charId = gameState.getCharacterId();
        this.lion = this.add.sprite(200, this.groundY, 'lion');
        this.lion.setScale(1.5);
        this.lionY = this.groundY;

        this.isJumping = false;
        this.jumpVelocity = 0;
        this.gravity = 0.8;

        this.trainer = this.add.sprite(150, this.groundY - 10, charId);
        this.trainer.setScale(1);
    }

    createHoops() {
        this.hoops = [];
        this.hoopIndex = 0;

        for (let i = 0; i < this.totalHoops; i++) {
            this.createHoop(800 + i * 350, i);
        }
    }

    createHoop(x, index) {
        const hoop = this.add.container(x, this.groundY - 100);

        const hoopSprite = this.add.sprite(0, 0, 'hoop');
        hoopSprite.setScale(1.2);
        hoop.add(hoopSprite);

        const fireCount = 8;
        for (let i = 0; i < fireCount; i++) {
            const angle = (i / fireCount) * Math.PI * 2;
            const fx = Math.cos(angle) * 55;
            const fy = Math.sin(angle) * 55;
            const fire = this.add.circle(fx, fy, 8, 0xff6b6b);
            fire.setStrokeStyle(2, 0xffd93d);
            hoop.add(fire);

            this.tweens.add({
                targets: fire,
                scale: { from: 0.8, to: 1.2 },
                duration: 200 + i * 50,
                yoyo: true,
                repeat: -1
            });
        }

        const type = index % 3;
        let difficulty = '⭐';
        if (type === 1) difficulty = '⭐⭐';
        if (type === 2) difficulty = '⭐⭐⭐';

        const diffText = this.add.text(0, 70, difficulty, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        diffText.setOrigin(0.5);
        hoop.add(diffText);

        hoop.passed = false;
        hoop.xPos = x;
        hoop.type = type;

        this.hoops.push(hoop);
    }

    createUI() {
        const { width } = this.scale;

        this.uiContainer = this.add.container(0, 0);

        const bg = this.add.rectangle(width / 2, 30, width, 60, 0x000000, 0.5);
        this.uiContainer.add(bg);

        this.levelTitle = this.add.text(width / 2, 30, '🦁 驯兽跳圈', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffa502',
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

        this.hoopText = this.add.text(20, 60, `火圈: 0/${this.totalHoops}`, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        this.uiContainer.add(this.hoopText);

        const comboBg = this.add.rectangle(width - 100, 30, 180, 35, 0x2f3542, 0.8);
        comboBg.setStrokeStyle(2, 0xff6b6b);
        this.uiContainer.add(comboBg);

        this.comboText = this.add.text(width - 100, 30, '连击: 0', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ff6b6b',
            fontStyle: 'bold'
        });
        this.comboText.setOrigin(0.5);
        this.uiContainer.add(this.comboText);

        this.combo = 0;

        this.hintText = this.add.text(width / 2, 100, '按 空格键 跳跃！把握时机穿过火圈', {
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

        this.handleInput();
        this.updateJump();
        this.updateHoops();
        this.checkCollisions();
        this.updateLionAnimation();
    }

    handleInput() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isJumping) {
            this.jump();
        }
    }

    jump() {
        if (this.isJumping) return;

        audioManager.playJump();
        this.isJumping = true;
        this.jumpVelocity = -18 * this.jumpMultiplier;
        this.canFlip = true;
    }

    updateJump() {
        if (this.isJumping) {
            this.jumpVelocity += this.gravity;
            this.lion.y += this.jumpVelocity;

            if (this.canFlip && this.jumpVelocity > 0) {
                this.tweens.add({
                    targets: this.lion,
                    angle: 360,
                    duration: 400,
                    onComplete: () => {
                        this.lion.angle = 0;
                    }
                });
                this.canFlip = false;
            }

            if (this.lion.y >= this.lionY) {
                this.lion.y = this.lionY;
                this.isJumping = false;
                this.jumpVelocity = 0;
                this.lion.angle = 0;
            }
        }
    }

    updateHoops() {
        this.hoops.forEach(hoop => {
            hoop.x -= this.gameSpeed;
            hoop.xPos = hoop.x;
        });

        this.hoops = this.hoops.filter(hoop => hoop.x > -100);

        if (this.hoopsPassed >= this.totalHoops && this.hoops.length === 0) {
            this.win();
        }
    }

    checkCollisions() {
        const lionBounds = this.lion.getBounds();

        this.hoops.forEach(hoop => {
            if (!hoop.passed) {
                const hoopX = hoop.xPos;
                const lionX = this.lion.x;

                if (lionX > hoopX - 30 && lionX < hoopX + 30) {
                    if (this.isJumping && this.lion.y < this.groundY - 60) {
                        this.successHoop(hoop);
                    } else if (lionX > hoopX - 10) {
                        this.hitHoop(hoop);
                    }
                }
            }
        });
    }

    successHoop(hoop) {
        hoop.passed = true;
        this.hoopsPassed++;
        this.combo++;

        const baseScore = 100;
        const comboBonus = Math.min(this.combo * 20, 100);
        const points = baseScore + comboBonus;
        this.score += points;

        this.updateUI();
        audioManager.playCollect();

        this.showScorePopup(hoop.xPos, hoop.y - 50, `+${points}`);

        if (gameState.selectedCharacter === 'trainer' && this.combo >= 3) {
            this.triggerLionSpecial();
        }

        hoop.each(child => {
            if (child.type === 'Circle') {
                this.tweens.add({
                    targets: child,
                    scale: 2,
                    alpha: 0,
                    duration: 300
                });
            }
        });

        this.tweens.add({
            targets: hoop,
            scale: 1.5,
            alpha: 0,
            duration: 300,
            onComplete: () => hoop.destroy()
        });
    }

    hitHoop(hoop) {
        hoop.passed = true;
        this.combo = 0;
        this.updateUI();

        audioManager.playHit();
        this.showScorePopup(hoop.xPos, hoop.y - 50, '失误！', '#ff6b6b');

        this.cameras.main.shake(200, 0.01);

        this.tweens.add({
            targets: hoop,
            scale: 0.5,
            alpha: 0,
            duration: 300,
            onComplete: () => hoop.destroy()
        });
    }

    triggerLionSpecial() {
        this.tweens.add({
            targets: this.lion,
            scale: 1.8,
            duration: 200,
            yoyo: true
        });

        const particles = [];
        for (let i = 0; i < 10; i++) {
            const particle = this.add.circle(
                this.lion.x + Phaser.Math.Between(-50, 50),
                this.lion.y + Phaser.Math.Between(-50, 50),
                5,
                0xffd93d
            );
            particles.push(particle);
            this.tweens.add({
                targets: particle,
                scale: 0,
                alpha: 0,
                duration: 500
            });
        }

        this.showScorePopup(this.lion.x, this.lion.y - 80, '🦁 后空翻！', '#ffa502');
    }

    updateLionAnimation() {
        const breathe = Math.sin(this.time.now * 0.01) * 2;
        this.lion.scaleX = 1.5 + breathe * 0.02;
        this.lion.scaleY = 1.5 - breathe * 0.02;

        const trainerBounce = Math.sin(this.time.now * 0.008) * 3;
        this.trainer.y = this.groundY - 10 + trainerBounce;
    }

    showScorePopup(x, y, text, color = '#4cd137') {
        const popup = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        });
        popup.setOrigin(0.5);

        this.tweens.add({
            targets: popup,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            onComplete: () => popup.destroy()
        });
    }

    updateUI() {
        this.scoreText.setText(`得分: ${this.score}`);
        this.hoopText.setText(`火圈: ${this.hoopsPassed}/${this.totalHoops}`);
        this.comboText.setText(`连击: ${this.combo}`);

        if (this.combo >= 5) {
            this.comboText.setColor('#ffd93d');
        } else if (this.combo >= 3) {
            this.comboText.setColor('#4cd137');
        } else {
            this.comboText.setColor('#ff6b6b');
        }
    }

    win() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.score += 300;
        const stars = this.calculateStars();
        gameState.setLevelScore(this.levelId, this.score, stars);

        this.time.delayedCall(500, () => {
            this.endGame(true, `完美表演！额外奖励 +300`, stars);
        });
    }

    calculateStars() {
        const passRate = this.hoopsPassed / this.totalHoops;
        if (passRate >= 0.9 && this.combo >= 5) return 3;
        if (passRate >= 0.7) return 2;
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
