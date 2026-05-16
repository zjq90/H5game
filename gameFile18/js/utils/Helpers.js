const Helpers = {
    randomRange(min, max) {
        return Math.random() * (max - min) + min;
    },

    randomInt(min, max) {
        return Math.floor(this.randomRange(min, max + 1));
    },

    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    lerp(a, b, t) {
        return a + (b - a) * t;
    },

    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    angleTo(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    polarToCartesian(angle, radius) {
        return {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        };
    },

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    checkCollision(obj1, obj2, radius1, radius2) {
        const dist = this.distance(obj1.x, obj1.y, obj2.x, obj2.y);
        return dist < radius1 + radius2;
    },

    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    getUpgradeCost(upgradeType, currentLevel) {
        const config = GameConfig.upgrades[upgradeType];
        return Math.floor(config.baseCost * Math.pow(config.costMultiplier, currentLevel));
    },

    getUpgradeValue(upgradeType, currentLevel) {
        const config = GameConfig.upgrades[upgradeType];
        return config.baseValue + config.increment * currentLevel;
    }
};