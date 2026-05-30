export const Utils = {
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomChoice(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    lerp(a, b, t) {
        return a + (b - a) * t;
    },

    degToRad(deg) {
        return deg * Math.PI / 180;
    },

    radToDeg(rad) {
        return rad * 180 / Math.PI;
    },

    getAngle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    gridToPixel(col, row, radius, offsetX = 0, offsetY = 0) {
        const x = offsetX + col * radius * 2 + (row % 2 === 1 ? radius : 0) + radius;
        const y = offsetY + row * radius * Math.sqrt(3) + radius;
        return { x, y };
    },

    pixelToGrid(x, y, radius, offsetX = 0, offsetY = 0) {
        const adjustedY = y - offsetY - radius;
        const row = Math.round(adjustedY / (radius * Math.sqrt(3)));
        const adjustedX = x - offsetX - radius - (row % 2 === 1 ? radius : 0);
        const col = Math.round(adjustedX / (radius * 2));
        return { col, row };
    },

    getNeighbors(col, row) {
        const evenRowOffsets = [
            { dc: -1, dr: -1 }, { dc: 0, dr: -1 },
            { dc: -1, dr: 0 }, { dc: 1, dr: 0 },
            { dc: -1, dr: 1 }, { dc: 0, dr: 1 }
        ];
        const oddRowOffsets = [
            { dc: 0, dr: -1 }, { dc: 1, dr: -1 },
            { dc: -1, dr: 0 }, { dc: 1, dr: 0 },
            { dc: 0, dr: 1 }, { dc: 1, dr: 1 }
        ];
        
        const offsets = row % 2 === 0 ? evenRowOffsets : oddRowOffsets;
        return offsets.map(offset => ({
            col: col + offset.dc,
            row: row + offset.dr
        }));
    },

    formatScore(score) {
        return score.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    },

    rgbToHex(r, g, b) {
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    },

    getContrastColor(hexColor) {
        const rgb = this.hexToRgb(hexColor);
        if (!rgb) return '#000000';
        const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
        return brightness > 128 ? '#000000' : '#ffffff';
    },

    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

export default Utils;
