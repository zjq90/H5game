class TrainingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TrainingScene' });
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
        this.createTrainingHUD();

        this.keys = {
            esc: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
            r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)
        };

        this.roundStarted = true;
    }

    createBackground() {
        const bg = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.HEIGHT / 2,
            GAME_CONFIG.WIDTH,
            GAME_CONFIG.HEIGHT,
            0x2d3436
        );

        const gridSize = 50;
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x636e72, 0.5);

        for (let x = 0; x <= GAME_CONFIG.WIDTH; x += gridSize) {
            gridGraphics.moveTo(x, 0);
            gridGraphics.lineTo(x, GAME_CONFIG.HEIGHT);
        }

        for (let y = 0; y <= GAME_CONFIG.HEIGHT; y += gridSize) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(GAME_CONFIG.WIDTH, y);
        }

        gridGraphics.strokePath();
    }

    createArena() {
        const ground = this.add.rectangle(
            GAME_CONFIG.WIDTH / 2,
            GAME_CONFIG.GROUND_Y,
            GAME_CONFIG.WIDTH,
            4,
            0x74b9ff
        );
    }

    createFighters() {
        this.player = new Player(this, 300, GAME_CONFIG.GROUND_Y);
        this.enemy = new AI(this, GAME_CONFIG.WIDTH - 300, GAME_CONFIG.GROUND_Y);
        this.enemy.setDifficulty(1);
    }

    createProjectiles() {
        this.projectiles = this.add.group();
    }

    createTrainingHUD() {
        const title = this.add.text(
            GAME_CONFIG.WIDTH / 2, 50, 'TRAINING MODE', {
                fontFamily: 'Arial',
                fontSize: '32px',
                fill: '#74b9ff',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        title.setOrigin(0.5);

        const controls = this.add.text(
            20, GAME_CONFIG.HEIGHT - 80,
            'R - Reset Position | ESC - Return to Menu', {
                fontFamily: 'Arial',
                fontSize: '16px',
                fill: '#aaaaaa'
            }
        );

        const moveList = this.add.text(
            20, GAME_CONFIG.HEIGHT - 200,
            'CONTROLS:\n↑ ↓ ← → - Move\nJ - Light Punch\nK - Medium Punch\nL - Heavy Punch\nU - Light Kick\nI - Medium Kick\nO - Heavy Kick\n← + → - Block\n↓ → J - Hadouken (Special)', {
                fontFamily: 'Arial',
                fontSize: '14px',
                fill: '#ffffff'
            }
        );
    }

    update(time, delta) {
        if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
            this.scene.start('MenuScene');
            return;
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
            this.resetPositions();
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

        if (this.player.health <= 0) {
            this.player.health = this.player.maxHealth;
        }
        if (this.enemy.health <= 0) {
            this.enemy.health = this.enemy.maxHealth;
        }
    }

    updateFighter(fighter) {
        fighter.update();
        this.physicsSystem.update(fighter);
    }

    resetPositions() {
        this.player.x = 300;
        this.enemy.x = GAME_CONFIG.WIDTH - 300;
        this.player.reset();
        this.enemy.reset();
        this.player.facingRight = true;
        this.enemy.facingRight = false;

        this.projectiles.clear(true, true);
    }
}
