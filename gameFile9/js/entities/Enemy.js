class Enemy extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type) {
        super(scene, x * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2, 
              y * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2);
        
        this.tileX = x;
        this.tileY = y;
        this.type = type;
        this.targetX = this.x;
        this.targetY = this.y;
        this.direction = { dx: 1, dy: 0 };
        this.isMoving = false;
        this.moveTimer = 0;
        
        this.speed = type === GameConfig.ENEMY.TYPES.ELITE ? 
                      GameConfig.ENEMY.CHASE_SPEED : 
                      (type === GameConfig.ENEMY.TYPES.CHASE ? 
                       GameConfig.ENEMY.CHASE_SPEED * 0.9 : 
                       GameConfig.ENEMY.PATROL_SPEED);
        
        this.createGraphics();
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setSize(24, 24);
        this.body.setOffset(-12, -12);
    }

    createGraphics() {
        let bodyColor;
        let size;
        
        switch (this.type) {
            case GameConfig.ENEMY.TYPES.ELITE:
                bodyColor = 0x9b59b6;
                size = 16;
                break;
            case GameConfig.ENEMY.TYPES.CHASE:
                bodyColor = 0xe74c3c;
                size = 14;
                break;
            default:
                bodyColor = GameConfig.COLORS.ENEMY;
                size = 13;
        }
        
        const body = this.scene.add.ellipse(0, 0, size * 2, size * 1.5, bodyColor);
        body.setStrokeStyle(2, Phaser.Display.Color.Interpolate.ColorWithColor(
            Phaser.Display.Color.IntegerToColor(bodyColor),
            new Phaser.Display.Color(0, 0, 0),
            255, 100
        ).color);
        
        const eye1 = this.scene.add.circle(-4, -3, 3, 0xffffff);
        const eye2 = this.scene.add.circle(4, -3, 3, 0xffffff);
        const pupil1 = this.scene.add.circle(-4, -3, 1.5, 0x000000);
        const pupil2 = this.scene.add.circle(4, -3, 1.5, 0x000000);
        
        const mouth = this.scene.add.arc(0, 3, 4, Math.PI, 0, false, 0x000000);
        
        if (this.type === GameConfig.ENEMY.TYPES.ELITE) {
            const crown1 = this.scene.add.triangle(-6, -12, -4, -20, 0, -14, 4, -20, 0xf1c40f);
            const crown2 = this.scene.add.triangle(6, -12, -4, -20, 0, -14, 4, -20, 0xf1c40f);
            this.add([body, eye1, eye2, pupil1, pupil2, mouth, crown1, crown2]);
        } else {
            this.add([body, eye1, eye2, pupil1, pupil2, mouth]);
        }
        
        this.scene.tweens.add({
            targets: this,
            scaleY: { from: 1, to: 0.9 },
            duration: 300,
            yoyo: true,
            repeat: -1
        });
    }

    update(time, delta) {
        if (!this.isMoving) {
            this.chooseDirection();
        }
        
        if (this.isMoving) {
            const moveAmount = this.speed * delta / 1000;
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            
            if (Math.abs(dx) > moveAmount) {
                this.x += Math.sign(dx) * moveAmount;
            } else {
                this.x = this.targetX;
            }
            
            if (Math.abs(dy) > moveAmount) {
                this.y += Math.sign(dy) * moveAmount;
            } else {
                this.y = this.targetY;
            }
            
            if (Math.abs(this.x - this.targetX) < 1 && Math.abs(this.y - this.targetY) < 1) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.tileX = Math.floor(this.x / GameConfig.TILE_SIZE);
                this.tileY = Math.floor(this.y / GameConfig.TILE_SIZE);
                this.isMoving = false;
            }
        }
    }

    chooseDirection() {
        const directions = [
            { dx: 0, dy: -1 },
            { dx: 0, dy: 1 },
            { dx: -1, dy: 0 },
            { dx: 1, dy: 0 }
        ];
        
        let validDirections = directions.filter(dir => 
            this.canMoveTo(this.tileX + dir.dx, this.tileY + dir.dy)
        );
        
        if (this.type !== GameConfig.ENEMY.TYPES.PATROL && this.scene.player) {
            const playerDir = {
                dx: Math.sign(this.scene.player.tileX - this.tileX),
                dy: Math.sign(this.scene.player.tileY - this.tileY)
            };
            
            const chaseDirections = validDirections.filter(dir => 
                (dir.dx === playerDir.dx && playerDir.dx !== 0) ||
                (dir.dy === playerDir.dy && playerDir.dy !== 0)
            );
            
            if (chaseDirections.length > 0 && Math.random() < 0.7) {
                validDirections = chaseDirections;
            }
        }
        
        if (validDirections.length > 0) {
            const oppositeDir = { dx: -this.direction.dx, dy: -this.direction.dy };
            const noReverse = validDirections.filter(d => 
                !(d.dx === oppositeDir.dx && d.dy === oppositeDir.dy)
            );
            
            if (noReverse.length > 0) {
                this.direction = noReverse[Math.floor(Math.random() * noReverse.length)];
            } else {
                this.direction = validDirections[Math.floor(Math.random() * validDirections.length)];
            }
            
            this.targetX = (this.tileX + this.direction.dx) * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2;
            this.targetY = (this.tileY + this.direction.dy) * GameConfig.TILE_SIZE + GameConfig.TILE_SIZE / 2;
            this.isMoving = true;
        }
    }

    canMoveTo(tileX, tileY) {
        if (tileX < 0 || tileX >= GameConfig.MAP_WIDTH || 
            tileY < 0 || tileY >= GameConfig.MAP_HEIGHT) {
            return false;
        }
        
        const tile = this.scene.map[tileY][tileX];
        if (tile !== GameConfig.TILE.EMPTY && tile !== GameConfig.TILE.EXIT) {
            return false;
        }
        
        const bombAtPosition = this.scene.bombs.getChildren().find(bomb => 
            bomb.tileX === tileX && bomb.tileY === tileY && !bomb.exploded
        );
        if (bombAtPosition) {
            return false;
        }
        
        return true;
    }

    die() {
        this.scene.tweens.add({
            targets: this,
            scale: 0,
            rotation: Math.PI * 2,
            duration: 300,
            ease: 'Back.in',
            onComplete: () => {
                this.destroy();
                this.scene.checkEnemies();
            }
        });
    }
}
