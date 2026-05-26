class Enemy {
    constructor(scene, x, y, type = 'blinky') {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.tileX = Math.floor(x);
        this.tileY = Math.floor(y);
        this.type = type;
        this.direction = GameConfig.DIRECTIONS.LEFT;
        this.speed = GameConfig.ENEMY.BASE_SPEED;
        this.baseSpeed = GameConfig.ENEMY.BASE_SPEED;
        this.state = 'patrol';
        this.scatterTarget = this.getScatterTarget();
        this.isFrightened = false;
        this.frightenedTimer = null;
        this.isEaten = false;
        this.eatenTimer = null;
        this.isFrozen = false;
        this.freezeTimer = null;
        this.animFrame = 0;
        this.animTimer = 0;
        this.patrolPoints = [];
        this.currentPatrolIndex = 0;
        this.decisionCooldown = 0;
        this.stuckCounter = 0;
        this.lastPosition = { x: x, y: y };
        
        this.color = this.getColor();
    }
    
    getColor() {
        switch (this.type) {
            case 'blinky': return GameConfig.COLORS.ENEMY_BLINKY;
            case 'pinky': return GameConfig.COLORS.ENEMY_PINKY;
            case 'inky': return GameConfig.COLORS.ENEMY_INKY;
            case 'clyde': return GameConfig.COLORS.ENEMY_CLYDE;
            default: return GameConfig.COLORS.ENEMY_BLINKY;
        }
    }
    
    getScatterTarget() {
        switch (this.type) {
            case 'blinky': return { x: GameConfig.MAP_WIDTH - 2, y: 1 };
            case 'pinky': return { x: 1, y: 1 };
            case 'inky': return { x: GameConfig.MAP_WIDTH - 2, y: GameConfig.MAP_HEIGHT - 2 };
            case 'clyde': return { x: 1, y: GameConfig.MAP_HEIGHT - 2 };
            default: return { x: 1, y: 1 };
        }
    }
    
    update(deltaTime, maze, player) {
        if (this.isFrozen) {
            this.animTimer += deltaTime;
            return;
        }
        
        if (this.isEaten) {
            this.updateEaten(deltaTime, maze);
            return;
        }
        
        this.animTimer += deltaTime;
        if (this.animTimer > 0.15) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 2;
        }
        
        if (this.decisionCooldown > 0) {
            this.decisionCooldown -= deltaTime;
        }
        
        if (this.isFrightened) {
            this.updateFrightened(deltaTime, maze);
        } else {
            this.updateNormal(deltaTime, maze, player);
        }
        
        if (Math.abs(this.x - this.lastPosition.x) < 0.01 && 
            Math.abs(this.y - this.lastPosition.y) < 0.01) {
            this.stuckCounter += deltaTime;
            if (this.stuckCounter > 0.5) {
                this.chooseRandomDirection(maze);
                this.stuckCounter = 0;
            }
        } else {
            this.stuckCounter = 0;
        }
        this.lastPosition = { x: this.x, y: this.y };
    }
    
    updateNormal(deltaTime, maze, player) {
        const currentSpeed = this.state === 'chase' ? 
            this.baseSpeed * GameConfig.ENEMY.CHASE_SPEED_MULTIPLIER : 
            this.baseSpeed * GameConfig.ENEMY.PATROL_SPEED_MULTIPLIER;
        
        this.speed = currentSpeed;
        
        const tileCenterX = this.tileX + 0.5;
        const tileCenterY = this.tileY + 0.5;
        const distToCenter = Math.sqrt(
            Math.pow(this.x - tileCenterX, 2) + 
            Math.pow(this.y - tileCenterY, 2)
        );
        
        if (distToCenter < 0.1 && this.decisionCooldown <= 0) {
            this.makeDecision(maze, player);
            this.decisionCooldown = 0.2;
        }
        
        this.move(deltaTime, maze);
    }
    
    updateFrightened(deltaTime, maze) {
        this.speed = this.baseSpeed * 0.5;
        
        const tileCenterX = this.tileX + 0.5;
        const tileCenterY = this.tileY + 0.5;
        const distToCenter = Math.sqrt(
            Math.pow(this.x - tileCenterX, 2) + 
            Math.pow(this.y - tileCenterY, 2)
        );
        
        if (distToCenter < 0.1 && this.decisionCooldown <= 0) {
            this.chooseRandomDirection(maze);
            this.decisionCooldown = 0.3;
        }
        
        this.move(deltaTime, maze);
    }
    
    updateEaten(deltaTime, maze) {
        this.speed = this.baseSpeed * 2;
        
        const homeX = Math.floor(GameConfig.MAP_WIDTH / 2);
        const homeY = Math.floor(GameConfig.MAP_HEIGHT / 2);
        
        const tileCenterX = this.tileX + 0.5;
        const tileCenterY = this.tileY + 0.5;
        const distToCenter = Math.sqrt(
            Math.pow(this.x - tileCenterX, 2) + 
            Math.pow(this.y - tileCenterY, 2)
        );
        
        if (distToCenter < 0.1) {
            if (this.tileX === homeX && this.tileY === homeY) {
                this.isEaten = false;
                this.eatenTimer = null;
            } else {
                this.chooseDirectionTo(maze, homeX, homeY);
            }
        }
        
        this.move(deltaTime, maze);
    }
    
    makeDecision(maze, player) {
        if (!player) {
            this.chooseRandomDirection(maze);
            return;
        }
        
        const distanceToPlayer = Math.sqrt(
            Math.pow(player.tileX - this.tileX, 2) + 
            Math.pow(player.tileY - this.tileY, 2)
        );
        
        if (distanceToPlayer < 8) {
            this.state = 'chase';
        } else if (distanceToPlayer > 15) {
            this.state = 'scatter';
        }
        
        if (this.state === 'chase') {
            this.chooseChaseDirection(maze, player);
        } else if (this.state === 'scatter') {
            this.chooseDirectionTo(maze, this.scatterTarget.x, this.scatterTarget.y);
        } else {
            this.chooseRandomDirection(maze);
        }
    }
    
    chooseChaseDirection(maze, player) {
        let targetX = player.tileX;
        let targetY = player.tileY;
        
        if (this.type === 'pinky') {
            targetX = player.tileX + player.direction.x * 4;
            targetY = player.tileY + player.direction.y * 4;
        } else if (this.type === 'clyde') {
            const dist = Math.sqrt(
                Math.pow(player.tileX - this.tileX, 2) + 
                Math.pow(player.tileY - this.tileY, 2)
            );
            if (dist < 8) {
                targetX = this.scatterTarget.x;
                targetY = this.scatterTarget.y;
            }
        }
        
        this.chooseDirectionTo(maze, targetX, targetY);
    }
    
    chooseDirectionTo(maze, targetX, targetY) {
        const availableDirs = this.getAvailableDirections(maze);
        
        if (availableDirs.length === 0) {
            this.direction = GameConfig.DIRECTIONS.NONE;
            return;
        }
        
        if (availableDirs.length === 1) {
            this.direction = availableDirs[0];
            return;
        }
        
        const opposite = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        let bestDirection = availableDirs[0];
        let bestDistance = Infinity;
        
        for (const dir of availableDirs) {
            if (dir.name === opposite[this.direction.name] && availableDirs.length > 1) {
                continue;
            }
            
            const newX = this.tileX + dir.x;
            const newY = this.tileY + dir.y;
            
            const distance = Math.sqrt(
                Math.pow(targetX - newX, 2) + 
                Math.pow(targetY - newY, 2)
            );
            
            if (distance < bestDistance) {
                bestDistance = distance;
                bestDirection = dir;
            }
        }
        
        this.direction = bestDirection;
    }
    
    chooseRandomDirection(maze) {
        const availableDirs = this.getAvailableDirections(maze);
        
        if (availableDirs.length === 0) {
            this.direction = GameConfig.DIRECTIONS.NONE;
            return;
        }
        
        const opposite = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        let filteredDirs = availableDirs.filter(dir => 
            dir.name !== opposite[this.direction.name]
        );
        
        if (filteredDirs.length === 0) {
            filteredDirs = availableDirs;
        }
        
        const randomIndex = Math.floor(Math.random() * filteredDirs.length);
        this.direction = filteredDirs[randomIndex];
    }
    
    getAvailableDirections(maze) {
        const directions = [];
        const dirs = [
            { dx: 0, dy: -1, name: 'up' },
            { dx: 0, dy: 1, name: 'down' },
            { dx: -1, dy: 0, name: 'left' },
            { dx: 1, dy: 0, name: 'right' }
        ];
        
        for (const dir of dirs) {
            const nx = this.tileX + dir.dx;
            const ny = this.tileY + dir.dy;
            
            if (MazeGenerator.isWalkable(maze, nx, ny)) {
                directions.push({ 
                    x: dir.dx, 
                    y: dir.dy, 
                    name: dir.name 
                });
            }
        }
        
        return directions;
    }
    
    move(deltaTime, maze) {
        if (this.direction === GameConfig.DIRECTIONS.NONE) return;
        
        const moveAmount = this.speed * deltaTime / GameConfig.TILE_SIZE;
        const newX = this.x + this.direction.x * moveAmount;
        const newY = this.y + this.direction.y * moveAmount;
        
        const newTileX = Math.floor(newX);
        const newTileY = Math.floor(newY);
        
        if (newTileX !== this.tileX || newTileY !== this.tileY) {
            if (MazeGenerator.isWalkable(maze, newTileX, newTileY)) {
                this.x = newX;
                this.y = newY;
                this.tileX = newTileX;
                this.tileY = newTileY;
            }
        } else {
            this.x = newX;
            this.y = newY;
        }
    }
    
    frighten() {
        if (this.isEaten) return;
        
        this.isFrightened = true;
        
        if (this.frightenedTimer) {
            clearTimeout(this.frightenedTimer);
        }
        
        this.frightenedTimer = setTimeout(() => {
            this.isFrightened = false;
            this.frightenedTimer = null;
        }, GameConfig.ENEMY.SCATTER_DURATION);
    }
    
    eat() {
        this.isEaten = true;
        this.isFrightened = false;
        
        if (this.frightenedTimer) {
            clearTimeout(this.frightenedTimer);
            this.frightenedTimer = null;
        }
        
        AudioManager.playSound('enemy_defeat');
    }
    
    freeze() {
        if (this.isEaten) return;
        
        this.isFrozen = true;
        
        if (this.freezeTimer) {
            clearTimeout(this.freezeTimer);
        }
        
        this.freezeTimer = setTimeout(() => {
            this.isFrozen = false;
            this.freezeTimer = null;
        }, 3000);
    }
    
    render(ctx, offsetX, offsetY) {
        const pixelX = this.x * GameConfig.TILE_SIZE + offsetX;
        const pixelY = this.y * GameConfig.TILE_SIZE + offsetY;
        const radius = GameConfig.TILE_SIZE * 0.4;
        
        ctx.save();
        
        if (this.isEaten) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(pixelX - radius * 0.3, pixelY - radius * 0.2, radius * 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pixelX + radius * 0.3, pixelY - radius * 0.2, radius * 0.2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#00f';
            ctx.beginPath();
            ctx.arc(pixelX - radius * 0.3, pixelY - radius * 0.2, radius * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pixelX + radius * 0.3, pixelY - radius * 0.2, radius * 0.1, 0, Math.PI * 2);
            ctx.fill();
        } else {
            let bodyColor = this.color;
            if (this.isFrightened) {
                const flash = Math.floor(Date.now() / 200) % 2 === 0;
                bodyColor = flash ? GameConfig.COLORS.ENEMY_FRIGHTENED : '#fff';
            }
            
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.arc(pixelX, pixelY, radius, Math.PI, 0);
            
            const waveOffset = this.animFrame * 0.2;
            for (let i = 0; i < 4; i++) {
                const waveX = pixelX + radius - (i * radius * 0.5);
                const waveY = pixelY + radius * 0.3;
                ctx.quadraticCurveTo(
                    waveX - radius * 0.25, waveY + radius * 0.2,
                    waveX - radius * 0.5, waveY
                );
            }
            ctx.lineTo(pixelX - radius, pixelY);
            ctx.closePath();
            ctx.fill();
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(pixelX - radius * 0.3, pixelY - radius * 0.1, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pixelX + radius * 0.3, pixelY - radius * 0.1, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
            
            if (!this.isFrightened) {
                let pupilX = 0;
                let pupilY = 0;
                if (this.direction.name === 'left') pupilX = -radius * 0.1;
                if (this.direction.name === 'right') pupilX = radius * 0.1;
                if (this.direction.name === 'up') pupilY = -radius * 0.1;
                if (this.direction.name === 'down') pupilY = radius * 0.1;
                
                ctx.fillStyle = '#00f';
                ctx.beginPath();
                ctx.arc(pixelX - radius * 0.3 + pupilX, pixelY - radius * 0.1 + pupilY, radius * 0.15, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(pixelX + radius * 0.3 + pupilX, pixelY - radius * 0.1 + pupilY, radius * 0.15, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(pixelX - radius * 0.3, pixelY - radius * 0.1, radius * 0.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(pixelX + radius * 0.3, pixelY - radius * 0.1, radius * 0.1, 0, Math.PI * 2);
                ctx.fill();
            }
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
        if (this.frightenedTimer) clearTimeout(this.frightenedTimer);
        if (this.eatenTimer) clearTimeout(this.eatenTimer);
        if (this.freezeTimer) clearTimeout(this.freezeTimer);
    }
}