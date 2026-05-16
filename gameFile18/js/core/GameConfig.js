const GameConfig = {
    width: 800,
    height: 600,
    
    physics: {
        gravity: 0.3,
        hookSpeed: 8,
        returnSpeed: 12
    },
    
    player: {
        startX: 400,
        startY: 80,
        maxLives: 3
    },
    
    game: {
        timeLimit: 60,
        totalLevels: 10
    },
    
    upgrades: {
        grabPower: {
            name: '抓取力',
            description: '提升可拉回的最大重量',
            baseCost: 100,
            costMultiplier: 1.5,
            maxLevel: 5,
            baseValue: 50,
            increment: 20
        },
        swingSpeed: {
            name: '摆动速度',
            description: '加快抓钩摆动频率',
            baseCost: 150,
            costMultiplier: 1.6,
            maxLevel: 5,
            baseValue: 1,
            increment: 0.2
        },
        durability: {
            name: '耐久度',
            description: '减少抓绳断裂概率',
            baseCost: 200,
            costMultiplier: 1.7,
            maxLevel: 5,
            baseValue: 0.1,
            increment: -0.015
        }
    },
    
    items: {
        gold: {
            name: '金块',
            score: 100,
            weight: 20,
            color: '#FFD700',
            size: 30
        },
        silver: {
            name: '银块',
            score: 50,
            weight: 15,
            color: '#C0C0C0',
            size: 25
        },
        gem: {
            name: '宝石',
            score: 200,
            weight: 10,
            color: '#00CED1',
            size: 20
        },
        diamond: {
            name: '钻石',
            score: 500,
            weight: 5,
            color: '#E6E6FA',
            size: 18,
            speed: 2
        },
        bomb: {
            name: '炸弹',
            score: 0,
            weight: 30,
            color: '#FF4500',
            size: 28,
            damage: 1
        },
        magnet: {
            name: '磁铁',
            score: 0,
            weight: 15,
            color: '#FF1493',
            size: 22,
            duration: 5000,
            radius: 150
        },
        rock: {
            name: '石头',
            score: 10,
            weight: 40,
            color: '#696969',
            size: 35
        }
    },
    
    effects: {
        sandstorm: {
            duration: 3000,
            opacity: 0.7
        },
        magnet: {
            duration: 5000
        }
    },
    
    levels: [
        { targetScore: 500, itemCount: 8, bombChance: 0.05, diamondChance: 0.05, isNight: false },
        { targetScore: 800, itemCount: 10, bombChance: 0.08, diamondChance: 0.08, isNight: true },
        { targetScore: 1200, itemCount: 12, bombChance: 0.1, diamondChance: 0.1, isNight: false },
        { targetScore: 1600, itemCount: 14, bombChance: 0.12, diamondChance: 0.12, isNight: true },
        { targetScore: 2000, itemCount: 16, bombChance: 0.15, diamondChance: 0.15, isNight: false },
        { targetScore: 2500, itemCount: 18, bombChance: 0.18, diamondChance: 0.15, isNight: true },
        { targetScore: 3000, itemCount: 20, bombChance: 0.2, diamondChance: 0.18, isNight: false },
        { targetScore: 3500, itemCount: 22, bombChance: 0.22, diamondChance: 0.2, isNight: true },
        { targetScore: 4000, itemCount: 24, bombChance: 0.25, diamondChance: 0.2, isNight: false },
        { targetScore: 5000, itemCount: 28, bombChance: 0.3, diamondChance: 0.25, isNight: true }
    ]
};