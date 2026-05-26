import { BattleSystem } from '../systems/BattleSystem.js';
import { Character } from '../entities/Character.js';
import { SKILLS } from '../data/skills.js';
import { ENEMIES } from '../data/enemies.js';
import { LEVELS } from '../data/levels.js';
import { WEAPONS } from '../data/weapons.js';

export class BattleScene extends Phaser.Scene {
    constructor() {
        super('BattleScene');
        this.battleSystem = new BattleSystem();
        this.player = null;
        this.enemies = [];
        this.currentLevel = 1;
        this.selectedSkillIndex = 0;
        this.selectedTargetIndex = 0;
        this.uiElements = {};
        this.particles = [];
        this.floatingTexts = [];
    }

    init(data) {
        this.playerData = data.playerData || { class: 'warrior', level: 1, name: '无名侠客' };
        this.audioManager = data.audioManager;
        this.currentLevel = data.level || 1;
    }

    create() {
        this.audioManager.playBattleMusic();
        this.createBattlefield();
        this.createCharacters();
        this.createUI();
        this.setupInput();
        this.setupBattleSystem();
        this.startBattle();
    }

    createBattlefield() {
        const { width, height } = this.game.config;
        const level = LEVELS[this.currentLevel];

        this.add.rectangle(width / 2, height / 2, width, height, Phaser.Display.Color.HexStringToColor(level.bgColor).color);

        this.createSceneBackground(level.sceneType);

        this.add.rectangle(width / 2, height - 150, width, 200, 0x2c3e50, 0.5);

        this.floorGraphics = this.add.graphics();
        this.floorGraphics.lineStyle(2, 0x4ecdc4, 0.3);
        for (let i = 0; i < width; i += 80) {
            this.floorGraphics.lineBetween(i, height - 50, i, height);
        }
    }

    createSceneBackground(sceneType) {
        const { width, height } = this.game.config;

        if (sceneType === 'forest') {
            for (let i = 0; i < 8; i++) {
                const x = 100 + i * 150;
                const treeHeight = 150 + Math.random() * 100;
                this.add.rectangle(x, height - 100 - treeHeight / 2, 20, treeHeight, 0x2d5a27);
                this.add.circle(x, height - 100 - treeHeight, 50, 0x2d5a27);
                this.add.circle(x - 20, height - 100 - treeHeight + 10, 40, 0x3d7a37);
                this.add.circle(x + 20, height - 100 - treeHeight + 10, 40, 0x3d7a37);
            }
            for (let i = 0; i < 20; i++) {
                this.add.circle(
                    100 + Math.random() * (width - 200),
                    height - 50 + Math.random() * 30,
                    5 + Math.random() * 10,
                    0x4a7c3f
                );
            }
        } else if (sceneType === 'desert') {
            for (let i = 0; i < 5; i++) {
                const x = 100 + i * 250;
                this.add.ellipse(x, height - 100, 200, 60, 0xc19a6b);
            }
            for (let i = 0; i < 3; i++) {
                const x = 200 + i * 400;
                this.add.rectangle(x, height - 200, 15, 150, 0x8b7355);
                this.add.circle(x, height - 250, 40, 0x6b8e23);
            }
        } else if (sceneType === 'castle') {
            for (let i = 0; i < 5; i++) {
                const x = 150 + i * 250;
                this.add.rectangle(x, height - 200, 80, 300, 0x4a4a4a);
                this.add.rectangle(x, height - 320, 60, 40, 0x3a3a3a);
            }
            this.add.rectangle(width / 2, height - 250, 120, 400, 0x3a3a3a);
            this.add.rectangle(width / 2, height - 380, 100, 80, 0x2a2a2a);
        }

        this.add.rectangle(width / 2, 50, width, 100, 0x1a1a2e, 0.5);
    }

    createCharacters() {
        const { width, height } = this.game.config;

        const level = LEVELS[this.currentLevel];

        const playerConfig = {
            id: 'player',
            name: this.playerData.name || '无名侠客',
            class: this.playerData.class || 'warrior',
            level: this.playerData.level || 1,
            exp: this.playerData.exp || 0,
            gold: this.playerData.gold || 0,
            attack: 15 + (this.playerData.level || 1) * 3,
            defense: 8 + (this.playerData.level || 1) * 2,
            speed: 10 + (this.playerData.level || 1) * 1,
            maxHp: 150 + (this.playerData.level || 1) * 20,
            maxMp: 50 + (this.playerData.level || 1) * 10,
            critRate: 0.05,
            dodgeRate: 0.03,
            isPlayer: true
        };

        this.player = new Character(playerConfig);
        this.player.x = width * 0.25;
        this.player.y = height - 200;

        this.playerSprite = this.createCharacterSprite(this.player, true);

        const enemyCount = Phaser.Math.Between(level.enemyCount[0], level.enemyCount[1]);
        for (let i = 0; i < enemyCount; i++) {
            const enemyId = level.enemies[Math.floor(Math.random() * level.enemies.length)];
            const enemyData = ENEMIES[enemyId];

            if (level.isBoss && i === 0 && level.bossEnemy) {
                const bossData = ENEMIES[level.bossEnemy];
                const boss = new Character({ ...bossData, isBoss: true });
                boss.x = width * 0.7;
                boss.y = height - 200;
                this.enemies.push(boss);
            } else {
                const enemy = new Character({ ...enemyData });
                const spacing = 150;
                const totalWidth = (enemyCount - 1) * spacing;
                enemy.x = width * 0.7 - totalWidth / 2 + i * spacing;
                enemy.y = height - 200 + (i % 2) * 30;
                this.enemies.push(enemy);
            }
        }

        this.enemySprites = this.enemies.map(e => this.createCharacterSprite(e, false));

        this.selectedTargetIndex = 0;
        this.updateTargetHighlight();
    }

