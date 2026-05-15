class BattleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BattleScene' });
    }

    init(data) {
        this.currentLevel = data.level || 1;
        this.mode = data.mode || 'single';
        this.levelData = LEVELS[this.currentLevel - 1];
        this.roundTime = GAME_CONFIG.ROUND_TIME;
        this.isPaused = false;
        this.roundEnded = false;
    }

    create() {
        this.audioSystem = new AudioSystem(this);
        this.audioSystem.init();

        this.physicsSystem = new PhysicsSystem(this);
        this.combatSystem = new CombatSystem(this);

        this.createBackground();
        this.createArena();
        this.createFighters();
        this.createProjectiles();
        this.createHUD();

        this.startRound();

        this.keys = {
            esc: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
        };
    }

    createBackground() {
        const bgColors = [0x1a472a, 0x2c3e50, 0x4a235a, 0x7b241c, 0x154360];
        const bgColor = bgColors[(this.currentLevel - 1) % bgColors.length];

        const bg = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            GAME_CONFIG.WIDTH,
            GAME_CONFIG.HEIGHT,
            bgColor
        );

        const backgroundElements = this.add.container(0, 0);

        for (let i = 0; i < 5; i++) {
            const building = this.add.rectangle(
                100 + i * 250,
                GAME_CONFIG.HEIGHT - 150,
                200,
                300 + Math.random() * 100,
                0x000000,
                0.3
            );
            backgroundElements.add(building);
        }

        const audience = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT - 180,
            GAME_CONFIG.WIDTH,
            80,
            0x000000,
            0.4
        );
        backgroundElements.add(audience);
    }

    createArena() {
        const ground = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.GROUND_Y,
            GAME_CONFIG.WIDTH,
            4,
            0x8b4513
        );

        const leftWall = this.add.rectangle(50, GAME_CONFIG.HEIGHT / 2, 10, GAME_CONFIG.HEIGHT, 0x666666);
        const rightWall = this.add.rectangle(GAME_CONFIG.WIDTH - 50, GAME_CONFIG.HEIGHT / 2, 10, GAME_CONFIG.HEIGHT, 0x666666);
    }

    createFighters() {
        this.player = new Player(this, 300, GAME_CONFIG.GROUND_Y);

        if (this.levelData.boss) {
            this.enemy = new Boss(this, GAME_CONFIG.WIDTH - 300, GAME_CONFIG.GROUND_Y, {
                bossName: this.levelData.bossName
            });
        } else {
            this.enemy = new AI(this, GAME_CONFIG.WIDTH - 300, GAME_CONFIG.GROUND_Y);
        }

        this.enemy.setDifficulty(this.levelData.difficulty);
    }

    createProjectiles() {
        this.projectiles = this.add.group();
    }

    createHUD() {
        this.hud = new HUD(this);

        if (this.levelData.boss) {
            this.hud.updateEnemyName(this.levelData.bossName);
        } else {
            this.hud.updateEnemyName(`FIGHTER ${this.currentLevel}`);
        }
    }

    startRound() {
        this.roundTime = GAME_CONFIG.ROUND_TIME;
        this.roundEnded = false;

        this.player.reset();
        this.enemy.reset();

        this.player.x = 300;
        this.enemy.x = GAME_CONFIG.WIDTH - 300;

        this.player.facingRight = true;
        this.enemy.facingRight = false;

        this.hud.showRoundMessage('READY?', 1000);

        this.time.delayedCall(1500, () => {
            this.hud.showRoundMessage('FIGHT!', 1000);
        });

        this.time.delayedCall(2500, () => {
            this.roundStarted = true;
        });
    }

    update(time, delta) {
        if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
            this.scene.start('MenuScene');
            return;
        }

        if (!this.roundStarted || this.roundEnded || this.isPaused) {
            return;
        }

        this.roundTime -= delta / 1000;
        this.hud.updateTimer(this.roundTime);

        if (this.roundTime <= 0) {
            this.endRound(null);
            return;
        }

        this.updateFighter(this.player);
        this.updateFighter(this.enemy);

        this.physicsSystem.checkCharacterCollision(this.player, this.enemy);
        
        this.physicsSystem.applyPosition(this.player);
        this.physicsSystem.applyPosition(this.enemy);

        if (this.player.isAttacking && this.player.hitboxActive) {
            this.combatSystem.checkAttack(this.player, this.enemy);
        }

        if (this.enemy.isAttacking && this.enemy.hitboxActive) {
            this.combatSystem.checkAttack(this.enemy, this.player);
        }

        this.physicsSystem.updateProjectiles(this.projectiles, this.enemy, this.player);

        this.combatSystem.update(time, delta);
    }

    updateFighter(fighter) {
        fighter.update();
        this.physicsSystem.update(fighter);
    }

    endRound(loser) {
        this.roundEnded = true;

        let winner;
        if (loser === this.player) {
            winner = 'CPU';
        } else if (loser === this.enemy) {
            winner = 'PLAYER 1';
        } else {
            if (this.player.health > this.enemy.health) {
                winner = 'PLAYER 1';
            } else if (this.enemy.health > this.player.health) {
                winner = 'CPU';
            } else {
                winner = 'DRAW';
            }
        }

        this.hud.showWinMessage(winner);

        this.time.delayedCall(3000, () => {
            if (winner === 'PLAYER 1' && this.mode === 'arcade' && this.currentLevel < LEVELS.length) {
                this.scene.start('BattleScene', {
                    level: this.currentLevel + 1,
                    mode: 'arcade'
                });
            } else {
                this.scene.start('MenuScene');
            }
        });
    }

    showBossPhaseMessage(bossName, phase) {
        const message = this.add.text(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2 - 50,
            `${bossName} - PHASE ${phase}`, {
                fontFamily: 'Arial',
                fontSize: '48px',
                fill: '#ff0000',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        message.setOrigin(0.5);
        message.setAlpha(0);

        this.tweens.add({
            targets: message,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });

        this.time.delayedCall(2000, () => {
            this.tweens.add({
                targets: message,
                alpha: 0,
                duration: 300,
                onComplete: () => message.destroy()
            });
        });
    }
}
