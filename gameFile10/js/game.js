let gameScene = null;

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'gameCanvas';
    const canvasContainer = document.getElementById('game-canvas');
    canvasContainer.appendChild(canvas);
    
    gameScene = new GameScene(canvas);
    gameScene.start();
    
    setupUI();
    
    window.addEventListener('resize', () => {
        gameScene.resize();
    });
});

function setupUI() {
    const btnUndo = document.getElementById('btn-undo');
    if (btnUndo) {
        btnUndo.addEventListener('click', () => {
            if (gameScene) {
                gameScene.undo();
            }
        });
    }
    
    const btnRetake = document.getElementById('btn-retake');
    if (btnRetake) {
        btnRetake.addEventListener('click', () => {
            if (gameScene) {
                gameScene.retake();
            }
        });
    }
    
    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) {
        btnSettings.addEventListener('click', () => {
            const modal = document.getElementById('settings-modal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }
    
    const btnCloseSettings = document.getElementById('btn-close-settings');
    if (btnCloseSettings) {
        btnCloseSettings.addEventListener('click', () => {
            const modal = document.getElementById('settings-modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    const difficultySelect = document.getElementById('difficulty-select');
    if (difficultySelect) {
        difficultySelect.addEventListener('change', (e) => {
            if (gameScene && gameScene.ai) {
                gameScene.ai.setDifficulty(e.target.value);
            }
        });
    }
    
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
        soundToggle.addEventListener('change', (e) => {
            audioManager.enabled = e.target.checked;
        });
    }
    
    const aimToggle = document.getElementById('aim-toggle');
    if (aimToggle) {
        aimToggle.addEventListener('change', (e) => {
            if (gameScene) {
                gameScene.showAimLine = e.target.checked;
            }
        });
    }
    
    const btnAim = document.getElementById('btn-aim');
    if (btnAim) {
        btnAim.addEventListener('click', () => {
            if (gameScene) {
                gameScene.showAimLine = !gameScene.showAimLine;
                btnAim.classList.toggle('active', gameScene.showAimLine);
                const aimToggle = document.getElementById('aim-toggle');
                if (aimToggle) {
                    aimToggle.checked = gameScene.showAimLine;
                }
            }
        });
    }
    
    const btnRestart = document.getElementById('btn-restart');
    if (btnRestart) {
        btnRestart.addEventListener('click', () => {
            if (gameScene) {
                gameScene.restart();
            }
        });
    }
    
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}
