class Bomb extends Phaser.GameObjects.Container {
    constructor(scene, x, y, owner) {
        super(scene, x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2, 
              y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2);
        
        this.tileX = x;
        this.tileY = y;
        this.owner = owner;
        this.range = owner.fireRange;
        this.exploded = false;
        this.explosionTiles = [];
        
        this.createGraphics();
        scene.add.existing(this);
        
        if (!owner.hasRemote) {
            this.startTimer();
        }
    }

    createGraphics() {
        const body = this.scene.add.circle(0, 0, 14, GameConfig.COLORS.BOMB);
        body.setStrokeStyle(2, 0x1a1a2e);
        
        const stripe1 = this.scene.add.arc(0, -5, 10, Math.PI * 0.2, Math.PI * 0.8, false, 0x4a4a6a);
        const stripe2 = this.scene.add.arc(0, 5, 10, Math.PI * 1.2, Math.PI * 1.8, false, 0x4a4a6a);
        
        const fuse = this.scene.add.line(0, -12, 0, 0, 0, -8, 0xff6b6b).setLineWidth(2);
        
        this.spark = this.scene.add.circle(0, -16, 3, 0xffd93d);
        this.spark.setVisible(false);
        
        this.add([body, stripe1, stripe2, fuse, this.spark]);
        
        this.scene.tweens.add({
            targets: this,
            scale: { from: 1, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    startTimer() {
        this.spark.setVisible(true);
        this.scene.tweens.add({
            targets: this.spark,
            alpha: { from: 1, to: 0.3 },
            scale: { from: 1, to: 0.5 },
            duration: 200,
            yoyo: true,
            repeat: -1
        });
        
        this.scene.time.delayedCall(GameConfig.BOMB.DELAY, () => {
            this.explode();
        });
    }

    explode() {
        if (this.exploded) return;
        this.exploded = true;
        
        if (this.owner) {
            this.owner.bombExploded();
        }
        
        audioManager.playExplosion();
        this.scene.shakeScreen();
        this.calculateExplosionTiles();
        this.createExplosionGraphics();
        
        this.scene.time.delayedCall(100, () => {
            this.handleExplosionDamage();
        });
        
        this.scene.time.delayedCall(GameConfig.BOMB.EXPLODE_TIME, () => {
            this.destroy();
        });
    }

    calculateExplosionTiles() {
        this.explosionTiles = [];
        this.explosionTiles.push({ x: this.tileX, y: this.tileY, direction: 'center' });
        
        const directions = [
            { dx: 0, dy: -1, name: 'up' },
            { dx: 0, dy: 1, name: 'down' },
            { dx: -1, dy: 0, name: 'left' },
            { dx: 1, dy: 0, name: 'right' }
        ];
        
        directions.forEach(dir => {
            for (let i = 1; i <= this.range; i++) {
                const x = this.tileX + dir.dx * i;
                const y = this.tileY + dir.dy * i;
                
                if (x < 0 || x >= GameConfig.MAP_WIDTH || y < 0 || y >= GameConfig.MAP_HEIGHT) break;
                
                const tile = this.scene.map[y][x];
                
                if (tile === GameConfig.TILE.WALL) break;
                
                if (tile === GameConfig.TILE.BRICK) {
                    this.explosionTiles.push({ x, y, direction: dir.name, isLast: true });
                    this.destroyBrick(x, y);
                    break;
                }
                
                this.explosionTiles.push({ x, y, direction: dir.name, isLast: i === this.range });
            }
        });
    }

    destroyBrick(x, y) {
        this.scene.map[y][x] = GameConfig.TILE.EMPTY;
        
        const brickSprite = this.scene.tileMap.getChildren().find(t => 
            Math.floor(t.x / GameConfig.TILE_SIZE) === x && 
            Math.floor(t.y / GameConfig.TILE_SIZE) === y
        );
        
        if (brickSprite) {
            this.scene.tweens.add({
                targets: brickSprite,
                scale: 0,
                alpha: 0,
                duration: 200,
                onComplete: () => brickSprite.destroy()
            });
        }
        
        this.scene.particles.emitParticleAt(
            x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2,
            y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2
        );
        
        if (Math.random() < 0.4) {
            const powerupTypes = Object.values(GameConfig.POWERUP);
            const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
            this.scene.powerups.add(new Powerup(this.scene, x, y, type));
        }
        
        if (this.owner) {
            this.owner.score += 10;
            this.scene.events.emit('updateUI');
        }
    }

    createExplosionGraphics() {
        this.explosionTiles.forEach(tile => {
            const explosion = new Explosion(this.scene, tile.x, tile.y, tile.direction, tile.isLast);
            this.scene.explosions.add(explosion);
        });
    }

    handleExplosionDamage() {
        if (this.scene.player && this.scene.player.active && !this.scene.player.isDashing) {
            const playerInExplosion = this.explosionTiles.some(t => 
                t.x === this.scene.player.tileX && t.y === this.scene.player.tileY
            );
            if (playerInExplosion) {
                this.scene.player.takeDamage();
            }
        }
        
        this.scene.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                const enemyInExplosion = this.explosionTiles.some(t => 
                    t.x === enemy.tileX && t.y === enemy.tileY
                );
                if (enemyInExplosion) {
                    enemy.die();
                    if (this.owner && this.owner.active) {
                        this.owner.score += enemy.type === 'elite' ? 300 : 100;
                        this.scene.events.emit('updateUI');
                    }
                }
            }
        });
        
        this.scene.bombs.getChildren().forEach(bomb => {
            if (bomb !== this && !bomb.exploded && bomb.active) {
                const bombInExplosion = this.explosionTiles.some(t => 
                    t.x === bomb.tileX && t.y === bomb.tileY
                );
                if (bombInExplosion) {
                    bomb.explode();
                }
            }
        });
    }
}

class Explosion extends Phaser.GameObjects.Container {
    constructor(scene, x, y, direction, isLast) {
        super(scene, x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2, 
              y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2);
        
        this.createGraphics(direction, isLast);
        scene.add.existing(this);
        
        scene.tweens.add({
            targets: this,
            scale: { from: 0.5, to: 1.2 },
            alpha: { from: 1, to: 0 },
            duration: GameConfig.BOMB.EXPLODE_TIME,
            ease: 'Power2',
            onComplete: () => this.destroy()
        });
    }

    createGraphics(direction, isLast) {
        const color = GameConfig.COLORS.EXPLOSION;
        const size = isLast ? 12 : 14;
        
        if (direction === 'center') {
            const center = this.scene.add.circle(0, 0, 16, 0xff6b6b);
            const inner = this.scene.add.circle(0, 0, 10, color);
            const glow = this.scene.add.circle(0, 0, 20, 0xffffff).setAlpha(0.3);
            this.add([glow, center, inner]);
        } else {
            let body;
            if (direction === 'up' || direction === 'down') {
                body = this.scene.add.ellipse(0, 0, 16, GameConfig.TILE_SIZE, color);
            } else if (direction === 'left' || direction === 'right') {
                body = this.scene.add.ellipse(0, 0, GameConfig.TILE_SIZE, 16, color);
            }
            
            if (isLast) {
                const end = this.scene.add.circle(0, 0, size, 0xff6b6b);
                const glow = this.scene.add.circle(0, 0, size + 6, 0xffffff).setAlpha(0.3);
                this.add([glow, body, end]);
            } else {
                this.add([body]);
            }
        }
    }
}
