class Helpers {
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    static lerp(a, b, t) {
        return a + (b - a) * t;
    }

    static randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static chance(percent) {
        return Math.random() * 100 < percent;
    }

    static distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    static gridToPixel(gridX, gridY) {
        return {
            x: gridX * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
            y: gridY * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2
        };
    }

    static pixelToGrid(pixelX, pixelY) {
        return {
            x: Math.floor(pixelX / CONFIG.TILE_SIZE),
            y: Math.floor(pixelY / CONFIG.TILE_SIZE)
        };
    }

    static isWalkable(tileType) {
        return tileType === TILE_TYPE.EMPTY || 
               tileType === TILE_TYPE.LADDER || 
               tileType === TILE_TYPE.GOLD || 
               tileType === TILE_TYPE.EXIT ||
               tileType === TILE_TYPE.HOLE ||
               tileType === TILE_TYPE.LADDER_TOP ||
               tileType === TILE_TYPE.ROPE ||
               tileType === TILE_TYPE.BREAKABLE;
    }

    static isSolid(tileType) {
        return tileType === TILE_TYPE.WALL || tileType === TILE_TYPE.SOLID;
    }

    static isLadder(tileType) {
        return tileType === TILE_TYPE.LADDER || tileType === TILE_TYPE.LADDER_TOP;
    }

    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    static generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    static getRandomTheme() {
        const themes = Object.keys(LEVEL_THEMES);
        return LEVEL_THEMES[themes[Math.floor(Math.random() * themes.length)]];
    }

    static getThemeByName(name) {
        for (let key in LEVEL_THEMES) {
            if (LEVEL_THEMES[key].name === name) {
                return LEVEL_THEMES[key];
            }
        }
        return LEVEL_THEMES.FOREST;
    }
}
