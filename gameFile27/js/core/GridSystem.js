window.CircuitGame = window.CircuitGame || {};

CircuitGame.GridSystem = function (cols, rows, cellSize) {
    this.cols = cols || 10;
    this.rows = rows || 7;
    this.cellSize = cellSize || CircuitGame.Constants.GRID_CELL_SIZE;
    this.cells = [];
    this.offsetX = 0;
    this.offsetY = 0;

    for (var r = 0; r < this.rows; r++) {
        this.cells[r] = [];
        for (var c = 0; c < this.cols; c++) {
            this.cells[r][c] = {
                col: c,
                row: r,
                component: null,
                wire: null,
                fixed: false,
                highlighted: false
            };
        }
    }
};

CircuitGame.GridSystem.prototype.setOffset = function (x, y) {
    this.offsetX = x;
    this.offsetY = y;
};

CircuitGame.GridSystem.prototype.getCellCenter = function (col, row) {
    return {
        x: this.offsetX + col * this.cellSize + this.cellSize / 2,
        y: this.offsetY + row * this.cellSize + this.cellSize / 2
    };
};

CircuitGame.GridSystem.prototype.getCellFromPixel = function (px, py) {
    var col = Math.floor((px - this.offsetX) / this.cellSize);
    var row = Math.floor((py - this.offsetY) / this.cellSize);
    if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
        return this.cells[row][col];
    }
    return null;
};

CircuitGame.GridSystem.prototype.getNeighbors = function (col, row) {
    var neighbors = [];
    var dirs = [
        { dc: 0, dr: -1, port: 0, oppPort: 2 },
        { dc: 1, dr: 0, port: 1, oppPort: 3 },
        { dc: 0, dr: 1, port: 2, oppPort: 0 },
        { dc: -1, dr: 0, port: 3, oppPort: 1 }
    ];
    for (var i = 0; i < dirs.length; i++) {
        var d = dirs[i];
        var nc = col + d.dc;
        var nr = row + d.dr;
        if (nc >= 0 && nc < this.cols && nr >= 0 && nr < this.rows) {
            neighbors.push({ col: nc, row: nr, fromPort: d.port, toPort: d.oppPort });
        }
    }
    return neighbors;
};

CircuitGame.GridSystem.prototype.placeComponent = function (col, row, component, fixed) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return false;
    var cell = this.cells[row][col];
    if (cell.component && cell.fixed) return false;
    cell.component = component;
    component.col = col;
    component.row = row;
    cell.fixed = !!fixed;
    return true;
};

CircuitGame.GridSystem.prototype.placeWire = function (col, row, wireType, fixed) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return false;
    var cell = this.cells[row][col];
    if (cell.wire && cell.fixed) return false;
    if (cell.component) return false;
    cell.wire = wireType;
    cell.fixed = !!fixed;
    return true;
};

CircuitGame.GridSystem.prototype.removeWire = function (col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return false;
    var cell = this.cells[row][col];
    if (cell.fixed) return false;
    cell.wire = null;
    return true;
};

CircuitGame.GridSystem.prototype.rotateWire = function (col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return null;
    var cell = this.cells[row][col];
    if (!cell.wire || cell.fixed) return null;
    var rotated = CircuitGame.GridSystem.rotateWireType(cell.wire);
    cell.wire = rotated;
    return rotated;
};

CircuitGame.GridSystem.rotateWireType = function (type) {
    if (!type) return null;
    var rotationMap = {
        'straight_h': 'straight_v',
        'straight_v': 'straight_h',
        'corner_tr': 'corner_br',
        'corner_br': 'corner_bl',
        'corner_bl': 'corner_tl',
        'corner_tl': 'corner_tr',
        't_up': 't_right',
        't_right': 't_down',
        't_down': 't_left',
        't_left': 't_up',
        'cross': 'cross'
    };
    return rotationMap[type] || type;
};

CircuitGame.GridSystem.prototype.getPortPositions = function (col, row) {
    var center = this.getCellCenter(col, row);
    var hs = this.cellSize / 2;
    return {
        0: { x: center.x, y: center.y - hs },
        1: { x: center.x + hs, y: center.y },
        2: { x: center.x, y: center.y + hs },
        3: { x: center.x - hs, y: center.y }
    };
};

CircuitGame.GridSystem.prototype.getActivePorts = function (col, row) {
    var cell = this.cells[row][col];
    var ports = [];
    if (cell.component) {
        ports = cell.component.getActivePorts();
    } else if (cell.wire) {
        var wt = CircuitGame.Constants.WIRE_TYPES;
        var wdef = null;
        for (var key in wt) {
            if (wt[key].id === cell.wire) {
                wdef = wt[key];
                break;
            }
        }
        if (wdef) ports = wdef.ports.slice();
    }
    return ports;
};

CircuitGame.GridSystem.prototype.hasConnection = function (col1, row1, port1, col2, row2, port2) {
    var ports1 = this.getActivePorts(col1, row1);
    var ports2 = this.getActivePorts(col2, row2);
    return ports1.indexOf(port1) !== -1 && ports2.indexOf(port2) !== -1;
};

CircuitGame.GridSystem.prototype.clearPlayerPlacements = function () {
    for (var r = 0; r < this.rows; r++) {
        for (var c = 0; c < this.cols; c++) {
            var cell = this.cells[r][c];
            if (!cell.fixed) {
                cell.wire = null;
                if (cell.component && !cell.fixed) {
                    cell.component = null;
                }
            }
        }
    }
};

CircuitGame.GridSystem.prototype.serialize = function () {
    var state = [];
    for (var r = 0; r < this.rows; r++) {
        state[r] = [];
        for (var c = 0; c < this.cols; c++) {
            var cell = this.cells[r][c];
            state[r][c] = {
                component: cell.component ? cell.component.serialize() : null,
                wire: cell.wire,
                fixed: cell.fixed
            };
        }
    }
    return state;
};
