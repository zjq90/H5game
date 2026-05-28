window.CircuitGame = window.CircuitGame || {};

CircuitGame.GameScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function GameScene() {
        Phaser.Scene.call(this, { key: 'GameScene' });
    },

    init: function (data) {
        this.levelNum = data.level || 1;
        this.stepCount = 0;
        this.grid = null;
        this.level = null;
        this.gridGraphics = null;
        this.wireGraphics = null;
        this.componentGraphics = null;
        this.hud = null;
        this.componentPanel = null;
        this.rightPanel = null;
        this.currentFlow = null;
        this.history = [];
        this.gameWon = false;
        this.simResult = null;
        this.selectedCell = null;
        this.dragStartCell = null;
    },

    create: function () {
        var levelData = CircuitGame.LevelManager.loadLevel(this.levelNum);
        if (!levelData) {
            this.scene.start('LevelSelectScene');
            return;
        }

        this.grid = levelData.grid;
        this.level = levelData.level;
        this.gameWon = false;
        this.history = [];
        this.stepCount = 0;

        var COLORS = CircuitGame.Constants.COLORS;
        var bg = this.add.graphics();
        bg.fillStyle(COLORS.BACKGROUND, 1);
        bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

        this._createEnvironmentZones();

        this.gridGraphics = this.add.graphics();
        this.gridGraphics.setDepth(1);
        this.wireGraphics = this.add.graphics();
        this.wireGraphics.setDepth(5);
        this.componentGraphics = this.add.graphics();
        this.componentGraphics.setDepth(8);

        this.hud = new CircuitGame.HUD(this);
        this.hud.create();
        this.hud.setLevel(this.levelNum, this.level.name);
        this.hud.updateSteps(0, this.level.stepLimit);
        this.hud.startTimer();

        this.componentPanel = new CircuitGame.ComponentPanel(this);
        this.componentPanel.create();
        this.componentPanel.onWireSelect = this._onWireSelect.bind(this);
        this.componentPanel.onUndo = this._onUndo.bind(this);
        this.componentPanel.onReset = this._onReset.bind(this);
        this.componentPanel.onHint = this._onHint.bind(this);
        this.componentPanel.onCheck = this._checkCircuit.bind(this);

        this.rightPanel = new CircuitGame.RightPanel(this);
        this.rightPanel.create();
        this.rightPanel.setLevelInfo(this.level);

        this.currentFlow = new CircuitGame.CurrentFlowEffect(this);
        CircuitGame.ParticleEffects.init(this);

        this._drawGrid();
        this._renderComponents();

        this.input.on('pointerdown', this._onPointerDown, this);
        this.input.on('pointerup', this._onPointerUp, this);
    },

    update: function (time, delta) {
        if (this.currentFlow) {
            this.currentFlow.update(delta);
        }
    },

    _createEnvironmentZones: function () {
        var env = this.level.environment || {};
        if (env.magneticFields) {
            for (var i = 0; i < env.magneticFields.length; i++) {
                var mf = env.magneticFields[i];
                var center = this.grid.getCellCenter(mf.col, mf.row);
                var radius = mf.radius * CircuitGame.Constants.GRID_CELL_SIZE;
                var g = this.add.graphics();
                g.fillStyle(0xaa44ff, 0.1);
                g.fillCircle(center.x, center.y, radius);
                g.lineStyle(2, 0xaa44ff, 0.4);
                g.setDepth(2);
                for (var r = 1; r <= mf.radius; r++) {
                    g.strokeCircle(center.x, center.y, r * CircuitGame.Constants.GRID_CELL_SIZE);
                }
                var label = this.add.text(center.x, center.y - radius + 15, '磁场区', {
                    fontSize: '12px',
                    fill: '#aa44ff'
                }).setOrigin(0.5);
                label.setDepth(3);
            }
        }
        if (env.temperatureZones) {
            for (var t = 0; t < env.temperatureZones.length; t++) {
                var tz = env.temperatureZones[t];
                var tcenter = this.grid.getCellCenter(tz.col, tz.row);
                var tradius = tz.radius * CircuitGame.Constants.GRID_CELL_SIZE;
                var tg = this.add.graphics();
                tg.fillStyle(0xff6633, 0.12);
                tg.fillCircle(tcenter.x, tcenter.y, tradius);
                tg.lineStyle(2, 0xff6633, 0.4);
                tg.setDepth(2);
                for (var tr = 1; tr <= tz.radius; tr++) {
                    tg.strokeCircle(tcenter.x, tcenter.y, tr * CircuitGame.Constants.GRID_CELL_SIZE);
                }
                var tlabel = this.add.text(tcenter.x, tcenter.y - tradius + 15, '高温区 ' + tz.temperature + '°C', {
                    fontSize: '12px',
                    fill: '#ff6633'
                }).setOrigin(0.5);
                tlabel.setDepth(3);
            }
        }
    },

    _drawGrid: function () {
        this.gridGraphics.clear();
        var COLORS = CircuitGame.Constants.COLORS;
        var cs = CircuitGame.Constants.GRID_CELL_SIZE;

        for (var r = 0; r < this.grid.rows; r++) {
            for (var c = 0; c < this.grid.cols; c++) {
                var cell = this.grid.cells[r][c];
                var x = this.grid.offsetX + c * cs;
                var y = this.grid.offsetY + r * cs;

                if (cell.obstacle) {
                    this.gridGraphics.fillStyle(0x2a2a3e, 1);
                    this.gridGraphics.fillRect(x + 2, y + 2, cs - 4, cs - 4);
                    this.gridGraphics.lineStyle(2, 0x444455, 1);
                    this.gridGraphics.strokeRect(x + 2, y + 2, cs - 4, cs - 4);
                    this.gridGraphics.lineStyle(3, 0x444455, 1);
                    this.gridGraphics.beginPath();
                    this.gridGraphics.moveTo(x + 8, y + 8);
                    this.gridGraphics.lineTo(x + cs - 8, y + cs - 8);
                    this.gridGraphics.moveTo(x + cs - 8, y + 8);
                    this.gridGraphics.lineTo(x + 8, y + cs - 8);
                    this.gridGraphics.strokePath();
                } else {
                    this.gridGraphics.fillStyle(COLORS.GRID_BG, 1);
                    this.gridGraphics.fillRect(x + 1, y + 1, cs - 2, cs - 2);
                    this.gridGraphics.lineStyle(1, COLORS.GRID_LINE, 1);
                    this.gridGraphics.strokeRect(x + 1, y + 1, cs - 2, cs - 2);
                }
            }
        }
    },

    _renderComponents: function () {
        this.wireGraphics.clear();
        this.componentGraphics.clear();

        var cs = CircuitGame.Constants.GRID_CELL_SIZE;
        var COLORS = CircuitGame.Constants.COLORS;

        var activeCellSet = {};
        if (this.simResult && this.simResult.activeCells) {
            for (var ai = 0; ai < this.simResult.activeCells.length; ai++) {
                var ac = this.simResult.activeCells[ai];
                activeCellSet[ac.col + ',' + ac.row] = true;
            }
        }

        for (var r = 0; r < this.grid.rows; r++) {
            for (var c = 0; c < this.grid.cols; c++) {
                var cell = this.grid.cells[r][c];
                var center = this.grid.getCellCenter(c, r);
                var isActive = activeCellSet[c + ',' + r];

                if (cell.wire) {
                    this._drawWire(this.wireGraphics, center.x, center.y, cell.wire, isActive, cell.fixed);
                }
                if (cell.component) {
                    this._drawComponent(this.componentGraphics, center.x, center.y, cell.component, isActive);
                }
            }
        }
    },

    _drawWire: function (g, x, y, wireType, isActive, fixed) {
        var cs = CircuitGame.Constants.GRID_CELL_SIZE;
        var hs = cs / 2;
        var COLORS = CircuitGame.Constants.COLORS;

        var lineColor = isActive ? COLORS.WIRE_ACTIVE : COLORS.WIRE_DEFAULT;
        var glowColor = COLORS.WIRE_GLOW;
        var lineWidth = isActive ? 8 : 6;

        if (isActive) {
            g.lineStyle(lineWidth + 4, glowColor, 0.3);
            g.beginPath();
            this._drawWirePath(g, x, y, hs, wireType);
            g.strokePath();
        }

        g.lineStyle(lineWidth, lineColor, isActive ? 1 : 0.8);
        g.beginPath();
        this._drawWirePath(g, x, y, hs, wireType);
        g.strokePath();

        if (isActive) {
            g.fillStyle(COLORS.WIRE_ACTIVE, 0.9);
            var ports = CircuitGame.GridSystem.rotateWireType ? this._getWirePorts(wireType) : [1, 3];
            for (var i = 0; i < ports.length; i++) {
                var p = ports[i];
                var px = x, py = y;
                if (p === 0) py -= hs;
                if (p === 1) px += hs;
                if (p === 2) py += hs;
                if (p === 3) px -= hs;
                g.fillCircle(px, py, 4);
            }
        }

        if (fixed) {
            g.lineStyle(2, 0x8899aa, 0.6);
            g.strokeRect(x - hs + 4, y - hs + 4, cs - 8, cs - 8);
        }
    },

    _getWirePorts: function (type) {
        var wt = CircuitGame.Constants.WIRE_TYPES;
        for (var key in wt) {
            if (wt[key].id === type) return wt[key].ports;
        }
        return [];
    },

    _drawWirePath: function (g, x, y, hs, wireType) {
        var paths = {
            'straight_h': [[-hs, 0], [hs, 0]],
            'straight_v': [[0, -hs], [0, hs]],
            'corner_tr': [[0, -hs], [0, 0], [hs, 0]],
            'corner_br': [[hs, 0], [0, 0], [0, hs]],
            'corner_bl': [[0, hs], [0, 0], [-hs, 0]],
            'corner_tl': [[-hs, 0], [0, 0], [0, -hs]],
            't_up': [[-hs, 0], [0, 0], [hs, 0], [0, 0], [0, -hs]],
            't_right': [[0, -hs], [0, 0], [0, hs], [0, 0], [hs, 0]],
            't_down': [[-hs, 0], [0, 0], [hs, 0], [0, 0], [0, hs]],
            't_left': [[0, -hs], [0, 0], [0, hs], [0, 0], [-hs, 0]],
            'cross': [[-hs, 0], [hs, 0], [0, -hs], [0, hs]]
        };

        var path = paths[wireType] || paths['straight_h'];
        for (var i = 0; i < path.length; i++) {
            var p = path[i];
            var px = x + p[0];
            var py = y + p[1];
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
        }
    },

    _drawComponent: function (g, x, y, component, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var cs = CircuitGame.Constants.GRID_CELL_SIZE;
        var hs = cs / 2;

        switch (component.type) {
            case 'battery':
                this._drawBattery(g, x, y, component, isActive);
                break;
            case 'lightbulb':
                this._drawLightbulb(g, x, y, component, isActive);
                break;
            case 'resistor':
                this._drawResistor(g, x, y, component, isActive);
                break;
            case 'switch':
                this._drawSwitch(g, x, y, component, isActive);
                break;
            case 'diode':
                this._drawDiode(g, x, y, component, isActive);
                break;
            case 'motor':
                this._drawMotor(g, x, y, component, isActive);
                break;
            case 'bridge':
                this._drawBridge(g, x, y, component, isActive);
                break;
            case 'rotating_resistor':
                this._drawRotatingResistor(g, x, y, component, isActive);
                break;
            case 'magnetic_shield':
                this._drawMagneticShield(g, x, y, component, isActive);
                break;
            case 'cooling_system':
                this._drawCoolingSystem(g, x, y, component, isActive);
                break;
        }

        g.lineStyle(2, COLORS.PANEL_BORDER, 0.6);
        g.strokeRect(x - hs + 2, y - hs + 2, cs - 4, cs - 4);
    },

    _drawBattery: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var hs = 24;

        g.fillStyle(0x333344, 1);
        g.fillRect(x - hs, y - hs / 2, hs * 2, hs);
        g.lineStyle(2, 0x667788, 1);
        g.strokeRect(x - hs, y - hs / 2, hs * 2, hs);

        if (comp.orientation === 'vertical') {
            g.fillStyle(COLORS.BATTERY_POSITIVE, 1);
            g.fillRect(x - hs, y - hs / 2, hs * 2, hs / 2);
            g.fillStyle(COLORS.BATTERY_NEGATIVE, 1);
            g.fillRect(x - hs, y, hs * 2, hs / 2);
            this._drawText(g, x, y - 12, '+', COLORS.BATTERY_POSITIVE);
            this._drawText(g, x, y + 12, '-', COLORS.BATTERY_NEGATIVE);
        } else {
            g.fillStyle(COLORS.BATTERY_NEGATIVE, 1);
            g.fillRect(x - hs, y - hs / 2, hs, hs);
            g.fillStyle(COLORS.BATTERY_POSITIVE, 1);
            g.fillRect(x, y - hs / 2, hs, hs);
            this._drawText(g, x - 12, y, '-', COLORS.BATTERY_NEGATIVE);
            this._drawText(g, x + 12, y, '+', COLORS.BATTERY_POSITIVE);
        }

        if (isActive) {
            g.fillStyle(0x00d4ff, 0.6);
            g.fillCircle(x, y, 8);
        }
    },

    _drawLightbulb: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var r = 18;

        g.fillStyle(isActive ? COLORS.LIGHTBULB_ON : COLORS.LIGHTBULB_OFF, isActive ? 1 : 0.6);
        g.fillCircle(x, y, r);
        g.lineStyle(2, 0x666666, 1);
        g.strokeCircle(x, y, r);

        if (isActive) {
            g.fillStyle(COLORS.LIGHTBULB_ON, 0.3);
            g.fillCircle(x, y, r + 8);
            g.fillStyle(COLORS.LIGHTBULB_ON, 0.15);
            g.fillCircle(x, y, r + 15);

            for (var i = 0; i < 8; i++) {
                var angle = (Math.PI * 2 * i) / 8 + Date.now() / 1000;
                var lx = x + Math.cos(angle) * (r + 5);
                var ly = y + Math.sin(angle) * (r + 5);
                g.lineStyle(2, COLORS.LIGHTBULB_ON, 0.6);
                g.beginPath();
                g.moveTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
                g.lineTo(lx, ly);
                g.strokePath();
            }
        }

        g.fillStyle(0x888888, 1);
        g.fillRect(x - 8, y + r - 4, 16, 10);
        g.fillStyle(0x555555, 1);
        g.fillRect(x - 6, y + r + 4, 12, 4);

        this._drawText(g, x, y, '💡', null, isActive ? 0 : 0.3);
    },

    _drawResistor: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var w = 36, h = 16;

        g.fillStyle(COLORS.RESISTOR, 1);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 4);
        g.lineStyle(2, 0x667788, 1);
        g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 4);

        g.lineStyle(2, 0x556677, 1);
        for (var i = 0; i < 4; i++) {
            g.beginPath();
            g.moveTo(x - w / 2 + 8 + i * 8, y - h / 2 + 2);
            g.lineTo(x - w / 2 + 8 + i * 8, y + h / 2 - 2);
            g.strokePath();
        }

        this._drawText(g, x, y + h - 2, comp.baseResistance + 'Ω', isActive ? 0x00d4ff : 0x8899bb, 0, '12px');
    },

    _drawSwitch: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;

        g.fillStyle(0x222233, 1);
        g.fillCircle(x - 15, y, 6);
        g.fillCircle(x + 15, y, 6);

        g.lineStyle(5, comp.isOn ? COLORS.SWITCH_ON : COLORS.SWITCH_OFF, 1);
        g.beginPath();
        g.moveTo(x - 15, y);
        if (comp.isOn) {
            g.lineTo(x + 15, y);
        } else {
            g.lineTo(x + 5, y - 18);
        }
        g.strokePath();

        g.lineStyle(2, comp.isOn ? COLORS.SWITCH_ON : COLORS.SWITCH_OFF, 1);
        g.strokeCircle(x - 15, y, 6);
        g.strokeCircle(x + 15, y, 6);

        this._drawText(g, x, y + 18, comp.isOn ? 'ON' : 'OFF', comp.isOn ? COLORS.SWITCH_ON : COLORS.SWITCH_OFF, 0, '11px');
    },

    _drawDiode: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;

        g.fillStyle(COLORS.DIODE, 1);
        g.beginPath();
        if (comp.orientation === 'right') {
            g.moveTo(x - 15, y - 12);
            g.lineTo(x + 5, y);
            g.lineTo(x - 15, y + 12);
        } else if (comp.orientation === 'left') {
            g.moveTo(x + 15, y - 12);
            g.lineTo(x - 5, y);
            g.lineTo(x + 15, y + 12);
        } else if (comp.orientation === 'up') {
            g.moveTo(x - 12, y + 15);
            g.lineTo(x, y - 5);
            g.lineTo(x + 12, y + 15);
        } else {
            g.moveTo(x - 12, y - 15);
            g.lineTo(x, y + 5);
            g.lineTo(x + 12, y - 15);
        }
        g.closePath();
        g.fill();

        g.lineStyle(3, COLORS.DIODE, 1);
        if (comp.orientation === 'right') {
            g.beginPath();
            g.moveTo(x + 10, y - 12);
            g.lineTo(x + 10, y + 12);
            g.strokePath();
        } else if (comp.orientation === 'left') {
            g.beginPath();
            g.moveTo(x - 10, y - 12);
            g.lineTo(x - 10, y + 12);
            g.strokePath();
        } else if (comp.orientation === 'up') {
            g.beginPath();
            g.moveTo(x - 12, y - 10);
            g.lineTo(x + 12, y - 10);
            g.strokePath();
        } else {
            g.beginPath();
            g.moveTo(x - 12, y + 10);
            g.lineTo(x + 12, y + 10);
            g.strokePath();
        }

        if (isActive) {
            g.fillStyle(0x00d4ff, 0.5);
            g.fillCircle(x, y, 6);
        }
    },

    _drawMotor: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var r = 18;

        g.fillStyle(0x334455, 1);
        g.fillCircle(x, y, r);
        g.lineStyle(2, 0x667788, 1);
        g.strokeCircle(x, y, r);

        this._drawText(g, x, y, 'M', isActive ? 0x00d4ff : 0x8899bb, 0, '18px bold');

        if (isActive) {
            var angle = Date.now() / 200;
            g.lineStyle(3, 0x00d4ff, 0.6);
            for (var i = 0; i < 3; i++) {
                var a = angle + (Math.PI * 2 * i) / 3;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
                g.strokePath();
            }
        }
    },

    _drawBridge: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var hs = 24;

        g.lineStyle(6, isActive ? COLORS.WIRE_ACTIVE : COLORS.WIRE_DEFAULT, 1);
        g.beginPath();
        g.moveTo(x - hs, y);
        g.lineTo(x + hs, y);
        g.strokePath();

        g.lineStyle(8, 0x0d0d2b, 1);
        g.beginPath();
        g.moveTo(x, y - hs);
        g.lineTo(x, y + hs);
        g.strokePath();

        g.lineStyle(6, isActive ? COLORS.WIRE_ACTIVE : COLORS.WIRE_DEFAULT, 1);
        g.beginPath();
        g.moveTo(x, y - hs);
        g.lineTo(x, y + hs);
        g.strokePath();

        g.fillStyle(0x334466, 1);
        g.fillCircle(x, y, 6);
    },

    _drawRotatingResistor: function (g, x, y, comp, isActive) {
        var COLORS = CircuitGame.Constants.COLORS;
        var r = 20;

        g.fillStyle(COLORS.RESISTOR, 1);
        g.fillCircle(x, y, r);
        g.lineStyle(2, 0x667788, 1);
        g.strokeCircle(x, y, r);

        var angle = comp.rotation * Math.PI / 2;
        g.lineStyle(4, 0x00d4ff, 1);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(angle) * (r - 4), y + Math.sin(angle) * (r - 4));
        g.strokePath();

        this._drawText(g, x, y + 28, comp.resistance + 'Ω', 0x00d4ff, 0, '12px');

        g.fillStyle(0xffffff, 0.8);
        g.beginPath();
        g.moveTo(x + Math.cos(angle) * (r - 8), y + Math.sin(angle) * (r - 8) - 4);
        g.lineTo(x + Math.cos(angle) * (r - 2), y + Math.sin(angle) * (r - 2));
        g.lineTo(x + Math.cos(angle) * (r - 8), y + Math.sin(angle) * (r - 8) + 4);
        g.closePath();
        g.fill();
    },

    _drawMagneticShield: function (g, x, y, comp, isActive) {
        var r = 20;
        g.fillStyle(0x556677, 1);
        g.fillCircle(x, y, r);
        g.lineStyle(2, 0x8899aa, 1);
        g.strokeCircle(x, y, r);

        g.lineStyle(3, 0xaa44ff, isActive ? 1 : 0.5);
        g.beginPath();
        g.arc(x, y, r - 4, -Math.PI * 0.8, Math.PI * 0.8, false);
        g.strokePath();

        g.lineStyle(3, 0xaa44ff, isActive ? 1 : 0.5);
        g.beginPath();
        g.moveTo(x - 12, y - 8);
        g.lineTo(x + 12, y + 8);
        g.strokePath();

        this._drawText(g, x, y - 6, '⛨', 0xaa44ff, 0, '16px');
    },

    _drawCoolingSystem: function (g, x, y, comp, isActive) {
        var r = 20;
        g.fillStyle(0x4466aa, 1);
        g.fillCircle(x, y, r);
        g.lineStyle(2, 0x6688cc, 1);
        g.strokeCircle(x, y, r);

        var angle = isActive ? Date.now() / 150 : 0;
        for (var i = 0; i < 6; i++) {
            var a = angle + (Math.PI * 2 * i) / 6;
            g.lineStyle(3, 0x88ccff, isActive ? 1 : 0.5);
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
            g.strokePath();
        }

        this._drawText(g, x, y + 28, '❄', 0x88ccff, 0, '14px');
    },

    _drawText: function (g, x, y, text, color, alpha, font) {
        var style = {
            fontSize: font || '14px',
            fill: color ? '#' + color.toString(16).padStart(6, '0') : '#ffffff',
            fontWeight: 'bold'
        };
        var t = this.add.text(x, y, text, style).setOrigin(0.5);
        t.setDepth(9);
        if (alpha !== undefined) t.alpha = alpha;
        this._textSprites = this._textSprites || [];
        this._textSprites.push(t);
    },

    _onWireSelect: function (wireType) {
        this.selectedWire = wireType;
    },

    _onPointerDown: function (pointer) {
        if (this.gameWon) return;
        var cell = this.grid.getCellFromPixel(pointer.x, pointer.y);
        if (!cell) return;

        this.selectedCell = cell;

        if (cell.component) {
            if (cell.component.type === 'switch') {
                if (!cell.fixed || (cell.component && !cell.component.fixed)) {
                    cell.component.toggle();
                    this._incrementStep();
                    this._renderComponents();
                    this._checkCircuit(true);
                    CircuitGame.AudioManager.playSwitch();
                }
            } else if (cell.component.type === 'rotating_resistor' && !cell.fixed) {
                cell.component.rotate();
                this._incrementStep();
                this._renderComponents();
                this._checkCircuit(true);
                CircuitGame.AudioManager.playRotate();
            } else if (cell.component.type === 'diode' && !cell.fixed) {
                var dirs = ['right', 'down', 'left', 'up'];
                var idx = dirs.indexOf(cell.component.orientation);
                cell.component.orientation = dirs[(idx + 1) % 4];
                var activePortsMap = {
                    'right': [1, 3], 'left': [1, 3], 'up': [0, 2], 'down': [0, 2]
                };
                var forwardPortMap = {
                    'right': 3, 'left': 1, 'up': 2, 'down': 0
                };
                var backwardPortMap = {
                    'right': 1, 'left': 3, 'up': 0, 'down': 2
                };
                cell.component.activePorts = activePortsMap[cell.component.orientation];
                cell.component.forwardPort = forwardPortMap[cell.component.orientation];
                cell.component.backwardPort = backwardPortMap[cell.component.orientation];
                this._incrementStep();
                this._renderComponents();
                this._checkCircuit(true);
                CircuitGame.AudioManager.playRotate();
            }
            return;
        }

        if (cell.wire && !cell.fixed) {
            if (pointer.rightButtonDown() || pointer.button === 2) {
                this._pushHistory();
                this.grid.removeWire(cell.col, cell.row);
                this._incrementStep();
                this._renderComponents();
                this._checkCircuit(true);
                CircuitGame.AudioManager.playDisconnect();
            } else {
                this._pushHistory();
                var rotated = this.grid.rotateWire(cell.col, cell.row);
                this._incrementStep();
                this._renderComponents();
                this._checkCircuit(true);
                CircuitGame.AudioManager.playRotate();
            }
            return;
        }

        if (!cell.wire && !cell.component && !cell.obstacle && !cell.fixed) {
            this._pushHistory();
            var wireType = this.componentPanel.getSelectedWire();
            if (this.grid.placeWire(cell.col, cell.row, wireType, false)) {
                this._incrementStep();
                var center = this.grid.getCellCenter(cell.col, cell.row);
                CircuitGame.ParticleEffects.createWirePlacement(center.x, center.y);
                this._renderComponents();
                this._checkCircuit(true);
                CircuitGame.AudioManager.playConnect();
            }
        }
    },

    _onPointerUp: function (pointer) {
        this.dragStartCell = null;
    },

    _pushHistory: function () {
        var state = this.grid.serialize();
        this.history.push({
            grid: JSON.parse(JSON.stringify(state)),
            steps: this.stepCount
        });
        if (this.history.length > 50) this.history.shift();
    },

    _onUndo: function () {
        if (this.history.length === 0 || this.gameWon) return;
        var lastState = this.history.pop();

        for (var r = 0; r < this.grid.rows; r++) {
            for (var c = 0; c < this.grid.cols; c++) {
                var cellState = lastState.grid[r][c];
                var cell = this.grid.cells[r][c];
                if (!cell.fixed) {
                    cell.wire = cellState.wire;
                    if (!cellState.component) {
                        cell.component = null;
                    }
                }
            }
        }
        this.stepCount = lastState.steps;
        this.hud.updateSteps(this.stepCount, this.level.stepLimit);
        this._renderComponents();
        this._checkCircuit(true);
        CircuitGame.AudioManager.playDisconnect();
    },

    _onReset: function () {
        if (this.gameWon) return;
        if (!confirm('确定要重置当前关卡吗？')) return;

        this.history = [];
        this.stepCount = 0;
        this.gameWon = false;
        this.hud.updateSteps(0, this.level.stepLimit);
        this.hud.startTimer();

        this.grid.clearPlayerPlacements();

        for (var r = 0; r < this.grid.rows; r++) {
            for (var c = 0; c < this.grid.cols; c++) {
                var cell = this.grid.cells[r][c];
                if (cell.component && cell.component.type === 'switch') {
                    cell.component.isOn = false;
                }
            }
        }

        this._renderComponents();
        this._checkCircuit(true);
        this.rightPanel.updateStars(0);
        CircuitGame.AudioManager.playDisconnect();
    },

    _onHint: function () {
        if (this.gameWon) return;
        var hint = CircuitGame.LevelManager.getLevelHint(this.levelNum);
        if (hint) {
            this.rightPanel.showHint(hint);
            this.componentPanel.updateHintCount();
            if (hint.type === 'highlight') {
                var center = this.grid.getCellCenter(hint.col, hint.row);
                CircuitGame.ParticleEffects.createGlow(center.x, center.y, 0xffdd44, 30);
            }
        } else {
            alert('今日提示次数已用完，请明天再来！');
        }
    },

    _incrementStep: function () {
        this.stepCount++;
        this.hud.updateSteps(this.stepCount, this.level.stepLimit);
        this._updateStars();

        if (this.level.stepLimit > 0 && this.stepCount > this.level.stepLimit) {
            this._showFailure('超出步数限制！');
        }
    },

    _updateStars: function () {
        var stars = this.level.calculateStars(this.stepCount, this.hud.getElapsedTime());
        this.rightPanel.updateStars(stars);
    },

    _checkCircuit: function (silent) {
        if (this._textSprites) {
            for (var i = 0; i < this._textSprites.length; i++) {
                if (this._textSprites[i] && this._textSprites[i].destroy) {
                    this._textSprites[i].destroy();
                }
            }
        }
        this._textSprites = [];

        this.simResult = CircuitGame.CircuitSimulator.simulate(this.grid);
        this.rightPanel.updateCircuitInfo(this.simResult);

        if (this.simResult.isValid) {
            this.currentFlow.start(this.simResult, this.grid);
        } else {
            this.currentFlow.stop();
        }

        if (!silent) {
            if (this.simResult.isShortCircuit) {
                var cell = this.grid.getCellCenter(Math.floor(this.grid.cols / 2), Math.floor(this.grid.rows / 2));
                CircuitGame.ParticleEffects.createSparks(cell.x, cell.y, 12);
                this._showFailure('短路！正负极直接相连');
                return;
            }
            if (this.simResult.isOverloaded) {
                CircuitGame.ParticleEffects.createSmoke(this.grid.offsetX + this.grid.cols * 32, this.grid.offsetY + this.grid.rows * 32, 6);
                this._showFailure('电流超载！元件烧毁');
                return;
            }
        }

        var winCheck = CircuitGame.CircuitSimulator.checkWinCondition(this.grid, this.level.objectives);
        if (winCheck.won && !this.gameWon) {
            this._onWin();
        }

        this._renderComponents();
    },

    _showFailure: function (reason) {
        CircuitGame.AudioManager.playFailure();

        var modal = this.add.container(0, 0);
        modal.setDepth(200);

        var bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.7);
        bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        modal.add(bg);

        var box = this.add.graphics();
        box.fillStyle(0x1a1a3e, 1);
        box.fillRoundedRect(this.cameras.main.width / 2 - 200, this.cameras.main.height / 2 - 100, 400, 200, 16);
        box.lineStyle(3, 0xff4466, 1);
        box.strokeRoundedRect(this.cameras.main.width / 2 - 200, this.cameras.main.height / 2 - 100, 400, 200, 16);
        modal.add(box);

        var title = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 50, '电路故障!', {
            fontSize: '32px',
            fill: '#ff4466',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        modal.add(title);

        var desc = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, reason, {
            fontSize: '18px',
            fill: '#8899bb'
        }).setOrigin(0.5);
        modal.add(desc);

        var btn = this._createModalButton(this.cameras.main.width / 2, this.cameras.main.height / 2 + 50, '重试', '#00d4ff', function () {
            modal.destroy();
            this._onReset();
        });
        modal.add(btn);

        this.hud.stopTimer();
    },

    _onWin: function () {
        this.gameWon = true;
        this.hud.stopTimer();

        var time = this.hud.getElapsedTime();
        var stars = this.level.calculateStars(this.stepCount, time);
        CircuitGame.LevelManager.saveProgress(this.levelNum, stars, this.stepCount, time);

        this.rightPanel.updateStars(stars);

        var center = this.grid.getCellCenter(Math.floor(this.grid.cols / 2), Math.floor(this.grid.rows / 2));
        CircuitGame.ParticleEffects.createSuccessBurst(center.x, center.y);

        var self = this;
        setTimeout(function () {
            self._showWinModal(stars);
        }, 1000);
    },

    _showWinModal: function (stars) {
        var modal = this.add.container(0, 0);
        modal.setDepth(200);

        var bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.75);
        bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        modal.add(bg);

        var box = this.add.graphics();
        box.fillStyle(0x1a1a3e, 1);
        box.fillRoundedRect(this.cameras.main.width / 2 - 220, this.cameras.main.height / 2 - 140, 440, 280, 16);
        box.lineStyle(3, 0x44ff88, 1);
        box.strokeRoundedRect(this.cameras.main.width / 2 - 220, this.cameras.main.height / 2 - 140, 440, 280, 16);
        modal.add(box);

        var title = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 100, '🎉 关卡完成！', {
            fontSize: '36px',
            fill: '#44ff88',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        modal.add(title);

        var self = this;
        for (var i = 0; i < 3; i++) {
            (function (idx) {
                var sx = self.cameras.main.width / 2 - 60 + idx * 60;
                var sy = self.cameras.main.height / 2 - 30;
                var color = idx < stars ? 0xffd700 : 0x334455;
                var alpha = idx < stars ? 1 : 0.4;
                var star = self.add.graphics();
                star.setPosition(sx, sy);
                self._drawBigStar(star, color, alpha);
                modal.add(star);
                if (idx < stars) {
                    self.tweens.add({
                        targets: star,
                        scale: 1.2,
                        duration: 500,
                        delay: idx * 200,
                        yoyo: true
                    });
                }
            })(i);
        }

        var info = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 30,
            '步数: ' + this.stepCount + '  |  时间: ' + this._formatTime(this.hud.getElapsedTime()), {
            fontSize: '18px',
            fill: '#8899bb'
        }).setOrigin(0.5);
        modal.add(info);

        var nextLevel = this.levelNum + 1;
        var hasNext = nextLevel <= CircuitGame.LevelData.TOTAL_LEVELS;

        var btnX = this.cameras.main.width / 2;
        var btnY = this.cameras.main.height / 2 + 85;

        var replayBtn = this._createModalButton(btnX - 100, btnY, '重玩', '#ffaa44', function () {
            modal.destroy();
            this.scene.restart({ level: this.levelNum });
        });
        modal.add(replayBtn);

        if (hasNext) {
            var nextBtn = this._createModalButton(btnX + 100, btnY, '下一关', '#44ff88', function () {
                modal.destroy();
                this.scene.restart({ level: this.levelNum + 1 });
            });
            modal.add(nextBtn);
        } else {
            var menuBtn = this._createModalButton(btnX + 100, btnY, '返回', '#00d4ff', function () {
                modal.destroy();
                this.scene.start('LevelSelectScene');
            });
            modal.add(menuBtn);
        }
    },

    _drawBigStar: function (g, color, alpha) {
        g.fillStyle(color, alpha);
        g.beginPath();
        var r = 25;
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

    _createModalButton: function (x, y, text, color, callback) {
        var btn = this.add.container(x, y);
        var bg = this.add.graphics();
        bg.fillStyle(0x2a2a4e, 1);
        bg.fillRoundedRect(-70, -24, 140, 48, 10);
        bg.lineStyle(2, color, 1);
        bg.strokeRoundedRect(-70, -24, 140, 48, 10);
        btn.add(bg);
        var txt = this.add.text(0, 0, text, {
            fontSize: '18px',
            fill: '#ffffff',
            fontWeight: 'bold'
        }).setOrigin(0.5);
        btn.add(txt);
        btn.setSize(140, 48);
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', callback, this);
        return btn;
    },

    _formatTime: function (seconds) {
        var m = Math.floor(seconds / 60);
        var s = seconds % 60;
        return m + ':' + ('0' + s).slice(-2);
    }
});
