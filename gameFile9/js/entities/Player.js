class Player extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2, 
              y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2);
        
        this.scene = scene;
        this.tileX = x;
        this.tileY = y;
        
        this.maxBombs = 1;
        this.currentBombs = 0;
        this.fireRange = 1;
        this.speed = GameConfig.PLAYER.SPEED;
        this.hasWallpass = false;
        this.hasRemote = false;
        this.lives = 3;
        this.score = 0;
        
        this.isDashing = false;
        this.isInvincible = false;
        this.canDash = true;
        
        this.targetX = this.x;
        this.targetY = this.y;
        this.isMoving = false;
        
        this.createGraphics();
        this.setupInput();
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setSize(28, 28);
        this.body.setOffset(-14, -14);
    }

    createGraphics() {
        const body = this.scene.add.circle(0, 0, 14, GameConfig.COLORS.PLAYER);
        body.setStrokeStyle(2, 0x2d5a3d);
        
        const eye1 = this.scene.add.circle(-4, -4, 3, 0xffffff);
        const eye2 = this.scene.add.circle(4, -4, 3, 0xffffff);
        const pupil1 = this.scene.add.circle(-4, -4, 1.5, 0x000000);
        const pupil2 = this.scene.add.circle(4, -4, 1.5, 0x000000);
        
        const mouth = this.scene.add.arc(0, 4, 5, 0, Math.PI, false, 0x2d5a3d);
        
        this.add([body, eye1, eye2, pupil1, pupil2, mouth]);
        
        this.bodySprite = body;
    }

    setupInput() {
        this.cursors = this.scene.input.keyboard.createCursorKeys();
        this.wasd = this.scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });
        this.spaceKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.shiftKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        
        this.spaceKey.on('down', () => this.placeBomb());
        this.shiftKey.on('down', () => this.dash());
    }

    update(time, delta) {
        if (this.isDashing) return;
        
        let dx = 0, dy = 0;
        
        if (this.cursors.left.isDown || this.wasd.left.isDown) dx = -1;
        else if (this.cursors.right.isDown || this.wasd.right.isDown) dx = 1;
        
        if (this.cursors.up.isDown || this.wasd.up.isDown) dy = -1;
        else if (this.cursors.down.isDown || this.wasd.down.isDown) dy = 1;
        
        if (dx !== 0 || dy !== 0) {
            const moveX = dx * this.speed * delta / 1000;
            const moveY = dy * this.speed * delta / 1000;
            
            const newX = this.x + moveX;
            const newY = this.y + moveY;
            
            if (this.canMoveTo(newX, this.y)) {
                this.x = newX;
            }
            if (this.canMoveTo(this.x, newY)) {
                this.y = newY;
            }
            
            this.updateTilePosition();
        }
    }

    canMoveTo(x, y) {
        const halfSize = 10;
        const checkPoints = [
            { x: x - halfSize, y: y - halfSize },
            { x: x + halfSize, y: y - halfSize },
            { x: x - halfSize, y: y + halfSize },
            { x: x + halfSize, y: y + halfSize },
            { x: x, y: y }
        ];
        
        const playerTileX = Math.floor(this.x / GameConfig.TILE_SIZE);
        const playerTileY = Math.floor(this.y / GameConfig.TILE_SIZE);
        const newTileX = Math.floor(x / GameConfig.TILE_SIZE);
        const newTileY = Math.floor(y / GameConfig.TILE_SIZE);
        
        for (const point of checkPoints) {
            const tileX = Math.floor(point.x / GameConfig.TILE_SIZE);
            const tileY = Math.floor(point.y / GameConfig.TILE_SIZE);
            
            if (tileX < 0 || tileX >= GameConfig.MAP_WIDTH || 
                tileY < 0 || tileY >= GameConfig.MAP_HEIGHT) {
                return false;
            }
            
            const tile = this.scene.map[tileY][tileX];
            
            if (tile === GameConfig.TILE.WALL) return false;
            if (tile === GameConfig.TILE.BRICK && !this.hasWallpass) return false;
        }
        
        if (newTileX !== playerTileX || newTileY !== playerTileY) {
            const bombAtNewPosition = this.scene.bombs.getChildren().find(bomb => 
                bomb.tileX === newTileX && bomb.tileY === newTileY && !bomb.exploded
            );
            if (bombAtNewPosition) {
                return false;
            }
        }
        
        return true;
    }

    updateTilePosition() {
        const newTileX = Math.floor(this.x / GameConfig.TILE_SIZE);
        const newTileY = Math.floor(this.y / GameConfig.TILE_SIZE);
        
        if (newTileX !== this.tileX || newTileY !== this.tileY) {
            this.tileX = newTileX;
            this.tileY = newTileY;
            
            if (this.tileX === this.scene.exitPos.x && 
                this.tileY === this.scene.exitPos.y && 
                this.scene.exitOpen) {
                this.scene.levelComplete();
            }
        }
    }

    placeBomb() {
        if (this.currentBombs >= this.maxBombs) return;
        if (this.scene.bombs.getChildren().some(b => b.tileX === this.tileX && b.tileY === this.tileY && !b.exploded)) return;
        
        const bomb = new Bomb(this.scene, this.tileX, this.tileY, this);
        this.scene.bombs.add(bomb);
        this.currentBombs++;
        
        audioManager.playPlaceBomb();
        
        if (this.hasRemote) {
            this.remoteBomb = bomb;
        }
    }

    bombExploded() {
        this.currentBombs--;
        if (this.currentBombs < 0) this.currentBombs = 0;
    }

    dash() {
        if (!this.canDash || this.isDashing) return;
        
        this.isDashing = true;
        this.isInvincible = true;
        this.canDash = false;
        
        this.bodySprite.setFillStyle(0x90EE90);
        
        let dx = 0, dy = 0;
        if (this.cursors.left.isDown || this.wasd.left.isDown) dx = -1;
        else if (this.cursors.right.isDown || this.wasd.right.isDown) dx = 1;
        if (this.cursors.up.isDown || this.wasd.up.isDown) dy = -1;
        else if (this.cursors.down.isDown || this.wasd.down.isDown) dy = 1;
        
        if (dx === 0 && dy === 0) dx = 1;
        
        let targetX = this.x;
        let targetY = this.y;
        let moveDistance = 0;
        
        for (let i = 1; i <= 2; i++) {
            const testX = this.x + dx * GameConfig.TILE_SIZE * i;
            const testY = this.y + dy * GameConfig.TILE_SIZE * i;
            if (this.canMoveTo(testX, testY)) {
                targetX = testX;
                targetY = testY;
                moveDistance = i;
            } else {
                break;
            }
        }
        
        if (moveDistance === 0) {
            this.isDashing = false;
            this.bodySprite.setFillStyle(GameConfig.COLORS.PLAYER);
            return;
        }
        
        this.scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration: GameConfig.PLAYER.DASH_DURATION * (moveDistance / 2),
            ease: 'Power2',
            onComplete: () => {
                this.isDashing = false;
                this.bodySprite.setFillStyle(GameConfig.COLORS.PLAYER);
                this.updateTilePosition();
            }
        });
        
        this.scene.time.delayedCall(GameConfig.PLAYER.INVINCIBLE_TIME, () => {
            this.isInvincible = false;
        });
        
        this.scene.time.delayedCall(GameConfig.PLAYER.DASH_COOLDOWN, () => {
            this.canDash = true;
        });
    }

    takeDamage() {
        if (this.isInvincible) return;
        
        this.lives--;
        this.scene.events.emit('updateUI');
        
        if (this.lives <= 0) {
            this.die();
        } else {
            this.isInvincible = true;
            this.scene.tweens.add({
                targets: this,
                alpha: 0.5,
                duration: 100,
                yoyo: true,
                repeat: 5,
                onComplete: () => {
                    this.alpha = 1;
                    this.isInvincible = false;
                }
            });
        }
        
        audioManager.playDeath();
    }

    die() {
        this.scene.tweens.add({
            targets: this,
            scale: 0,
            alpha: 0,
            duration: 500,
            ease: 'Back.in',
            onComplete: () => {
                this.destroy();
                this.scene.gameOver();
            }
        });
    }

    pickupPowerup(type) {
        switch (type) {
            case GameConfig.POWERUP.BOMB:
                this.maxBombs = Math.min(this.maxBombs + 1, GameConfig.BOMB.MAX_BOMBS);
                break;
            case GameConfig.POWERUP.FIRE:
                this.fireRange = Math.min(this.fireRange + 1, GameConfig.BOMB.MAX_RANGE);
                break;
            case GameConfig.POWERUP.SPEED:
                this.speed = Math.min(this.speed + 20, 300);
                break;
            case GameConfig.POWERUP.WALLPASS:
                this.hasWallpass = true;
                break;
            case GameConfig.POWERUP.REMOTE:
                this.hasRemote = true;
                break;
        }
        
        this.score += 100;
        this.scene.events.emit('updateUI');
        audioManager.playPickup();
    }
}
