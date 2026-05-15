class MahjongHand {
    constructor() {
        this.tiles = [];
        this.exposedSets = [];
        this.concealedKongs = [];
        this.lastDrawnTile = null;
        this.isDealer = false;
    }

    addTile(tile) {
        this.tiles.push(tile);
        this.lastDrawnTile = tile;
        this.sort();
    }

    removeTile(tile) {
        const index = this.tiles.findIndex(t => t.id === tile.id);
        if (index !== -1) {
            return this.tiles.splice(index, 1)[0];
        }
        return null;
    }

    sort() {
        this.tiles.sort((a, b) => a.compareTo(b));
    }

    getTileCount() {
        return this.tiles.length;
    }

    findMatchingTiles(tile) {
        return this.tiles.filter(t => t.equals(tile));
    }

    canPeng(tile) {
        const matches = this.findMatchingTiles(tile);
        return matches.length >= 2;
    }

    canGang(tile) {
        const matches = this.findMatchingTiles(tile);
        return matches.length >= 3;
    }

    canConcealedGang() {
        const groups = this.groupTiles();
        for (const key in groups) {
            if (groups[key].length === 4) {
                return groups[key];
            }
        }
        return null;
    }

    canChi(tile) {
        if (tile.isHonor()) return [];
        const combinations = [];
        const value = tile.value;
        const suit = tile.suit;

        for (let start = Math.max(1, value - 2); start <= Math.min(7, value); start++) {
            const needed = [start, start + 1, start + 2].filter(v => v !== value);
            const hasNeeded = needed.every(v => {
                return this.tiles.some(t => t.suit === suit && t.value === v);
            });
            if (hasNeeded) {
                const tiles = needed.map(v => 
                    this.tiles.find(t => t.suit === suit && t.value === v)
                );
                combinations.push(tiles);
            }
        }
        return combinations;
    }

    groupTiles() {
        const groups = {};
        for (const tile of this.tiles) {
            const key = `${tile.suit}-${tile.value}`;
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(tile);
        }
        return groups;
    }

    clone() {
        const hand = new MahjongHand();
        hand.tiles = this.tiles.map(t => t.clone());
        hand.exposedSets = this.exposedSets.map(set => set.map(t => t.clone()));
        hand.concealedKongs = this.concealedKongs.map(set => set.map(t => t.clone()));
        hand.isDealer = this.isDealer;
        return hand;
    }
}

class HuChecker {
    static checkHu(hand, winningTile = null, isSelfDraw = false, rules = 'sichuan') {
        const tiles = [...hand.tiles];
        if (winningTile) {
            tiles.push(winningTile);
        }
        
        if (tiles.length !== 14) {
            return null;
        }

        const result = this.checkSevenPairs(tiles);
        if (result) {
            return { ...result, isSelfDraw, winningTile };
        }

        const huResult = this.standardDecomposition(tiles);
        if (huResult) {
            return { ...huResult, isSelfDraw, winningTile, exposedSets: hand.exposedSets };
        }

        return null;
    }

    static checkSevenPairs(tiles) {
        if (tiles.length !== 14) return null;
        
        const groups = {};
        for (const tile of tiles) {
            const key = `${tile.suit}-${tile.value}`;
            groups[key] = (groups[key] || 0) + 1;
        }

        const pairCount = Object.values(groups).filter(count => count === 2).length;
        const fourCount = Object.values(groups).filter(count => count === 4).length;
        
        if (pairCount + fourCount === 7) {
            let fan = 2;
            let type = '七对';
            
            if (fourCount > 0) {
                fan += fourCount;
                type = '豪华七对';
            }

            const suits = new Set(tiles.map(t => t.suit));
            if (suits.size === 1) {
                fan += 6;
                type = '清' + type;
            }

            return {
                hu: true,
                type,
                fan,
                isSevenPairs: true,
                melds: [],
                pair: null
            };
        }
        return null;
    }

    static standardDecomposition(tiles) {
        const sortedTiles = [...tiles].sort((a, b) => a.compareTo(b));
        
        const pairCandidates = this.findPossiblePairs(sortedTiles);
        
        for (const pair of pairCandidates) {
            const remainingTiles = this.removePair(sortedTiles, pair);
            const melds = this.decomposeIntoMelds(remainingTiles);
            
            if (melds && melds.length === 4) {
                const fanInfo = this.calculateFan(melds, pair, sortedTiles);
                return {
                    hu: true,
                    type: fanInfo.type,
                    fan: fanInfo.fan,
                    melds,
                    pair
                };
            }
        }
        
        return null;
    }

