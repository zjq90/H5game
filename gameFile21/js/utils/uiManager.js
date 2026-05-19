import { gameState } from './gameState.js';
import { CHARACTERS, ITEMS, LEVELS } from '../config/gameConfig.js';
import { audioManager } from './audioManager.js';

class UIManager {
    constructor() {
        this.currentScreen = 'main';
        this.game = null;
    }

    init(game) {
        this.game = game;
        this.setupEventListeners();
        this.showScreen('main');
    }

    setupEventListeners() {
        document.getElementById('btn-start').addEventListener('click', () => {
            this.showScreen('battlePrep');
            audioManager.playItem();
        });

        document.getElementById('btn-characters').addEventListener('click', () => {
            this.showScreen('character');
            this.renderCharacterSelect();
            audioManager.playItem();
        });

        document.getElementById('btn-shop').addEventListener('click', () => {
            this.showScreen('shop');
            this.renderShop();
            audioManager.playItem();
        });

        document.getElementById('btn-char-back').addEventListener('click', () => {
            this.showScreen('main');
            audioManager.playItem();
        });

        document.getElementById('btn-char-confirm').addEventListener('click', () => {
            this.showScreen('main');
            audioManager.playItem();
        });

        document.getElementById('btn-battle-back').addEventListener('click', () => {
            this.showScreen('main');
            audioManager.playItem();
        });

        document.getElementById('btn-battle-start').addEventListener('click', () => {
            this.startGame();
            audioManager.playSkill();
        });

        document.getElementById('btn-shop-back').addEventListener('click', () => {
            this.showScreen('main');
            audioManager.playItem();
        });

        document.getElementById('btn-rematch').addEventListener('click', () => {
            this.showScreen('battlePrep');
            audioManager.playItem();
        });

        document.getElementById('btn-result-menu').addEventListener('click', () => {
            this.showScreen('main');
            audioManager.playItem();
        });

        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                gameState.selectedDifficulty = btn.dataset.diff;
                audioManager.playItem();
            });
        });

        document.querySelectorAll('.shop-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const tabName = tab.dataset.tab;
                document.querySelectorAll('.shop-panel').forEach(p => p.classList.add('hidden'));
                document.getElementById(`shop-${tabName}`).classList.remove('hidden');
                this.renderShop();
                audioManager.playItem();
            });
        });

        document.getElementById('skill-btn').addEventListener('click', () => {
            if (this.game && this.game.scene) {
                this.game.scene.usePlayerSkill();
            }
        });

        this.renderLevelButtons();
    }

    showScreen(screenName) {
        document.querySelectorAll('.menu-screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        document.getElementById('game-hud').classList.add('hidden');

        switch (screenName) {
            case 'main':
                document.getElementById('main-menu').classList.remove('hidden');
                break;
            case 'character':
                document.getElementById('character-select').classList.remove('hidden');
                break;
            case 'battlePrep':
                document.getElementById('battle-prep').classList.remove('hidden');
                this.renderBattlePrep();
                break;
            case 'shop':
                document.getElementById('shop').classList.remove('hidden');
                break;
            case 'game':
                document.getElementById('game-hud').classList.remove('hidden');
                break;
            case 'result':
                document.getElementById('game-result').classList.remove('hidden');
                break;
        }
        this.currentScreen = screenName;
    }

    renderLevelButtons() {
        const container = document.getElementById('level-buttons');
        container.innerHTML = '';
        
        LEVELS.forEach(level => {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            if (level.id === gameState.selectedLevelId) btn.classList.add('active');
            btn.innerHTML = `${level.emoji} ${level.name}`;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                gameState.selectedLevelId = level.id;
                audioManager.playItem();
            });
            container.appendChild(btn);
        });
    }

    renderCharacterSelect() {
        const list = document.getElementById('character-list');
        const info = document.getElementById('character-info');
        list.innerHTML = '';

        CHARACTERS.forEach(char => {
            const isUnlocked = gameState.unlockedCharacters.includes(char.id);
            const isSelected = char.id === gameState.selectedCharacterId;
            
            const card = document.createElement('div');
            card.className = `character-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`;
            card.innerHTML = `
                <div class="character-avatar" style="background: ${char.color}">
                    ${char.emoji}
                </div>
                <div class="character-name">${char.name}</div>
                ${!isUnlocked ? `<div style="color: #999; font-size: 12px">🔒 ${char.price}金币</div>` : ''}
            `;

            if (isUnlocked) {
                card.addEventListener('click', () => {
                    gameState.selectedCharacterId = char.id;
                    this.renderCharacterSelect();
                    audioManager.playItem();
                });
            }

            list.appendChild(card);
        });

        const selectedChar = gameState.getSelectedCharacter();
        info.innerHTML = `
            <h3>${selectedChar.emoji} ${selectedChar.name}</h3>
            <div class="stat-row"><span>❤️ 生命值</span><span>${selectedChar.stats.maxHealth}</span></div>
            <div class="stat-row"><span>⚔️ 攻击力</span><span>${selectedChar.stats.attack}</span></div>
            <div class="stat-row"><span>⚡ 攻击速度</span><span>${selectedChar.stats.attackSpeed}</span></div>
            <div class="stat-row"><span>👟 移动速度</span><span>${selectedChar.stats.moveSpeed}</span></div>
            <div class="stat-row"><span>🎯 攻击距离</span><span>${selectedChar.stats.range}</span></div>
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee">
                <strong>🌟 ${selectedChar.skill.name}</strong>
                <p style="color: #666; margin-top: 5px">${selectedChar.skill.description}</p>
                <p style="color: #e94560; font-size: 12px">冷却时间: ${selectedChar.skill.cooldown / 1000}秒</p>
            </div>
        `;
    }

    renderBattlePrep() {
        const playerChar = gameState.getSelectedCharacter();
        const enemyChar = gameState.getEnemyCharacter();

        document.getElementById('player-char-display').innerHTML = `
            <div class="character-avatar" style="background: ${playerChar.color}; margin: 0 auto 10px">
                ${playerChar.emoji}
            </div>
            <div style="font-weight: bold">${playerChar.name}</div>
        `;

        document.getElementById('enemy-char-display').innerHTML = `
            <div class="character-avatar" style="background: ${enemyChar.color}; margin: 0 auto 10px">
                ${enemyChar.emoji}
            </div>
            <div style="font-weight: bold">${enemyChar.name}</div>
        `;
    }

    renderShop() {
        this.updateCoinsDisplay();
        
        const charsPanel = document.getElementById('shop-characters');
        charsPanel.innerHTML = '';
        
        CHARACTERS.forEach(char => {
            const isUnlocked = gameState.unlockedCharacters.includes(char.id);
            const item = document.createElement('div');
            item.className = 'shop-item';
            item.innerHTML = `
                <div class="shop-item-icon">${char.emoji}</div>
                <div class="shop-item-name">${char.name}</div>
                <div class="shop-item-price">${isUnlocked ? '已拥有' : `💰 ${char.price}`}</div>
            `;
            
            if (!isUnlocked) {
                item.addEventListener('click', () => {
                    if (gameState.unlockCharacter(char.id)) {
                        audioManager.playCoin();
                        this.renderShop();
                    }
                });
            }
            
            charsPanel.appendChild(item);
        });

        const itemsPanel = document.getElementById('shop-items');
        itemsPanel.innerHTML = '';
        
        ITEMS.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'shop-item';
            itemEl.innerHTML = `
                <div class="shop-item-icon">${item.emoji}</div>
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-price">💰 ${item.price}</div>
                <div style="font-size: 11px; color: #666; margin-top: 5px">${item.description}</div>
            `;
            
            itemEl.addEventListener('click', () => {
                if (gameState.buyItem(item)) {
                    audioManager.playCoin();
                    this.renderShop();
                }
            });
            
            itemsPanel.appendChild(itemEl);
        });
    }

    updateCoinsDisplay() {
        document.getElementById('coins-display').textContent = gameState.coins;
    }

    startGame() {
        this.showScreen('game');
        if (this.game) {
            this.game.startGame();
        }
    }

    updateHealthBars(playerHealth, playerMaxHealth, enemyHealth, enemyMaxHealth) {
        const playerFill = document.getElementById('player-health');
        const playerText = document.getElementById('player-health-text');
        const enemyFill = document.getElementById('enemy-health');
        const enemyText = document.getElementById('enemy-health-text');

        playerFill.style.width = `${(playerHealth / playerMaxHealth) * 100}%`;
        playerText.textContent = Math.ceil(playerHealth);
        
        enemyFill.style.width = `${(enemyHealth / enemyMaxHealth) * 100}%`;
        enemyText.textContent = Math.ceil(enemyHealth);
    }

    updateEnergyBar(currentEnergy, maxEnergy) {
        const energyFill = document.getElementById('player-energy');
        const energyText = document.getElementById('player-energy-text');
        
        energyFill.style.width = `${(currentEnergy / maxEnergy) * 100}%`;
        energyText.textContent = Math.ceil(currentEnergy);
    }

    updateSkillCooldown(remaining, total) {
        const cooldownEl = document.getElementById('skill-cooldown');
        const btnEl = document.getElementById('skill-btn');
        
        if (remaining > 0) {
            cooldownEl.classList.remove('hidden');
            cooldownEl.textContent = Math.ceil(remaining / 1000);
            btnEl.classList.add('on-cooldown');
        } else {
            cooldownEl.classList.add('hidden');
            btnEl.classList.remove('on-cooldown');
        }
    }

    renderItemBar() {
        const itemBar = document.getElementById('item-bar');
        itemBar.innerHTML = '';
        
        const uniqueItems = {};
        gameState.inventory.forEach(item => {
            if (!uniqueItems[item.id]) {
                uniqueItems[item.id] = { ...item, count: 0 };
            }
            uniqueItems[item.id].count++;
        });

        Object.values(uniqueItems).slice(0, 4).forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'item-btn';
            btn.title = `${item.name} x${item.count}`;
            btn.innerHTML = `
                ${item.emoji}
                <span style="position: absolute; bottom: 2px; right: 4px; font-size: 12px; font-weight: bold">${item.count}</span>
            `;
            btn.addEventListener('click', () => {
                if (this.game && this.game.scene) {
                    this.game.scene.useItem(item.id);
                }
            });
            itemBar.appendChild(btn);
        });
    }

    showResult(victory, damageDealt, hits, coins) {
        this.showScreen('result');
        
        const titleEl = document.getElementById('result-title');
        titleEl.textContent = victory ? '🎉 胜利！' : '💔 失败';
        titleEl.className = victory ? 'victory' : 'defeat';

        document.getElementById('result-winner').textContent = victory ? '玩家获胜' : '电脑获胜';
        document.getElementById('result-damage').textContent = damageDealt;
        document.getElementById('result-hits').textContent = hits;
        document.getElementById('result-coins').textContent = `+${coins}`;

        if (victory) {
            audioManager.playVictory();
        } else {
            audioManager.playDefeat();
        }
    }
}

export const uiManager = new UIManager();
