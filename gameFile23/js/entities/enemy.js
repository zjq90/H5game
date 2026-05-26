class Enemy {
    constructor(scene, x, y) {
        this.scene = scene;
        this.gridX = x;
        this.gridY = y;
        this.startX = x;
        this.startY = y;
        
        const pixelPos = Helpers.gridToPixel(x, y);
        this.sprite = scene.add.image(pixelPos.x, pixelPos.y, 'enemy');
        this.sprite.setScale(2);
        this.sprite.setDepth(9);
        
        this.vy = 0;
        this.gravity = 0.5;
        this.maxFallSpeed = 8;
        this.isGrounded = false;
        this.isOnLadder = false;
        
        this.speed = CONFIG.ENEMY_SPEED;
        this.direction = DIRECTION.NONE;
        this.isMoving = false;
        this.isTrapped = false;
        this.trapTimer = 0;
        this.escaping = false;
        this.escapeTimer = 0;
        this.moveCooldown = 0;
        this.animFrame = 0;
        this.animTimer = 0;
    }

    update(time, delta, player, map) {
        if (this.isTrapped || this.escaping) {
            this.updateTrapStatus(time);
            this.updateAnimation(time);
            return;
        }
        
        if (!this.isMoving) {
            this.applyGravity(map);
        }
        
        if (!this.isMoving && this.isGrounded && this.moveCooldown <= 0) {
            this.updateAI(player, map);
        }
        
        if (this.moveCooldown > 0) {
            this.moveCooldown--;
        }
        
        this.updateAnimation(time);
    }

    applyGravity(map) {
        const belowTile = map.getTileAt(this.gridX, this.gridY + 1);
        
        if (belowTile) {
            const tileType = belowTile.properties.type || TILE_TYPE.EMPTY;
            
            if (Helpers.isSolid(tileType) || tileType === TILE_TYPE.BREAKABLE) {
                this.vy = 0;
                this.isGrounded = true;
                return;
            }
            
            if (tileType === TILE_TYPE.HOLE) {
                this.vy = 0;
                this.gridY++;
                this.sprite.y = this.gridY * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
                this.isGrounded = true;
                this.isTrapped = true;
                this.trapTimer = 0;
                audioManager.playSFX('enemy_trapped');
                return;
            }
        }
        
        this.isGrounded = false;
        this.gridY++;
        this.sprite.y = this.gridY * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
        
        if (this.gridY >= CONFIG.MAP_HEIGHT) {
            this.gridY = 0;
            this.sprite.y = CONFIG.TILE_SIZE / 2;
        }
    }

    updateAI(player, map) {
        if (player.isInvisible) {
            this.randomMove(map);
            return;
        }
        
        const dx = player.gridX - this.gridX;
        const dy = player.gridY - this.gridY;
        
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        
        let preferredDirection;
        let secondaryDirection;
        
        if (absDx > absDy) {
            preferredDirection = dx > 0 ? DIRECTION.RIGHT : DIRECTION.LEFT;
            secondaryDirection = dy > 0 ? DIRECTION.DOWN : DIRECTION.UP;
        } else {
            preferredDirection = dy > 0 ? DIRECTION.DOWN : DIRECTION.UP;
            secondaryDirection = dx > 0 ? DIRECTION.RIGHT : DIRECTION.LEFT;
        }
        
        if (!this.tryMove(preferredDirection, map)) {
            if (!this.tryMove(secondaryDirection, map)) {
                this.randomMove(map);
            }
        }
        
        this.moveCooldown = 20;
    }

    randomMove(map) {
        const directions = [DIRECTION.UP, DIRECTION.DOWN, DIRECTION.LEFT, DIRECTION.RIGHT];
        const shuffled = directions.sort(() => Math.random() - 0.5);
        
        for (let dir of shuffled) {
            if (this.tryMove(dir, map)) {
                break;
            }
        }
    }

    tryMove(direction, map) {
        if (this.isMoving || this.isTrapped) return false;
        
        let newX = this.gridX;
        let newY = this.gridY;
        
        switch (direction) {
            case DIRECTION.LEFT:
                newX--;
                break;
            case DIRECTION.RIGHT:
                newX++;
                break;
            case DIRECTION.UP:
                newY--;
                break;
            case DIRECTION.DOWN:
                newY++;
                break;
        }
        
        if (this.canMoveTo(newX, newY, map, direction)) {
            this.direction = direction;
            
            const targetTile = map.getTileAt(newX, newY);
            const targetTileType = targetTile ? targetTile.properties.type : TILE_TYPE.EMPTY;
            this.isOnLadder = targetTileType === TILE_TYPE.LADDER;
            
            this.gridX = newX;
            this.gridY = newY;
            this.vy = 0;
            this.isMoving = true;
            
            const targetPixelPos = Helpers.gridToPixel(newX, newY);
            
            this.scene.tweens.add({
                targets: this.sprite,
                x: targetPixelPos.x,
                y: targetPixelPos.y,
                duration: 200,
                ease: 'Linear',
                onComplete: () => {
                    this.isMoving = false;
                    this.sprite.x = targetPixelPos.x;
                    this.sprite.y = targetPixelPos.y;
                    const tile = map.getTileAt(this.gridX, this.gridY);
                    if (tile) {
                        this.isOnLadder = tile.properties.type === TILE_TYPE.LADDER;
                    }
                }
            });
            
            if (direction === DIRECTION.LEFT) {
                this.sprite.setFlipX(true);
            } else if (direction === DIRECTION.RIGHT) {
                this.sprite.setFlipX(false);
            }
            
            return true;
        }
        
        return false;
    }

    canMoveTo(x, y, map, direction) {
        if (x < 0 || x >= CONFIG.MAP_WIDTH || y < 0 || y >= CONFIG.MAP_HEIGHT) {
            return false;
        }
        
        const tile = map.getTileAt(x, y);
        if (!tile) return false;
        
        const tileType = tile.properties.type || TILE_TYPE.EMPTY;
        
        if (tileType === TILE_TYPE.HOLE) {
            return true;
        }
        
        if (Helpers.isSolid(tileType)) {
            return false;
        }
        
        if (direction === DIRECTION.UP || direction === DIRECTION.DOWN) {
            return tileType === TILE_TYPE.LADDER;
        }
        
        if (this.isOnLadder) {
            return true;
        }
        
        const belowCurrentTile = map.getTileAt(this.gridX, this.gridY + 1);
        const belowCurrentType = belowCurrentTile ? belowCurrentTile.properties.type : TILE_TYPE.EMPTY;
        
        const belowTargetTile = map.getTileAt(x, y + 1);
        const belowTargetType = belowTargetTile ? belowTargetTile.properties.type : TILE_TYPE.EMPTY;
        
        const hasGroundBelowCurrent = Helpers.isSolid(belowCurrentType) || belowCurrentType === TILE_TYPE.BREAKABLE || belowCurrentType === TILE_TYPE.HOLE;
        const hasGroundBelowTarget = Helpers.isSolid(belowTargetType) || belowTargetType === TILE_TYPE.BREAKABLE || belowTargetType === TILE_TYPE.HOLE;
        
        if (!hasGroundBelowCurrent && !hasGroundBelowTarget) {
            return false;
        }
        
        return true;
    }

    updateTrapStatus(time) {
        if (this.isTrapped) {
            this.trapTimer++;
            
            this.sprite.alpha = 0.5 + Math.sin(time * 0.01) * 0.3;
            
            if (this.trapTimer > 180) {
                this.isTrapped = false;
                this.escaping = true;
                this.escapeTimer = 0;
                this.sprite.alpha = 1;
                this.respawn();
                audioManager.playSFX('enemy_escape');
            }
        }
        
        if (this.escaping) {
            this.escapeTimer++;
            if (this.escapeTimer > 60) {
                this.escaping = false;
            }
        }
    }

    updateAnimation(time) {
        if (this.isMoving || !this.isGrounded) {
            if (time - this.animTimer > 200) {
                this.animTimer = time;
                this.animFrame = (this.animFrame + 1) % 2;
            }
        }
    }

    checkCollisionWithPlayer(player) {
        if (this.isTrapped || this.escaping) return false;
        return this.gridX === player.gridX && this.gridY === player.gridY;
    }

    respawn() {
        const pixelPos = Helpers.gridToPixel(this.startX, this.startY);
        this.gridX = this.startX;
        this.gridY = this.startY;
        this.sprite.x = pixelPos.x;
        this.sprite.y = pixelPos.y;
        this.sprite.setTint(0xffffff);
        this.sprite.alpha = 1;
        this.sprite.setScale(2);
        this.isMoving = false;
        this.isTrapped = false;
        this.escaping = false;
        this.moveCooldown = 0;
        this.vy = 0;
        this.isGrounded = false;
        this.isOnLadder = false;
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
        }
    }
}