    static findPossiblePairs(tiles) {
        const pairs = [];
        const seen = new Set();
        
        for (let i = 0; i < tiles.length - 1; i++) {
            const key = `${tiles[i].suit}-${tiles[i].value}`;
            if (!seen.has(key) && tiles[i].equals(tiles[i + 1])) {
                pairs.push(tiles[i]);
                seen.add(key);
            }
        }
        
        return pairs;
    }

    static removePair(tiles, pairTile) {
        const result = [];
        let removed = 0;
        for (const tile of tiles) {
            if (removed < 2 && tile.equals(pairTile)) {
                removed++;
            } else {
                result.push(tile);
            }
        }
        return result;
    }

    static decomposeIntoMelds(tiles) {
        if (tiles.length === 0) {
            return [];
        }

        const first = tiles[0];
        
        const pungTiles = tiles.filter(t => t.equals(first));
        if (pungTiles.length >= 3) {
            const remaining = tiles.filter(t => !t.equals(first));
            const result = this.decomposeIntoMelds(remaining);
            if (result) {
                return [{ type: 'pung', tiles: pungTiles.slice(0, 3) }, ...result];
            }
        }

        if (!first.isHonor() && first.value <= 7) {
            const sequence = this.findSequence(tiles, first);
            if (sequence) {
                const remaining = this.removeSequence(tiles, sequence);
                const result = this.decomposeIntoMelds(remaining);
                if (result) {
                    return [{ type: 'chow', tiles: sequence }, ...result];
                }
            }
        }

        return null;
    }

    static findSequence(tiles, startTile) {
        const sequence = [startTile];
        for (let i = 1; i <= 2; i++) {
            const found = tiles.find(t => 
                t.suit === startTile.suit && 
                t.value === startTile.value + i &&
                !sequence.includes(t)
            );
            if (!found) return null;
            sequence.push(found);
        }
        return sequence;
    }

    static removeSequence(tiles, sequence) {
        const result = [];
        const toRemove = [...sequence];
        
        for (const tile of tiles) {
            const idx = toRemove.findIndex(t => t.id === tile.id);
            if (idx === -1) {
                result.push(tile);
            } else {
                toRemove.splice(idx, 1);
            }
        }
        
        return result;
    }

    static calculateFan(melds, pair, allTiles) {
        let fan = 1;
        let types = ['平胡'];

        const suits = new Set(allTiles.map(t => t.suit));
        if (suits.size === 1) {
            fan += 6;
            types = ['清一色'];
        }

        const pungCount = melds.filter(m => m.type === 'pung').length;
        if (pungCount === 4) {
            fan += 2;
            types = ['对对胡'];
        }

        const terminals = allTiles.filter(t => t.isTerminal());
        if (terminals.length === allTiles.length) {
            fan += 2;
            types = ['幺九'];
        }

        const honors = allTiles.filter(t => t.isHonor());
        if (honors.length === allTiles.length) {
            fan += 8;
            types = ['字一色'];
        }

        return {
            fan,
            type: types.join(' ')
        };
    }

    static getSpecialHandTypes() {
        return [
            { name: '天胡', fan: 88, desc: '庄家起手胡牌' },
            { name: '地胡', fan: 88, desc: '闲家第一轮胡牌' },
            { name: '十三幺', fan: 88, desc: '十三种幺九牌各一张，加其中一对' },
            { name: '大三元', fan: 88, desc: '中发白三个刻子' },
            { name: '大四喜', fan: 88, desc: '东南西北四个刻子' },
            { name: '杠上开花', fan: 8, desc: '开杠后摸牌胡牌' },
            { name: '海底捞月', fan: 8, desc: '最后一张牌胡牌' },
            { name: '妙手回春', fan: 8, desc: '自摸最后一张牌' },
            { name: '抢杠和', fan: 8, desc: '胡别人开明杠的牌' },
            { name: '门清自摸', fan: 2, desc: '门前清自摸胡牌' },
            { name: '不求人', fan: 4, desc: '门清自摸' },
            { name: '全求人', fan: 2, desc: '全靠吃碰胡牌' }
        ];
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MahjongHand, HuChecker };
}