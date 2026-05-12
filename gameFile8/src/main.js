let game;

window.onload = function() {
    const config = {
        type: Phaser.AUTO,
        width: GameConfig.width,
        height: GameConfig.height,
        parent: 'game-container',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: GameConfig.physics.gravity.y },
                debug: GameConfig.physics.debug
            }
        },
        scene: [GameScene],
        backgroundColor: '#000000'
    };

    game = new Phaser.Game(config);
};

function startLevel(level) {
    document.getElementById('level-select').style.display = 'none';
    
    if (game.scene.isActive('GameScene')) {
        game.scene.stop('GameScene');
    }
    
    game.scene.start('GameScene', { level: level });
}