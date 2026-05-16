class ItemFactory {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
    }

    generateLevelItems(level) {
        this.clearItems();
        
        const levelConfig = GameConfig.levels[level - 1];
        const itemCount = levelConfig.itemCount;
        
        for (let i = 0; i < itemCount; i++) {
            const itemType = this.getRandomItemType(levelConfig);
            const position = this.getRandomPosition();
            const item = new Collectible(this.scene, itemType, position.x, position.y);
            this.items.push(item);
        }
        
        return this.items;
    }

    getRandomItemType(levelConfig) {
        const rand = Math.random();
        
        if (rand < levelConfig.bombChance) {
            return 'bomb';
        }
        if (rand < levelConfig.bombChance + levelConfig.diamondChance) {
            return 'diamond';
        }
        
        const types = ['gold', 'gold', 'silver', 'silver', 'gem', 'rock', 'magnet'];
        return types[Helpers.randomInt(0, types.length - 1)];
    }

    getRandomPosition() {
        const padding = 50;
        const topPadding = 150;
        
        return {
            x: Helpers.randomRange(padding, GameConfig.width - padding),
            y: Helpers.randomRange(topPadding, GameConfig.height - padding)
        };
    }

    spawnItem(type) {
        const position = this.getRandomPosition();
        const item = new Collectible(this.scene, type, position.x, position.y);
        this.items.push(item);
        return item;
    }

    update(time, delta) {
        this.items.forEach(item => {
            if (!item.caught) {
                item.update(time, delta);
            }
        });
    }

    checkCollisions(hook) {
        for (const item of this.items) {
            if (!item.caught && item.checkCollision(hook)) {
                const caught = hook.catchItem(item);
                if (caught) {
                    return item;
                }
            }
        }
        return null;
    }

    applyMagnetEffect(centerX, centerY, radius) {
        this.items.forEach(item => {
            if (!item.caught && item.type !== 'bomb') {
                const dist = Helpers.distance(item.x, item.y, centerX, centerY);
                if (dist < radius) {
                    item.setMagnetTarget({ x: centerX, y: centerY });
                }
            }
        });
    }

    removeMagnetEffect() {
        this.items.forEach(item => {
            item.setMagnetTarget(null);
        });
    }

    removeItem(item) {
        const index = this.items.indexOf(item);
        if (index > -1) {
            item.destroy();
            this.items.splice(index, 1);
        }
    }

    clearItems() {
        this.items.forEach(item => item.destroy());
        this.items = [];
    }

    getItemCount() {
        return this.items.filter(item => !item.caught).length;
    }
}