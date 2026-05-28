window.CircuitGame = window.CircuitGame || {};

CircuitGame.MenuScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function MenuScene() {
        Phaser.Scene.call(this, { key: 'MenuScene' });
    },

    create: function () {
        var width = this.cameras.main.width;
        var height = this.cameras.main.height;
        var COLORS = CircuitGame.Constants.COLORS;

        var bg = this.add.graphics();
        bg.fillStyle(COLORS.BACKGROUND, 1);
        bg.fillRect(0, 0, width, height);

        this._createCircuitBackground();

        var title = this.add.text(width / 2, height / 3, '电路谜阵', {
            fontSize: '72px',
            fill: '#00d4ff',
            fontWeight: 'bold'
        }).setOrigin(0.5);

        var subtitle = this.add.text(width / 2, height / 3 + 60, 'Circuit Puzzle', {
            fontSize: '24px',
            fill: '#8899bb',
            letterSpacing: 8
        }).setOrigin(0.5);

        var progress = CircuitGame.LevelManager.getTotalProgress();
        var progressText = this.add.text(width / 2, height / 3 + 110,
            '已完成: ' + progress.completed + ' / ' + progress.total + '关  |  星星: ' + progress.totalStars + ' / ' + progress.maxStars, {
            fontSize: '16px',
            fill: '#667799'
        }).setOrigin(0.5);

        var startBtn = this._createButton(width / 2, height / 2 + 40, '开始游戏', '#00d4ff', function () {
            CircuitGame.AudioManager.playConnect();
            this.scene.start('LevelSelectScene');
        });

        var continueBtn = this._createButton(width / 2, height / 2 + 110, '继续游戏', '#44ff88', function () {
            CircuitGame.AudioManager.playConnect();
            var lastLevel = this._findLastUnfinishedLevel();
            this.scene.start('GameScene', { level: lastLevel });
        });

        var resetBtn = this._createButton(width / 2, height / 2 + 180, '重置进度', '#ff4466', function () {
            CircuitGame.AudioManager.playDisconnect();
            if (confirm('确定要重置所有游戏进度吗？此操作不可恢复！')) {
                CircuitGame.SaveManager.resetAll();
                this.scene.restart();
            }
        });

        CircuitGame.AudioManager.playBackgroundMusic();

        this.tweens.add({
            targets: title,
            scale: 1.05,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    },

    _findLastUnfinishedLevel: function () {
        for (var i = 1; i <= CircuitGame.LevelData.TOTAL_LEVELS; i++) {
            if (!CircuitGame.SaveManager.isLevelCompleted(i)) {
                return i;
            }
        }
        return 1;
    },

    _createCircuitBackground: function () {
        var graphics = this.add.graphics();
        graphics.lineStyle(2, 0x1a1a3e, 0.6);
        graphics.setDepth(0);

        for (var i = 0; i < 20; i++) {
            var x1 = Math.random() * this.cameras.main.width;
            var y1 = Math.random() * this.cameras.main.height;
            var len = 50 + Math.random() * 150;
            var angle = Math.floor(Math.random() * 4) * Math.PI / 2;
            var x2 = x1 + Math.cos(angle) * len;
            var y2 = y1 + Math.sin(angle) * len;

            graphics.beginPath();
            graphics.moveTo(x1, y1);
            graphics.lineTo(x2, y2);
            graphics.strokePath();
        }
    },

    _createButton: function (x, y, text, color, callback) {
        var btn = this.add.container(x, y);

        var bg = this.add.graphics();
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(-150, -28, 300, 56, 12);
        bg.lineStyle(3, color, 1);
        bg.strokeRoundedRect(-150, -28, 300, 56, 12);
        btn.add(bg);

        var txt = this.add.text(0, 0, text, {
            fontSize: '24px',
            fill: '#ffffff',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        btn.add(txt);

        btn.setSize(300, 56);
        btn.setInteractive({ useHandCursor: true });

        var self = this;
        btn.on('pointerover', function () {
            bg.clear();
            bg.fillStyle(0x2a2a4e, 1);
            bg.fillRoundedRect(-150, -28, 300, 56, 12);
            bg.lineStyle(3, color, 1);
            bg.strokeRoundedRect(-150, -28, 300, 56, 12);
        });
        btn.on('pointerout', function () {
            bg.clear();
            bg.fillStyle(0x1a1a3e, 1);
            bg.fillRoundedRect(-150, -28, 300, 56, 12);
            bg.lineStyle(3, color, 1);
            bg.strokeRoundedRect(-150, -28, 300, 56, 12);
        });
        btn.on('pointerdown', callback, this);

        return btn;
    }
});
