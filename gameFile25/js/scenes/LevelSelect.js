import { Levels } from '../config.js';
import { gameState } from '../GameState.js';
import { audioManager } from '../audio/AudioManager.js';

export class LevelSelect extends Phaser.Scene {
    constructor() {
        super({ key: 'levelSelect' });
    }

    create() {
        gameState.currentScene = 'levelSelect';

        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        this.createBackground();

        const title = this.add.text(width / 2, 60, '🎪 选择表演节目', {
            fontFamily: 'Arial',
            fontSize: '42px',
            color: '#ffd700',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);

        this.createLevelGrid();
        this.createNavigation();
        this.createSkillPanel();

        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('menu');
        });
    }

    createBackground() {
        const { width, height } = this.scale;

        for (let i = 0; i < 6; i++) {
            const flag = this.add.sprite(100 + i * 220, 120, 'flag');
            flag.setScale(1.5);
            this.tweens.add({
                targets: flag,
                angle: { from: -8, to: 8 },
                duration: 2000 + i * 300,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.inOut'
            });
        }

        const curtainL = this.add.rectangle(40, height / 2, 80, height, 0xff6b6b, 0.3);
        const curtainR = this.add.rectangle(width - 40, height / 2, 80, height, 0xff6b6b, 0.3);
    }

    createLevelGrid() {
        const { width, height } = this.scale;
        const cols = 3;
        const rows = 2;
        const cardWidth = 340;
        const cardHeight = 220;
        const paddingX = 50;
        const paddingY = 40;

        const startX = width / 2 - ((cols - 1) * (cardWidth + paddingX)) / 2;
        const startY = 160;

        Levels.forEach((level, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const x = startX + col * (cardWidth + paddingX);
            const y = startY + row * (cardHeight + paddingY);

            this.createLevelCard(x, y, level, index);
        });
    }

    createLevelCard(x, y, level, index) {
        const cardWidth = 340;
        const cardHeight = 220;

        const card = this.add.container(x, y);

        const bg = this.add.rectangle(0, 0, cardWidth, cardHeight, 0x2f3542);
        bg.setStrokeStyle(3, this.hexToColor(level.color));
        card.add(bg);

        const isUnlocked = level.unlocked || gameState.levelStars[level.id];
        if (!isUnlocked) {
            bg.setAlpha(0.5);
        }

        const header = this.add.rectangle(0, -cardHeight / 2 + 45, cardWidth - 20, 70,
            this.hexToColor(level.color), 0.3);
        card.add(header);

        const icon = this.add.text(-cardWidth / 2 + 50, -cardHeight / 2 + 45, level.icon, {
            fontSize: '36px'
        }).setOrigin(0.5);
        card.add(icon);

        const levelName = this.add.text(0, -cardHeight / 2 + 45,
            `${index + 1}. ${level.name}`, {
                fontFamily: 'Arial',
                fontSize: '22px',
                color: '#ffffff',
                fontStyle: 'bold'
            }).setOrigin(0.5);
        card.add(levelName);

        const desc = this.add.text(0, 0, level.desc, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#cccccc',
            align: 'center',
            wordWrap: { width: cardWidth - 40 }
        }).setOrigin(0.5);
        card.add(desc);

        const starsCount = gameState.levelStars[level.id] || 0;
        const stars = this.add.text(0, cardHeight / 2 - 50,
            '⭐'.repeat(starsCount) + '☆'.repeat(3 - starsCount), {
                fontSize: '22px'
            }).setOrigin(0.5);
        card.add(stars);

        const highScore = gameState.levelScores[level.id] || 0;
        const score = this.add.text(0, cardHeight / 2 - 20,
            `最高分: ${highScore}`, {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#ffd93d'
            }).setOrigin(0.5);
        card.add(score);

        if (isUnlocked) {
            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerover', () => {
                bg.setFillStyle(0x3d4754);
                this.tweens.add({
                    targets: card,
                    scale: 1.05,
                    duration: 200
                });
            });
            bg.on('pointerout', () => {
                bg.setFillStyle(0x2f3542);
                this.tweens.add({
                    targets: card,
                    scale: 1,
                    duration: 200
                });
            });
            bg.on('pointerdown', () => {
                audioManager.playClick();
                this.startLevel(level.id);
            });
        } else {
            const lock = this.add.text(0, 0, '🔒', { fontSize: '64px' });
            lock.setOrigin(0.5);
            lock.setAlpha(0.7);
            card.add(lock);
        }
    }

    createNavigation() {
        const { width, height } = this.scale;

        const backBtn = this.add.text(80, height - 50, '← 返回菜单', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffffff'
        }).setInteractive({ useHandCursor: true });

        backBtn.on('pointerdown', () => {
            audioManager.playClick();
            this.scene.start('menu');
        });

        if (gameState.selectedCharacter) {
            const char = gameState.selectedCharacter;
            const charBtn = this.add.text(width - 120, height - 50, `🎭 ${this.getCharName(char)}`, {
                fontFamily: 'Arial',
                fontSize: '20px',
                color: '#4cd137'
            }).setOrigin(1).setInteractive({ useHandCursor: true });

            charBtn.on('pointerdown', () => {
                audioManager.playClick();
                this.scene.start('characterSelect');
            });
        }
    }

    createSkillPanel() {
        const { width } = this.scale;

        const panel = this.add.container(width - 200, 180);

        const bg = this.add.rectangle(0, 0, 180, 120, 0x16213e, 0.9);
        bg.setStrokeStyle(2, 0xa29bfe);
        panel.add(bg);

        const skillTitle = this.add.text(0, -45, '已解锁技能', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#a29bfe',
            fontStyle: 'bold'
        });
        skillTitle.setOrigin(0.5);
        panel.add(skillTitle);

        const skills = gameState.unlockedSkills;
        if (skills.length === 0) {
            const noSkill = this.add.text(0, 5, '暂无技能', {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#888888'
            });
            noSkill.setOrigin(0.5);
            panel.add(noSkill);
        } else {
            skills.forEach((skill, i) => {
                const skillText = this.getSkillText(skill);
                const st = this.add.text(0, -20 + i * 25, skillText, {
                    fontFamily: 'Arial',
                    fontSize: '13px',
                    color: '#4cd137'
                });
                st.setOrigin(0.5);
                panel.add(st);
            });
        }

        const levelText = this.add.text(0, 45, `等级 ${gameState.playerLevel}`, {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffd93d'
        });
        levelText.setOrigin(0.5);
        panel.add(levelText);
    }

    getSkillText(skillId) {
        const skillNames = {
            doubleJump: '🦘 二段跳',
            invincible: '✨ 短暂无敌',
            lionFlip: '🦁 狮子后空翻'
        };
        return skillNames[skillId] || skillId;
    }

    getCharName(id) {
        const names = { clown: '小丑', trainer: '驯兽师', magician: '魔术师' };
        return names[id] || id;
    }

    startLevel(levelId) {
        const levelKeys = [
            'tightrope',
            'animalJump',
            'cannon',
            'juggling',
            'trampoline',
            'wheelEscape'
        ];
        audioManager.playLevelMusic(levelId);
        this.scene.start(levelKeys[levelId]);
    }

    hexToColor(hex) {
        return parseInt(hex.replace('#', ''), 16);
    }
}
