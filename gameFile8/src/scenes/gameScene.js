class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.level = data.level || 1;
        this.levelConfig = GameConfig.levels[this.level];
    }

    preload() {
    }

    create() {
        AnimationSystem.createPlaceholderGraphics(this);
        AnimationSystem.createPlayerAnimations(this);
        AnimationSystem.createEnemyAnimations(this);
        
        this.physics.world.setBounds(0, 0, this.levelConfig.width, GameConfig.height);
        
        this.createBackground();
        this.createGround();
        
        this.combatSystem = new CombatSystem(this);
        this.effects = new EffectManager(this);
        
        this.players = [];
        this.enemies = [];
        
        this.createPlayers();
        this.createEnemies();
        
        this.setupCamera();
        this.createUI();
        
        this.currentWave = 0;
        this.spawnWave();
    }

    createBackground() {
        const bgColors = {
            1: [0x87CEEB, 0x4a90a4, 0x2d5a3d],
            2: [0x2d2d2d, 0x4a4a4a, 0x1a1a1a],
            3: [0x1a0a1a, 0x2d1a2d, 0x0a050a]
        };
        const colors = bgColors[this.level] || bgColors[1];
        
        this.backgroundFar = this.add.rectangle(
            this.levelConfig.width / 2,
            GameConfig.height / 2,
            this.levelConfig.width,
            GameConfig.height,
            colors[0]
        );
        this.backgroundFar.setScrollFactor(0.2);
        
        this.backgroundMid = this.add.rectangle(
            this.levelConfig.width / 2,
            GameConfig.height / 2,
            this.levelConfig.width,
            GameConfig.height,
            colors[1]
        );
        this.backgroundMid.setScrollFactor(0.5);
        this.backgroundMid.setAlpha(0.5);
        
        this.backgroundNear = this.add.rectangle(
            this.levelConfig.width / 2,
            GameConfig.height / 2,
            this.levelConfig.width,
            GameConfig.height,
            colors[2]
        );
        this.backgroundNear.setScrollFactor(0.8);
        this.backgroundNear.setAlpha(0.3);
        
        this.createDecorations();
    }

    createDecorations() {
        for (let i = 0; i < this.levelConfig.width / 200; i++) {
            const x = i * 200 + 100;
            
            if (this.level === 1) {
                const building = this.add.rectangle(x, GameConfig.height - 150, 80, 200, 0x666688);
                building.setScrollFactor(0.5);
                
                for (let j = 0; j < 4; j++) {
                    for (let k = 0; k < 3; k++) {
                        const window = this.add.rectangle(
                            x - 25 + k * 25,
                            GameConfig.height - 200 + j * 40,
                            15,
                            20,
                            0xffffaa
                        );
                        window.setScrollFactor(0.5);
                    }
                }
            } else if (this.level === 2) {
                const pipe = this.add.rectangle(x, GameConfig.height - 100, 30, 150, 0x555555);
                pipe.setScrollFactor(0.6);
                
                const gear = this.add.circle(x, GameConfig.height - 180, 25, 0x888888);
                gear.setScrollFactor(0.6);
            }
        }
    }

    createGround() {
        this.ground = this.physics.add.staticGroup();
        
        const ground = this.ground.create(this.levelConfig.width / 2, GameConfig.height - 20);
        ground.displayWidth = this.levelConfig.width;
        ground.displayHeight = 40;
        ground.setVisible(false);
        ground.refreshBody();
        
        const groundVisual = this.add.rectangle(
            this.levelConfig.width / 2,
            GameConfig.height - 20,
            this.levelConfig.width,
            40,
            0x4a3728
        );
        groundVisual.setDepth(1);
        
        const topLine = this.add.rectangle(
            this.levelConfig.width / 2,
            GameConfig.height - 40,
            this.levelConfig.width,
            4,
            0x6b5344
        );
        topLine.setDepth(1);
    }

    createPlayers() {
        const player1 = new Player(this, 150, GameConfig.height - 100, 1);
        this.add.existing(player1);
        this.players.push(player1);
        player1.initHurtbox();
        
        const player2 = new Player(this, 250, GameConfig.height - 100, 2);
        this.add.existing(player2);
        this.players.push(player2);
        player2.initHurtbox();
    }

    createEnemies() {
    }

    spawnWave() {
        if (this.currentWave >= this.levelConfig.waves.length) {
            this.levelComplete();
            return;
        }
        
        const wave = this.levelConfig.waves[this.currentWave];
        
        wave.enemies.forEach(enemyConfig => {
            const enemy = new Enemy(
                this,
                enemyConfig.x,
                GameConfig.height - 100,
                enemyConfig.type
            );
            this.add.existing(enemy);
            this.enemies.push(enemy);
            enemy.initHurtbox();
        });
        
        this.showWaveText(this.currentWave + 1);
    }

    showWaveText(waveNumber) {
        const text = this.add.text(
            GameConfig.width / 2,
            GameConfig.height / 2 - 50,
            `WAVE ${waveNumber}`,
            {
                fontFamily: 'Arial',
                fontSize: '48px',
                fontWeight: 'bold',
                fill: '#ff4444',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        text.setOrigin(0.5);
        text.setScrollFactor(0);
        text.setAlpha(0);
        
        this.tweens.add({
            targets: text,
            alpha: 1,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            hold: 1000,
            onComplete: () => {
                text.destroy();
            }
        });
    }

    checkWaveComplete() {
        const aliveEnemies = this.enemies.filter(e => !e.isDead && e.active);
        
        if (aliveEnemies.length === 0) {
            this.currentWave++;
            this.time.delayedCall(1500, () => {
                this.spawnWave();
            });
        }
    }

    setupCamera() {
        this.cameras.main.setBounds(0, 0, this.levelConfig.width, GameConfig.height);
        
        this.cameras.main.startFollow(
            this.players[0],
            true,
            0.1,
            0.1
        );
    }

    createUI() {
        this.uiContainer = this.add.container(0, 0);
        this.uiContainer.setScrollFactor(0);
        this.uiContainer.setDepth(100);
        
        this.players.forEach((player, index) => {
            const y = 20 + index * 45;
            
            const bg = this.add.rectangle(20, y, 204, 24, 0x000000, 0.7);
            bg.setOrigin(0, 0.5);
            
            const bar = this.add.rectangle(22, y, 200 * (player.health / player.maxHealth), 20, 0x44ff44);
            bar.setOrigin(0, 0.5);
            
            const label = this.add.text(25, y, `P${player.playerNumber}`, {
                fontSize: '14px',
                fill: '#ffffff'
            });
            label.setOrigin(0, 0.5);
            
            player.uiBar = bar;
            
            this.uiContainer.add([bg, bar, label]);
        });
        
        const levelText = this.add.text(
            GameConfig.width - 20,
            20,
            `LEVEL ${this.level} - ${this.levelConfig.name}`,
            {
                fontSize: '18px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        levelText.setOrigin(1, 0);
        this.uiContainer.add(levelText);
    }

    updateUI() {
        this.players.forEach(player => {
            if (player.uiBar) {
                player.uiBar.width = 200 * Math.max(0, player.health / player.maxHealth);
                player.uiBar.fillColor = player.health > player.maxHealth * 0.3 ? 0x44ff44 : 0xff4444;
            }
        });
    }

    update(time, delta) {
        this.players.forEach(player => {
            player.update(time, delta);
        });
        
        this.enemies.forEach(enemy => {
            enemy.update(time, delta);
        });
        
        this.effects.update(delta);
        
        const collisions = this.combatSystem.checkCollisions();
        collisions.forEach(collision => {
            if (collision.defender.type === 'enemy') {
                collision.defender.takeDamage(collision.damage, collision.attacker);
                collision.attacker.incrementHitCount();
                this.effects.screenShake(0.01, 100);
            } else if (collision.defender.type === 'player') {
                collision.defender.takeDamage(collision.damage, collision.attacker);
            }
        });
        
        this.updateUI();
        
        this.checkWaveComplete();
        
        const alivePlayers = this.players.filter(p => !p.isDead);
        if (alivePlayers.length === 0) {
            this.gameOver();
        }
    }

    levelComplete() {
        const text = this.add.text(
            GameConfig.width / 2,
            GameConfig.height / 2,
            'LEVEL COMPLETE!',
            {
                fontFamily: 'Arial',
                fontSize: '64px',
                fontWeight: 'bold',
                fill: '#ffff00',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        text.setOrigin(0.5);
        text.setScrollFactor(0);
        text.setScale(0);
        
        this.tweens.add({
            targets: text,
            scale: 1,
            duration: 500,
            ease: 'Bounce'
        });
        
        this.time.delayedCall(3000, () => {
            this.returnToMenu();
        });
    }

    gameOver() {
        const text = this.add.text(
            GameConfig.width / 2,
            GameConfig.height / 2,
            'GAME OVER',
            {
                fontFamily: 'Arial',
                fontSize: '64px',
                fontWeight: 'bold',
                fill: '#ff0000',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        text.setOrigin(0.5);
        text.setScrollFactor(0);
        
        this.time.delayedCall(3000, () => {
            this.returnToMenu();
        });
    }

    returnToMenu() {
        this.scene.stop();
        document.getElementById('level-select').style.display = 'flex';
    }
}