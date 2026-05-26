class Player {
    constructor(scene, x, y, skinId = 'classic') {
        this.scene = scene;
        this.gridX = x;
        this.gridY = y;
        this.skinId = skinId;
        
        const pixelPos = Helpers.gridToPixel(x, y);
        this.sprite = scene.add.image(pixelPos.x, pixelPos.y, 'player');
        this.sprite.setScale(2);
        this.sprite.setDepth(10);
        
        this.vy = 0;
        this.gravity = 0.5;
        this.maxFallSpeed = 8;
        this.isGrounded = false;
        this.isOnLadder = false;
        this.isOnRope = false;
        
        this.baseSpeed = 4;
        this.direction = DIRECTION.RIGHT;
        
        this.canDig = true;
        this.isInvisible = false;
        this.speedBoostActive = false;
        this.invisibilityActive = false;
        
        this.animFrame = 0;
        this.animTimer = 0;
        this.animSpeed = 150;
        
        this.moveQueue = [];
        this.isMoving = false;
    }

    update(time, delta, map) {
        this.updateLadderRopeStatus(map);
        
        if (!this.isOnLadder && !this.isOnRope && !this.isMoving) {
            this.applyGravity(delta, map);
        }
        
        if (!this.isMoving && this.moveQueue.length > 0) {
            const direction = this.moveQueue.shift();
            this.executeMove(direction, map);
        }
        
        this.updateAnimation(time);
        this.updateEffects();
    }

    updateLadderRopeStatus(map) {
        const tile = map.getTileAt(this.gridX, this.gridY);
        if (tile) {
            const tileType = tile.properties.type || TILE_TYPE.EMPTY;
            this.isOnLadder = tileType === TILE_TYPE.LADDER;
            this.isOnRope = tileType === TILE_TYPE.ROPE;
        } else {
            this.isOnLadder = false;
            this.isOnRope = false;
        }
    }

    applyGravity(delta, map) {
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
                
                this.scene.time.delayedCall(200, () => {
                    this.checkHoleDeath(map);
                });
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

    checkHoleDeath(map) {
        const currentTile = map.getTileAt(this.gridX, this.gridY);
        if (currentTile && currentTile.properties.type === TILE_TYPE.HOLE) {
            this.scene.events.emit('playerFallInHole');
        }
    }

    tryMove(direction, map) {
        if (this.isMoving) return;
        
        if (this.isOnLadder || this.isOnRope) {
            this.executeMove(direction, map);
            return;
        }
        
        if (direction === DIRECTION.LEFT || direction === DIRECTION.RIGHT) {
            if (this.moveQueue.length < 2) {
                this.moveQueue.push(direction);
            }
        }
    }

    executeMove(direction, map) {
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
        
        if (!this.canMoveTo(newX, newY, map, direction)) {
            return;
        }
        
        const targetTile = map.getTileAt(newX, newY);
        const targetTileType = targetTile ? targetTile.properties.type : TILE_TYPE.EMPTY;
        
        this.isOnLadder = targetTileType === TILE_TYPE.LADDER;
        this.isOnRope = targetTileType === TILE_TYPE.ROPE;
        
        this.direction = direction;
        this.gridX = newX;
        this.gridY = newY;
        this.vy = 0;
        this.isMoving = true;
        
        const targetPixelPos = Helpers.gridToPixel(newX, newY);
        
        this.scene.tweens.add({
            targets: this.sprite,
            x: targetPixelPos.x,
            y: targetPixelPos.y,
            duration: 150,
            ease: 'Linear',
            onComplete: () => {
                this.isMoving = false;
                this.sprite.x = targetPixelPos.x;
                this.sprite.y = targetPixelPos.y;
                this.updateLadderRopeStatus(map);
            }
        });
        
        if (direction === DIRECTION.LEFT) {
            this.sprite.setFlipX(true);
        } else if (direction === DIRECTION.RIGHT) {
            this.sprite.setFlipX(false);
        }
        
        audioManager.playSFX('move');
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
            return tileType === TILE_TYPE.LADDER || tileType === TILE_TYPE.ROPE;
        }
        
        if (this.isOnLadder || this.isOnRope) {
            return true;
        }
        
        const belowCurrentTile = map.getTileAt(this.gridX, this.gridY + 1);
        const belowCurrentType = belowCurrentTile ? belowCurrentTile.properties.type : TILE_TYPE.EMPTY;
        
        const belowTargetTile = map.getTileAt(x, y + 1);
        const belowTargetType = belowTargetTile ? belowTargetTile.properties.type : TILE_TYPE.EMPTY;
        
        const hasGroundBelowCurrent = Helpers.isSolid(belowCurrentType) || belowCurrentType === TILE_TYPE.BREAKABLE;
        const hasGroundBelowTarget = Helpers.isSolid(belowTargetType) || belowTargetType === TILE_TYPE.BREAKABLE;
        
        if (!hasGroundBelowCurrent && !hasGroundBelowTarget) {
            return false;
        }
        
        return true;
    }

    dig(direction, map) {
        if (!this.canDig || this.isOnLadder || this.isOnRope || this.isMoving) return false;
        
        const digX = direction === DIRECTION.LEFT ? this.gridX - 1 : this.gridX + 1;
        const digY = this.gridY + 1;
        
        if (digX < 0 || digX >= CONFIG.MAP_WIDTH || digY < 0 || digY >= CONFIG.MAP_HEIGHT) {
            return false;
        }
        
        const tile = map.getTileAt(digX, digY);
        if (!tile) return false;
        
        const tileType = tile.properties.type || TILE_TYPE.EMPTY;
        
        if (tileType === TILE_TYPE.WALL || tileType === TILE_TYPE.BREAKABLE) {
            const tileAbove = map.getTileAt(digX, digY - 1);
            if (tileAbove) {
                const tileAboveType = tileAbove.properties.type || TILE_TYPE.EMPTY;
                if (!Helpers.isSolid(tileAboveType)) {
                    map.putTileAt(TILE_TYPE.HOLE, digX, digY);
                    const holeTile = map.getTileAt(digX, digY);
                    holeTile.properties = { type: TILE_TYPE.HOLE, createdAt: Date.now() };
                    this.canDig = false;
                    
                    this.scene.time.delayedCall(CONFIG.HOLE_DURATION, () => {
                        const currentTile = map.getTileAt(digX, digY);
                        if (currentTile && currentTile.properties.type === TILE_TYPE.HOLE) {
                            map.putTileAt(TILE_TYPE.WALL, digX, digY);
                            map.getTileAt(digX, digY).properties = { type: TILE_TYPE.WALL };
                        }
                    });
                    
                    this.scene.time.delayedCall(300, () => {
                        this.canDig = true;
                    });
                    
                    audioManager.playSFX('dig');
                    return true;
                }
            }
        }
        return false;
    }

    collectItem(itemType) {
        switch (itemType) {
            case ITEM_TYPE.BANANA:
                gameState.collectItem(ITEM_TYPE.BANANA);
                audioManager.playSFX('collect_item');
                break;
            case ITEM_TYPE.SPEED_BOOST:
                this.activateSpeedBoost();
                gameState.collectItem(ITEM_TYPE.SPEED_BOOST);
                audioManager.playSFX('speed_boost');
                break;
            case ITEM_TYPE.INVISIBILITY:
                this.activateInvisibility();
                gameState.collectItem(ITEM_TYPE.INVISIBILITY);
                audioManager.playSFX('invisibility');
                break;
        }
    }

    activateSpeedBoost() {
        this.speedBoostActive = true;
        this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0.7,
            duration: 200,
            yoyo: true,
            repeat: -1
        });
        
        this.scene.time.delayedCall(CONFIG.SPEED_BOOST_DURATION, () => {
            this.speedBoostActive = false;
            this.sprite.alpha = 1;
        });
    }

    activateInvisibility() {
        this.invisibilityActive = true;
        this.isInvisible = true;
        this.sprite.alpha = 0.3;
        
        this.scene.time.delayedCall(CONFIG.INVISIBILITY_DURATION, () => {
            this.invisibilityActive = false;
            this.isInvisible = false;
            this.sprite.alpha = 1;
        });
    }

    updateEffects() {
        if (!this.invisibilityActive) {
            this.isInvisible = false;
        }
    }

    updateAnimation(time) {
        if (this.isMoving || !this.isGrounded) {
            if (time - this.animTimer > this.animSpeed) {
                this.animTimer = time;
                this.animFrame = (this.animFrame + 1) % 4;
            }
        }
    }

    die() {
        this.sprite.setTint(0xff0000);
        this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0,
            scale: 0.5,
            duration: 500,
            ease: 'Power2'
        });
        audioManager.playSFX('player_die');
    }

    respawn(x, y) {
        const pixelPos = Helpers.gridToPixel(x, y);
        this.gridX = x;
        this.gridY = y;
        this.sprite.x = pixelPos.x;
        this.sprite.y = pixelPos.y;
        this.sprite.setTint(0xffffff);
        this.sprite.alpha = 1;
        this.sprite.setScale(2);
        this.vy = 0;
        this.isGrounded = false;
        this.isOnLadder = false;
        this.isOnRope = false;
        this.isMoving = false;
        this.speedBoostActive = false;
        this.invisibilityActive = false;
        this.isInvisible = false;
        this.moveQueue = [];
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
        }
    }
}
