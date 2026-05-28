window.CircuitGame = window.CircuitGame || {};

if (typeof Phaser !== 'undefined') {
    initGame();
} else {
    var checkPhaser = setInterval(function() {
        if (typeof Phaser !== 'undefined') {
            clearInterval(checkPhaser);
            initGame();
        }
    }, 100);
}

function initGame() {
    if (!CircuitGame.Constants) {
        console.error('Constants not loaded');
        return;
    }

    if (!CircuitGame.BootScene || !CircuitGame.MenuScene) {
        console.error('Scenes not loaded');
        return;
    }

    var config = {
        type: Phaser.AUTO,
        width: CircuitGame.Constants.GAME_WIDTH,
        height: CircuitGame.Constants.GAME_HEIGHT,
        parent: 'game-container',
        backgroundColor: '#0a0a1a',
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            min: { width: 800, height: 450 },
            max: {
                width: CircuitGame.Constants.GAME_WIDTH,
                height: CircuitGame.Constants.GAME_HEIGHT
            }
        },
        render: {
            pixelArt: false,
            antialias: true,
            antialiasGL: true
        },
        scene: [
            CircuitGame.BootScene,
            CircuitGame.MenuScene,
            CircuitGame.LevelSelectScene,
            CircuitGame.GameScene
        ]
    };

    try {
        CircuitGame.game = new Phaser.Game(config);

        CircuitGame.game.events.once('ready', function () {
            console.log('⚡ 电路谜阵 - 游戏加载完成');
            console.log('📖 操作说明:');
            console.log('  • 左键点击空格: 放置选中的导线');
            console.log('  • 左键点击已放置导线: 旋转导线');
            console.log('  • 右键点击已放置导线: 移除导线');
            console.log('  • 点击开关: 切换开关状态');
            console.log('  • 点击旋转电阻/二极管: 旋转元件');
        });
    } catch (e) {
        console.error('Failed to create game:', e);
        alert('游戏启动失败: ' + e.message);
    }

    window.addEventListener('resize', function () {
        if (CircuitGame.game && CircuitGame.game.scale) {
            try {
                CircuitGame.game.scale.refresh();
            } catch (e) {}
        }
    });

    document.addEventListener('contextmenu', function (e) {
        var container = document.getElementById('game-container');
        if (container && container.contains(e.target)) {
            e.preventDefault();
        }
    });
}
