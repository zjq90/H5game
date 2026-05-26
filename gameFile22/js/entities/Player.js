class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.tileX = Math.floor(x);
        this.tileY = Math.floor(y);
        this.direction = GameConfig.DIRECTIONS.NONE;
        this.nextDirection = GameConfig.DIRECTIONS.NONE;
        this.speed = GameConfig.PLAYER.SPEED;
        this.baseSpeed = GameConfig.PLAYER.SPEED;
        this.boostedSpeed = GameConfig.PLAYER.BOOSTED_SPEED;
        this.isMoving = false;
        this.isInvisible = false;
        this.isSpeedBoosted = false;
        this.isFrozen = false;
        this.lives = GameConfig.PLAYER.START_LIVES;
        this.score = 0;
        this.invisibleTimer = null;
        this.speedBoostTimer = null;
        this.freezeTimer = null;
        this.animFrame = 0;
        this.animTimer = 0;
        this.mouthOpen = true;
        this.deathAnim = false;
        this.deathProgress = 0;
    }
    
    update(deltaTime, maze) {
        if (this.deathAnim) {
            this.deathProgress += deltaTime * 2;
            if (this.deathProgress >= 1) {
                this.deathAnim = false;
                this.deathProgress = 0;
                this.respawn();
            }
            return;
        }
        
        this.animTimer += deltaTime;
        if (this.animTimer > 0.1) {
            this.animTimer = 0;
            this.mouthOpen = !this.mouthOpen;
            this.animFrame = (this.animFrame + 1) % 4;
        }
        
        if (this.isFrozen) return;
        
        this.move(deltaTime, maze);
    }
    
    move(deltaTime, maze) {
        const moveAmount = this.speed * deltaTime / GameConfig.TILE_SIZE;
        const tileCenterX = this.tileX + 0.5;
        const tileCenterY = this.tileY + 0.5;
        
        if (this.nextDirection !== GameConfig.DIRECTIONS.NONE) {
            const distToCenter = Math.sqrt(
                Math.pow(this.x - tileCenterX, 2) + 
                Math.pow(this.y - tileCenterY, 2)
            );
            
            const isOpposite = (
                (this.nextDirection.x === -this.direction.x && this.nextDirection.x !== 0) ||
                (this.nextDirection.y === -this.direction.y && this.nextDirection.y !== 0)
            );
            
            if (isOpposite || this.direction === GameConfig.DIRECTIONS.NONE || distToCenter < 0.2) {
                const nextTileX = this.tileX + this.nextDirection.x;
                const nextTileY = this.tileY + this.nextDirection.y;
                
                if (MazeGenerator.isWalkable(maze, nextTileX, nextTileY)) {
                    this.direction = this.nextDirection;
                    this.x = tileCenterX;
                    this.y = tileCenterY;
                }
            }
        }
        
        if (this.direction === GameConfig.DIRECTIONS.NONE) {
            this.isMoving = false;
            return;
        }
        
        const newX = this.x + this.direction.x * moveAmount;
        const newY = this.y + this.direction.y * moveAmount;
        const newTileX = Math.floor(newX + this.direction.x * 0.4);
        const newTileY = Math.floor(newY + this.direction.y * 0.4);
        
        if (!MazeGenerator.isWalkable(maze, newTileX, newTileY)) {
            this.x = tileCenterX;
            this.y = tileCenterY;
            this.direction = GameConfig.DIRECTIONS.NONE;
            this.isMoving = false;
            return;
        }
        
        this.x = newX;
        this.y = newY;
        this.tileX = Math.floor(this.x);
        this.tileY = Math.floor(this.y);
        this.isMoving = true;
    }
    
    setDirection(direction) {
        this.nextDirection = direction;
    }
    
    activateSpeedBoost() {
        this.isSpeedBoosted = true;
        this.speed = this.boostedSpeed;
        
        if (this.speedBoostTimer) {
            clearTimeout(this.speedBoostTimer);
        }
        
        this.speedBoostTimer = setTimeout(() => {
            this.deactivateSpeedBoost();
        }, GameConfig.PLAYER.SPEED_BOOST_DURATION);
    }
    
    deactivateSpeedBoost() {
        this.isSpeedBoosted = false;
        this.speed = this.baseSpeed;
        this.speedBoostTimer = null;
    }
    
    activateInvisible() {
        this.isInvisible = true;
        
        if (this.invisibleTimer) {
            clearTimeout(this.invisibleTimer);
        }
        
        this.invisibleTimer = setTimeout(() => {
            this.deactivateInvisible();
        }, GameConfig.PLAYER.INVISIBLE_DURATION);
    }
    
    deactivateInvisible() {
        this.isInvisible = false;
        this.invisibleTimer = null;
    }
    
    activateFreeze() {
        this.isFrozen = true;
        
        if (this.freezeTimer) {
            clearTimeout(this.freezeTimer);
        }
        
        this.freezeTimer = setTimeout(() => {
            this.deactivateFreeze();
        }, 2000);
    }
    
    deactivateFreeze() {
        this.isFrozen = false;
        this.freezeTimer = null;
    }
    
    die() {
        this.lives--;
        this.deathAnim = true;
        this.deathProgress = 0;
        AudioManager.playSound('player_death');
    }
    
    respawn() {
        if (this.scene && this.scene.mazeData) {
            const start = this.scene.mazeData.playerStart;
            this.x = start.x + 0.5;
            this.y = start.y + 0.5;
            this.tileX = start.x;
            this.tileY = start.y;
            this.direction = GameConfig.DIRECTIONS.NONE;
            this.nextDirection = GameConfig.DIRECTIONS.NONE;
        }
    }
    
    addScore(points) {
        this.score += points;
    }
    
    render(ctx, offsetX, offsetY) {
        const pixelX = this.x * GameConfig.TILE_SIZE + offsetX;
        const pixelY = this.y * GameConfig.TILE_SIZE + offsetY;
        const radius = GameConfig.TILE_SIZE * 0.4;
        
        ctx.save();
        
        if (this.deathAnim) {
            const deathRadius = radius * (1 - this.deathProgress);
            ctx.beginPath();
            ctx.arc(pixelX, pixelY, Math.max(0, deathRadius), 0, Math.PI * 2);
            ctx.fillStyle = GameConfig.COLORS.PLAYER;
            ctx.fill();
            
            if (this.deathProgress < 0.5) {
                ctx.beginPath();
                ctx.arc(pixelX, pixelY, radius * (1 - this.deathProgress * 2), 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
            }
        } else {
            if (this.isInvisible) {
                ctx.globalAlpha = 0.4;
            }
            
            if (this.isSpeedBoosted) {
                ctx.shadowColor = '#00ff00';
                ctx.shadowBlur = 15;
            }
            
            let angle = 0;
            if (this.direction === GameConfig.DIRECTIONS.RIGHT) {
                angle = 0;
            } else if (this.direction === GameConfig.DIRECTIONS.DOWN) {
                angle = Math.PI / 2;
            } else if (this.direction === GameConfig.DIRECTIONS.LEFT) {
                angle = Math.PI;
            } else if (this.direction === GameConfig.DIRECTIONS.UP) {
                angle = -Math.PI / 2;
            }
            
            ctx.translate(pixelX, pixelY);
            ctx.rotate(angle);
            
            const mouthAngle = this.mouthOpen ? 0.3 : 0.05;
            
            ctx.beginPath();
            ctx.arc(0, 0, radius, mouthAngle, Math.PI * 2 - mouthAngle);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fillStyle = GameConfig.COLORS.PLAYER;
            ctx.fill();
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(radius * 0.3, -radius * 0.3, radius * 0.15, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(radius * 0.3, -radius * 0.3, radius * 0.08, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x * GameConfig.TILE_SIZE,
            y: this.y * GameConfig.TILE_SIZE,
            radius: GameConfig.TILE_SIZE * 0.35
        };
    }
    
    destroy() {
        if (this.invisibleTimer) clearTimeout(this.invisibleTimer);
        if (this.speedBoostTimer) clearTimeout(this.speedBoostTimer);
        if (this.freezeTimer) clearTimeout(this.freezeTimer);
    }
}