window.CircuitGame = window.CircuitGame || {};

CircuitGame.ComponentPanel = function (scene) {
    this.scene = scene;
    this.container = null;
    this.selectedWire = 'straight_h';
    this.wireButtons = [];
    this.actionButtons = {};
    this.onWireSelect = null;
    this.onUndo = null;
    this.onReset = null;
    this.onHint = null;
    this.onCheck = null;
};

CircuitGame.ComponentPanel.prototype.create = function () {
    var width = CircuitGame.Constants.GAME_WIDTH;
    var height = 140;
    var COLORS = CircuitGame.Constants.COLORS;
    var y = CircuitGame.Constants.GAME_HEIGHT - height;

    this.container = this.scene.add.container(0, y);
    this.container.setDepth(100);

    var bg = this.scene.add.graphics();
    bg.fillStyle(0x0d0d2b, 0.95);
    bg.fillRect(0, 0, width, height);
    bg.lineStyle(2, COLORS.PANEL_BORDER, 1);
    bg.moveTo(0, 0);
    bg.lineTo(width, 0);
    this.container.add(bg);

    var title = this.scene.add.text(20, 12, '元件库', {
        fontSize: '18px',
        fill: '#8899bb',
        fontWeight: 'bold'
    });
    this.container.add(title);

    this._createWireButtons(20, 45);
    this._createActionButtons(width - 250, 45);

    return this.container;
};

CircuitGame.ComponentPanel.prototype._createWireButtons = function (startX, y) {
    var wires = [
        { id: 'straight_h', label: '─', name: '水平' },
        { id: 'straight_v', label: '│', name: '垂直' },
        { id: 'corner_tr', label: '╰', name: '弯角' },
        { id: 'corner_br', label: '╭', name: '弯角' },
        { id: 'corner_bl', label: '╮', name: '弯角' },
        { id: 'corner_tl', label: '╯', name: '弯角' },
        { id: 't_up', label: '┴', name: 'T型' },
        { id: 't_right', label: '├', name: 'T型' },
        { id: 't_down', label: '┬', name: 'T型' },
        { id: 't_left', label: '┤', name: 'T型' },
        { id: 'cross', label: '┼', name: '交叉' }
    ];

    var self = this;
    for (var i = 0; i < wires.length; i++) {
        (function (idx) {
            var w = wires[idx];
            var x = startX + i * 52;

            var btn = self.scene.add.container(x, y);

            var bg = self.scene.add.graphics();
            bg.fillStyle(0x1a1a3e, 1);
            bg.fillRoundedRect(0, 0, 46, 50, 6);
            bg.lineStyle(2, 0x334466, 1);
            bg.strokeRoundedRect(0, 0, 46, 50, 6);
            btn.add(bg);

            var label = self.scene.add.text(23, 18, w.label, {
                fontSize: '24px',
                fill: '#00d4ff',
                fontWeight: 'bold'
            }).setOrigin(0.5);
            btn.add(label);

            var name = self.scene.add.text(23, 40, w.name, {
                fontSize: '10px',
                fill: '#8899bb'
            }).setOrigin(0.5);
            btn.add(name);

            btn.setSize(46, 50);
            btn.setInteractive({ useHandCursor: true });

            btn.on('pointerdown', function () {
                self._selectWire(w.id, btn);
                if (self.onWireSelect) self.onWireSelect(w.id);
                CircuitGame.AudioManager.playSwitch();
            });

            btn.bg = bg;
            self.wireButtons.push({ id: w.id, btn: btn });
            self.container.add(btn);

            if (w.id === self.selectedWire) {
                self._selectWire(w.id, btn);
            }
        })(i);
    }
};

CircuitGame.ComponentPanel.prototype._selectWire = function (wireId, button) {
    this.selectedWire = wireId;
    for (var i = 0; i < this.wireButtons.length; i++) {
        var wb = this.wireButtons[i];
        var bg = wb.btn.bg;
        bg.clear();
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(0, 0, 46, 50, 6);
        if (wb.id === wireId) {
            bg.lineStyle(3, 0x00d4ff, 1);
        } else {
            bg.lineStyle(2, 0x334466, 1);
        }
        bg.strokeRoundedRect(0, 0, 46, 50, 6);
    }
};

CircuitGame.ComponentPanel.prototype._createActionButtons = function (x, y) {
    var self = this;
    var buttons = [
        { id: 'undo', label: '↶', name: '撤销', color: '#44aaff', callback: function () { if (self.onUndo) self.onUndo(); } },
        { id: 'reset', label: '⟲', name: '重置', color: '#ffaa44', callback: function () { if (self.onReset) self.onReset(); } },
        { id: 'hint', label: '?', name: '提示', color: '#ffdd44', callback: function () { if (self.onHint) self.onHint(); } },
        { id: 'check', label: '✓', name: '检测', color: '#44ff88', callback: function () { if (self.onCheck) self.onCheck(); } }
    ];

    for (var i = 0; i < buttons.length; i++) {
        (function (idx) {
            var b = buttons[idx];
            var bx = x + i * 60;

            var btn = self.scene.add.container(bx, y);

            var bg = self.scene.add.graphics();
            bg.fillStyle(0x1a1a3e, 1);
            bg.fillRoundedRect(0, 0, 52, 70, 8);
            bg.lineStyle(2, b.color, 1);
            bg.strokeRoundedRect(0, 0, 52, 70, 8);
            btn.add(bg);

            var label = self.scene.add.text(26, 25, b.label, {
                fontSize: '28px',
                fill: b.color,
                fontWeight: 'bold'
            }).setOrigin(0.5);
            btn.add(label);

            var name = self.scene.add.text(26, 55, b.name, {
                fontSize: '12px',
                fill: '#8899bb'
            }).setOrigin(0.5);
            btn.add(name);

            btn.setSize(52, 70);
            btn.setInteractive({ useHandCursor: true });
            btn.on('pointerdown', function () {
                CircuitGame.AudioManager.playSwitch();
                b.callback();
            });

            self.actionButtons[b.id] = btn;
            self.container.add(btn);
        })(i);
    }

    this.hintCountText = this.scene.add.text(x + 3 * 60 + 26, y + 10, '剩余: ' + CircuitGame.SaveManager.getHintsRemaining(), {
        fontSize: '10px',
        fill: '#ffdd44'
    }).setOrigin(0.5);
    this.container.add(this.hintCountText);
};

CircuitGame.ComponentPanel.prototype.updateHintCount = function () {
    if (this.hintCountText) {
        this.hintCountText.setText('剩余: ' + CircuitGame.SaveManager.getHintsRemaining());
    }
};

CircuitGame.ComponentPanel.prototype.getSelectedWire = function () {
    return this.selectedWire;
};

CircuitGame.ComponentPanel.prototype.destroy = function () {
    if (this.container) this.container.destroy();
};
