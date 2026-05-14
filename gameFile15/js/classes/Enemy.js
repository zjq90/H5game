class Enemy {
    constructor(scene, x, y, type = 'NORMAL') {
        this.scene = scene;
        this.type = type;
        this.config = GameConfig.ENEMY.TYPES[type];
        this.health = this.config.health;
        this.maxHealth = this.config.health;
        
        this.sprite = scene.physics.add.sprite(x, y, 'enemy_' + type.toLowerCase());
        this.sprite.setScale(type === 'BOSS' ? 1.5 : 0.6);
        this.sprite.parent = this;
        
        this.originalX = x;
        this.originalY = y;
    }

    takeDamage(amount = 1) {
        this.health -= amount;
        audioManager.play('hit');
        
        if (this.health <= 0) {
            return true;
        }
        
        const alpha = 0.3 + (this.health / this.maxHealth) * 0.7;
        this.sprite.setAlpha(alpha);
        
        return false;
    }

    getScore() {
        return this.config.score;
    }

    getSprite() {
        return this.sprite;
    }

    destroy() {
        this.sprite.destroy();
    }
}

class EnemyManager {
    constructor(scene) {
        this.scene = scene;
        this.enemies = scene.physics.add.group();
        this.wave = 1;
        this.direction = 1;
        this.speed = GameConfig.ENEMY.INITIAL_SPEED;
        this.lastMoveSoundTime = 0;
        
        this.enemyBullets = scene.physics.add.group({
            classType: Bullet,
            maxSize: 30,
            runChildUpdate: true
        });
    }

    createWave(waveNumber) {
        this.wave = waveNumber;
        this.enemies.clear(true, true);
        
        const isUltimateWave = waveNumber > GameConfig.WAVE.MAX_WAVES;
        const baseColumns = GameConfig.ENEMY.COLUMNS;
        const baseRows = GameConfig.ENEMY.ROWS;
        
        const columns = baseColumns + Math.floor((waveNumber - 1) / 2);
        const rows = Math.min(baseRows + Math.floor((waveNumber - 1) / 3), 6);
        
        const startX = (GameConfig.WIDTH - (columns - 1) * GameConfig.ENEMY.PADDING) / 2;
        const startY = 80;
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                const x = startX + col * GameConfig.ENEMY.PADDING;
                const y = startY + row * 40;
                
                let type = 'NORMAL';
                
                if (isUltimateWave && row === 0 && col === Math.floor(columns / 2)) {
                    type = 'BOSS';
                } else if (waveNumber >= GameConfig.WAVE.SHIELD_ENEMY_START_WAVE && 
                           (row + col) % 4 === 0) {
                    type = 'SHIELD';
                } else if (waveNumber >= GameConfig.WAVE.FAST_ENEMY_START_WAVE && 
                          (row + col) % 3 === 0) {
                    type = 'FAST';
                }
                
                const enemy = new Enemy(this.scene, x, y, type);
                this.enemies.add(enemy.getSprite());
            }
        }
        
        this.speed = GameConfig.ENEMY.INITIAL_SPEED * Math.pow(1 + GameConfig.ENEMY.SPEED_INCREMENT, waveNumber - 1);
        this.direction = 1;
    }

    update(time, delta) {
        this.moveEnemies(time, delta);
        this.enemyShoot(time);
    }

    moveEnemies(time, delta) {
        let shouldReverse = false;
        let lowestY = 0;
        
        this.enemies.getChildren().forEach(enemySprite => {
            const enemy = enemySprite.parent;
            if (!enemy) return;
            
            const newX = enemySprite.x + this.direction * this.speed * enemy.config.speedMultiplier * delta / 1000;
            
            if (newX <= 30 || newX >= GameConfig.WIDTH - 30) {
                shouldReverse = true;
            }
            
            if (enemySprite.y > lowestY) {
                lowestY = enemySprite.y;
            }
        });
        
        if (shouldReverse) {
            this.direction *= -1;
            
            this.enemies.getChildren().forEach(enemySprite => {
                enemySprite.y += GameConfig.ENEMY.DROP_DISTANCE;
            });
            
            if (time - this.lastMoveSoundTime > 500) {
                audioManager.play('enemyMove');
                this.lastMoveSoundTime = time;
            }
        } else {
            this.enemies.getChildren().forEach(enemySprite => {
                const enemy = enemySprite.parent;
                if (!enemy) return;
                enemySprite.x += this.direction * this.speed * enemy.config.speedMultiplier * delta / 1000;
            });
        }
        
        return lowestY >= GameConfig.HEIGHT - 100;
    }

    enemyShoot(time) {
        if (this.enemies.getChildren().length === 0) return;
        if (time - this.lastShootTime < 1000) return;
        
        this.lastShootTime = time;
        
        const randomEnemy = Phaser.Utils.Array.GetRandom(this.enemies.getChildren());
        if (randomEnemy) {
            const bullet = this.enemyBullets.get();
            if (bullet) {
                bullet.fire(randomEnemy.x, randomEnemy.y + 20, 0, 300, true);
                audioManager.play('shoot');
            }
        }
    }

    getEnemies() {
        return this.enemies;
    }

    getEnemyBullets() {
        return this.enemyBullets;
    }

    isWaveComplete() {
        return this.enemies.countActive() === 0;
    }

    getWave() {
        return this.wave;
    }

    destroy() {
        this.enemies.clear(true, true);
        this.enemyBullets.clear(true, true);
    }
}