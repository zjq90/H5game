import { audioManager } from '../audio/AudioManager.js';
import { gameState } from '../GameState.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'menu' });
    }

    create() {
        gameState.currentScene = 'menu';
        audioManager.resume();
        audioManager.playMenuMusic();

        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        this.createCircusTent();
        this.createFlags();
        this.createSpotlights();
        this.createTitle();
        this.createButtons();
        this.createPlayerInfo();

        this.tweens.add({
            targets: this.titleText,
            scale: 1.05,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });

        this.animateFlags();
        this.animateSpotlights();
    }

    createCircusTent() {
        const { width, height } = this.scale;

        const tent = this.add.graphics();
        tent.fillStyle(0xff6b6b, 1);
        tent.fillTriangle(100, 350, width / 2, 50, width - 100, 350);
        tent.fillStyle(0xffffff, 1);
        tent.fillTriangle(100, 350, width / 2, 50, width - 100, 350);
        tent.clear();

        const stripes = this.add.graphics();
        for (let i = 0; i < 10; i++) {
            const x = 100 + i * ((width - 200) / 10);
            const color = i % 2 === 0 ? 0xff6b6b : 0xffffff;
            stripes.fillStyle(color, 0.9);
            stripes.beginPath();
            stripes.moveTo(x, 350);
            stripes.lineTo(x + (width - 200) / 10, 350);
            stripes.lineTo(width / 2, 50);
            stripes.closePath();
            stripes.fillPath();
        }

        const tentBorder = this.add.graphics();
        tentBorder.lineStyle(3, 0xffd93d, 1);
        tentBorder.strokeTriangle(100, 350, width / 2, 50, width - 100, 350);
    }

    createFlags() {
        this.flags = [];
        const colors = [0xff6b6b, 0xffd93d, 0x4cd137, 0x487eb0, 0xa29bfe, 0xfd79a8];

        for (let i = 0; i < 8; i++) {
            const flag = this.add.container(150 + i * 140, 80);
            const pole = this.add.rectangle(0, 30, 4, 60, 0x8b4513);
            flag.add(pole);

            const flagGraphics = this.add.graphics();
            flagGraphics.fillStyle(colors[i % colors.length], 1);
            flagGraphics.fillTriangle(4, 0, 40, 15, 4, 30);
            flag.add(flagGraphics);

            this.flags.push(flag);
        }
    }

    animateFlags() {
        this.flags.forEach((flag, i) => {
            this.tweens.add({
                targets: flag,
                angle: { from: -5, to: 5 },
                duration: 2000 + i * 200,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.inOut',
                delay: i * 100
            });
        });
    }

    createSpotlights() {
        this.spotlights = [];
        const positions = [
            { x: 200, y: 100, angle: -30 },
            { x: 640, y: 50, angle: 0 },
            { x: 1080, y: 100, angle: 30 }
        ];

        positions.forEach((pos, i) => {
            const spot = this.add.sprite(pos.x, pos.y, 'spotlight');
            spot.setOrigin(0.5, 0);
            spot.setAngle(pos.angle);
            spot.setAlpha(0.3);
            spot.setBlendMode(Phaser.BlendModes.ADD);
            this.spotlights.push(spot);
        });
    }

    animateSpotlights() {
        this.spotlights.forEach((spot, i) => {
            this.tweens.add({
                targets: spot,
                angle: { from: spot.angle - 15, to: spot.angle + 15 },
                duration: 3000 + i * 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.inOut'
            });

            this.tweens.add({
                targets: spot,
                alpha: { from: 0.2, to: 0.4 },
                duration: 1500 + i * 300,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.inOut'
            });
        });
    }

    createTitle() {
        const { width } = this.scale;

        this.titleText = this.add.text(width / 2, 200, '🎪 马戏团大冒险', {
            fontFamily: 'Arial',
            fontSize: '72px',
            fontStyle: 'bold',
            color: '#ffd700',
            stroke: '#ff6b6b',
            strokeThickness: 6,
            shadow: {
                offsetX: 5,
                offsetY: 5,
                color: '#000',
                blur: 10,
                fill: true
            }
        });
        this.titleText.setOrigin(0.5);

        const subtitle = this.add.text(width / 2, 280, 'CIRCUS ADVENTURE', {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffffff',
            fontStyle: 'italic'
        });
        subtitle.setOrigin(0.5);
    }

    createButtons() {
        const { width } = this.scale;
        const centerX = width / 2;

        const startBtn = this.createCircusButton(centerX, 420, '开始游戏', '#ff6b6b', () => {
            audioManager.playClick();
            this.scene.start('characterSelect');
        });

        const levelSelectBtn = this.createCircusButton(centerX, 510, '选择关卡', '#4cd137', () => {
            audioManager.playClick();
            if (!gameState.selectedCharacter) {
                this.scene.start('characterSelect');
            } else {
                this.scene.start('levelSelect');
            }
        });

        const settingsBtn = this.createCircusButton(centerX, 600, '设置', '#487eb0', () => {
            audioManager.playClick();
            this.toggleSettings();
        });
    }

    createCircusButton(x, y, text, color, callback) {
        const btnWidth = 280;
        const btnHeight = 70;

        const bg = this.add.rectangle(x, y, btnWidth, btnHeight, 0x2f3542);
        bg.setStrokeStyle(3, this.hexToColor(color));
        bg.setInteractive({ useHandCursor: true });

        const label = this.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffffff',
            fontStyle: 'bold'
        });
        label.setOrigin(0.5);

        const leftDeco = this.add.text(x - btnWidth / 2 + 20, y, '🎪', { fontSize: '20px' });
        leftDeco.setOrigin(0.5);

        const rightDeco = this.add.text(x + btnWidth / 2 - 20, y, '🎪', { fontSize: '20px' });
        rightDeco.setOrigin(0.5);

        bg.on('pointerover', () => {
            bg.setFillStyle(0x3d4754);
            this.tweens.add({
                targets: [label, leftDeco, rightDeco],
                scale: 1.1,
                duration: 200,
                yoyo: false
            });
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(0x2f3542);
            this.tweens.add({
                targets: [label, leftDeco, rightDeco],
                scale: 1,
                duration: 200
            });
        });

        bg.on('pointerdown', callback);

        return { bg, label };
    }

    createPlayerInfo() {
        const { width } = this.scale;

        const infoBg = this.add.rectangle(width - 180, 50, 300, 80, 0x16213e, 0.8);
        infoBg.setStrokeStyle(2, 0xffd93d);

        this.add.text(width - 280, 25, `等级: ${gameState.playerLevel}`, {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffd93d'
        });

        this.add.text(width - 280, 50, `经验: ${gameState.playerExp}/${gameState.expToNextLevel}`, {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffffff'
        });

        const expBarBg = this.add.rectangle(width - 200, 70, 200, 15, 0x2f3542);
        expBarBg.setStrokeStyle(1, 0x4cd137);

        const expPercent = gameState.playerExp / gameState.expToNextLevel;
        this.add.rectangle(width - 200 - (1 - expPercent) * 100, 70, 200 * expPercent, 13, 0x4cd137);
    }

    toggleSettings() {
        if (this.settingsPanel) {
            this.settingsPanel.destroy();
            this.settingsPanel = null;
            return;
        }

        const { width, height } = this.scale;

        this.settingsPanel = this.add.container(0, 0);

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
        overlay.setInteractive();
        this.settingsPanel.add(overlay);

        const panel = this.add.rectangle(width / 2, height / 2, 500, 400, 0x16213e);
        panel.setStrokeStyle(3, 0xffd93d);
        this.settingsPanel.add(panel);

        this.settingsPanel.add(this.add.text(width / 2, height / 2 - 150, '设置', {
            fontFamily: 'Arial',
            fontSize: '36px',
            color: '#ffd700',
            fontStyle: 'bold'
        }).setOrigin(0.5));

        this.createSettingsSlider(width / 2, height / 2 - 50, '音乐音量', gameState.musicVolume, (val) => {
            audioManager.setMusicVolume(val);
            gameState.saveToStorage();
        });

        this.createSettingsSlider(width / 2, height / 2 + 20, '音效音量', gameState.sfxVolume, (val) => {
            audioManager.setSfxVolume(val);
            gameState.saveToStorage();
        });

        const muteBtn = this.add.text(width / 2, height / 2 + 90,
            gameState.isMuted ? '🔇 取消静音' : '🔊 静音', {
                fontFamily: 'Arial',
                fontSize: '24px',
                color: '#ffffff'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        muteBtn.on('pointerdown', () => {
            audioManager.setMuted(!gameState.isMuted);
            muteBtn.setText(gameState.isMuted ? '🔇 取消静音' : '🔊 静音');
            gameState.saveToStorage();
        });
        this.settingsPanel.add(muteBtn);

        const closeBtn = this.add.text(width / 2, height / 2 + 150, '关闭', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ff6b6b'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        closeBtn.on('pointerdown', () => {
            this.settingsPanel.destroy();
            this.settingsPanel = null;
        });
        this.settingsPanel.add(closeBtn);
    }

    createSettingsSlider(x, y, label, value, onChange) {
        this.settingsPanel.add(this.add.text(x - 150, y, label, {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff'
        }).setOrigin(0, 0.5));

        const trackWidth = 200;
        const trackBg = this.add.rectangle(x + 50, y, trackWidth, 10, 0x2f3542);
        trackBg.setStrokeStyle(1, 0x576574);
        this.settingsPanel.add(trackBg);

        const fill = this.add.rectangle(x + 50 - (1 - value) * trackWidth / 2, y, trackWidth * value, 8, 0x4cd137);
        this.settingsPanel.add(fill);

        const handle = this.add.circle(x + 50 - (1 - value) * trackWidth, y, 12, 0xffd93d);
        handle.setStrokeStyle(2, 0xffffff);
        handle.setInteractive({ draggable: true, useHandCursor: true });
        this.settingsPanel.add(handle);

        const valText = this.add.text(x + 160, y, Math.round(value * 100) + '%', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ffffff'
        }).setOrigin(0, 0.5);
        this.settingsPanel.add(valText);

        handle.on('drag', (pointer, dragX) => {
            const minX = x + 50 - trackWidth / 2;
            const maxX = x + 50 + trackWidth / 2;
            const newX = Phaser.Math.Clamp(dragX, minX, maxX);
            handle.x = newX;
            const newValue = (newX - minX) / trackWidth;
            fill.width = trackWidth * newValue;
            fill.x = x + 50 - (1 - newValue) * trackWidth / 2;
            valText.setText(Math.round(newValue * 100) + '%');
            onChange(newValue);
        });
    }

    hexToColor(hex) {
        return parseInt(hex.replace('#', ''), 16);
    }
}
