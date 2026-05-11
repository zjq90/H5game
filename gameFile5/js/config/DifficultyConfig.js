const DifficultyConfig = {
    [GameConfig.DIFFICULTIES.EASY]: {
        name: '简单',
        enemySpawnRate: 0.7,
        enemyDamage: 1,
        bulletSpeedMultiplier: 0.8,
        bulletDensity: 0.6,
        playerDamageMultiplier: 1.5,
        ammoMultiplier: 1.5,
        powerUpSpawnRate: 1.3,
        timeLimit: null,
        bossHealthMultiplier: 0.7,
        bossAttackRate: 0.7
    },
    
    [GameConfig.DIFFICULTIES.NORMAL]: {
        name: '普通',
        enemySpawnRate: 1.0,
        enemyDamage: 1,
        bulletSpeedMultiplier: 1.0,
        bulletDensity: 1.0,
        playerDamageMultiplier: 1.0,
        ammoMultiplier: 1.0,
        powerUpSpawnRate: 1.0,
        timeLimit: null,
        bossHealthMultiplier: 1.0,
        bossAttackRate: 1.0
    },
    
    [GameConfig.DIFFICULTIES.HARD]: {
        name: '困难',
        enemySpawnRate: 1.4,
        enemyDamage: 2,
        bulletSpeedMultiplier: 1.3,
        bulletDensity: 1.5,
        playerDamageMultiplier: 0.7,
        ammoMultiplier: 0.7,
        powerUpSpawnRate: 0.7,
        timeLimit: 300,
        bossHealthMultiplier: 1.4,
        bossAttackRate: 1.3
    }
};

function getDifficultySettings() {
    return DifficultyConfig[GlobalState.difficulty];
}

function getEnemySpawnRate() {
    return getDifficultySettings().enemySpawnRate;
}

function getEnemyDamage() {
    return getDifficultySettings().enemyDamage;
}

function getBulletSpeedMultiplier() {
    return getDifficultySettings().bulletSpeedMultiplier;
}

function getBulletDensity() {
    return getDifficultySettings().bulletDensity;
}

function getPlayerDamageMultiplier() {
    return getDifficultySettings().playerDamageMultiplier;
}

function getAmmoMultiplier() {
    return getDifficultySettings().ammoMultiplier;
}

function getPowerUpSpawnRate() {
    return getDifficultySettings().powerUpSpawnRate;
}

function getTimeLimit() {
    return getDifficultySettings().timeLimit;
}

function getBossHealthMultiplier() {
    return getDifficultySettings().bossHealthMultiplier;
}

function getBossAttackRate() {
    return getDifficultySettings().bossAttackRate;
}
