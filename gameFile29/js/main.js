window.onload = function() {
    const config = {
        type: Phaser.AUTO,
        width: 1200,
        height: 800,
        parent: 'game-container',
        scene: [GameScene],
        backgroundColor: '#1a5f2a',
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        }
    };
    const game = new Phaser.Game(config);
};