    createCharacterSprite(character, isPlayer) {
        const { width, height } = this.game.config;
        const classColors = {
            warrior: { body: 0xe74c3c, head: 0xffcccc },
            qi_master: { body: 0x9b59b6, head: 0xcc99ff },
            healer: { body: 0x2ecc71, head: 0xccffcc }
        };

        const colors = classColors[character.class] || classColors.warrior;

        const container = this.add.container(character.x, character.y);

        const shadow = this.add.ellipse(0, 60, 60, 15, 0x000000, 0.3);

        const body = this.add.rectangle(0, 0, 50, 70, colors.body);
        body.setStrokeStyle(2, 0x333333);

        const head = this.add.circle(0, -50, 25, colors.head);
        head.setStrokeStyle(2, 0x333333);

        const leftEye = this.add.circle(-8, -55, 4, 0x000000);
        const rightEye = this.add.circle(8, -55, 4, 0x000000);

        const weapon = this.add.container(30, -10);
        if (character.weapon) {
            const weaponData = WEAPONS[character.weapon];
            if (weaponData) {
                if (weaponData.type === 'sword') {
                    const blade = this.add.rectangle(0, -20, 8, 50, 0xc0c0c0);
                    blade.setStrokeStyle(1, 0x666666);
                    const hilt = this.add.rectangle(0, 10, 20, 8, 0x8b4513);
                    weapon.add([blade, hilt]);
                } else if (weaponData.type === 'staff') {
                    const staff = this.add.rectangle(0, 0, 6, 70, 0x8b4513);
                    const orb = this.add.circle(0, -35, 12, 0xffd700);
                    orb.setStrokeStyle(2, 0xffa500);
                    weapon.add([staff, orb]);
                } else if (weaponData.type === 'bow') {
                    const bow = this.add.arc(0, 0, 30, 250, 290, false, 0x8b4513);
                    const string = this.add.line(0, 0, 15, -20, 15, 20, 0xffffff, 1);
                    weapon.add([bow, string]);
                }
            }
        } else if (isPlayer) {
            const sword = this.add.rectangle(0, -15, 6, 40, 0xaaa000);
            sword.setStrokeStyle(1, 0x666666);
            weapon.add(sword);
        }

        const nameLabel = this.add.text(0, -85, character.name, {
            fontSize: '14px',
            color: character.isBoss ? '#e74c3c' : '#ffffff',
            fontFamily: 'Microsoft YaHei',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);

        if (character.isBoss) {
            const bossLabel = this.add.text(0, -105, 'BOSS', {
                fontSize: '12px',
                color: '#ffd700',
                fontFamily: 'Microsoft YaHei',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5);
            container.add(bossLabel);
        }

        const levelLabel = this.add.text(-40, -85, `Lv.${character.level}`, {
            fontSize: '12px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei',
            stroke: '#000000',
            strokeThickness: 2
        });

        container.add([shadow, body, head, leftEye, rightEye, weapon, nameLabel, levelLabel]);

        const highlight = this.add.rectangle(0, 0, 70, 90, 0xffe66d, 0.3);
        highlight.setVisible(false);
        container.add(highlight);

        container.setData('highlight', highlight);
        container.setData('character', character);
        container.setData('body', body);

        return container;
    }

    createUI() {
        const { width, height } = this.game.config;

        const topBar = this.add.graphics();
        topBar.fillStyle(0x1a1a2e, 0.9);
        topBar.fillRect(0, 0, width, 60);

        const level = LEVELS[this.currentLevel];
        this.uiElements.levelName = this.add.text(width / 2, 20, level.name, {
            fontSize: '22px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.uiElements.levelDesc = this.add.text(width / 2, 45, level.description, {
            fontSize: '14px',
            color: '#a0a0a0',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.createPlayerStatusUI();
        this.createSkillBar();
        this.createBattleLog();
        this.createTurnIndicator();
    }

    createPlayerStatusUI() {
        const { width, height } = this.game.config;

        const statusBg = this.add.graphics();
        statusBg.fillStyle(0x16213e, 0.95);
        statusBg.fillRoundedRect(20, 70, 280, 140, 8);
        statusBg.lineStyle(2, 0x0f3460);
        statusBg.strokeRoundedRect(20, 70, 280, 140, 8);

        this.uiElements.playerName = this.add.text(30, 80, this.player.name, {
            fontSize: '16px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.playerLevel = this.add.text(250, 80, `Lv.${this.player.level}`, {
            fontSize: '14px',
            color: '#4ecdc4',
            fontFamily: 'Microsoft YaHei'
        });

        this.add.text(30, 105, 'HP', {
            fontSize: '12px',
            color: '#e74c3c',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.hpBar = this.add.graphics();
        this.uiElements.hpBg = this.add.graphics();
        this.uiElements.hpBg.fillStyle(0x333333, 1);
        this.uiElements.hpBg.fillRect(55, 105, 200, 18);
        this.updateHpBar();

        this.uiElements.hpText = this.add.text(160, 114, '', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.add.text(30, 130, 'MP', {
            fontSize: '12px',
            color: '#3498db',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.mpBar = this.add.graphics();
        this.uiElements.mpBg = this.add.graphics();
        this.uiElements.mpBg.fillStyle(0x333333, 1);
        this.uiElements.mpBg.fillRect(55, 130, 200, 18);
        this.updateMpBar();

        this.uiElements.mpText = this.add.text(160, 139, '', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.add.text(30, 155, 'EXP', {
            fontSize: '12px',
            color: '#f39c12',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.expBar = this.add.graphics();
        this.uiElements.expBg = this.add.graphics();
        this.uiElements.expBg.fillStyle(0x333333, 1);
        this.uiElements.expBg.fillRect(60, 155, 195, 12);
        this.updateExpBar();

        this.uiElements.statsText = this.add.text(30, 178, '', {
            fontSize: '12px',
            color: '#a0a0a0',
            fontFamily: 'Microsoft YaHei'
        });
        this.updateStatsText();
    }

    createSkillBar() {
        const { width, height } = this.game.config;

        const skillBarBg = this.add.graphics();
        skillBarBg.fillStyle(0x16213e, 0.95);
        skillBarBg.fillRoundedRect(width / 2 - 275, height - 85, 550, 75, 8);
        skillBarBg.lineStyle(2, 0x0f3460);
        skillBarBg.strokeRoundedRect(width / 2 - 275, height - 85, 550, 75, 8);

        this.add.text(width / 2 - 260, height - 78, '技能', {
            fontSize: '14px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.skillButtons = [];
        const skills = this.player.skills;

        skills.forEach((skillId, index) => {
            const skill = SKILLS[skillId];
            if (!skill) return;

            const x = width / 2 - 180 + index * 130;
            const y = height - 50;

            const btn = this.add.container(x, y);

            const bg = this.add.rectangle(0, 0, 110, 45, 0x0f3460);
            bg.setStrokeStyle(2, 0x4ecdc4);

            const nameText = this.add.text(0, -8, skill.name, {
                fontSize: '14px',
                color: '#ffffff',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            const costText = this.add.text(0, 10, `MP:${skill.mpCost}`, {
                fontSize: '10px',
                color: skill.mpCost > 0 ? '#3498db' : '#a0a0a0',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            const keyText = this.add.text(-50, 0, `${index + 1}`, {
                fontSize: '12px',
                color: '#ffe66d',
                fontFamily: 'Microsoft YaHei'
            }).setOrigin(0.5);

            btn.add([bg, nameText, costText, keyText]);

            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerover', () => {
                if (this.player.canUseSkill(skillId)) {
                    bg.setFillStyle(0x4ecdc4);
                }
            });
            bg.on('pointerout', () => {
                bg.setFillStyle(0x0f3460);
            });
            bg.on('pointerdown', () => {
                this.audioManager.playButtonClick();
                this.selectSkill(index);
            });

            btn.setData('skillId', skillId);
            btn.setData('bg', bg);

            this.uiElements.skillButtons.push(btn);
        });

        this.updateSkillCooldowns();
    }

    createBattleLog() {
        const { width, height } = this.game.config;

        const logBg = this.add.graphics();
        logBg.fillStyle(0x16213e, 0.9);
        logBg.fillRoundedRect(width - 270, 70, 250, 200, 8);
        logBg.lineStyle(2, 0x0f3460);
        logBg.strokeRoundedRect(width - 270, 70, 250, 200, 8);

        this.add.text(width - 260, 78, '战斗日志', {
            fontSize: '14px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        });

        this.uiElements.battleLog = [];
        for (let i = 0; i < 5; i++) {
            const logText = this.add.text(width - 260, 100 + i * 28, '', {
                fontSize: '11px',
                color: '#a0a0a0',
                fontFamily: 'Microsoft YaHei',
                wordWrap: { width: 230 }
            });
            this.uiElements.battleLog.push(logText);
        }
    }

    createTurnIndicator() {
        const { width, height } = this.game.config;

        this.uiElements.turnIndicator = this.add.container(width / 2, height / 2 - 100);

        const bg = this.add.rectangle(0, 0, 200, 50, 0x16213e, 0.9);
        bg.setStrokeStyle(2, 0x4ecdc4);

        this.uiElements.turnText = this.add.text(0, 0, '', {
            fontSize: '20px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.uiElements.turnIndicator.add([bg, this.uiElements.turnText]);
        this.uiElements.turnIndicator.setVisible(false);
    }

    setupInput() {
        this.input.keyboard.on('keydown-J', () => {
            if (this.battleSystem.isPlayerTurn) {
                this.playerAction(0);
            }
        });

        this.input.keyboard.on('keydown-K', () => {
            if (this.battleSystem.isPlayerTurn) {
                this.playerAction(this.selectedSkillIndex);
            }
        });

        this.input.keyboard.on('keydown-ONE', () => this.selectSkill(0));
        this.input.keyboard.on('keydown-TWO', () => this.selectSkill(1));
        this.input.keyboard.on('keydown-THREE', () => this.selectSkill(2));
        this.input.keyboard.on('keydown-FOUR', () => this.selectSkill(3));

        this.input.keyboard.on('keydown-TAB', () => {
            this.cycleTarget();
        });

        this.input.keyboard.on('keydown-ESC', () => {
            this.audioManager.stopMusic();
            this.scene.start('MenuScene', {
                playerData: {
                    name: this.player.name,
                    class: this.player.class,
                    level: this.player.level,
                    exp: this.player.exp,
                    gold: this.player.gold
                },
                audioManager: this.audioManager
            });
        });

        this.input.on('pointerdown', (pointer) => {
            if (!this.battleSystem.isPlayerTurn) return;

            this.enemySprites.forEach((sprite, index) => {
                const bounds = sprite.getBounds();
                if (bounds.contains(pointer.x, pointer.y)) {
                    this.selectTarget(index);
                }
            });
        });
    }

    setupBattleSystem() {
        this.battleSystem.onTurnChange = (character) => {
            this.showTurnIndicator(character);
        };

        this.battleSystem.onAction = (data) => {
            this.playSkillEffect(data);
        };

        this.battleSystem.onBattleEnd = (result) => {
            this.showBattleResult(result);
        };
    }

    startBattle() {
        this.battleSystem.startBattle(this.player, this.enemies);
    }

    selectSkill(index) {
        if (index >= this.player.skills.length) return;

        this.selectedSkillIndex = index;

        this.uiElements.skillButtons.forEach((btn, i) => {
            const bg = btn.getData('bg');
            if (i === this.selectedSkillIndex) {
                bg.setStrokeStyle(3, 0xffe66d);
            } else {
                bg.setStrokeStyle(2, 0x4ecdc4);
            }
        });

        this.audioManager.playMenuSelect();
    }

    selectTarget(index) {
        if (index >= this.enemies.length || !this.enemies[index].isAlive()) return;

        this.selectedTargetIndex = index;
        this.updateTargetHighlight();
        this.audioManager.playMenuSelect();
    }

    cycleTarget() {
        const aliveEnemies = this.enemies
            .map((e, i) => ({ enemy: e, index: i }))
            .filter(item => item.enemy.isAlive());

        if (aliveEnemies.length === 0) return;

        const currentIndex = aliveEnemies.findIndex(item => item.index === this.selectedTargetIndex);
        const nextIndex = aliveEnemies[(currentIndex + 1) % aliveEnemies.length].index;

        this.selectTarget(nextIndex);
    }

    updateTargetHighlight() {
        this.enemySprites.forEach((sprite, index) => {
            const highlight = sprite.getData('highlight');
            if (highlight) {
                highlight.setVisible(index === this.selectedTargetIndex && this.enemies[index].isAlive());
            }
        });
    }

    playerAction(skillIndex) {
        if (!this.battleSystem.isPlayerTurn || !this.battleSystem.battleActive) return;

        const skillId = this.player.skills[skillIndex];
        if (!skillId) return;

        const target = this.enemies[this.selectedTargetIndex] || this.enemies.find(e => e.isAlive());
        if (!target) return;

        const success = this.battleSystem.playerAction(skillId, target);

        if (success) {
            this.updateSkillCooldowns();
        }
    }

    showTurnIndicator(character) {
        const text = character === this.player ? '你的回合' : `${character.name} 的回合`;
        this.uiElements.turnText.setText(text);
        this.uiElements.turnIndicator.setVisible(true);

        this.tweens.add({
            targets: this.uiElements.turnIndicator,
            alpha: { from: 0, to: 1 },
            duration: 200,
            yoyo: true,
            hold: 800,
            onComplete: () => {
                this.uiElements.turnIndicator.setVisible(false);
            }
        });

        if (character === this.player) {
            this.selectSkill(Math.min(this.selectedSkillIndex, this.player.skills.length - 1));
        }
    }

    playSkillEffect(data) {
        const { attacker, skill, result, target } = data;
        const attackerSprite = this.getAttackerSprite(attacker);

        this.audioManager.playSkillEffect(skill.effect);

        if (attackerSprite) {
            this.tweens.add({
                targets: attackerSprite,
                x: attackerSprite.x + (attacker === this.player ? 50 : -50),
                duration: 100,
                yoyo: true,
                ease: 'Power2'
            });
        }

        if (result.targets && result.targets.length > 0) {
            result.targets.forEach(t => {
                if (t.dodged) {
                    this.showFloatingText(t.target, '闪避!', 0x3498db);
                    this.audioManager.playDodge();
                } else if (t.healed > 0) {
                    this.showFloatingText(t.target, `+${t.healed}`, 0x2ecc71);
                    this.audioManager.playHeal();
                } else if (t.damage > 0) {
                    const targetSprite = this.getTargetSprite(t.target);
                    if (targetSprite) {
                        this.showFloatingText(t.target, `-${t.damage}`, t.crit ? 0xe67e22 : 0xe74c3c);
                        if (t.crit) {
                            this.audioManager.playCrit();
                        } else {
                            this.audioManager.playHit();
                        }
                        this.playHitEffect(targetSprite, t.crit);
                    }
                }
            });
        }

        this.playSkillVisualEffect(attacker, target, skill, result);
        this.updateUI();
    }

    playSkillVisualEffect(attacker, target, skill, result) {
        const { width, height } = this.game.config;

        const isAOE = skill.range === 'aoe';
        const aoeTargets = isAOE && result.targets ? result.targets.map(t => t.target) : null;

        const effects = {
            slash: () => this.createSlashEffect(attacker, target),
            heavy_slash: () => this.createHeavySlashEffect(attacker, target),
            whirlwind: () => this.createWhirlwindEffect(attacker),
            dragon_slash: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createDragonSlashEffect(attacker, t));
                } else {
                    this.createDragonSlashEffect(attacker, target);
                }
            },
            qi_ball: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createQiBallEffect(attacker, t));
                } else {
                    this.createQiBallEffect(attacker, target);
                }
            },
            fire_ball: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createFireBallEffect(attacker, t));
                } else {
                    this.createFireBallEffect(attacker, target);
                }
            },
            thunder: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createThunderEffect(t));
                } else {
                    this.createThunderEffect(target);
                }
            },
            meteor: () => this.createMeteorEffect(),
            needle: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createNeedleEffect(attacker, t));
                } else {
                    this.createNeedleEffect(attacker, target);
                }
            },
            heal_light: () => this.createHealEffect(attacker),
            poison_needle: () => {
                if (isAOE && aoeTargets) {
                    aoeTargets.forEach(t => this.createPoisonEffect(t));
                } else {
                    this.createPoisonEffect(target);
                }
            },
            holy_light: () => this.createHolyLightEffect(attacker)
        };

        if (effects[skill.effect]) {
            effects[skill.effect]();
        }
    }

    getTargetSprite(target) {
        if (!target) return null;
        if (target === this.player) {
            return this.playerSprite;
        }
        return this.enemySprites.find(s => s.getData('character') === target);
    }

    getAttackerSprite(attacker) {
        if (!attacker) return null;
        if (attacker === this.player) {
            return this.playerSprite;
        }
        return this.enemySprites.find(s => s.getData('character') === attacker);
    }

    getCharacterSprite(character) {
        if (!character) return null;
        if (character === this.player) {
            return this.playerSprite;
        }
        return this.enemySprites.find(s => s.getData('character') === character);
    }

    createSlashEffect(attacker, target) {
        if (!target) return;
        const sprite = this.getTargetSprite(target);
        if (!sprite) return;

        const slash = this.add.graphics();
        slash.lineStyle(4, 0xffffff, 1);
        slash.beginPath();
        slash.moveTo(sprite.x - 30, sprite.y - 50);
        slash.lineTo(sprite.x + 30, sprite.y + 10);
        slash.strokePath();

        this.tweens.add({
            targets: slash,
            alpha: { from: 1, to: 0 },
            scaleX: { from: 1, to: 2 },
            scaleY: { from: 1, to: 2 },
            duration: 200,
            onComplete: () => slash.destroy()
        });
    }

    createHeavySlashEffect(attacker, target) {
        if (!target) return;
        const sprite = this.getTargetSprite(target);
        if (!sprite) return;

        const slash = this.add.graphics();
        slash.fillStyle(0xff6600, 0.8);
        slash.fillRect(sprite.x - 40, sprite.y - 60, 80, 5);
        slash.fillRect(sprite.x - 35, sprite.y - 45, 70, 5);
        slash.fillRect(sprite.x - 30, sprite.y - 30, 60, 5);

        this.tweens.add({
            targets: slash,
            alpha: { from: 1, to: 0 },
            y: { from: 0, to: 30 },
            duration: 300,
            onComplete: () => slash.destroy()
        });
    }

    createWhirlwindEffect(attacker) {
        const sprite = this.getAttackerSprite(attacker);
        if (!sprite) return;

        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const blade = this.add.graphics();
            blade.fillStyle(0x4ecdc4, 0.6);
            blade.fillRect(
                sprite.x + Math.cos(angle) * 60 - 20,
                sprite.y + Math.sin(angle) * 60 - 2,
                40, 4
            );

            this.tweens.add({
                targets: blade,
                angle: { from: Phaser.Math.RadToDeg(angle), to: Phaser.Math.RadToDeg(angle) + 360 },
                alpha: { from: 1, to: 0 },
                duration: 400,
                onComplete: () => blade.destroy()
            });
        }
    }

    createDragonSlashEffect(attacker, target) {
        if (!target) return;
        const sprite = this.getTargetSprite(target);
        if (!sprite) return;

        const dragon = this.add.graphics();
        dragon.fillStyle(0xff4500, 0.9);
        dragon.fillCircle(sprite.x, sprite.y - 30, 50);
        dragon.fillStyle(0xff6600, 0.7);
        dragon.fillCircle(sprite.x - 20, sprite.y - 50, 35);
        dragon.fillCircle(sprite.x + 20, sprite.y - 50, 35);

        this.tweens.add({
            targets: dragon,
            scaleX: { from: 0.5, to: 1.5 },
            scaleY: { from: 0.5, to: 1.5 },
            alpha: { from: 1, to: 0 },
            duration: 500,
            onComplete: () => dragon.destroy()
        });

        this.cameras.main.shake(200, 0.01);
    }

    createQiBallEffect(attacker, target) {
        if (!target) return;
        const attackerSprite = this.getAttackerSprite(attacker);
        const targetSprite = this.getTargetSprite(target);
        if (!attackerSprite || !targetSprite) return;

        const ball = this.add.circle(attackerSprite.x, attackerSprite.y - 30, 10, 0x9b59b6);

        this.tweens.add({
            targets: ball,
            x: targetSprite.x,
            y: targetSprite.y - 30,
            scaleX: { from: 1, to: 2 },
            scaleY: { from: 1, to: 2 },
            duration: 200,
            onComplete: () => {
                ball.destroy();
                const explosion = this.add.circle(targetSprite.x, targetSprite.y - 30, 30, 0x9b59b6, 0.5);
                this.tweens.add({
                    targets: explosion,
                    alpha: { from: 1, to: 0 },
                    scaleX: { from: 1, to: 2 },
                    scaleY: { from: 1, to: 2 },
                    duration: 200,
                    onComplete: () => explosion.destroy()
                });
            }
        });
    }

    createFireBallEffect(attacker, target) {
        if (!target) return;
        const attackerSprite = this.getAttackerSprite(attacker);
        const targetSprite = this.getTargetSprite(target);
        if (!attackerSprite || !targetSprite) return;

        const fireBall = this.add.container(attackerSprite.x, attackerSprite.y - 30);
        const inner = this.add.circle(0, 0, 12, 0xff4500);
        const outer = this.add.circle(0, 0, 18, 0xff6600, 0.5);
        fireBall.add([outer, inner]);

        this.tweens.add({
            targets: fireBall,
            x: targetSprite.x,
            y: targetSprite.y - 30,
            duration: 250,
            onComplete: () => {
                fireBall.destroy();
                for (let i = 0; i < 6; i++) {
                    const flame = this.add.circle(
                        targetSprite.x + (Math.random() - 0.5) * 40,
                        targetSprite.y - 30 + (Math.random() - 0.5) * 40,
                        10 + Math.random() * 10,
                        0xff4500,
                        0.6
                    );
                    this.tweens.add({
                        targets: flame,
                        alpha: { from: 1, to: 0 },
                        scaleX: { from: 1, to: 0.5 },
                        scaleY: { from: 1, to: 0.5 },
                        y: { from: flame.y, to: flame.y - 30 },
                        duration: 400,
                        onComplete: () => flame.destroy()
                    });
                }
            }
        });
    }

    createThunderEffect(target) {
        if (!target) return;
        const sprite = this.getTargetSprite(target);
        if (!sprite) return;

        const thunder = this.add.graphics();
        thunder.lineStyle(4, 0xffff00, 1);
        thunder.beginPath();
        thunder.moveTo(sprite.x, 0);

        let y = 0;
        while (y < sprite.y) {
            y += 30;
            thunder.lineTo(sprite.x + (Math.random() - 0.5) * 40, y);
        }
        thunder.strokePath();

        this.tweens.add({
            targets: thunder,
            alpha: { from: 1, to: 0 },
            duration: 200,
            onComplete: () => thunder.destroy()
        });

        this.cameras.main.flash(100, 255, 255, 0);
    }

    createMeteorEffect() {
        const { width, height } = this.game.config;

        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const meteor = this.add.circle(
                    width * 0.5 + (Math.random() - 0.5) * 300,
                    0,
                    15,
                    0xff4500
                );

                this.tweens.add({
                    targets: meteor,
                    y: height - 200,
                    duration: 300,
                    ease: 'Cubic.easeIn',
                    onComplete: () => {
                        meteor.destroy();
                        const explosion = this.add.circle(meteor.x, meteor.y, 40, 0xff6600, 0.6);
                        this.tweens.add({
                            targets: explosion,
                            alpha: { from: 1, to: 0 },
                            scaleX: { from: 1, to: 2 },
                            scaleY: { from: 1, to: 2 },
                            duration: 300,
                            onComplete: () => explosion.destroy()
                        });
                    }
                });
            }, i * 100);
        }

        this.cameras.main.shake(500, 0.005);
    }

    createNeedleEffect(attacker, target) {
        if (!target) return;
        const attackerSprite = this.getAttackerSprite(attacker);
        const targetSprite = this.getTargetSprite(target);
        if (!attackerSprite || !targetSprite) return;

        const needle = this.add.rectangle(attackerSprite.x, attackerSprite.y - 30, 3, 15, 0xc0c0c0);

        this.tweens.add({
            targets: needle,
            x: targetSprite.x,
            y: targetSprite.y - 30,
            duration: 150,
            onComplete: () => needle.destroy()
        });
    }

    createHealEffect(attacker) {
        const sprite = this.getAttackerSprite(attacker);
        if (!sprite) return;

        for (let i = 0; i < 8; i++) {
            const particle = this.add.circle(
                sprite.x + (Math.random() - 0.5) * 40,
                sprite.y + (Math.random() - 0.5) * 60,
                5 + Math.random() * 5,
                0x2ecc71,
                0.8
            );

            this.tweens.add({
                targets: particle,
                y: particle.y - 60,
                alpha: { from: 1, to: 0 },
                duration: 600,
                onComplete: () => particle.destroy()
            });
        }
    }

    createPoisonEffect(target) {
        if (!target) return;
        const sprite = this.getTargetSprite(target);
        if (!sprite) return;

        for (let i = 0; i < 6; i++) {
            const particle = this.add.circle(
                sprite.x + (Math.random() - 0.5) * 50,
                sprite.y - 20 + (Math.random() - 0.5) * 40,
                8 + Math.random() * 8,
                0x9b59b6,
                0.6
            );

            this.tweens.add({
                targets: particle,
                y: particle.y - 40,
                alpha: { from: 1, to: 0 },
                duration: 800,
                onComplete: () => particle.destroy()
            });
        }
    }

    createHolyLightEffect(attacker) {
        const { width, height } = this.game.config;

        const light = this.add.rectangle(width / 2, height / 2, width, height, 0xffffaa, 0.3);

        this.tweens.add({
            targets: light,
            alpha: { from: 0.5, to: 0 },
            duration: 800,
            onComplete: () => light.destroy()
        });

        this.cameras.main.flash(200, 255, 255, 200);
    }

    playHitEffect(sprite, isCrit) {
        const color = isCrit ? 0xff6600 : 0xff0000;

        this.tweens.add({
            targets: sprite,
            x: sprite.x + (Math.random() - 0.5) * 10,
            duration: 50,
            yoyo: true,
            repeat: 3
        });

        const flash = this.add.rectangle(sprite.x, sprite.y - 20, 60, 80, color, 0.5);
        this.tweens.add({
            targets: flash,
            alpha: { from: 1, to: 0 },
            duration: 150,
            onComplete: () => flash.destroy()
        });
    }

    showFloatingText(character, text, color) {
        const sprite = this.getCharacterSprite(character);

        if (!sprite) return;

        const floatingText = this.add.text(sprite.x, sprite.y - 80, text, {
            fontSize: '18px',
            color: `#${color.toString(16).padStart(6, '0')}`,
            fontFamily: 'Microsoft YaHei',
            stroke: '#000000',
            strokeThickness: 3,
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: floatingText,
            y: floatingText.y - 50,
            alpha: { from: 1, to: 0 },
            duration: 1000,
            onComplete: () => floatingText.destroy()
        });
    }

    updateUI() {
        this.updateHpBar();
        this.updateMpBar();
        this.updateExpBar();
        this.updateStatsText();
        this.updateSkillCooldowns();
        this.updateBattleLog();
        this.updateEnemyStatus();
    }

    updateHpBar() {
        if (!this.uiElements.hpBar) return;
        this.uiElements.hpBar.clear();

        const hpPercent = this.player.hp / this.player.maxHp;
        this.uiElements.hpBar.fillStyle(hpPercent > 0.5 ? 0x2ecc71 : hpPercent > 0.25 ? 0xf39c12 : 0xe74c3c, 1);
        this.uiElements.hpBar.fillRect(55, 105, 200 * hpPercent, 18);

        if (this.uiElements.hpText) {
            this.uiElements.hpText.setText(`${this.player.hp}/${this.player.maxHp}`);
        }
    }

    updateMpBar() {
        if (!this.uiElements.mpBar) return;
        this.uiElements.mpBar.clear();

        const mpPercent = this.player.mp / this.player.maxMp;
        this.uiElements.mpBar.fillStyle(0x3498db, 1);
        this.uiElements.mpBar.fillRect(55, 130, 200 * mpPercent, 18);

        if (this.uiElements.mpText) {
            this.uiElements.mpText.setText(`${this.player.mp}/${this.player.maxMp}`);
        }
    }

    updateExpBar() {
        if (!this.uiElements.expBar) return;
        this.uiElements.expBar.clear();

        const expPercent = this.player.exp / this.player.expToNextLevel;
        this.uiElements.expBar.fillStyle(0xf39c12, 1);
        this.uiElements.expBar.fillRect(60, 155, 195 * expPercent, 12);
    }

    updateStatsText() {
        if (!this.uiElements.statsText) return;

        this.uiElements.statsText.setText(
            `攻:${this.player.attack} 防:${this.player.defense} 速:${this.player.speed}\n` +
            `暴击:${(this.player.critChance * 100).toFixed(0)}% 闪避:${(this.player.dodgeChance * 100).toFixed(0)}%`
        );
    }

    updateSkillCooldowns() {
        if (!this.uiElements.skillButtons) return;

        this.uiElements.skillButtons.forEach((btn, index) => {
            const skillId = this.player.skills[index];
            const bg = btn.getData('bg');
            const cooldown = this.player.skillCooldowns[skillId] || 0;

            if (cooldown > 0) {
                bg.setFillStyle(0x333333);
                bg.setStrokeStyle(2, 0x666666);
            } else if (this.player.mp < (SKILLS[skillId]?.mpCost || 0)) {
                bg.setFillStyle(0x2c1810);
                bg.setStrokeStyle(2, 0x664422);
            } else {
                bg.setFillStyle(0x0f3460);
                bg.setStrokeStyle(2, index === this.selectedSkillIndex ? 0xffe66d : 0x4ecdc4);
            }
        });
    }

    updateBattleLog() {
        const log = this.battleSystem.getBattleLog();
        const recentLog = log.slice(-5);

        this.uiElements.battleLog.forEach((textObj, i) => {
            const line = recentLog[i] || '';
            textObj.setText(line);
        });
    }

    updateEnemyStatus() {
        this.enemySprites.forEach((sprite, index) => {
            const enemy = this.enemies[index];
            if (!enemy) return;

            const body = sprite.getData('body');
            if (body) {
                if (!enemy.isAlive()) {
                    body.setFillStyle(0x666666);
                    sprite.setAlpha(0.5);
                }
            }

            const existingHpBar = sprite.getAt(7);
            if (existingHpBar) {
                sprite.remove(existingHpBar);
                existingHpBar.destroy();
            }

            const hpBg = this.add.rectangle(0, 50, 50, 6, 0x333333);
            const hpPercent = enemy.hp / enemy.maxHp;
            const hpFill = this.add.rectangle(-25 + 25 * hpPercent, 50, 50 * hpPercent, 6, 0xe74c3c);

            sprite.add([hpBg, hpFill]);
        });
    }

    showBattleResult(result) {
        const { width, height } = this.game.config;

        if (result.victory) {
            this.audioManager.playVictory();
            this.audioManager.playVictoryMusic();

            let totalExp = 0;
            let totalGold = 0;
            this.enemies.forEach(e => {
                totalExp += e.exp || 0;
                totalGold += e.gold || 0;
            });

            const leveledUp = this.player.gainExp(totalExp);
            this.player.gold += totalGold;

            this.showVictoryScreen(totalExp, totalGold, leveledUp);
        } else {
            this.audioManager.playDefeat();
            this.showDefeatScreen();
        }
    }

    showVictoryScreen(exp, gold, leveledUp) {
        const { width, height } = this.game.config;

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.95);
        panel.fillRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 15);
        panel.lineStyle(3, 0xffe66d);
        panel.strokeRoundedRect(width / 2 - 200, height / 2 - 150, 400, 300, 15);

