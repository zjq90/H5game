import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class CannonLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'cannon' });
    }

    create() {
        this.levelId = 2;
        this.score = 0;
        this.isGameOver = false;
        this.cannonAngle = -45;
        this.cannonPower = 50;
        this.isCharging = false;
        this.isFlying = false;
        this.shotsFired = 0;
        this.targetsHit = 0;
        this.maxShots = 5;

        this.createBackground();
        this.createCannon();
        this.createTargets();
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

        const sky = this.add.graphics();
        sky.fillGradientStyle(0x87ceeb, 0x4a90d9, 0x2d5016, 0x4a90d9, 1);
        sky.fillRect(0, 0, width, height);

        for (let i = 0; i < 5; i++) {
            this.createCloud(100 + i * 250, 80 + i * 40);
        }

        const ground = this.add.rectangle(width / 2, height - 50, width, 100, 0x228b22);
        ground.setStrokeStyle(4, 0x1a6b1a);

        this.createCircusTent();
    }

    createCloud(x, y) {
        const cloud = this.add.container(x, y);
        for (let i = 0; i < 4; i++) {
            const circle = this.add.circle(
                i * 25 - 35,
                Phaser.Math.Between(-10, 10),
                Phaser.Math.Between(20, 30),
                0xffffff,
                0.9
            );
            cloud.add(circle);
        }

        this.tweens.add({
            targets: cloud,
            x: x + 50,
            duration: 5000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }

    createCircusTent() {
        const { width } = this.scale;
        const tentX = width - 200;
        const tentY = 400;

        const tent = this.add.graphics();
        tent.fillStyle(0xff6b6b, 1);
        tent.fillTriangle(tentX - 100, tentY, tentX, tentY - 120, tentX + 100, tentY);

        for (let i = 0; i < 5; i++) {
            tent.fillStyle(i % 2 === 0 ? 0xff6b6b : 0xffffff, 1);
            tent.beginPath();
            tent.moveTo(tentX - 100 + i * 40, tentY);
            tent.lineTo(tentX - 100 + (i + 1) * 40, tentY);
            tent.lineTo(tentX, tentY - 120);
            tent.closePath();
            tent.fillPath();
        }
    }

    createCannon() {
        const { height } = this.scale;

        this.cannonX = 150;
        this.cannonY = height - 120;

        this.cannonBase = this.add.rectangle(this.cannonX, this.cannonY + 30, 100, 50, 0x2f3542);
        this.cannonBase.setStrokeStyle(3, 0x576574);

        this.cannonTube = this.add.container(this.cannonX, this.cannonY);

        const tube = this.add.rectangle(50, 0, 100, 40, 0x6c5ce7);
        tube.setStrokeStyle(3, 0xa29bfe);
        tube.setOrigin(0, 0.5);
        this.cannonTube.add(tube);

        const muzzle = this.add.circle(100, 0, 25, 0x2f3542);
        muzzle.setStrokeStyle(4, 0xffd93d);
        this.cannonTube.add(muzzle);

        this.cannonTube.angle = this.cannonAngle;

        this.player = this.add.sprite(50, -10, gameState.getCharacterId());
        this.player.setScale(0.8);
        this.player.setVisible(true);
        this.cannonTube.add(this.player);
    }

    createTargets() {
        this.targets = [];
        const { width, height } = this.scale;

        const targetConfigs = [
            { x: 600, y: 400, size: 1, points: 100 },
            { x: 800, y: 300, size: 0.8, points: 150 },
            { x: 1000, y: 350, size: 0.7, points: 200 },
            { x: 900, y: 200, size: 0.6, points: 300 },
            { x: 1100, y: 250, size: 0.5, points: 500 }
        ];

        targetConfigs.forEach((config, index) => {
            this.createTarget(config.x, config.y, config.size, config.points, index);
        });
    }

    createTarget(x, y, size, points, index) {
        const target = this.add.container(x, y);
        target.setScale(size);

        const sprite = this.add.sprite(0, 0, 'target');
        target.add(sprite);

        const pointText = this.add.text(0, 0, points, {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        });
        pointText.setOrigin(0.5);
        target.add(pointText);

        target.hit = false;
        target.points = points;
        target.index = index;

        this.targets.push(target);

        this.tweens.add({
            targets: target,
            y: y + 20,
            duration: 1500 + index * 300,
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

        this.levelTitle = this.add.text(width / 2, 30, '💥 炮打飞人', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#4cd137',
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

        this.shotText = this.add.text(20, 60, `炮弹: 0/${this.maxShots}`, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffd93d'
        });
        this.uiContainer.add(this.shotText);

        const angleBg = this.add.rectangle(width - 150, 30, 180, 30, 0x2f3542, 0.8);
        angleBg.setStrokeStyle(2, 0xff6b6b);
        this.uiContainer.add(angleBg);

        this.angleText = this.add.text(width - 150, 30, `角度: ${this.cannonAngle}°`, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffffff'
        });
        this.angleText.setOrigin(0.5);
        this.uiContainer.add(this.angleText);

        const powerBg = this.add.rectangle(width - 150, 70, 180, 25, 0x2f3542, 0.8);
        powerBg.setStrokeStyle(2, 0xffd93d);
        this.uiContainer.add(powerBg);

        this.powerBar = this.add.rectangle(width - 150, 70, 50, 21, 0xffd93d);
        this.uiContainer.add(this.powerBar);

        this.powerText = this.add.text(width - 150, 70, '力度', {
            fontFamily: 'Arial',
            fontSize: '12px',
            color: '#000000'
        });
        this.powerText.setOrigin(0.5);
        this.uiContainer.add(this.powerText);

        this.hintText = this.add.text(width / 2, 120, '↑↓ 调整角度，空格蓄力发射！', {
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
            this.handleInput();
            this.updateCannon();
        } else {
            this.updateFlight();
        }
    }

    handleInput() {
        if (this.cursors.up.isDown && this.cannonAngle > -80) {
            this.cannonAngle -= 1;
        }
        if (this.cursors.down.isDown && this.cannonAngle < 0) {
            this.cannonAngle += 1;
        }

        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isCharging && this.shotsFired < this.maxShots) {
            this.startCharging();
        }

        if (this.spaceKey.isUp && this.isCharging) {
            this.fire();
        }

        if (this.isCharging) {
            this.updateCharge();
        }
    }

    startCharging() {
        this.isCharging = true;
        this.cannonPower = 20;
        audioManager.playCharge();
    }

    updateCharge() {
        this.cannonPower += 0.5;
        if (this.cannonPower > 100) {
            this.cannonPower = 100;
        }

        const { width } = this.scale;
        this.powerBar.width = 170 * (this.cannonPower / 100);
        this.powerBar.x = (width - 150) - (1 - this.cannonPower / 100) * 85;

        const color = this.cannonPower < 50 ? 0xffd93d :
                      this.cannonPower < 80 ? 0x4cd137 : 0xff6b6b;
        this.powerBar.setFillStyle(color);
    }

    updateCannon() {
        this.cannonTube.angle = this.cannonAngle;
        this.angleText.setText(`角度: ${this.cannonAngle}°`);
    }

    fire() {
        if (this.isFlying) return;

        this.isCharging = false;
        this.isFlying = true;
        this.shotsFired++;

        audioManager.playJump();

        this.player.setVisible(false);

        this.projectile = this.add.sprite(this.cannonX, this.cannonY, gameState.getCharacterId());
        this.projectile.setScale(0.8);

        const angleRad = Phaser.Math.DegToRad(this.cannonAngle);
        const power = this.cannonPower * 0.25;
        this.velocityX = Math.cos(angleRad) * power;
        this.velocityY = Math.sin(angleRad) * power;

        this.createMuzzleFlash();
        this.updateUI();
    }

    createMuzzleFlash() {
        const flash = this.add.circle(
            this.cannonX + Math.cos(Phaser.Math.DegToRad(this.cannonAngle)) * 100,
            this.cannonY + Math.sin(Phaser.Math.DegToRad(this.cannonAngle)) * 100,
            40,
            0xffd93d,
            0.8
        );

        this.tweens.add({
            targets: flash,
            scale: 2,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy()
        });
    }

    updateFlight() {
        this.velocityY += 0.5;
        this.projectile.x += this.velocityX;
        this.projectile.y += this.velocityY;
        this.projectile.angle += 10;

        this.checkTargetCollision();
        this.checkBounds();
    }

    checkTargetCollision() {
        const projBounds = this.projectile.getBounds();

        this.targets.forEach(target => {
            if (!target.hit) {
                const targetBounds = target.getBounds();
                if (Phaser.Geom.Intersects.RectangleToRectangle(projBounds, targetBounds)) {
                    this.hitTarget(target);
                }
            }
        });
    }

    hitTarget(target) {
        target.hit = true;
        this.targetsHit++;
        this.score += target.points;

        audioManager.playCollect();

        this.createExplosion(target.x, target.y);
        this.showScorePopup(target.x, target.y - 30, `+${target.points}`);

        this.tweens.add({
            targets: target,
            scale: 0,
            alpha: 0,
            duration: 300
        });

        this.updateUI();
    }

    createExplosion(x, y) {
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0];
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const particle = this.add.circle(x, y, 8, colors[i % colors.length]);

            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * 50,
                y: y + Math.sin(angle) * 50,
                scale: 0,
                alpha: 0,
                duration: 500
            });
        }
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

    checkBounds() {
        const { width, height } = this.scale;

        if (this.projectile.y > height + 50 || this.projectile.x > width + 50) {
            this.projectile.destroy();
            this.resetCannon();
        }
    }

    resetCannon() {
        this.isFlying = false;

        this.player.setVisible(true);

        if (this.shotsFired >= this.maxShots) {
            this.time.delayedCall(500, () => this.endGame(true));
        }
    }

    updateUI() {
        this.scoreText.setText(`得分: ${this.score}`);
        this.shotText.setText(`炮弹: ${this.shotsFired}/${this.maxShots}`);
    }

    calculateStars() {
        const hitRate = this.targetsHit / this.targets.length;
        if (hitRate >= 0.8 && this.score >= 1000) return 3;
        if (hitRate >= 0.5) return 2;
        return 1;
    }

    endGame(isWin, message = '') {
        if (this.isGameOver) return;
        this.isGameOver = true;

        const stars = this.calculateStars();
        if (isWin) {
            gameState.setLevelScore(this.levelId, this.score, stars);
        }

        this.scene.start('gameOver', {
            levelId: this.levelId,
            score: this.score,
            stars: stars,
            isWin: isWin,
            message: message || `命中 ${this.targetsHit}/${this.targets.length} 个目标！`
        });
    }
}
