window.CircuitGame = window.CircuitGame || {};

CircuitGame.LevelSelectScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function LevelSelectScene() {
        Phaser.Scene.call(this, { key: 'LevelSelectScene' });
        this.currentDifficulty = 'TUTORIAL';
        this.tabs = [];
    },

    create: function () {
        var width = this.cameras.main.width;
        var height = this.cameras.main.height;
        var COLORS = CircuitGame.Constants.COLORS;

        var bg = this.add.graphics();
        bg.fillStyle(COLORS.BACKGROUND, 1);
        bg.fillRect(0, 0, width, height);

        var title = this.add.text(width / 2, 50, '选择关卡', {
            fontSize: '40px',
            fill: '#00d4ff',
            fontWeight: 'bold'
        }).setOrigin(0.5);

        var backBtn = this._createButton(80, 50, '← 返回', '#ff4466', function () {
            CircuitGame.AudioManager.playDisconnect();
            this.scene.start('MenuScene');
        });

        this._createDifficultyTabs(width / 2, 110);
        this._createLevelGrid(width / 2, 180);
    },

    _createDifficultyTabs: function (centerX, y) {
        var difficulties = ['TUTORIAL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
        var COLORS = CircuitGame.Constants.COLORS;
        var tabWidth = 180;
        var startX = centerX - tabWidth * 2 + tabWidth / 2;
        var self = this;

        for (var i = 0; i < difficulties.length; i++) {
            (function (idx) {
                var diff = difficulties[idx];
                var diffInfo = CircuitGame.Constants.DIFFICULTY[diff];
                var x = startX + idx * tabWidth;

                var tab = self.add.container(x, y);
                var bg = self.add.graphics();

                bg.fillStyle(0x1a1a3e, 1);
                bg.fillRoundedRect(-tabWidth / 2 + 5, -22, tabWidth - 10, 44, 8);
                bg.lineStyle(2, diffInfo.color, diff === self.currentDifficulty ? 1 : 0.5);
                bg.strokeRoundedRect(-tabWidth / 2 + 5, -22, tabWidth - 10, 44, 8);
                tab.add(bg);

                var txt = self.add.text(0, 0, diffInfo.name + ' (' + diffInfo.levels[0] + '-' + diffInfo.levels[1] + ')', {
                    fontSize: '14px',
                    fill: '#ffffff',
                    fontWeight: 'bold'
                }).setOrigin(0.5);
                tab.add(txt);

                tab.setSize(tabWidth - 10, 44);
                tab.setInteractive({ useHandCursor: true });
                tab.bg = bg;
                tab.diffInfo = diffInfo;

                tab.on('pointerdown', function () {
                    CircuitGame.AudioManager.playSwitch();
                    self.currentDifficulty = diff;
                    self._updateTabs();
                    self._createLevelGrid(self.cameras.main.width / 2, 180);
                });

                self.tabs.push(tab);
            })(i);
        }
    },

    _updateTabs: function () {
        for (var i = 0; i < this.tabs.length; i++) {
            var tab = this.tabs[i];
            if (!tab || !tab.diffInfo) continue;
            var isActive = tab.diffInfo.name === CircuitGame.Constants.DIFFICULTY[this.currentDifficulty].name;
            tab.bg.clear();
            tab.bg.fillStyle(isActive ? 0x2a2a5e : 0x1a1a3e, 1);
            tab.bg.fillRoundedRect(-85, -22, 170, 44, 8);
            tab.bg.lineStyle(2, tab.diffInfo.color, isActive ? 1 : 0.5);
            tab.bg.strokeRoundedRect(-85, -22, 170, 44, 8);
        }
    },

    _createLevelGrid: function (centerX, startY) {
        if (this.levelGridContainer) {
            this.levelGridContainer.destroy();
        }

        this.levelGridContainer = this.add.container(0, 0);
        var diffInfo = CircuitGame.Constants.DIFFICULTY[this.currentDifficulty];
        var startLevel = diffInfo.levels[0];
        var endLevel = diffInfo.levels[1];
        var cols = 10;
        var cellSize = 72;
        var padding = 8;
        var gridWidth = cols * (cellSize + padding);
        var x = centerX - gridWidth / 2 + cellSize / 2;

        var levelIdx = 0;
        var totalLevels = endLevel - startLevel + 1;
        var rows = Math.ceil(totalLevels / cols);

        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                var levelNum = startLevel + levelIdx;
                if (levelNum > endLevel) break;

                var cellX = x + c * (cellSize + padding);
                var cellY = startY + r * (cellSize + padding);
                this._createLevelButton(cellX, cellY, cellSize, levelNum, diffInfo);
                levelIdx++;
            }
        }
    },

    _createLevelButton: function (x, y, size, levelNum, diffInfo) {
        var self = this;
        var completed = CircuitGame.SaveManager.isLevelCompleted(levelNum);
        var stars = CircuitGame.SaveManager.getLevelStars(levelNum);

        var btn = this.add.container(x, y);
        var bg = this.add.graphics();

        if (completed) {
            bg.fillStyle(0x1a2a3e, 1);
            bg.fillRoundedRect(-size / 2, -size / 2, size, size, 8);
            bg.lineStyle(2, diffInfo.color, 1);
            bg.strokeRoundedRect(-size / 2, -size / 2, size, size, 8);
        } else {
            bg.fillStyle(0x1a1a3e, 1);
            bg.fillRoundedRect(-size / 2, -size / 2, size, size, 8);
            bg.lineStyle(2, diffInfo.color, 0.5);
            bg.strokeRoundedRect(-size / 2, -size / 2, size, size, 8);
        }
        btn.add(bg);

        var numColor = completed ? '#ffffff' : '#aabbcc';
        var num = this.add.text(0, -5, levelNum, {
            fontSize: '24px',
            fill: numColor,
            fontWeight: 'bold'
        }).setOrigin(0.5);
        btn.add(num);

        var starsY = size / 2 - 12;
        for (var s = 0; s < 3; s++) {
            var starColor = s < stars ? 0xffd700 : 0x334455;
            var star = this.add.graphics();
            star.setPosition(-15 + s * 15, starsY);
            this._drawMiniStar(star, starColor, s < stars ? 1 : 0.5);
            btn.add(star);
        }

        btn.setSize(size, size);
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', function () {
            CircuitGame.AudioManager.playConnect();
            self.scene.start('GameScene', { level: levelNum });
        });

        this.levelGridContainer.add(btn);
    },

    _drawMiniStar: function (g, color, alpha) {
        g.fillStyle(color, alpha);
        g.beginPath();
        var r = 5;
        for (var i = 0; i < 5; i++) {
            var angle = -Math.PI / 2 + i * (Math.PI * 2 / 5);
            var x = Math.cos(angle) * r;
            var y = Math.sin(angle) * r;
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
            var innerAngle = angle + Math.PI / 5;
            var ix = Math.cos(innerAngle) * (r * 0.4);
            var iy = Math.sin(innerAngle) * (r * 0.4);
            g.lineTo(ix, iy);
        }
        g.closePath();
        g.fill();
    },

    _createButton: function (x, y, text, color, callback) {
        var btn = this.add.container(x, y);
        var bg = this.add.graphics();
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(-60, -22, 120, 44, 8);
        bg.lineStyle(2, color, 1);
        bg.strokeRoundedRect(-60, -22, 120, 44, 8);
        btn.add(bg);
        var txt = this.add.text(0, 0, text, {
            fontSize: '16px',
            fill: '#ffffff',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        btn.add(txt);
        btn.setSize(120, 44);
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', callback, this);
        return btn;
    }
});