        this.add.text(width / 2, height / 2 - 120, '战斗胜利！', {
            fontSize: '32px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 - 60, `获得经验: ${exp}`, {
            fontSize: '20px',
            color: '#4ecdc4',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 - 20, `获得金币: ${gold}`, {
            fontSize: '20px',
            color: '#ffd700',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        if (leveledUp) {
            this.add.text(width / 2, height / 2 + 20, '升级了！', {
                fontSize: '24px',
                color: '#ff6b6b',
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            this.audioManager.playLevelUp();
        }

        const continueBtnBg = this.add.rectangle(width / 2, height / 2 + 80, 160, 50, 0x4ecdc4);
        continueBtnBg.setStrokeStyle(2, 0x3da39a);
        continueBtnBg.setInteractive({ useHandCursor: true });

        const continueBtnText = this.add.text(width / 2, height / 2 + 80, '继续', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        continueBtnBg.on('pointerover', () => continueBtnBg.setFillStyle(0x45b7aa));
        continueBtnBg.on('pointerout', () => continueBtnBg.setFillStyle(0x4ecdc4));
        continueBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            if (this.currentLevel < 10) {
                this.scene.restart({
                    playerData: {
                        name: this.player.name,
                        class: this.player.class,
                        level: this.player.level,
                        exp: this.player.exp,
                        gold: this.player.gold
                    },
                    audioManager: this.audioManager,
                    level: this.currentLevel + 1
                });
            } else {
                this.showGameComplete();
            }
        });

        const menuBtnBg = this.add.rectangle(width / 2, height / 2 + 140, 160, 40, 0x0f3460);
        menuBtnBg.setStrokeStyle(2, 0x16213e);
        menuBtnBg.setInteractive({ useHandCursor: true });

        const menuBtnText = this.add.text(width / 2, height / 2 + 140, '返回菜单', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        menuBtnBg.on('pointerover', () => menuBtnBg.setFillStyle(0x16213e));
        menuBtnBg.on('pointerout', () => menuBtnBg.setFillStyle(0x0f3460));
        menuBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.audioManager.stopMusic();
            this.scene.start('MenuScene', {
                playerData: {
                    name: this.player.name,
                    class: this.player.class,
                    level: this.player.level,
                    exp: this.player.exp,
                    gold: this.player.gold
                },
                audioManager: this.audioManager
            });
        });
    }

    showDefeatScreen() {
        const { width, height } = this.game.config;

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

        const panel = this.add.graphics();
        panel.fillStyle(0x16213e, 0.95);
        panel.fillRoundedRect(width / 2 - 200, height / 2 - 120, 400, 240, 15);
        panel.lineStyle(3, 0xe74c3c);
        panel.strokeRoundedRect(width / 2 - 200, height / 2 - 120, 400, 240, 15);

        this.add.text(width / 2, height / 2 - 80, '战斗失败', {
            fontSize: '32px',
            color: '#e74c3c',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 - 20, '不要气馁，再接再厉！', {
            fontSize: '16px',
            color: '#a0a0a0',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const retryBtnBg = this.add.rectangle(width / 2, height / 2 + 40, 160, 50, 0x4ecdc4);
        retryBtnBg.setStrokeStyle(2, 0x3da39a);
        retryBtnBg.setInteractive({ useHandCursor: true });

        const retryBtnText = this.add.text(width / 2, height / 2 + 40, '重新挑战', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        retryBtnBg.on('pointerover', () => retryBtnBg.setFillStyle(0x45b7aa));
        retryBtnBg.on('pointerout', () => retryBtnBg.setFillStyle(0x4ecdc4));
        retryBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.scene.restart({
                playerData: {
                    name: this.player.name,
                    class: this.player.class,
                    level: this.player.level,
                    exp: this.player.exp,
                    gold: this.player.gold
                },
                audioManager: this.audioManager,
                level: this.currentLevel
            });
        });

        const menuBtnBg = this.add.rectangle(width / 2, height / 2 + 100, 160, 40, 0x0f3460);
        menuBtnBg.setStrokeStyle(2, 0x16213e);
        menuBtnBg.setInteractive({ useHandCursor: true });

        const menuBtnText = this.add.text(width / 2, height / 2 + 100, '返回菜单', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        menuBtnBg.on('pointerover', () => menuBtnBg.setFillStyle(0x16213e));
        menuBtnBg.on('pointerout', () => menuBtnBg.setFillStyle(0x0f3460));
        menuBtnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.audioManager.stopMusic();
            this.scene.start('MenuScene', {
                playerData: {
                    name: this.player.name,
                    class: this.player.class,
                    level: this.player.level,
                    exp: this.player.exp,
                    gold: this.player.gold
                },
                audioManager: this.audioManager
            });
        });
    }

    showGameComplete() {
        const { width, height } = this.game.config;

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);

        this.add.text(width / 2, height / 2 - 100, '恭喜通关！', {
            fontSize: '48px',
            color: '#ffe66d',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2, '你已成为一代大侠！', {
            fontSize: '24px',
            color: '#4ecdc4',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 50, `最终等级: Lv.${this.player.level}`, {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        const btnBg = this.add.rectangle(width / 2, height / 2 + 130, 180, 50, 0x4ecdc4);
        btnBg.setStrokeStyle(2, 0x3da39a);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(width / 2, height / 2 + 130, '返回主菜单', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        }).setOrigin(0.5);

        btnBg.on('pointerover', () => btnBg.setFillStyle(0x45b7aa));
        btnBg.on('pointerout', () => btnBg.setFillStyle(0x4ecdc4));
        btnBg.on('pointerdown', () => {
            this.audioManager.playButtonClick();
            this.audioManager.stopMusic();
            this.scene.start('MenuScene', {
                playerData: {
                    name: this.player.name,
                    class: this.player.class,
                    level: this.player.level,
                    exp: this.player.exp,
                    gold: this.player.gold
                },
                audioManager: this.audioManager
            });
        });
    }

    update() {
        if (this.battleSystem.battleActive) {
            this.updateUI();
        }
    }
}

export default BattleScene;
