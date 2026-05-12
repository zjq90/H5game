import Player from '../objects/Player.js';
import Enemy from '../objects/Enemy.js';
import Boss from '../objects/Boss.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        const level = window.gameData.currentLevel;
        const bgColors = [0x1a0a00, 0x001a00, 0x001a2a, 0x2a0a00, 0x1a1a1a, 0x2a2a00, 0x0a0a2a];
        this.cameras.main.setBackgroundColor(bgColors[level - 1]);
        
        this.createStars();
        
        this.playerBullets = this.physics.add.group();
        this.enemyBullets = this.physics.add.group();
        this.enemies = this.physics.add.group();
        this.powerups = this.physics.add.group();
        
        this.player = new Player(this, 240, 550);
        
        this.createUI();
        
        this.cursors = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            shoot: Phaser.Input.Keyboard.KeyCodes.J,
            bomb: Phaser.Input.Keyboard.KeyCodes.K,
            speed: Phaser.Input.Keyboard.KeyCodes.L,
            pause: Phaser.Input.Keyboard.KeyCodes.ESC
        });
        
        this.input.keyboard.on('keydown-K', () => {
            if (!window.playerState.isPaused) {
                this.player.useBomb();
                this.updateUI();
            }
        });
        
        this.input.keyboard.on('keydown-L', () => {
            if (!window.playerState.isPaused) {
                this.player.switchSpeed();
                this.updateUI();
            }
        });
        
        this.input.keyboard.on('keydown-J', () => {
            if (!window.playerState.isPaused) {
                if (Phaser.Input.Keyboard.JustDown(this.cursors.shoot)) {
                    this.player.switchWeapon();
                    this.updateUI();
                }
            }
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.pauseGame();
        });
        
        this.setupCollisions();
        
        this.waveTimer = 0;
        this.currentWave = 0;
        this.maxWaves = 10 + level * 2;
        this.bossSpawned = false;
        this.boss = null;
        
        if (window.playerState.testBoss) {
            this.spawnBoss();
        }
        
        this.isGameOver = false;
        this.isLevelComplete = false;
    }
    
    createStars() {
        this.stars = [];
        for (let i = 0; i < 80; i++) {
            const star = this.add.circle(
                Phaser.Math.Between(0, 480),
                Phaser.Math.Between(0, 640),
                Phaser.Math.Between(1, 2),
                0xffffff
            ).setAlpha(Phaser.Math.FloatBetween(0.3, 0.7));
            this.stars.push(star);
        }
    }
    
    createUI() {
        const weaponColors = ['#00ffff', '#00ff00', '#ff00ff', '#ff6600', '#ff0000'];
        const weaponNames = ['散射', '贯穿', '跟踪', '火柱', '激光'];
        
        this.weaponIcon = this.add.rectangle(30, 25, 20, 20, 
            Phaser.Display.Color.HexStringToColor(weaponColors[window.playerState.currentWeapon]).color);
        this.weaponLevel = this.add.text(45, 20, 
            `Lv.${window.gameData.weaponLevels[window.playerState.currentWeapon]}`, {
            fontSize: '12px',
            fill: '#ffffff'
        });
        this.weaponName = this.add.text(30, 40, weaponNames[window.playerState.currentWeapon], {
            fontSize: '10px',
            fill: weaponColors[window.playerState.currentWeapon]
        });
        
        this.bombText = this.add.text(400, 20, `💣 ${window.playerState.bombs}`, {
            fontSize: '14px',
            fill: '#ffd700'
        });
        
        this.bombBarBg = this.add.rectangle(420, 40, 80, 8, 0x333333);
        this.bombBar = this.add.rectangle(420, 40, 
            (window.playerState.bombs / window.playerState.maxBombs) * 80, 8, 0xffd700);
        
        this.scoreText = this.add.text(240, 50, `分数: ${window.playerState.score}`, {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.speedText = this.add.text(50, 610, `速度: ${window.playerState.speedLevel}`, {
            fontSize: '12px',
            fill: '#00ff00'
        });
    }
    
    updateUI() {
        const weaponColors = ['#00ffff', '#00ff00', '#ff00ff', '#ff6600', '#ff0000'];
        const weaponNames = ['散射', '贯穿', '跟踪', '火柱', '激光'];
        
        this.weaponIcon.setFillStyle(
            Phaser.Display.Color.HexStringToColor(weaponColors[window.playerState.currentWeapon]).color
        );
        this.weaponLevel.setText(`Lv.${window.gameData.weaponLevels[window.playerState.currentWeapon]}`);
        this.weaponName.setText(weaponNames[window.playerState.currentWeapon]);
        this.weaponName.setFill(weaponColors[window.playerState.currentWeapon]);
        
        this.bombText.setText(`💣 ${window.playerState.bombs}`);
        this.bombBar.width = (window.playerState.bombs / window.playerState.maxBombs) * 80;
        
        this.scoreText.setText(`分数: ${window.playerState.score}`);
        this.speedText.setText(`速度: ${window.playerState.speedLevel}`);
    }
    
    setupCollisions() {
        this.physics.add.overlap(
            this.playerBullets, this.enemies,
            (bullet, enemySprite) => {
                const enemy = enemySprite.getData('enemy');
                if (enemy) {
                    enemy.takeDamage(bullet.damage);
                    bullet.pierceCount--;
                    if (bullet.pierceCount <= 0) {
                        bullet.destroy();
                    }
                }
                this.updateUI();
            }
        );
        
        this.physics.add.overlap(
            this.playerBullets, this.enemyBullets,
            (pBullet, eBullet) => {
                eBullet.destroy();
            }
        );
        
        this.physics.add.overlap(
            this.player.sprite, this.enemies,
            () => {
                if (this.player.takeDamage()) {
                    this.gameOver();
                }
            }
        );
        
        this.physics.add.overlap(
            this.player.sprite, this.enemyBullets,
            (p, bullet) => {
                bullet.destroy();
                if (this.player.takeDamage()) {
                    this.gameOver();
                }
            }
        );
        
        this.physics.add.overlap(
            this.player.sprite, this.powerups,
            (p, powerup) => {
                this.collectPowerup(powerup);
            }
        );
    }
    
    update(time, delta) {
        if (window.playerState.isPaused || this.isGameOver || this.isLevelComplete) return;
        
        this.player.update(this.cursors, time);
        
        this.enemies.getChildren().forEach(enemySprite => {
            const enemy = enemySprite.getData('enemy');
            if (enemy) {
                enemy.update(time, this.player.getPosition());
            }
        });
        
        this.playerBullets.getChildren().forEach(bullet => {
            if (bullet.isTracking && bullet.target && bullet.target.active) {
                const target = bullet.target;
                const angle = Phaser.Math.Angle.Between(bullet.x, bullet.y, target.x, target.y);
                bullet.body.velocity.x += Math.cos(angle) * 5;
                bullet.body.velocity.y += Math.sin(angle) * 5;
            }
            
            if (bullet.y < -50 || bullet.y > 690 || bullet.x < -50 || bullet.x > 530) {
                bullet.destroy();
            }
        });
        
        this.enemyBullets.getChildren().forEach(bullet => {
            if (bullet.y < -50 || bullet.y > 690 || bullet.x < -50 || bullet.x > 530) {
                bullet.destroy();
            }
        });
        
        this.powerups.getChildren().forEach(powerup => {
            if (powerup.y > 650) {
                powerup.destroy();
            }
        });
        
        this.stars.forEach(star => {
            star.y += 1;
            if (star.y > 640) {
                star.y = 0;
                star.x = Phaser.Math.Between(0, 480);
            }
        });
        
        if (this.boss && !this.boss.isEntering) {
            this.boss.update(time, this.player.getPosition());
        }
        
        if (!this.bossSpawned && !window.playerState.testBoss) {
            this.waveTimer++;
            if (this.waveTimer > 120) {
                this.spawnWave();
                this.waveTimer = 0;
            }
        }
        
        this.updateUI();
    }
    
    spawnWave() {
        this.currentWave++;
        
        if (this.currentWave >= this.maxWaves) {
            this.spawnBoss();
            return;
        }
        
        const level = window.gameData.currentLevel - 1;
        const enemyCount = 3 + Math.floor(this.currentWave / 3);
        
        for (let i = 0; i < enemyCount; i++) {
            const x = Phaser.Math.Between(50, 430);
            const y = -30 - i * 40;
            const enemy = new Enemy(this, level, x, y);
            this.enemies.add(enemy.sprite);
        }
    }
    
    spawnBoss() {
        this.bossSpawned = true;
        this.enemies.getChildren().forEach(s => s.destroy());
        this.boss = new Boss(this, window.gameData.currentLevel);
        
        this.physics.add.overlap(
            this.playerBullets, this.boss.sprite,
            (bullet, bossSprite) => {
                if (this.boss && this.boss.sprite.active) {
                    this.boss.takeDamage(bullet.damage);
                    bullet.pierceCount--;
                    if (bullet.pierceCount <= 0) {
                        bullet.destroy();
                    }
                    this.updateUI();
                }
            }
        );
    }
    
    spawnPowerup(x, y) {
        const types = ['scatter', 'pierce', 'track', 'fire', 'laser', 'bomb', 'shield'];
        const type = Phaser.Math.RND.pick(types);
        const textures = {
            scatter: 'powerup_scatter',
            pierce: 'powerup_pierce',
            track: 'powerup_track',
            fire: 'powerup_fire',
            laser: 'powerup_laser',
            bomb: 'powerup_bomb',
            shield: 'powerup_shield'
        };
        
        const powerup = this.physics.add.sprite(x, y, textures[type]);
        powerup.setData('type', type);
        powerup.setVelocityY(50);
        this.powerups.add(powerup);
    }
    
    collectPowerup(powerup) {
        const type = powerup.getData('type');
        
        window.audioManager.playPowerup();
        
        const weaponIndex = ['scatter', 'pierce', 'track', 'fire', 'laser'].indexOf(type);
        if (weaponIndex >= 0) {
            if (window.gameData.weaponLevels[weaponIndex] < 4) {
                window.gameData.weaponLevels[weaponIndex]++;
            }
        } else if (type === 'bomb') {
            window.playerState.bombs = Math.min(window.playerState.bombs + 2, window.playerState.maxBombs);
        } else if (type === 'shield') {
            window.playerState.hasShield = true;
            this.player.createShield();
        }
        
        powerup.destroy();
        this.updateUI();
    }
    
    pauseGame() {
        window.playerState.isPaused = true;
        this.scene.launch('PauseScene');
    }
    
    gameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        
        if (this.boss) {
            this.boss.destroy();
        }
        
        this.time.delayedCall(1000, () => {
            this.scene.start('GameOverScene');
        });
    }
    
    levelComplete() {
        if (this.isLevelComplete) return;
        this.isLevelComplete = true;
        this.scene.start('LevelCompleteScene');
    }
}