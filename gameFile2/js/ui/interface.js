class UIManager {
    constructor(game) {
        this.game = game;
        this.elements = {};
        this.init();
    }

    init() {
        this.elements = {
            goldDisplay: document.getElementById('goldDisplay'),
            livesDisplay: document.getElementById('livesDisplay'),
            waveDisplay: document.getElementById('waveDisplay'),
            enemiesDisplay: document.getElementById('enemiesDisplay'),
            startWaveBtn: document.getElementById('startWaveBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            towerList: document.getElementById('towerList'),
            towerInfo: document.getElementById('towerInfo'),
            towerDetails: document.getElementById('towerDetails'),
            upgradeBtn: document.getElementById('upgradeBtn'),
            sellBtn: document.getElementById('sellBtn'),
            cancelSelectBtn: document.getElementById('cancelSelectBtn'),
            waveDetails: document.getElementById('waveDetails'),
            gameOverOverlay: document.getElementById('gameOverOverlay'),
            gameOverTitle: document.getElementById('gameOverTitle'),
            gameOverMessage: document.getElementById('gameOverMessage'),
            restartBtn: document.getElementById('restartBtn'),
        };

        this.renderTowerShop();
        this.bindEvents();
    }

    bindEvents() {
        this.elements.startWaveBtn.addEventListener('click', () => {
            this.game.startNextWave();
            this.update();
        });

        this.elements.pauseBtn.addEventListener('click', () => {
            this.game.togglePause();
            this.update();
        });

        this.elements.upgradeBtn.addEventListener('click', () => {
            this.game.upgradeSelectedTower();
            this.update();
        });

        this.elements.sellBtn.addEventListener('click', () => {
            this.game.sellSelectedTower();
            this.update();
        });

        this.elements.cancelSelectBtn.addEventListener('click', () => {
            this.game.cancelPlacement();
            this.update();
        });

        this.elements.restartBtn.addEventListener('click', () => {
            this.elements.gameOverOverlay.style.display = 'none';
            this.game.restart();
            this.update();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.game.cancelPlacement();
                this.update();
            } else if (e.key === ' ' || e.key === 'Spacebar') {
                e.preventDefault();
                this.game.togglePause();
                this.update();
            }
        });
    }

    renderTowerShop() {
        this.elements.towerList.innerHTML = '';
        
        Object.keys(TOWER_TYPES).forEach(key => {
            const tower = TOWER_TYPES[key];
            const card = document.createElement('div');
            card.className = 'towerCard';
            card.dataset.type = key;
            
            card.innerHTML = `
                <div class="towerCardHeader">
                    <span class="towerCardIcon">${tower.icon}</span>
                    <div>
                        <div class="towerCardName">${tower.name}</div>
                        <div class="towerCardCost">💰 ${tower.cost}</div>
                    </div>
                </div>
                <div class="towerCardDesc">${tower.description}</div>
                <div class="towerCardStats">
                    伤害: ${tower.damage} | 射程: ${tower.range} | 射速: ${Math.round(1000 / tower.fireRate)}/秒
                </div>
            `;
            
            card.addEventListener('click', () => {
                if (this.game.gold >= tower.cost) {
                    this.game.selectTowerType(key);
                    this.update();
                }
            });
            
            this.elements.towerList.appendChild(card);
        });
    }

    updateTowerShopSelection() {
        const cards = this.elements.towerList.querySelectorAll('.towerCard');
        cards.forEach(card => {
            const type = card.dataset.type;
            const towerType = TOWER_TYPES[type];
            
            card.classList.remove('selected', 'disabled');
            
            if (this.game.selectedTowerType === type) {
                card.classList.add('selected');
            }
            
            if (this.game.gold < towerType.cost) {
                card.classList.add('disabled');
            }
        });
    }

    updateTowerInfo() {
        if (this.game.selectedTower) {
            const stats = this.game.selectedTower.getStats();
            this.elements.towerInfo.style.display = 'block';
            
            let html = `
                <div><span class="detailLabel">名称:</span><span class="detailValue">${stats.name}</span></div>
                <div><span class="detailLabel">等级:</span><span class="detailValue">${stats.level}/${stats.maxLevel}</span></div>
                <div><span class="detailLabel">伤害:</span><span class="detailValue">${stats.damage}</span></div>
                <div><span class="detailLabel">射程:</span><span class="detailValue">${stats.range}</span></div>
            `;
            
            if (stats.splashRadius > 0) {
                html += `<div><span class="detailLabel">溅射:</span><span class="detailValue">${stats.splashRadius}</span></div>`;
            }
            
            html += `<div><span class="detailLabel">总价:</span><span class="detailValue">${stats.totalSpent}</span></div>`;
            
            this.elements.towerDetails.innerHTML = html;
            
            this.elements.upgradeBtn.disabled = !stats.canUpgrade || this.game.gold < stats.upgradeCost;
            this.elements.upgradeBtn.textContent = stats.canUpgrade ? 
                `升级 (💰 ${stats.upgradeCost})` : '已满级';
            
            this.elements.sellBtn.textContent = `出售 (+💰 ${stats.sellValue})`;
        } else {
            this.elements.towerInfo.style.display = 'none';
        }
    }

    updateWaveInfo() {
        const state = this.game.getState();
        const nextWave = this.game.waveManager.getNextWaveInfo();
        
        let html = '';
        
        if (state.waveInProgress) {
            html = `
                <div class="waveStat">
                    <span class="waveLabel">当前波次:</span>
                    <span class="waveValue">${state.wave}/${state.totalWaves}</span>
                </div>
                <div class="waveStat">
                    <span class="waveLabel">场上敌人:</span>
                    <span class="waveValue">${state.enemiesCount}</span>
                </div>
                <div style="margin-top: 10px; color: #fdcb6e;">波次进行中...</div>
            `;
        } else if (nextWave) {
            html = `
                <div class="waveStat">
                    <span class="waveLabel">当前波次:</span>
                    <span class="waveValue">${state.wave}/${state.totalWaves}</span>
                </div>
                <div class="waveStat">
                    <span class="waveLabel">下一波:</span>
                    <span class="waveValue">第 ${nextWave.waveNumber} 波</span>
                </div>
                <div style="margin-top: 10px;">
                    <div style="color: #b2bec3; margin-bottom: 5px;">敌人:</div>
                    ${nextWave.enemies.map(e => {
                        const enemyType = ENEMY_TYPES[e.type];
                        return `<div>${enemyType.icon} ${enemyType.name} x${e.count}</div>`;
                    }).join('')}
                </div>
                <div style="margin-top: 10px; color: #00b894;">
                    波次奖励: 💰 ${nextWave.bonus}
                </div>
            `;
        } else if (state.wave >= state.totalWaves) {
            html = `
                <div class="waveStat">
                    <span class="waveLabel">波次:</span>
                    <span class="waveValue">${state.wave}/${state.totalWaves}</span>
                </div>
                <div style="margin-top: 10px; color: #00b894;">所有波次已完成!</div>
            `;
        }
        
        this.elements.waveDetails.innerHTML = html;
    }

    updateGameOver() {
        const state = this.game.getState();
        
        if (state.gameOver) {
            this.elements.gameOverOverlay.style.display = 'flex';
            
            if (state.victory) {
                this.elements.gameOverTitle.className = 'victory';
                this.elements.gameOverTitle.textContent = '胜利!';
                this.elements.gameOverMessage.innerHTML = `
                    恭喜你成功保卫了基地!<br><br>
                    击杀敌人: ${state.enemiesKilled}<br>
                    获得金币: ${state.score}<br>
                    完成波次: ${state.wave}/${state.totalWaves}
                `;
            } else {
                this.elements.gameOverTitle.className = 'defeat';
                this.elements.gameOverTitle.textContent = '失败';
                this.elements.gameOverMessage.innerHTML = `
                    基地被敌人攻陷了!<br><br>
                    击杀敌人: ${state.enemiesKilled}<br>
                    获得金币: ${state.score}<br>
                    到达波次: ${state.wave}/${state.totalWaves}
                `;
            }
        }
    }

    update() {
        const state = this.game.getState();
        
        this.elements.goldDisplay.textContent = state.gold;
        this.elements.livesDisplay.textContent = state.lives;
        this.elements.waveDisplay.textContent = `${state.wave}/${state.totalWaves}`;
        this.elements.enemiesDisplay.textContent = state.enemiesCount;
        
        this.elements.startWaveBtn.disabled = !state.canStartWave;
        this.elements.startWaveBtn.textContent = state.canStartWave ? '开始下一波' : 
            (state.waveInProgress ? '波次进行中' : '已全部完成');
        
        this.elements.pauseBtn.textContent = state.paused ? '继续' : '暂停';
        
        this.updateTowerShopSelection();
        this.updateTowerInfo();
        this.updateWaveInfo();
        this.updateGameOver();
    }
}
