export const LEVELS = {
    1: {
        id: 1,
        name: '新手村',
        description: '初入江湖，小试牛刀',
        sceneType: 'forest',
        bgColor: '#2d4a3e',
        enemies: ['slime'],
        enemyCount: [1, 2],
        rewardExp: 50,
        rewardGold: 30,
        isBoss: false
    },
    2: {
        id: 2,
        name: '黑风寨',
        description: '山贼盘踞之地',
        sceneType: 'forest',
        bgColor: '#3a3d2d',
        enemies: ['slime', 'bandit'],
        enemyCount: [2, 3],
        rewardExp: 100,
        rewardGold: 60,
        isBoss: false
    },
    3: {
        id: 3,
        name: '毒雾林',
        description: '邪修出没的危险之地',
        sceneType: 'forest',
        bgColor: '#2d3a4a',
        enemies: ['bandit', 'dark_mage'],
        enemyCount: [2, 3],
        rewardExp: 150,
        rewardGold: 100,
        isBoss: false
    },
    4: {
        id: 4,
        name: '荒漠绿洲',
        description: '沙漠中的神秘绿洲',
        sceneType: 'desert',
        bgColor: '#4a3a2d',
        enemies: ['dark_mage', 'poison_doctor'],
        enemyCount: [2, 3],
        rewardExp: 200,
        rewardGold: 150,
        isBoss: false
    },
    5: {
        id: 5,
        name: '古城遗迹',
        description: '被遗弃的古城堡',
        sceneType: 'castle',
        bgColor: '#3a2d4a',
        enemies: ['poison_doctor', 'elite_warrior'],
        enemyCount: [2, 3],
        rewardExp: 300,
        rewardGold: 200,
        isBoss: false
    },
    6: {
        id: 6,
        name: '烈焰谷',
        description: '炽热的火山峡谷',
        sceneType: 'desert',
        bgColor: '#4a2d2d',
        enemies: ['elite_warrior', 'fire_mage'],
        enemyCount: [2, 3],
        rewardExp: 400,
        rewardGold: 280,
        isBoss: false
    },
    7: {
        id: 7,
        name: '暗影森林',
        description: '暗影弓手出没之地',
        sceneType: 'forest',
        bgColor: '#1a1a2e',
        enemies: ['fire_mage', 'shadow_archer'],
        enemyCount: [2, 3],
        rewardExp: 500,
        rewardGold: 350,
        isBoss: false
    },
    8: {
        id: 8,
        name: '剑魔峰',
        description: '剑魔的修炼之地',
        sceneType: 'castle',
        bgColor: '#2e1a2e',
        enemies: ['shadow_archer', 'sword_king'],
        enemyCount: [1, 1],
        rewardExp: 800,
        rewardGold: 500,
        isBoss: true,
        bossEnemy: 'sword_king'
    },
    9: {
        id: 9,
        name: '魔界入口',
        description: '通往魔界的大门',
        sceneType: 'desert',
        bgColor: '#2e0a0a',
        enemies: ['sword_king', 'demon_lord'],
        enemyCount: [1, 1],
        rewardExp: 1200,
        rewardGold: 800,
        isBoss: true,
        bossEnemy: 'demon_lord'
    },
    10: {
        id: 10,
        name: '武林之巅',
        description: '最终决战：武圣',
        sceneType: 'castle',
        bgColor: '#1a0a2e',
        enemies: ['demon_lord', 'martial_arts_sage'],
        enemyCount: [1, 1],
        rewardExp: 2000,
        rewardGold: 1500,
        isBoss: true,
        bossEnemy: 'martial_arts_sage'
    }
};

export const MAX_LEVEL = 10;

export function getLevel(levelId) {
    return LEVELS[levelId] || LEVELS[1];
}

export default LEVELS;
