if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
        const r = typeof radii === 'number' ? radii : (radii && radii[0]) || 0;
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        this.closePath();
        return this;
    };
}

class Helpers {
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    static lerp(a, b, t) {
        return a + (b - a) * t;
    }

    static distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    static randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    static rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    static circleCollision(x1, y1, r1, x2, y2, r2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < r1 + r2;
    }

    static rectCircleCollision(rect, cx, cy, radius) {
        const closestX = this.clamp(cx, rect.x, rect.x + rect.width);
        const closestY = this.clamp(cy, rect.y, rect.y + rect.height);
        const distanceX = cx - closestX;
        const distanceY = cy - closestY;
        return (distanceX * distanceX + distanceY * distanceY) < (radius * radius);
    }

    static normalizeAngle(angle) {
        while (angle > Math.PI) angle -= 2 * Math.PI;
        while (angle < -Math.PI) angle += 2 * Math.PI;
        return angle;
    }

    static degToRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    static radToDeg(radians) {
        return radians * (180 / Math.PI);
    }

    static formatScore(score) {
        return score.toString().padStart(8, '0');
    }

    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    static getLevelType(levelNumber) {
        const types = ['snow_mountain', 'ice_cave', 'storm_canyon', 'lava_dungeon'];
        const index = Math.floor((levelNumber - 1) / 10) % types.length;
        return types[index];
    }

    static isBossLevel(levelNumber) {
        return levelNumber % 10 === 0;
    }

    static getBossLevel(levelNumber) {
        return Math.ceil(levelNumber / 10) * 10;
    }

    static createUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    static easeOutQuad(t) {
        return t * (2 - t);
    }

    static easeInQuad(t) {
        return t * t;
    }

    static easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    static easeOutElastic(t) {
        const c4 = (2 * Math.PI) / 3;
        return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }

    static shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    static getTilesForLevel(levelNumber, levelWidth, levelHeight, tileSize) {
        const tiles = [];
        const type = this.getLevelType(levelNumber);
        
        tiles.push({
            x: 0,
            y: levelHeight - tileSize,
            width: levelWidth,
            height: tileSize,
            type: 'ground',
            breakable: false
        });

        const platformCount = 5 + Math.floor(levelNumber / 5);
        for (let i = 0; i < platformCount; i++) {
            const x = this.randomInt(tileSize * 2, levelWidth - tileSize * 6);
            const y = this.randomInt(tileSize * 4, levelHeight - tileSize * 4);
            const width = this.randomInt(tileSize * 3, tileSize * 6);
            
            tiles.push({
                x: x,
                y: y,
                width: width,
                height: tileSize,
                type: 'platform',
                breakable: type === 'ice_cave' && Math.random() > 0.7
            });
        }

        return tiles;
    }

    static getEnemiesForLevel(levelNumber) {
        const enemies = [];
        const baseCount = 3 + Math.floor(levelNumber / 3);
        const types = ['snow_monster'];
        
        if (levelNumber > 10) types.push('flying_snow');
        if (levelNumber > 20) types.push('lava_monster');

        for (let i = 0; i < Math.min(baseCount, 8); i++) {
            enemies.push({
                type: this.randomChoice(types),
                x: 200 + i * 100,
                y: 100
            });
        }

        return enemies;
    }

    static getPowerupsForLevel(levelNumber) {
        const powerups = [];
        const count = this.randomInt(1, 3);
        const types = ['red_potion', 'blue_potion', 'yellow_potion', 'sushi'];
        const weights = [0.4, 0.3, 0.2, 0.1];

        for (let i = 0; i < count; i++) {
            const rand = Math.random();
            let cumulative = 0;
            let selectedType = types[0];
            
            for (let j = 0; j < types.length; j++) {
                cumulative += weights[j];
                if (rand < cumulative) {
                    selectedType = types[j];
                    break;
                }
            }

            powerups.push({
                type: selectedType,
                x: this.randomInt(100, 900),
                y: this.randomInt(200, 500)
            });
        }

        return powerups;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Helpers;
}