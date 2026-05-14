class UIScene extends Phaser.Scene {
    constructor() {
        super('UIScene');
    }

    create() {
        this.gameScene = this.scene.get('GameScene');
        
        this.scoreText = this.add.text(20, 20, '得分: 0', {
            fontSize: '24px',
            fill: '#00ffff',
            fontStyle: 'bold'
        });
        
        this.livesText = this.add.text(20, 50, '生命: 3', {
            fontSize: '20px',
            fill: '#00ff00',
            fontStyle: 'bold'
        });
        
        this.waveText = this.add.text(20, 80, '波次: 1', {
            fontSize: '20px',
            fill: '#ffff00',
            fontStyle: 'bold'
        });
        
        this.weaponLevelText = this.add.text(20, 110, '武器: Lv.1', {
            fontSize: '18px',
            fill: '#ff88ff',
            fontStyle: 'bold'
        });
        
        this.add.text(GameConfig.WIDTH - 120, 20, 'P 暂停', {
            fontSize: '14px',
            fill: '#888888'
        });
        
        this.gameScene.events.on('gameOver', this.handleGameOver, this);
        this.gameScene.events.on('togglePause', this.handleTogglePause, this);
        
        this.events.on('shutdown', () => {
            this.gameScene.events.off('gameOver', this.handleGameOver, this);
            this.gameScene.events.off('togglePause', this.handleTogglePause, this);
        });
    }

    update() {
        const data = this.gameScene.getPlayerData();
        
        this.scoreText.setText('得分: ' + data.score);
        this.livesText.setText('生命: ' + data.lives);
        this.waveText.setText('波次: ' + data.wave);
        this.weaponLevelText.setText('武器: Lv.' + data.weaponLevel);
        
        if (data.wave > 10) {
            this.waveText.setFill('#ff4444');
            this.waveText.setText('终极波次!');
        }
    }

    handleGameOver(data) {
        document.getElementById('final-score').textContent = data.score;
        document.getElementById('final-wave').textContent = data.wave;
        document.getElementById('game-over-screen').classList.remove('hidden');
    }

    handleTogglePause(isPaused) {
        document.getElementById('pause-screen').classList.toggle('hidden', !isPaused);
    }
}