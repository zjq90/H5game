window.CircuitGame = window.CircuitGame || {};

CircuitGame.BootScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function BootScene() {
        Phaser.Scene.call(this, { key: 'BootScene' });
    },

    preload: function () {
    },

    create: function () {
        var width = this.cameras.main.width;
        var height = this.cameras.main.height;
        var self = this;

        var bg = this.add.graphics();
        bg.fillStyle(CircuitGame.Constants.COLORS.BACKGROUND, 1);
        bg.fillRect(0, 0, width, height);

        var title = this.add.text(width / 2, height / 2 - 80, '电路谜阵', {
            fontSize: '72px',
            fill: '#00d4ff',
            fontWeight: 'bold'
        }).setOrigin(0.5);

        var subtitle = this.add.text(width / 2, height / 2, '物理益智闯关', {
            fontSize: '32px',
            fill: '#8899bb'
        }).setOrigin(0.5);

        var progressBg = this.add.graphics();
        progressBg.fillStyle(0x1a1a3e, 1);
        progressBg.fillRoundedRect(width / 2 - 200, height / 2 + 60, 400, 24, 12);

        var progress = this.add.graphics();
        var loadProgress = 0;

        var loadingText = this.add.text(width / 2, height / 2 + 110, '正在加载... 0%', {
            fontSize: '20px',
            fill: '#8899bb'
        }).setOrigin(0.5);

        var loadTimer = setInterval(function() {
            loadProgress += 0.05;
            if (loadProgress >= 1) {
                loadProgress = 1;
                clearInterval(loadTimer);
                loadingText.setText('加载完成！点击任意位置开始');
                self._setupInput();
            } else {
                loadingText.setText('正在加载... ' + Math.round(loadProgress * 100) + '%');
            }
            progress.clear();
            progress.fillStyle(0x00d4ff, 1);
            progress.fillRoundedRect(width / 2 - 196, height / 2 + 64, 392 * loadProgress, 16, 8);
        }, 80);

        this._setupInput = function() {
            this.input.once('pointerdown', function (pointer) {
                CircuitGame.AudioManager.init();
                this.scene.start('MenuScene');
            }, this);

            this.input.keyboard.once('keydown-SPACE', function () {
                CircuitGame.AudioManager.init();
                this.scene.start('MenuScene');
            }, this);
        };
    }
});
