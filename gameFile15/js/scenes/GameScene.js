class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.isPaused = false;
        this.isGameOver = false;
    }

    create() {
        this.add.image(400, 300, 'starfield');
        
        this.isPaused = false;
        this.isGameOver = false;
        
        this.player = new Player(this, 400, 520);
        this.enemyManager = new EnemyManager(this);
        this.powerUpManager = new PowerUpManager(this);
        this.explosionManager = new ExplosionManager(this);
        
        this.enemyManager.createWave(1);
        
        this.setupCollisions();
        
        this.keyP = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
        
        this.events.on('resume', () => {
            this.isPaused = false;
        });
        
        this.events.on('pause', () => {
        });
        
        this.scene.launch('UIScene');
    }

    setupCollisions() {
        this.physics.add.overlap(
            this.player.getBullets(), this.enemyManager.getEnemies(),
            this.handleBulletEnemyCollision, null, this
        );
        
        this.physics.add.overlap(
            this.enemyManager.getEnemyBullets(), this.player.getSprite(),
            this.handleEnemyBulletPlayerCollision, null, this
        );
        
        this.physics.add.overlap(
            this.player.getSprite(), this.enemyManager.getEnemies(),
            this.handlePlayerEnemyCollision, null, this
        );
        
        this.physics.add.overlap(
            this.player.getSprite(), this.powerUpManager.getPowerUps(),
            this.handlePlayerPowerUpCollision, null, this
        );
    }

    handleBulletEnemyCollision(bullet, enemySprite) {
        if (!bullet.active || !enemySprite.active) return;
        
        bullet.setActive(false);
        bullet.setVisible(false);
        if (bullet.body) bullet.body.destroy();
        
        const enemy = enemySprite.parent;
        if (enemy && enemy.takeDamage()) {
            this.explosionManager.createExplosion(enemySprite.x, enemySprite.y);
            this.player.addScore(enemy.getScore());
            this.powerUpManager.spawnPowerUp(enemySprite.x, enemySprite.y);
            enemy.destroy();
        }
    }

    handleEnemyBulletPlayerCollision(bullet, playerSprite) {
        if (!bullet.active) return;
        
        bullet.setActive(false);
        bullet.setVisible(false);
        if (bullet.body) bullet.body.destroy();
        
        this.handlePlayerDamage();
    }

    handlePlayerEnemyCollision(playerSprite, enemySprite) {
        if (!enemySprite.active) return;
        
        const enemy = enemySprite.parent;
        if (enemy) {
            this.explosionManager.createExplosion(enemySprite.x, enemySprite.y);
            enemy.destroy();
        }
        
        this.handlePlayerDamage();
    }

    handlePlayerPowerUpCollision(playerSprite, powerUp) {
        if (!powerUp.active) return;
        
        powerUp.setActive(false);
        powerUp.setVisible(false);
        if (powerUp.body) powerUp.body.destroy();
        
        this.player.powerUp();
    }

    handlePlayerDamage() {
        if (this.player.takeDamage()) {
            this.gameOver();
        } else {
            this.explosionManager.createExplosion(
                this.player.getSprite().x,
                this.player.getSprite().y,
                0.5
            );
        }
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver) return;
        
        this.player.update(time, delta);
        
        const reachedBottom = this.enemyManager.update(time, delta);
        if (reachedBottom) {
            this.gameOver();
            return;
        }
        
        if (this.enemyManager.isWaveComplete()) {
            this.nextWave();
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.keyP)) {
            this.togglePause();
        }
    }

    nextWave() {
        const nextWaveNum = this.enemyManager.getWave() + 1;
        this.enemyManager.createWave(nextWaveNum);
        
        this.add.text(400, 300, '第 ' + nextWaveNum + ' 波!', {
            fontSize: '48px',
            fill: '#ffff00',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(100);
        
        this.time.delayedCall(1500, (text) => {
            text.destroy();
        }, [this.children.list[this.children.list.length - 1]]);
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.scene.pause();
        } else {
            this.scene.resume();
        }
        this.events.emit('togglePause', this.isPaused);
    }

    gameOver() {
        this.isGameOver = true;
        audioManager.stopBGM();
        audioManager.play('gameOver');
        
        this.explosionManager.createExplosion(
            this.player.getSprite().x,
            this.player.getSprite().y,
            2
        );
        
        this.time.delayedCall(1000, () => {
            this.scene.pause();
            this.events.emit('gameOver', {
                score: this.player.score,
                wave: this.enemyManager.getWave()
            });
        });
    }

    restart() {
        this.scene.restart();
    }

    getPlayerData() {
        return {
            score: this.player.score,
            lives: this.player.lives,
            weaponLevel: this.player.weaponLevel,
            wave: this.enemyManager.getWave()
        };
    }
}