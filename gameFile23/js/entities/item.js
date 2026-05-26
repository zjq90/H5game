class Item {
    constructor(scene, x, y, type) {
        this.scene = scene;
        this.gridX = x;
        this.gridY = y;
        this.type = type;
        
        const pixelPos = Helpers.gridToPixel(x, y);
        let spriteKey = 'banana';
        
        switch (type) {
            case ITEM_TYPE.BANANA:
                spriteKey = 'banana';
                break;
            case ITEM_TYPE.SPEED_BOOST:
                spriteKey = 'speed_boost';
                break;
            case ITEM_TYPE.INVISIBILITY:
                spriteKey = 'invisibility';
                break;
        }
        
        this.sprite = scene.add.image(pixelPos.x, pixelPos.y, spriteKey);
        this.sprite.setScale(2);
        this.sprite.setDepth(8);
        
        this.collected = false;
        this.bobTimer = 0;
        this.baseY = pixelPos.y;
        
        this.scene.tweens.add({
            targets: this.sprite,
            y: pixelPos.y - 5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.spawnTime = Date.now();
    }

    update(time, delta) {
        this.bobTimer += delta;
    }

    checkCollision(player) {
        if (this.collected) return false;
        return this.gridX === player.gridX && this.gridY === player.gridY;
    }

    collect() {
        if (this.collected) return;
        this.collected = true;
        
        this.scene.tweens.add({
            targets: this.sprite,
            scale: 0,
            alpha: 0,
            duration: 200,
            ease: 'Power2',
            onComplete: () => {
                this.destroy();
            }
        });
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
        }
    }
}
