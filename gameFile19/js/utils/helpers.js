const Helpers = {
    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    formatCoins(coins) {
        return coins.toLocaleString();
    },

    getMaxCard(cards) {
        if (!cards || cards.length === 0) return null;
        return cards.reduce((max, card) => {
            const maxScore = GameConfig.RANK_SCORES[max.rank];
            const cardScore = GameConfig.RANK_SCORES[card.rank];
            if (cardScore > maxScore) return card;
            if (cardScore === maxScore) {
                const maxSuitIndex = GameConfig.SUITS.indexOf(max.suit);
                const cardSuitIndex = GameConfig.SUITS.indexOf(card.suit);
                return cardSuitIndex > maxSuitIndex ? card : max;
            }
            return max;
        });
    },

    compareCards(card1, card2) {
        const score1 = GameConfig.RANK_SCORES[card1.rank];
        const score2 = GameConfig.RANK_SCORES[card2.rank];
        if (score1 !== score2) return score1 - score2;
        const suitIndex1 = GameConfig.SUITS.indexOf(card1.suit);
        const suitIndex2 = GameConfig.SUITS.indexOf(card2.suit);
        return suitIndex1 - suitIndex2;
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    },

    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },

    createFireworks(scene, x, y, count = 30) {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        for (let i = 0; i < count; i++) {
            const particle = scene.add.circle(x, y, 3, Helpers.randomChoice(colors));
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const distance = 50 + Math.random() * 100;
            const duration = 500 + Math.random() * 500;
            
            scene.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                alpha: 0,
                scale: 0,
                duration: duration,
                ease: 'Power2.out',
                onComplete: () => particle.destroy()
            });
        }
    },

    createSparkle(scene, x, y) {
        const sparkle = scene.add.star(x, y, 5, 5, 15, 0xffff00);
        scene.tweens.add({
            targets: sparkle,
            scale: { from: 0, to: 1.5 },
            alpha: { from: 1, to: 0 },
            duration: 500,
            ease: 'Power2.out',
            onComplete: () => sparkle.destroy()
        });
    },

    createCoinAnimation(scene, startX, startY, endX, endY, onComplete) {
        const coin = scene.add.circle(startX, startY, 15, 0xffd700);
        coin.setStrokeStyle(2, 0xffaa00);
        
        scene.tweens.add({
            targets: coin,
            x: endX,
            y: endY,
            scale: { from: 1, to: 0.5 },
            duration: 800,
            ease: 'Cubic.easeInOut',
            onComplete: () => {
                coin.destroy();
                if (onComplete) onComplete();
            }
        });
    }
};