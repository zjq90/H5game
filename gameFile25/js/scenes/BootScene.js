import { audioManager } from '../audio/AudioManager.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'boot' });
    }

    create() {
        this.generateTextures();
        this.createAnimations();

        audioManager.init();
        audioManager.resume();

        this.time.delayedCall(500, () => {
            this.scene.start('menu');
        });
    }

    generateTextures() {
        this.generateClownTexture();
        this.generateTrainerTexture();
        this.generateMagicianTexture();
        this.generateLionTexture();
        this.generateBallTexture();
        this.generateCannonballTexture();
        this.generateTrampolineTexture();
        this.generateRopeTexture();
        this.generateHoopTexture();
        this.generateWheelTexture();
        this.generateTargetTexture();
        this.generateFlagTexture();
        this.generateSpotlightTexture();
    }

    generateClownTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xff6b6b, 1);
        g.fillCircle(50, 50, 40);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(38, 42, 8);
        g.fillCircle(62, 42, 8);
        g.fillStyle(0x000000, 1);
        g.fillCircle(38, 42, 4);
        g.fillCircle(62, 42, 4);
        g.fillStyle(0xff4757, 1);
        g.fillEllipse(50, 65, 20, 8);
        g.fillStyle(0xffd93d, 1);
        g.fillTriangle(50, 0, 30, 30, 70, 30);
        g.generateTexture('clown', 100, 100);
        g.destroy();
    }

    generateTrainerTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xffa502, 1);
        g.fillCircle(50, 50, 38);
        g.fillStyle(0x2f3542, 1);
        g.fillRect(35, 20, 30, 10);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(38, 48, 7);
        g.fillCircle(62, 48, 7);
        g.fillStyle(0x000000, 1);
        g.fillCircle(38, 48, 3);
        g.fillCircle(62, 48, 3);
        g.fillStyle(0xc0392b, 1);
        g.fillEllipse(50, 62, 18, 6);
        g.generateTexture('trainer', 100, 100);
        g.destroy();
    }

    generateMagicianTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xa29bfe, 1);
        g.fillCircle(50, 55, 35);
        g.fillStyle(0x6c5ce7, 1);
        g.fillTriangle(50, 0, 25, 45, 75, 45);
        g.fillStyle(0xffd93d, 1);
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI / 5) - Math.PI / 2;
            const r = i % 2 === 0 ? 10 : 4;
            pts.push(new Phaser.Geom.Point(50 + Math.cos(a) * r, 25 + Math.sin(a) * r));
        }
        g.fillPoints(pts, true);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(40, 55, 6);
        g.fillCircle(60, 55, 6);
        g.fillStyle(0x000000, 1);
        g.fillCircle(40, 55, 3);
        g.fillCircle(60, 55, 3);
        g.fillStyle(0xe056fd, 1);
        g.fillEllipse(50, 70, 14, 5);
        g.generateTexture('magician', 100, 100);
        g.destroy();
    }

    generateLionTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xd35400, 1);
        g.fillCircle(50, 55, 42);
        g.fillStyle(0xf39c12, 1);
        g.fillCircle(50, 55, 30);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(38, 48, 10);
        g.fillCircle(62, 48, 10);
        g.fillStyle(0x000000, 1);
        g.fillCircle(38, 48, 5);
        g.fillCircle(62, 48, 5);
        g.fillStyle(0x000000, 1);
        g.fillTriangle(40, 70, 50, 75, 60, 70);
        g.fillStyle(0xffffff, 1);
        g.fillRect(45, 75, 4, 6);
        g.fillRect(51, 75, 4, 6);
        g.generateTexture('lion', 100, 100);
        g.destroy();
    }

    generateBallTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xff6b6b, 1);
        g.fillCircle(20, 20, 18);
        g.fillStyle(0xffffff, 0.3);
        g.fillCircle(15, 15, 6);
        g.generateTexture('ball_red', 40, 40);
        g.clear();
        g.fillStyle(0xffd93d, 1);
        g.fillCircle(20, 20, 18);
        g.fillStyle(0xffffff, 0.3);
        g.fillCircle(15, 15, 6);
        g.generateTexture('ball_yellow', 40, 40);
        g.clear();
        g.fillStyle(0x4cd137, 1);
        g.fillCircle(20, 20, 18);
        g.fillStyle(0xffffff, 0.3);
        g.fillCircle(15, 15, 6);
        g.generateTexture('ball_green', 40, 40);
        g.clear();
        g.fillStyle(0x487eb0, 1);
        g.fillCircle(20, 20, 18);
        g.fillStyle(0xffffff, 0.3);
        g.fillCircle(15, 15, 6);
        g.generateTexture('ball_blue', 40, 40);
        g.destroy();
    }

    generateCannonballTexture() {
        const g = this.add.graphics();
        g.fillStyle(0x2f3542, 1);
        g.fillCircle(25, 25, 22);
        g.fillStyle(0x576574, 0.5);
        g.fillCircle(18, 18, 8);
        g.generateTexture('cannonball', 50, 50);
        g.destroy();
    }

    generateTrampolineTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xe74c3c, 1);
        g.fillRect(10, 0, 80, 15);
        g.fillStyle(0xc0392b, 1);
        g.fillRect(15, 15, 10, 20);
        g.fillRect(75, 15, 10, 20);
        g.fillStyle(0xffffff, 1);
        for (let i = 0; i < 5; i++) {
            g.fillRect(20 + i * 15, 3, 10, 8);
        }
        g.generateTexture('trampoline', 100, 40);
        g.destroy();
    }

    generateRopeTexture() {
        const g = this.add.graphics();
        g.lineStyle(4, 0xd4a373, 1);
        g.beginPath();
        g.moveTo(0, 20);
        for (let i = 0; i <= 500; i += 10) {
            g.lineTo(i, 20 + Math.sin(i * 0.1) * 2);
        }
        g.strokePath();
        g.generateTexture('rope', 500, 40);
        g.destroy();
    }

    generateHoopTexture() {
        const g = this.add.graphics();
        g.lineStyle(6, 0xff6b6b, 1);
        g.strokeCircle(50, 50, 40);
        g.lineStyle(4, 0xffd93d, 1);
        g.strokeCircle(50, 50, 35);
        g.lineStyle(3, 0x4cd137, 1);
        g.strokeCircle(50, 50, 30);
        g.generateTexture('hoop', 100, 100);
        g.destroy();
    }

    generateWheelTexture() {
        const g = this.add.graphics();
        g.fillStyle(0x6c5ce7, 1);
        g.fillCircle(60, 60, 55);
        g.fillStyle(0xa29bfe, 1);
        g.fillCircle(60, 60, 45);
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0];
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = 60 + Math.cos(angle) * 35;
            const y = 60 + Math.sin(angle) * 35;
            g.fillStyle(colors[i % 4], 1);
            g.fillCircle(x, y, 10);
        }
        g.fillStyle(0x2f3542, 1);
        g.fillCircle(60, 60, 15);
        g.generateTexture('wheel', 120, 120);
        g.destroy();
    }

    generateTargetTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xff6b6b, 1);
        g.fillCircle(40, 40, 38);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(40, 40, 30);
        g.fillStyle(0xff6b6b, 1);
        g.fillCircle(40, 40, 22);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(40, 40, 14);
        g.fillStyle(0xff6b6b, 1);
        g.fillCircle(40, 40, 6);
        g.generateTexture('target', 80, 80);
        g.destroy();
    }

    generateFlagTexture() {
        const g = this.add.graphics();
        g.fillStyle(0x8b4513, 1);
        g.fillRect(2, 0, 4, 60);
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0, 0xa29bfe];
        for (let i = 0; i < colors.length; i++) {
            g.fillStyle(colors[i], 1);
            g.fillTriangle(6, 5 + i * 10, 30, 10 + i * 10, 6, 15 + i * 10);
        }
        g.generateTexture('flag', 35, 60);
        g.destroy();
    }

    generateSpotlightTexture() {
        const g = this.add.graphics();
        g.fillStyle(0xffffc8, 0.6);
        g.fillTriangle(100, 0, 0, 200, 200, 200);
        g.fillStyle(0xffffc8, 0.2);
        g.fillTriangle(100, 0, 30, 200, 170, 200);
        g.generateTexture('spotlight', 200, 200);
        g.destroy();
    }

    createAnimations() {
        const frames = [];
        for (let i = 0; i < 12; i++) {
            frames.push({ key: 'clown', frame: 0 });
        }

        this.anims.create({
            key: 'clown_fall',
            frames: this.anims.generateFrameNumbers('clown', { start: 0, end: 0 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: 'lion_flip',
            frames: this.anims.generateFrameNumbers('lion', { start: 0, end: 0 }),
            frameRate: 8,
            repeat: 0
        });
    }
}
