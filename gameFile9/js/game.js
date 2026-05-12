const config = {
    type: Phaser.AUTO,
    width: GameConfig.GAME_WIDTH,
    height: GameConfig.GAME_HEIGHT,
    parent: 'phaser-game',
    scene: [GameScene],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    pixelArt: true,
    backgroundColor: '#1a1a2e'
};

const game = new Phaser.Game(config);

window.addEventListener('updateGameUI', (e) => {
    const { level, lives, bombs, range, score } = e.detail;
    
    document.getElementById('level-display').textContent = level;
    document.getElementById('lives-display').textContent = '❤️'.repeat(Math.max(0, lives));
    document.getElementById('bombs-display').textContent = bombs;
    document.getElementById('range-display').textContent = range;
    document.getElementById('score-display').textContent = score;
});

function showLevelSelector() {
    const modal = document.getElementById('level-selector');
    const buttonsContainer = document.getElementById('level-buttons');
    buttonsContainer.innerHTML = '';
    
    for (let i = 1; i <= 20; i++) {
        const btn = document.createElement('button');
        btn.className = 'btn level-btn';
        btn.textContent = i;
        btn.onclick = () => startLevel(i);
        buttonsContainer.appendChild(btn);
    }
    
    modal.classList.add('active');
}

function startLevel(level) {
    document.getElementById('level-selector').classList.remove('active');
    game.scene.start('GameScene', { level: level });
}

document.getElementById('start-random').onclick = () => {
    const randomLevel = Math.floor(Math.random() * 20) + 1;
    startLevel(randomLevel);
};

window.onload = () => {
    showLevelSelector();
};
