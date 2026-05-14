let currentGame = null;
let maxUnlockedLevel = 1;

function showScreen(screenId, isOverlay = false) {
    document.querySelectorAll('.screen').forEach(screen => {
        if (!screen.classList.contains('overlay-screen')) {
            screen.classList.remove('active');
        }
    });
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

function hideOverlayScreen() {
    document.querySelectorAll('.overlay-screen').forEach(screen => {
        screen.classList.remove('active');
    });
}

function showLevelSelect() {
    const levelGrid = document.getElementById('level-grid');
    levelGrid.innerHTML = '';
    
    for (let i = 1; i <= CONSTANTS.GAME.TOTAL_LEVELS; i++) {
        const btn = document.createElement('button');
        btn.className = `level-btn ${i > maxUnlockedLevel ? 'locked' : ''}`;
        btn.textContent = i;
        
        if (i <= maxUnlockedLevel) {
            btn.addEventListener('click', () => selectLevel(i));
        }
        
        levelGrid.appendChild(btn);
    }
    
    showScreen('level-select-screen');
}

function selectLevel(level) {
    PlantSelector.init(level);
    showScreen('plant-select-screen');
}

function startGameWithPlants(level, plants) {
    showScreen('game-screen');
    
    setTimeout(() => {
        if (currentGame) {
            currentGame.isRunning = false;
        }
        currentGame = new Game(level, plants);
    }, 100);
}

function initGame() {
    AudioManager.init();
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
    
    document.getElementById('start-btn').addEventListener('click', () => {
        AudioManager.resume();
        showLevelSelect();
    });
    
    document.getElementById('how-to-play-btn').addEventListener('click', () => {
        showScreen('how-to-play-screen');
    });
    
    document.getElementById('back-btn').addEventListener('click', () => {
        showScreen('start-screen');
    });
    
    document.getElementById('back-to-start-btn').addEventListener('click', () => {
        showScreen('start-screen');
    });
    
    document.getElementById('sound-checkbox').addEventListener('change', (e) => {
        AudioManager.toggle(e.target.checked);
    });
    
    showScreen('start-screen');
}

document.addEventListener('DOMContentLoaded', initGame);