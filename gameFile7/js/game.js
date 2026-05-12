let game;

window.onload = function() {
    const config = {
        type: Phaser.AUTO,
        width: GameConfig.WIDTH,
        height: GameConfig.HEIGHT,
        parent: 'phaser-game',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 0 },
                debug: false
            }
        },
        scene: [MainScene]
    };
    
    game = new Phaser.Game(config);
    setupUIEvents();
};

function setupUIEvents() {
    document.getElementById('btn-quick-match').addEventListener('click', function() {
        startGame('match');
    });
    
    document.getElementById('btn-tournament').addEventListener('click', function() {
        document.getElementById('game-menu').classList.add('hidden');
        document.getElementById('tournament-screen').classList.remove('hidden');
    });
    
    document.getElementById('btn-penalty').addEventListener('click', function() {
        document.getElementById('game-menu').classList.add('hidden');
        document.getElementById('penalty-screen').classList.remove('hidden');
    });
    
    document.getElementById('btn-settings').addEventListener('click', function() {
        document.getElementById('game-menu').classList.add('hidden');
        document.getElementById('formation-screen').classList.remove('hidden');
    });
    
    document.getElementById('btn-back').addEventListener('click', function() {
        document.getElementById('formation-screen').classList.add('hidden');
        document.getElementById('game-menu').classList.remove('hidden');
    });
    
    document.getElementById('btn-back-penalty').addEventListener('click', function() {
        document.getElementById('penalty-screen').classList.add('hidden');
        document.getElementById('game-menu').classList.remove('hidden');
    });
    
    document.getElementById('btn-back-tournament').addEventListener('click', function() {
        document.getElementById('tournament-screen').classList.add('hidden');
        document.getElementById('game-menu').classList.remove('hidden');
    });
    
    document.getElementById('btn-start-penalty').addEventListener('click', function() {
        document.getElementById('penalty-screen').classList.add('hidden');
        startGame('penalty');
    });
    
    document.getElementById('btn-start-tournament').addEventListener('click', function() {
        document.getElementById('tournament-screen').classList.add('hidden');
        startGame('match');
    });
    
    document.querySelectorAll('.formation-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.formation-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            GameState.selectedFormation = this.dataset.formation;
        });
    });
    
    document.querySelectorAll('#formation-screen .tactic-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('#formation-screen .tactic-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            GameState.selectedTactic = this.dataset.tactic;
        });
    });
    
    document.querySelectorAll('.team-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.team-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            GameState.selectedTeam = this.dataset.team;
            
            const teams = Object.keys(GameConfig.TEAMS);
            const opponents = teams.filter(t => t !== GameState.selectedTeam);
            GameState.opponentTeam = opponents[Math.floor(Math.random() * opponents.length)];
        });
    });
    
    document.querySelectorAll('#game-hud .tactic-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            GameState.selectedTactic = this.dataset.tactic;
        });
    });
    
    document.getElementById('btn-pause').addEventListener('click', function() {
        GameState.isPaused = !GameState.isPaused;
        document.getElementById('pause-menu').classList.toggle('hidden');
    });
    
    document.getElementById('btn-resume').addEventListener('click', function() {
        GameState.isPaused = false;
        document.getElementById('pause-menu').classList.add('hidden');
    });
    
    document.getElementById('btn-restart').addEventListener('click', function() {
        GameState.isPaused = false;
        document.getElementById('pause-menu').classList.add('hidden');
        
        const scene = game.scene.getScene('MainScene');
        scene.startMatch();
    });
    
    document.getElementById('btn-quit').addEventListener('click', function() {
        GameState.isPaused = false;
        GameState.currentScene = 'menu';
        document.getElementById('pause-menu').classList.add('hidden');
        document.getElementById('game-hud').classList.add('hidden');
        document.getElementById('game-menu').classList.remove('hidden');
        
        const scene = game.scene.getScene('MainScene');
        scene.clearField();
    });
    
    document.querySelector('.formation-btn[data-formation="442"]').classList.add('active');
    document.querySelector('#formation-screen .tactic-btn[data-tactic="normal"]').classList.add('active');
    document.querySelector('.team-btn[data-team="brazil"]').classList.add('active');
}

function startGame(mode) {
    document.getElementById('game-menu').classList.add('hidden');
    document.getElementById('game-hud').classList.remove('hidden');
    
    const scene = game.scene.getScene('MainScene');
    
    if (mode === 'match') {
        scene.events.emit('startMatch');
    } else if (mode === 'penalty') {
        GameState.currentScene = 'penalty';
        scene.events.emit('startPenalty');
    }
}