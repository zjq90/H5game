window.CircuitGame = window.CircuitGame || {};

CircuitGame.HUD = function (scene) {
    this.scene = scene;
    this.container = null;
    this.levelText = null;
    this.stepsText = null;
    this.timeText = null;
    this.buttons = {};
    this.timerActive = false;
    this.timerEvent = null;
    this.elapsedTime = 0;
};

CircuitGame.HUD.prototype.create = function () {
    var width = CircuitGame.Constants.GAME_WIDTH;
    var COLORS = CircuitGame.Constants.COLORS;

    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(100);

    var bg = this.scene.add.graphics();
    bg.fillStyle(0x0d0d2b, 0.95);
    bg.fillRect(0, 0, width, 60);
    bg.lineStyle(2, COLORS.PANEL_BORDER, 1);
    bg.moveTo(0, 60);
    bg.lineTo(width, 60);
    this.container.add(bg);

    this.levelText = this.scene.add.text(20, 12, '关卡 1', {
        fontSize: '22px',
        fill: '#eeeeff',
        fontWeight: 'bold'
    });
    this.container.add(this.levelText);

    var stepsIcon = this.scene.add.graphics();
    stepsIcon.fillStyle(0x00d4ff, 1);
    stepsIcon.fillCircle(width / 2 - 100, 30, 8);
    this.container.add(stepsIcon);

    this.stepsText = this.scene.add.text(width / 2 - 80, 18, '步数: 0', {
        fontSize: '20px',
        fill: '#eeeeff'
    });
    this.container.add(this.stepsText);

    var timeIcon = this.scene.add.graphics();
    timeIcon.fillStyle(0xffdd44, 1);
    timeIcon.strokeCircle(width / 2 + 60, 30, 8);
    this.container.add(timeIcon);

    this.timeText = this.scene.add.text(width / 2 + 80, 18, '时间: 00:00', {
        fontSize: '20px',
        fill: '#eeeeff'
    });
    this.container.add(this.timeText);

    this._createButtons();

    return this.container;
};

CircuitGame.HUD.prototype._createButtons = function () {
    var width = CircuitGame.Constants.GAME_WIDTH;
    var COLORS = CircuitGame.Constants.COLORS;
    var btnY = 30;
    var btnStartX = width - 20;

    var backBtn = this._createButton(btnStartX - 150, btnY, '←', '#ff4466');
    backBtn.on('pointerdown', function () {
        CircuitGame.AudioManager.playSwitch();
        this.scene.scene.stop('GameScene');
        this.scene.scene.start('LevelSelectScene');
    }, this);
    this.buttons.back = backBtn;
    this.container.add(backBtn);

    var musicBtn = this._createButton(btnStartX - 90, btnY, '♪', '#44aaff');
    musicBtn.on('pointerdown', function () {
        var enabled = CircuitGame.AudioManager.toggleMusic();
        musicBtn.text = enabled ? '♪' : '♫';
        musicBtn.textObject.setText(enabled ? '♪' : '♫');
        CircuitGame.AudioManager.playSwitch();
    }, this);
    this.buttons.music = musicBtn;
    this.container.add(musicBtn);

    var sfxBtn = this._createButton(btnStartX - 30, btnY, '♬', '#44ff88');
    sfxBtn.on('pointerdown', function () {
        var enabled = CircuitGame.AudioManager.toggleSfx();
        sfxBtn.textObject.setText(enabled ? '♬' : '♩');
    }, this);
    this.buttons.sfx = sfxBtn;
    this.container.add(sfxBtn);
};

CircuitGame.HUD.prototype._createButton = function (x, y, text, color) {
    var group = this.scene.add.container(x, y);

    var bg = this.scene.add.graphics();
    bg.fillStyle(0x1a1a3e, 1);
    bg.fillCircle(0, 0, 22);
    bg.lineStyle(2, color, 1);
    bg.strokeCircle(0, 0, 22);
    group.add(bg);

    var textObj = this.scene.add.text(0, 0, text, {
        fontSize: '20px',
        fill: '#ffffff',
        fontWeight: 'bold'
    }).setOrigin(0.5);
    group.add(textObj);
    group.textObject = textObj;
    group.setSize(44, 44);
    group.setInteractive({ useHandCursor: true });

    return group;
};

CircuitGame.HUD.prototype.setLevel = function (levelNum, levelName) {
    if (this.levelText) {
        this.levelText.setText('关卡 ' + levelNum + ': ' + levelName);
    }
};

CircuitGame.HUD.prototype.updateSteps = function (steps, limit) {
    var text = '步数: ' + steps;
    if (limit && limit > 0) {
        text += ' / ' + limit;
    }
    this.stepsText.setText(text);
};

CircuitGame.HUD.prototype.startTimer = function () {
    this.timerActive = true;
    this.elapsedTime = 0;
    if (this.timerEvent) this.timerEvent.remove();

    var self = this;
    this.timerEvent = this.scene.time.addEvent({
        delay: 1000,
        loop: true,
        callback: function () {
            if (self.timerActive) {
                self.elapsedTime++;
                self._updateTimeDisplay();
            }
        }
    });
};

CircuitGame.HUD.prototype.stopTimer = function () {
    this.timerActive = false;
};

CircuitGame.HUD.prototype._updateTimeDisplay = function () {
    var mins = Math.floor(this.elapsedTime / 60);
    var secs = this.elapsedTime % 60;
    var timeStr = ('0' + mins).slice(-2) + ':' + ('0' + secs).slice(-2);
    this.timeText.setText('时间: ' + timeStr);
};

CircuitGame.HUD.prototype.getElapsedTime = function () {
    return this.elapsedTime;
};

CircuitGame.HUD.prototype.destroy = function () {
    if (this.timerEvent) this.timerEvent.remove();
    if (this.container) this.container.destroy();
};
