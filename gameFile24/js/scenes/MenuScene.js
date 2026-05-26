import { AudioManager } from '../audio/AudioManager.js';
import { Character } from '../entities/Character.js';
import { LEVELS, MAX_LEVEL } from '../data/levels.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    init(data) {
        this.playerData = data.playerData || null;
        this.audioManager = data.audioManager || new AudioManager();
    }

    create() {
        this.audioManager.init();
        this.audioManager.resume();
        this.audioManager.playMenuMusic();

        const { width, height } = this.game.config;

        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        this.createTitle(width, height);
        this.createMenuButtons(width, height);
        this.createCharacterPreview(width, height);
        this.createLevelSelector(width, height);
        this.createFooter(width, height);
    }

    createTitle(width, height) {
        const titleBg = this.add.graphics();
        titleBg.fillStyle(0x16213e, 0.8);
        titleBg.fillRoundedRect(width / 2 - 250, 40, 500, 100, 10);

        this.add.text(width / 2, 70, '功 夫', {
            fontSize: '48px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.add.text(width / 2, 115, '武 侠 江 湖', {
            fontSize: '20px',
            color: '#4ecdc4',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);
    }

    createMenuButtons(width, height) {
        const startBtn = this.createButton(width / 2, 200, '开始游戏', () => {
            this.audioManager.playButtonClick();
            this.startGame();
        });

        const classBtn = this.createButton(width / 2, 260, '选择职业', () => {
            this.audioManager.playButtonClick();
            this.showClassSelection();
        });

        const levelBtn = this.createButton(width / 2, 320, '关卡选择', () => {
            this.audioManager.playButtonClick();
            this.showLevelSelector();
        });

        const helpBtn = this.createButton(width / 2, 380, '游戏说明', () => {
            this.audioManager.playButtonClick();
            this.showHelp();
        });

        const quitBtn = this.createButton(width / 2, 440, '退出游戏', () => {
            this.audioManager.playButtonClick();
        });
    }

    createButton(x, y, text, callback) {
        const btn = this.add.container(x, y);

        const bg = this.add.rectangle(0, 0, 180, 45, 0x0f3460);
        bg.setStrokeStyle(2, 0x4ecdc4);
        bg.setInteractive({ useHandCursor: true });

        const txt = this.add.text(0, 0, text, {
            fontSize: '18px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        btn.add([bg, txt]);

        bg.on('pointerover', () => {
            bg.setFillStyle(0x4ecdc4);
            this.audioManager.playMenuSelect();
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(0x0f3460);
        });

        bg.on('pointerdown', () => {
            callback();
        });

        return btn;
    }

    createCharacterPreview(width, height) {
        if (!this.playerData) {
            this.playerData = {
                name: '无名侠客',
                class: 'warrior',
                level: 1
            };
        }

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.9);
        panel.fillRoundedRect(50, 200, 250, 250, 10);
        panel.lineStyle(2, 0x0f3460);
        panel.strokeRoundedRect(50, 200, 250, 250, 10);

        this.add.text(175, 220, '角色信息', {
            fontSize: '18px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const classColors = { warrior: 0xe74c3c, qi_master: 0x9b59b6, healer: 0x2ecc71 };
        const classNames = { warrior: '武者', qi_master: '气宗', healer: '药师' };

        this.add.circle(175, 280, 35, classColors[this.playerData.class]);
        this.add.text(175, 280, classNames[this.playerData.class], {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.add.text(60, 330, `名称: ${this.playerData.name}`, {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        });

        this.add.text(60, 355, `等级: ${this.playerData.level}`, {
            fontSize: '14px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        });

        this.add.text(60, 380, `经验: ${this.playerData.exp || 0}`, {
            fontSize: '14px',
            color: '#4ecdc4',
            fontFamily: 'Microsoft YaHei'
        });

        this.add.text(60, 405, `金币: ${this.playerData.gold || 0}`, {
            fontSize: '14px',
            color: '#ffd700',
            fontFamily: 'Microsoft YaHei'
        });
    }

    createLevelSelector(width, height) {
        this.add.text(width / 2, 530, '快速关卡选择', {
            fontSize: '16px',
            color: '#a0a0a0',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const levelsContainer = this.add.container(width / 2, 570);
        for (let i = 1; i <= MAX_LEVEL; i++) {
            const x = (i - 1) * 55 - (MAX_LEVEL * 55) / 2 + 27;
            const bg = this.add.rectangle(x, 0, 40, 40, 0x0f3460);
            bg.setStrokeStyle(2, 0x4ecdc4);
            bg.setInteractive({ useHandCursor: true });

            const levelText = this.add.text(x, 0, `${i}`, {
                fontSize: '18px',
                color: '#ffffff',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            bg.on('pointerover', () => bg.setFillStyle(0x4ecdc4));
            bg.on('pointerout', () => bg.setFillStyle(0x0f3460));
            bg.on('pointerdown', () => {
                this.audioManager.playButtonClick();
                this.startLevel(i);
            });

            levelsContainer.add([bg, levelText]);
        }
    }

    createFooter(width, height) {
        this.add.text(width / 2, height - 30, '操作: WASD移动 | J攻击 | K技能 | ESC菜单', {
            fontSize: '14px',
            color: '#a0a0a0',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);
    }

    showClassSelection() {
        const { width, height } = this.game.config;
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.95);
        panel.fillRoundedRect(width / 2 - 400, height / 2 - 250, 800, 500, 15);
        panel.lineStyle(3, 0x4ecdc4);
        panel.strokeRoundedRect(width / 2 - 400, height / 2 - 250, 800, 500, 15);

        this.add.text(width / 2, height / 2 - 200, '选择职业', {
            fontSize: '32px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const classes = [
            { id: 'warrior', name: '武者', desc: '近战攻击，高生命高防御', color: 0xe74c3c },
            { id: 'qi_master', name: '气宗', desc: '远程法术，高攻击高法力', color: 0x9b59b6 },
            { id: 'healer', name: '药师', desc: '治疗辅助，恢复与控制', color: 0x2ecc71 }
        ];

        classes.forEach((cls, i) => {
            const x = width / 2 - 250 + i * 250;
            const y = height / 2;

            const bg = this.add.circle(x, y - 50, 60, cls.color);
            bg.setStrokeStyle(3, 0xffffff);
            bg.setInteractive({ useHandCursor: true });

            this.add.text(x, y - 50, cls.name, {
                fontSize: '24px',
                color: '#ffffff',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            this.add.text(x, y + 40, cls.desc, {
                fontSize: '14px',
                color: '#a0a0a0',
                fontFamily: 'Microsoft YaHei',
                wordWrap: { width: 200 }
            }).setOrigin(0.5);

            bg.on('pointerover', () => bg.setStrokeStyle(3, 0xffe66d));
            bg.on('pointerout', () => bg.setStrokeStyle(3, 0xffffff));
            bg.on('pointerdown', () => {
                this.audioManager.playButtonClick();
                this.playerData.class = cls.id;
                this.audioManager.playMenuSelect();
                this.scene.restart({ playerData: this.playerData, audioManager: this.audioManager });
            });
        });

        const closeBtnBg = this.add.rectangle(width / 2, height / 2 + 180, 120, 45, 0x0f3460);
        closeBtnBg.setStrokeStyle(2, 0x4ecdc4);
        closeBtnBg.setInteractive({ useHandCursor: true });

        const closeBtnText = this.add.text(width / 2, height / 2 + 180, '关闭', {
            fontSize: '18px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        closeBtnBg.on('pointerover', () => closeBtnBg.setFillStyle(0x4ecdc4));
        closeBtnBg.on('pointerout', () => closeBtnBg.setFillStyle(0x0f3460));
        closeBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.scene.restart({ playerData: this.playerData, audioManager: this.audioManager });
        });
    }

    showLevelSelector() {
        const { width, height } = this.game.config;
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.95);
        panel.fillRoundedRect(width / 2 - 450, height / 2 - 250, 900, 500, 15);
        panel.lineStyle(3, 0x4ecdc4);
        panel.strokeRoundedRect(width / 2 - 450, height / 2 - 250, 900, 500, 15);

        this.add.text(width / 2, height / 2 - 200, '关卡选择', {
            fontSize: '32px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const sceneNames = { forest: '森林', desert: '沙漠', castle: '城堡' };

        for (let i = 1; i <= MAX_LEVEL; i++) {
            const level = LEVELS[i];
            const col = (i - 1) % 5;
            const row = Math.floor((i - 1) / 5);
            const x = width / 2 - 350 + col * 175;
            const y = height / 2 - 100 + row * 120;

            const bg = this.add.rectangle(x, y, 150, 100, level.isBoss ? 0xe74c3c : 0x0f3460);
            bg.setStrokeStyle(2, 0x4ecdc4);
            bg.setInteractive({ useHandCursor: true });

            this.add.text(x, y - 25, `第${i}关`, {
                fontSize: '16px',
                color: '#ffe66d',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            this.add.text(x, y, level.name, {
                fontSize: '18px',
                color: '#ffffff',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            this.add.text(x, y + 25, sceneNames[level.sceneType] || '江湖', {
                fontSize: '12px',
                color: '#a0a0a0',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            if (level.isBoss) {
                this.add.text(x + 50, y - 35, 'BOSS', {
                    fontSize: '10px',
                    color: '#ffd700',
                    fontFamily: 'Microsoft YaHei'
                }).setOrigin(0.5);
            }

            bg.on('pointerover', () => bg.setFillStyle(0x4ecdc4));
            bg.on('pointerout', () => bg.setFillStyle(level.isBoss ? 0xe74c3c : 0x0f3460));
            bg.on('pointerdown', () => {
                this.audioManager.playButtonClick();
                this.startLevel(i);
            });
        }

        const closeBtnBg = this.add.rectangle(width / 2, height / 2 + 200, 120, 45, 0x0f3460);
        closeBtnBg.setStrokeStyle(2, 0x4ecdc4);
        closeBtnBg.setInteractive({ useHandCursor: true });

        const closeBtnText = this.add.text(width / 2, height / 2 + 200, '关闭', {
            fontSize: '18px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        closeBtnBg.on('pointerover', () => closeBtnBg.setFillStyle(0x4ecdc4));
        closeBtnBg.on('pointerout', () => closeBtnBg.setFillStyle(0x0f3460));
        closeBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.scene.restart({ playerData: this.playerData, audioManager: this.audioManager });
        });
    }

    showHelp() {
        const { width, height } = this.game.config;
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.95);
        panel.fillRoundedRect(width / 2 - 350, height / 2 - 250, 700, 500, 15);
        panel.lineStyle(3, 0x4ecdc4);
        panel.strokeRoundedRect(width / 2 - 350, height / 2 - 250, 700, 500, 15);

        this.add.text(width / 2, height / 2 - 200, '游戏说明', {
            fontSize: '28px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const helpText = [
            '【游戏背景】',
            '你扮演一名初入江湖的侠客，通过不断历练提升实力，',
            '最终成为一代大侠。',
            '',
            '【职业介绍】',
            '武者：近战攻击，生命值和防御力较高',
            '气宗：远程法术，攻击力和法力值较高',
            '药师：治疗辅助，可恢复生命和控制敌人',
            '',
            '【战斗系统】',
            '回合制战斗，攻速决定出手顺序',
            'J键：普通攻击   K键：技能攻击',
            '技能有冷却时间和法力消耗',
            '',
            '【操作说明】',
            'WASD：移动角色',
            'J：普通攻击',
            'K：释放技能',
            'ESC：返回菜单',
            '1-4：快速切换技能'
        ];

        helpText.forEach((line, i) => {
            this.add.text(width / 2 - 300, height / 2 - 150 + i * 22, line, {
                fontSize: i === 0 || i === 6 || i === 12 ? '16px' : '14px',
                color: i === 0 || i === 6 || i === 12 ? '#ffe66d' : '#ffffff',
                fontFamily: 'Microsoft YaHei'
            });
        });

        const closeBtnBg = this.add.rectangle(width / 2, height / 2 + 200, 120, 45, 0x0f3460);
        closeBtnBg.setStrokeStyle(2, 0x4ecdc4);
        closeBtnBg.setInteractive({ useHandCursor: true });

        const closeBtnText = this.add.text(width / 2, height / 2 + 200, '关闭', {
            fontSize: '18px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        closeBtnBg.on('pointerover', () => closeBtnBg.setFillStyle(0x4ecdc4));
        closeBtnBg.on('pointerout', () => closeBtnBg.setFillStyle(0x0f3460));
        closeBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.scene.restart({ playerData: this.playerData, audioManager: this.audioManager });
        });
    }

    startGame() {
        this.scene.start('BattleScene', {
            playerData: this.playerData,
            audioManager: this.audioManager,
            level: 1
        });
    }

    startLevel(level) {
        this.scene.start('BattleScene', {
            playerData: this.playerData,
            audioManager: this.audioManager,
            level: level
        });
    }
}

export default MenuScene;
