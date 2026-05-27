import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'gameOver' });
    }

    init(data) {
        this.levelId = data.levelId || 0;
        this.score = data.score || 0;
        this.stars = data.stars || 0;
        this.isWin = data.isWin || false;
        this.message = data.message || '';
    }

    create() {
        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);

        if (this.isWin) {
            audioManager.playSuccess();
            this.createWinScreen(width, height);
        } else {
            audioManager.playFailure();
            this.createLoseScreen(width, height);
        }

        this.input.keyboard.on('keydown-SPACE', () => {
            audioManager.playClick();
            this.retry();
        });

        this.input.keyboard.on('keydown-ESC', () => {
            audioManager.playClick();
            this.backToLevelSelect();
        });
    }

    createWinScreen(width, height) {
        const title = this.add.text(width / 2, height / 2 - 180, '🎉 表演成功！', {
            fontFamily: 'Arial',
            fontSize: '56px',
            color: '#4cd137',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        this.tweens.add({
            targets: title,
            scale: 1.1,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });

        this.createConfetti();

        const starsText = this.add.text(width / 2, height / 2 - 80,
            '⭐'.repeat(this.stars) + '☆'.repeat(3 - this.stars), {
                fontSize: '48px'
            });
        starsText.setOrigin(0.5);

        this.tweens.add({
            targets: starsText,
            scale: { from: 0.5, to: 1.2 },
            duration: 500,
            ease: 'Back.out'
        });

        const scoreText = this.add.text(width / 2, height / 2, `得分: ${this.score}`, {
            fontFamily: 'Arial',
            fontSize: '36px',
            color: '#ffd700'
        });
        scoreText.setOrigin(0.5);

        if (this.message) {
            this.add.text(width / 2, height / 2 + 50, this.message, {
                fontFamily: 'Arial',
                fontSize: '24px',
                color: '#ffffff'
            }).setOrigin(0.5);
        }

        this.createButtons(width, height);
    }

    createLoseScreen(width, height) {
        const title = this.add.text(width / 2, height / 2 - 120, '😅 表演失败', {
            fontFamily: 'Arial',
            fontSize: '56px',
            color: '#ff6b6b',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        const subtitle = this.add.text(width / 2, height / 2 - 50, '别灰心，再试一次！', {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffffff'
        });
        subtitle.setOrigin(0.5);

        if (this.message) {
            this.add.text(width / 2, height / 2 + 20, this.message, {
                fontFamily: 'Arial',
                fontSize: '20px',
                color: '#cccccc'
            }).setOrigin(0.5);
        }

        this.createButtons(width, height);
    }

    createConfetti() {
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0, 0xa29bfe, 0xfd79a8];

        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, this.scale.width);
            const y = Phaser.Math.Between(-100, -50);
            const size = Phaser.Math.Between(8, 16);
            const color = Phaser.Utils.Array.GetRandom(colors);

            const confetti = this.add.rectangle(x, y, size, size, color);
            confetti.angle = Phaser.Math.Between(0, 360);

            this.tweens.add({
                targets: confetti,
                y: this.scale.height + 50,
                angle: confetti.angle + Phaser.Math.Between(180, 720),
                duration: Phaser.Math.Between(2000, 4000),
                ease: 'Cubic.easeIn',
                delay: Phaser.Math.Between(0, 1000),
                repeat: -1
            });
        }
    }

    createButtons(width, height) {
        const btnWidth = 200;
        const btnHeight = 60;
        const startY = height / 2 + 120;

        const retryBtn = this.createButton(
            width / 2 - 130, startY, btnWidth, btnHeight,
            '🔄 再试一次', '#4cd137',
            () => { audioManager.playClick(); this.retry(); }
        );

        const selectBtn = this.createButton(
            width / 2 + 130, startY, btnWidth, btnHeight,
            '📋 选择关卡', '#487eb0',
            () => { audioManager.playClick(); this.backToLevelSelect(); }
        );

        const menuBtn = this.createButton(
            width / 2, startY + 80, btnWidth, btnHeight,
            '🏠 主菜单', '#a29bfe',
            () => { audioManager.playClick(); this.backToMenu(); }
        );
    }

    createButton(x, y, width, height, text, color, callback) {
        const bg = this.add.rectangle(x, y, width, height, 0x2f3542);
        bg.setStrokeStyle(3, this.hexToColor(color));
        bg.setInteractive({ useHandCursor: true });

        const label = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '22px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        label.setOrigin(0.5);

        bg.on('pointerover', () => {
            bg.setFillStyle(0x3d4754);
            this.tweens.add({ targets: label, scale: 1.1, duration: 150 });
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(0x2f3542);
            this.tweens.add({ targets: label, scale: 1, duration: 150 });
        });

        bg.on('pointerdown', callback);

        return { bg, label };
    }

    retry() {
        const levelKeys = [
            'tightrope',
            'animalJump',
            'cannon',
            'juggling',
            'trampoline',
            'wheelEscape'
        ];
        audioManager.playLevelMusic(this.levelId);
        this.scene.start(levelKeys[this.levelId]);
    }

    backToLevelSelect() {
        audioManager.playMenuMusic();
        this.scene.start('levelSelect');
    }

    backToMenu() {
        audioManager.playMenuMusic();
        this.scene.start('menu');
    }

    hexToColor(hex) {
        return parseInt(hex.replace('#', ''), 16);
    }
}
