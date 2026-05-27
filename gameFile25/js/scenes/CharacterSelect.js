import { Characters } from '../config.js';
import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class CharacterSelect extends Phaser.Scene {
    constructor() {
        super({ key: 'characterSelect' });
    }

    create() {
        gameState.currentScene = 'characterSelect';

        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x16213e);

        this.createBackground();

        const title = this.add.text(width / 2, 80, '🎭 选择你的角色', {
            fontFamily: 'Arial',
            fontSize: '48px',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        this.selectedIndex = 0;
        this.characterCards = [];
        this.createCharacterCards();
        this.updateSelection();

        const backBtn = this.add.text(80, height - 60, '← 返回', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffffff'
        }).setInteractive({ useHandCursor: true });

        backBtn.on('pointerdown', () => {
            audioManager.playClick();
            this.scene.start('menu');
        });

        const confirmBtn = this.add.text(width - 120, height - 60, '开始 →', {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#4cd137',
            fontStyle: 'bold'
        }).setOrigin(1).setInteractive({ useHandCursor: true });

        confirmBtn.on('pointerdown', () => {
            audioManager.playClick();
            gameState.selectedCharacter = Characters[this.selectedIndex].id;
            this.scene.start('levelSelect');
        });

        this.input.keyboard.on('keydown-LEFT', () => {
            this.selectedIndex = (this.selectedIndex - 1 + Characters.length) % Characters.length;
            this.updateSelection();
            audioManager.playClick();
        });

        this.input.keyboard.on('keydown-RIGHT', () => {
            this.selectedIndex = (this.selectedIndex + 1) % Characters.length;
            this.updateSelection();
            audioManager.playClick();
        });

        this.input.keyboard.on('keydown-ENTER', () => {
            audioManager.playClick();
            gameState.selectedCharacter = Characters[this.selectedIndex].id;
            this.scene.start('levelSelect');
        });

        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('menu');
        });
    }

    createBackground() {
        const { width, height } = this.scale;

        for (let i = 0; i < 15; i++) {
            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.Between(2, 5),
                0xffffff,
                Phaser.Math.FloatBetween(0.2, 0.6)
            );
            this.tweens.add({
                targets: star,
                alpha: { from: star.alpha, to: star.alpha * 0.5 },
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }
    }

    createCharacterCards() {
        const { width, height } = this.scale;
        const cardWidth = 320;
        const cardHeight = 420;
        const spacing = 40;
        const startX = width / 2 - ((Characters.length - 1) * (cardWidth + spacing)) / 2;

        Characters.forEach((char, index) => {
            const x = startX + index * (cardWidth + spacing);
            const y = height / 2 + 20;

            const card = this.add.container(x, y);

            const bg = this.add.rectangle(0, 0, cardWidth, cardHeight, 0x2f3542);
            bg.setStrokeStyle(4, this.hexToColor(char.color));
            card.add(bg);

            const header = this.add.rectangle(0, -cardHeight / 2 + 50, cardWidth - 20, 80,
                this.hexToColor(char.color), 0.3);
            card.add(header);

            const charName = this.add.text(0, -cardHeight / 2 + 50, char.name, {
                fontFamily: 'Arial',
                fontSize: '32px',
                color: '#ffffff',
                fontStyle: 'bold'
            });
            charName.setOrigin(0.5);
            card.add(charName);

            const charSprite = this.add.sprite(0, -50, char.id);
            charSprite.setScale(2.5);
            card.add(charSprite);

            const descText = this.add.text(0, 80, char.desc, {
                fontFamily: 'Arial',
                fontSize: '16px',
                color: '#cccccc',
                align: 'center',
                wordWrap: { width: cardWidth - 40 }
            });
            descText.setOrigin(0.5);
            card.add(descText);

            const statBg = this.add.rectangle(0, 150, cardWidth - 40, 80, 0x1a1a2e);
            card.add(statBg);

            this.createStatBar(card, -100, 135, '平衡', char.stats.balance, '#ff6b6b');
            this.createStatBar(card, -100, 160, '跳跃', char.stats.jump, '#ffd93d');
            this.createStatBar(card, -100, 185, '容错', char.stats.errorTolerance, '#4cd137');

            const skillText = this.add.text(0, cardHeight / 2 - 35, char.skillDesc, {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: this.hexColorToString(char.accentColor),
                align: 'center',
                wordWrap: { width: cardWidth - 40 }
            });
            skillText.setOrigin(0.5);
            card.add(skillText);

            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerdown', () => {
                this.selectedIndex = index;
                this.updateSelection();
                audioManager.playClick();
            });

            this.characterCards.push({ container: card, bg, charSprite });
        });
    }

    createStatBar(container, x, y, label, value, color) {
        const labelText = this.add.text(x, y, label, {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffffff'
        });
        labelText.setOrigin(0, 0.5);
        container.add(labelText);

        const barBg = this.add.rectangle(x + 80, y, 100, 14, 0x1a1a2e);
        barBg.setStrokeStyle(1, 0x576574);
        container.add(barBg);

        const barWidth = Math.min(100, value * 90);
        const bar = this.add.rectangle(x + 80 - (100 - barWidth) / 2, y, barWidth, 12, this.hexToColor(color));
        container.add(bar);

        const valText = this.add.text(x + 140, y, Math.round(value * 100) + '%', {
            fontFamily: 'Arial',
            fontSize: '12px',
            color: '#ffffff'
        });
        valText.setOrigin(0, 0.5);
        container.add(valText);
    }

    updateSelection() {
        this.characterCards.forEach((card, index) => {
            const isSelected = index === this.selectedIndex;
            this.tweens.add({
                targets: card.container,
                scale: isSelected ? 1.1 : 1,
                y: isSelected ? this.scale.height / 2 - 10 : this.scale.height / 2 + 20,
                duration: 200
            });

            this.tweens.add({
                targets: card.charSprite,
                angle: isSelected ? { from: -10, to: 10 } : 0,
                duration: isSelected ? 1000 : 200,
                yoyo: isSelected,
                repeat: isSelected ? -1 : 0
            });
        });
    }

    hexToColor(hex) {
        if (typeof hex === 'number') return hex;
        return parseInt(hex.replace('#', ''), 16);
    }

    hexColorToString(hex) {
        if (typeof hex === 'number') return '#' + hex.toString(16).padStart(6, '0');
        return hex;
    }
}
