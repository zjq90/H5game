class Sunflower extends Plant {
    constructor(col, row) {
        super('SUNFLOWER', col, row);
    }
    
    update(deltaTime, game) {
        const now = Date.now();
        if (now - this.lastAction >= this.config.sunInterval) {
            this.produceSun(game);
            this.lastAction = now;
        }
    }
    
    produceSun(game) {
        const sunDrop = new SunDrop(
            this.x + (Math.random() - 0.5) * 40,
            this.y - 20
        );
        game.sunDrops.push(sunDrop);
    }
}