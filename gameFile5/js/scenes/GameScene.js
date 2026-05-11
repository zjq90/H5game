class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.GAME });
        
        this.player = null;
        this.enemies = null;
        this.boss = null;
        this.ground = null;
        this.platforms = null;
        this.traps = null;
        this.destructibles = null;
        this.powerUpSpawner = null;
        this.enemyBulletPool = null;
        this.inputManager = null;
        this.audioManager = null;
        
        this.mapWidth = 4000;
        this.mapHeight = GameConfig.HEIGHT;
        this.cameraFollow = true;
        this.levelComplete = false;
        this.bossSpawned = false;
        this.spawnTimer = 0;
        this.spawnInterval = 3000;
        
        this.timeRemaining = null;
        this.hudText = null;
        this.healthHearts = null;
        this.bossHealthBar = null;
    }
    
    create() {
        console.log('GameScene.create() 开始执行');
        
        try {
            console.log('初始化 AudioManager...');
            this.audioManager = new AudioManager(this);
            this.audioManager.loadSounds();
            this.audioManager.playBGM('game');
            
            console.log('初始化 InputManager...');
            this.inputManager = new InputManager(this);
            
            console.log('初始化 EnemyBulletPool...');
            this.enemyBulletPool = new EnemyBulletPool(this);
            
            console.log('初始化 PowerUpSpawner...');
            this.powerUpSpawner = new PowerUpSpawner(this);
            
            this.physics.world.gravity.y = GameConfig.GRAVITY;
            
            console.log('创建世界...');
            this.createWorld();
            
            console.log('创建玩家...');
            this.createPlayer();
            
            console.log('创建 HUD...');
            this.createHUD();
            
            console.log('创建敌人系统...');
            this.createEnemies();
            
            console.log('设置碰撞...');
            this.setupCollisions();
            
            const timeLimit = getTimeLimit();
            if (timeLimit) {
                this.timeRemaining = timeLimit;
            }
            
            this.cameras.main.setBackgroundColor(0x1a1a2e);
            this.cameras.main.setBounds(0, 0, this.mapWidth, this.mapHeight);
            this.physics.world.setBounds(0, 0, this.mapWidth, this.mapHeight);
            
            console.log('GameScene.create() 执行完成');
        } catch (error) {
            console.error('GameScene.create() 出错:', error);
            console.error(error.stack);
        }
    }
    
    createWorld() {
        this.ground = this.physics.add.staticGroup();
        
        for (let i = 0; i < this.mapWidth; i += 64) {
            const groundTile = this.add.rectangle(
                i + 32,
                GameConfig.HEIGHT - 16,
                64,
                32,
                0x4a4a4a
            );
            this.physics.add.existing(groundTile, true);
            this.ground.add(groundTile);
        }
        
        this.platformManager = new MovingPlatformManager(this);
        this.trapManager = new TrapManager(this);
        this.destructibleManager = new DestructibleManager(this);
        this.createLevelContent();
    }
    
    createLevelContent() {
        this.platformManager.create(400, GameConfig.HEIGHT - 150, {
            width: 120,
            height: 20,
            moveType: 'horizontal',
            range: 150,
            speed: 50
        });
        
        this.platformManager.create(800, GameConfig.HEIGHT - 200, {
            width: 100,
            height: 20,
            moveType: 'vertical',
            range: 100,
            speed: 40
        });
        
        this.platformManager.create(1500, GameConfig.HEIGHT - 180, {
            width: 80,
            height: 20,
            moveType: 'horizontal',
            range: 200,
            speed: 60
        });
        
        this.platformManager.create(2500, GameConfig.HEIGHT - 160, {
            width: 100,
            height: 20,
            moveType: 'horizontal',
            range: 150,
            speed: 50
        });
        
        this.trapManager.create(600, GameConfig.HEIGHT - 48, {
            width: 80,
            height: 20,
            type: 'spike'
        });
        
        this.trapManager.create(1200, GameConfig.HEIGHT - 48, {
            width: 60,
            height: 20,
            type: 'spike'
        });
        
        this.trapManager.create(2000, GameConfig.HEIGHT - 48, {
            width: 100,
            height: 20,
            type: 'fire',
            damage: 1
        });
        
        this.destructibleManager.create(500, GameConfig.HEIGHT - 80, {
            width: 40,
            height: 40,
            health: 20
        });
        
        this.destructibleManager.create(900, GameConfig.HEIGHT - 80, {
            width: 60,
            height: 60,
            health: 30
        });
        
        this.destructibleManager.create(1800, GameConfig.HEIGHT - 80, {
            width: 40,
            height: 40,
            health: 20
        });
        
        this.destructibleManager.create(2800, GameConfig.HEIGHT - 80, {
            width: 80,
            height: 60,
            health: 40
        });
        
        this.createStaticPlatforms();
    }
    
    createStaticPlatforms() {
        const platformPositions = [
            { x: 300, y: GameConfig.HEIGHT - 100, width: 100 },
            { x: 700, y: GameConfig.HEIGHT - 150, width: 80 },
            { x: 1100, y: GameConfig.HEIGHT - 130, width: 120 },
            { x: 1600, y: GameConfig.HEIGHT - 160, width: 100 },
            { x: 2200, y: GameConfig.HEIGHT - 120, width: 150 },
            { x: 2700, y: GameConfig.HEIGHT - 180, width: 90 },
            { x: 3200, y: GameConfig.HEIGHT - 140, width: 120 }
        ];
        
        platformPositions.forEach(pos => {
            const platform = this.add.rectangle(
                pos.x + pos.width / 2,
                pos.y,
                pos.width,
                20,
                0x8B4513
            );
            this.physics.add.existing(platform, true);
            if (!this.staticPlatforms) {
                this.staticPlatforms = this.physics.add.staticGroup();
            }
            this.staticPlatforms.add(platform);
        });
    }
    
    createPlayer() {
        console.log('开始创建玩家...');
        
        const startX = 100;
        const startY = GameConfig.HEIGHT - 100;
        
        this.player = new Player(this, startX, startY);
        this.player.bombs = 2;
        
        if (this.player && this.player.active) {
            this.cameras.main.startFollow(this.player, false, 0.1, 0.1);
            console.log('玩家创建成功，开始跟随');
        } else {
            console.error('玩家创建失败');
        }
        
        GlobalState.checkpoint = { x: startX, y: startY };
    }
    
    createEnemies() {
        this.enemies = this.physics.add.group({
            runChildUpdate: true
        });
        
        this.enemySpawnPoints = [
            { x: 600, type: 'grunt' },
            { x: 1000, type: 'gunner' },
            { x: 1400, type: 'grunt' },
            { x: 1700, type: 'grunt' },
            { x: 2000, type: 'gunner' },
            { x: 2300, type: 'grunt' },
            { x: 2600, type: 'gunner' },
            { x: 3000, type: 'grunt' },
            { x: 3300, type: 'gunner' }
        ];
        
        this.spawnedEnemies = new Set();
    }
    
    spawnEnemy(x, type) {
        let enemy;
        
        switch (type) {
            case 'grunt':
                enemy = new Grunt(this, x, GameConfig.HEIGHT - 60);
                break;
            case 'gunner':
                enemy = new Gunner(this, x, GameConfig.HEIGHT - 60);
                break;
            default:
                enemy = new Grunt(this, x, GameConfig.HEIGHT - 60);
        }
        
        if (enemy) {
            this.enemies.add(enemy);
        }
        
        return enemy;
    }
    
    spawnBoss() {
        if (this.bossSpawned) return;
        this.bossSpawned = true;
        
        this.boss = new Boss(this, this.mapWidth - 300, GameConfig.HEIGHT - 150);
        this.enemies.add(this.boss);
        
        this.cameraFollow = false;
        this.cameras.main.stopFollow();
        
        this.tweens.add({
            targets: this.cameras.main,
            scrollX: this.mapWidth - GameConfig.WIDTH,
            duration: 1000,
            ease: 'Power2'
        });
        
        this.audioManager.playBGM('boss');
        this.createBossHUD();
    }
    
    setupCollisions() {
        try {
            console.log('开始设置碰撞...');
            
            if (this.player && this.player.active && this.ground) {
                this.physics.add.collider(this.player, this.ground);
                console.log('玩家-地面碰撞已设置');
            }
            
            if (this.player && this.staticPlatforms) {
                this.physics.add.collider(this.player, this.staticPlatforms);
                console.log('玩家-静态平台碰撞已设置');
            }
            
            if (this.player && this.platformManager) {
                this.physics.add.collider(this.player, this.platformManager.getGroup());
                console.log('玩家-移动平台碰撞已设置');
            }
            
            if (this.enemies && this.ground) {
                this.physics.add.collider(this.enemies, this.ground);
                console.log('敌人-地面碰撞已设置');
            }
            
            if (this.player && this.player.weaponManager) {
                const bulletGroups = this.player.weaponManager.getAllBulletGroups();
                console.log(`子弹组数量: ${bulletGroups.length}`);
                
                bulletGroups.forEach(bulletGroup => {
                    if (this.enemies) {
                        this.physics.add.overlap(
                            bulletGroup,
                            this.enemies,
                            this.bulletHitEnemy,
                            null,
                            this
                        );
                    }
                    
                    if (this.destructibleManager) {
                        this.physics.add.overlap(
                            bulletGroup,
                            this.destructibleManager.getGroup(),
                            this.bulletHitDestructible,
                            null,
                            this
                        );
                    }
                });
                console.log('子弹碰撞已设置');
            }
            
            if (this.enemyBulletPool && this.player) {
                this.physics.add.overlap(
                    this.enemyBulletPool.getGroup(),
                    this.player,
                    this.enemyBulletHitPlayer,
                    null,
                    this
                );
                console.log('敌人子弹碰撞已设置');
            }
            
            if (this.player && this.enemies) {
                this.physics.add.overlap(
                    this.player,
                    this.enemies,
                    this.playerCollideEnemy,
                    null,
                    this
                );
                console.log('玩家-敌人碰撞已设置');
            }
            
            if (this.player && this.powerUpSpawner) {
                this.physics.add.overlap(
                    this.player,
                    this.powerUpSpawner.getGroup(),
                    this.playerCollectPowerUp,
                    null,
                    this
                );
                console.log('玩家-道具碰撞已设置');
            }
            
            if (this.player && this.trapManager) {
                this.physics.add.overlap(
                    this.player,
                    this.trapManager.getGroup(),
                    this.playerHitTrap,
                    null,
                    this
                );
                console.log('玩家-陷阱碰撞已设置');
            }
            
            console.log('碰撞设置完成');
        } catch (error) {
            console.error('设置碰撞时出错:', error);
            console.error(error.stack);
        }
    }
    
    bulletHitEnemy(bullet, enemy) {
        if (!bullet.active || !enemy.active) return;
        
        if (bullet.penetration && bullet.penetration > 0) {
            bullet.penetration--;
        } else {
            bullet.hit(enemy);
        }
        
        enemy.takeDamage(bullet.damage);
    }
    
    bulletHitDestructible(bullet, destructible) {
        if (!bullet.active || !destructible.active) return;
        
        bullet.hit(destructible);
        destructible.takeDamage(bullet.damage);
    }
    
    enemyBulletHitPlayer(player, bullet) {
        if (!bullet.active || !player.active) return;
        
        bullet.destroyBullet();
        player.takeDamage(bullet.damage);
    }
    
    playerCollideEnemy(player, enemy) {
        if (enemy.isBoss) {
            player.takeDamage(2);
        } else {
            player.takeDamage(1);
        }
    }
    
    playerCollectPowerUp(player, powerUp) {
        powerUp.apply(player);
    }
    
    playerHitTrap(player, trap) {
        player.takeDamage(trap.getDamage());
    }
    
    createHUD() {
        this.hudGroup = this.add.group();
        this.hudGroup.setScrollFactor(0);
        
        this.scoreText = this.add.text(20, 20, '分数: 0', {
            fontSize: '20px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0);
        this.hudGroup.add(this.scoreText);
        
        this.healthHearts = [];
        for (let i = 0; i < GameConfig.MAX_LIVES; i++) {
            const heart = this.add.text(
                GameConfig.WIDTH - 30 - i * 35,
                20,
                '❤',
                {
                    fontSize: '28px',
                    fill: i < GlobalState.lives ? '#ff4444' : '#444444',
                    stroke: '#000000',
                    strokeThickness: 2
                }
            ).setScrollFactor(0).setOrigin(1, 0);
            this.healthHearts.push(heart);
            this.hudGroup.add(heart);
        }
        
        this.weaponText = this.add.text(20, 50, '武器: 手枪', {
            fontSize: '16px',
            fill: '#aaaaaa'
        }).setScrollFactor(0);
        this.hudGroup.add(this.weaponText);
        
        this.weaponLevelText = this.add.text(20, 75, '等级: 1', {
            fontSize: '16px',
            fill: '#aaaaaa'
        }).setScrollFactor(0);
        this.hudGroup.add(this.weaponLevelText);
        
        this.bombText = this.add.text(20, 100, '炸弹: 2', {
            fontSize: '16px',
            fill: '#aaaaaa'
        }).setScrollFactor(0);
        this.hudGroup.add(this.bombText);
        
        this.timeText = this.add.text(GameConfig.WIDTH - 20, 60, '', {
            fontSize: '20px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0).setOrigin(1, 0);
        this.hudGroup.add(this.timeText);
        
        this.updateHUD();
    }
    
    createBossHUD() {
        if (this.bossHealthBar) return;
        
        this.bossHealthGroup = this.add.group();
        this.bossHealthGroup.setScrollFactor(0);
        
        const barWidth = 400;
        const barHeight = 20;
        const barX = GameConfig.WIDTH / 2 - barWidth / 2;
        const barY = 80;
        
        this.add.text(
            GameConfig.WIDTH / 2,
            barY - 25,
            'BOSS',
            {
                fontSize: '20px',
                fill: '#ff4444',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        this.bossHealthBarBg = this.add.rectangle(
            barX,
            barY,
            barWidth,
            barHeight,
            0x333333
        ).setOrigin(0, 0).setScrollFactor(0);
        
        this.bossHealthBar = this.add.rectangle(
            barX,
            barY,
            barWidth,
            barHeight,
            0xff4444
        ).setOrigin(0, 0).setScrollFactor(0);
        
        this.bossHealthGroup.add(this.bossHealthBarBg);
        this.bossHealthGroup.add(this.bossHealthBar);
    }
    
    updateHUD() {
        if (this.scoreText) {
            this.scoreText.setText('分数: ' + GlobalState.score);
        }
        
        if (this.healthHearts) {
            this.healthHearts.forEach((heart, index) => {
                heart.setFill(index < GlobalState.lives ? '#ff4444' : '#444444');
            });
        }
        
        if (this.player && this.weaponText) {
            const weapon = this.player.weaponManager.getCurrentWeapon();
            const level = this.player.weaponManager.getCurrentLevel();
            this.weaponText.setText('武器: ' + weapon.name);
            this.weaponLevelText.setText('等级: ' + level);
            this.bombText.setText('炸弹: ' + this.player.bombs);
        }
        
        if (this.timeRemaining !== null && this.timeText) {
            const minutes = Math.floor(this.timeRemaining / 60);
            const seconds = Math.floor(this.timeRemaining % 60);
            this.timeText.setText(`时间: ${minutes}:${seconds.toString().padStart(2, '0')}`);
        }
    }
    
    updateBossHUD() {
        if (!this.boss || !this.bossHealthBar) return;
        
        const healthPercent = this.boss.health / this.boss.maxHealth;
        const maxWidth = 400;
        this.bossHealthBar.width = maxWidth * healthPercent;
        
        if (healthPercent < 0.33) {
            this.bossHealthBar.fillColor = 0xff0000;
        } else if (healthPercent < 0.66) {
            this.bossHealthBar.fillColor = 0xffaa00;
        }
    }
    
    update(time, delta) {
        if (this.inputManager) {
            this.inputManager.update();
        }
        
        if (this.player && this.player.active) {
            this.player.update(this.inputManager);
            
            if (this.inputManager.bomb) {
                this.player.useBomb();
                this.inputManager.resetBomb();
                this.updateHUD();
            }
        }
        
        if (this.inputManager && this.inputManager.pause) {
            this.inputManager.resetPause();
            this.pauseGame();
        }
        
        this.checkEnemySpawn();
        
        if (this.player && this.player.x > this.mapWidth - 600 && !this.bossSpawned) {
            this.spawnBoss();
        }
        
        if (this.timeRemaining !== null) {
            this.timeRemaining -= delta / 1000;
            if (this.timeRemaining <= 0) {
                this.gameOver();
            }
        }
        
        if (this.player) {
            if (this.player.x % 800 < 10 && this.player.x > GlobalState.checkpoint.x + 400) {
                GlobalState.checkpoint = { x: this.player.x, y: this.player.y };
            }
        }
    }
    
    checkEnemySpawn() {
        if (!this.player) return;
        
        this.enemySpawnPoints.forEach((spawn, index) => {
            if (this.spawnedEnemies.has(index)) return;
            
            const distance = spawn.x - this.player.x;
            if (distance > 0 && distance < GameConfig.WIDTH + 100) {
                this.spawnEnemy(spawn.x, spawn.type);
                this.spawnedEnemies.add(index);
            }
        });
    }
    
    createExplosion(x, y, scale = 1) {
        createExplosion(this, x, y, scale);
    }
    
    respawnPlayer() {
        if (!GlobalState.checkpoint) {
            GlobalState.checkpoint = { x: 100, y: GameConfig.HEIGHT - 100 };
        }
        
        if (this.player.weaponManager) {
            this.player.weaponManager.setCurrentLevel(1);
        }
        
        this.player.respawn(GlobalState.checkpoint.x, GlobalState.checkpoint.y);
        
        if (this.enemyBulletPool) {
            this.enemyBulletPool.clearAll();
        }
        
        this.cameras.main.startFollow(this.player, false, 0.1, 0.1);
    }
    
    pauseGame() {
        this.scene.pause();
        this.scene.launch(GameConfig.SCENES.PAUSE);
    }
    
    gameOver() {
        this.audioManager.stopBGM();
        this.audioManager.playBGM('gameOver');
        
        this.scene.pause();
        this.scene.launch(GameConfig.SCENES.GAME_OVER);
    }
    
    victory() {
        this.audioManager.stopBGM();
        this.audioManager.playBGM('victory');
        
        this.scene.pause();
        this.scene.launch(GameConfig.SCENES.VICTORY);
    }
}
