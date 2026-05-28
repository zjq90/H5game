window.CircuitGame = window.CircuitGame || {};

CircuitGame.CircuitSimulator = {
    simulate: function (grid) {
        var result = {
            isValid: false,
            isShortCircuit: false,
            isOverloaded: false,
            activePaths: [],
            activeCells: [],
            currentFlows: [],
            componentStates: {},
            totalResistance: 0,
            totalCurrent: 0,
            voltage: CircuitGame.Constants.BATTERY_VOLTAGE,
            errors: []
        };

        var batteries = this._findComponents(grid, 'battery');
        if (batteries.length === 0) {
            result.errors.push('没有电源');
            return result;
        }

        var allPaths = [];
        for (var b = 0; b < batteries.length; b++) {
            var battery = batteries[b];
            var posPort = battery.getActivePorts();
            var paths = this._findCircuitPaths(grid, battery);
            allPaths = allPaths.concat(paths);
        }

        if (allPaths.length === 0) {
            result.errors.push('未形成闭合回路');
            return result;
        }

        var validPaths = [];
        var shortCircuit = false;
        var overloaded = false;

        for (var p = 0; p < allPaths.length; p++) {
            var path = allPaths[p];
            var pathResult = this._validatePath(grid, path);
            if (pathResult.isValid) {
                validPaths.push(path);
            }
            if (pathResult.isShortCircuit) {
                shortCircuit = true;
            }
            if (pathResult.isOverloaded) {
                overloaded = true;
            }
        }

        if (shortCircuit) {
            result.isShortCircuit = true;
            result.errors.push('短路！正负极直接相连');
            return result;
        }

        if (validPaths.length === 0) {
            result.errors.push('没有有效电路路径');
            return result;
        }

        var totalR = 0;
        var activeCellSet = {};
        var activePaths = validPaths;

        for (var vp = 0; vp < validPaths.length; vp++) {
            var vpath = validPaths[vp];
            var pathR = this._calculatePathResistance(grid, vpath);
            if (vp === 0) totalR = pathR;
            else totalR = (totalR * pathR) / (totalR + pathR);

            for (var ci = 0; ci < vpath.length; ci++) {
                var key = vpath[ci].col + ',' + vpath[ci].row;
                activeCellSet[key] = true;
            }
        }

        var totalCurrent = result.voltage / Math.max(totalR, 0.01);

        if (totalCurrent > 10) {
            result.isOverloaded = true;
            result.errors.push('电流超载！元件可能烧毁');
            return result;
        }

        result.isValid = true;
        result.activePaths = activePaths;
        result.totalResistance = totalR;
        result.totalCurrent = totalCurrent;
        result.activeCells = [];
        for (var k in activeCellSet) {
            var parts = k.split(',');
            result.activeCells.push({ col: parseInt(parts[0]), row: parseInt(parts[1]) });
        }

        result.componentStates = this._evaluateComponents(grid, validPaths, totalCurrent);

        for (var ri = 0; ri < grid.rows; ri++) {
            for (var ci2 = 0; ci2 < grid.cols; ci2++) {
                var cell = grid.cells[ri][ci2];
                if (cell.component && cell.component.type === 'lightbulb') {
                    if (!result.componentStates[colKey(ci2, ri)]) {
                        result.isValid = false;
                        result.errors.push('有灯泡未点亮');
                        break;
                    }
                }
            }
            if (!result.isValid && result.errors.length > 0) break;
        }

        var bulbs = this._findComponents(grid, 'lightbulb');
        var motors = this._findComponents(grid, 'motor');
        var allPowered = true;
        for (var bi = 0; bi < bulbs.length; bi++) {
            var bkey = bulbs[bi].col + ',' + bulbs[bi].row;
            if (!result.componentStates[bkey] || !result.componentStates[bkey].powered) {
                allPowered = false;
            }
        }
        for (var mi = 0; mi < motors.length; mi++) {
            var mkey = motors[mi].col + ',' + motors[mi].row;
            if (!result.componentStates[mkey] || !result.componentStates[mkey].powered) {
                allPowered = false;
            }
        }
        result.isValid = allPowered && validPaths.length > 0;

        return result;
    },

    _findComponents: function (grid, type) {
        var found = [];
        for (var r = 0; r < grid.rows; r++) {
            for (var c = 0; c < grid.cols; c++) {
                var comp = grid.cells[r][c].component;
                if (comp && comp.type === type) {
                    found.push(comp);
                }
            }
        }
        return found;
    },

    _findCircuitPaths: function (grid, battery) {
        var startCol = battery.col;
        var startRow = battery.row;
        var ports = battery.getActivePorts();
        var results = [];

        for (var pi = 0; pi < ports.length; pi++) {
            if (battery.isPositivePort(ports[pi])) {
                var neighbors = grid.getNeighbors(startCol, startRow);
                for (var ni = 0; ni < neighbors.length; ni++) {
                    var n = neighbors[ni];
                    if (n.fromPort === ports[pi]) {
                        if (grid.hasConnection(startCol, startRow, n.fromPort, n.col, n.row, n.toPort)) {
                            var paths = this._dfs(grid, n.col, n.row, n.toPort, startCol, startRow, {}, []);
                            results = results.concat(paths);
                        }
                    }
                }
            }
        }
        return results;
    },

    _dfs: function (grid, col, row, entryPort, targetCol, targetRow, visited, currentPath) {
        var key = col + ',' + row;
        if (visited[key]) return [];
        visited[key] = true;

        var newVisited = {};
        for (var k in visited) newVisited[k] = true;

        var step = { col: col, row: row, entryPort: entryPort };
        var path = currentPath.concat([step]);

        var cell = grid.cells[row][col];
        if (cell.component && cell.component.type === 'battery' && col === targetCol && row === targetRow) {
            if (cell.component.isNegativePort(entryPort)) {
                return [path];
            }
            delete visited[key];
            return [];
        }

        var activePorts = grid.getActivePorts(col, row);
        var exitPorts = [];
        for (var ap = 0; ap < activePorts.length; ap++) {
            if (activePorts[ap] !== entryPort) {
                if (cell.component) {
                    if (cell.component.canFlow(entryPort, activePorts[ap])) {
                        exitPorts.push(activePorts[ap]);
                    }
                } else {
                    exitPorts.push(activePorts[ap]);
                }
            }
        }

        var results = [];
        var neighbors = grid.getNeighbors(col, row);
        for (var ei = 0; ei < exitPorts.length; ei++) {
            for (var ni = 0; ni < neighbors.length; ni++) {
                var n = neighbors[ni];
                if (n.fromPort === exitPorts[ei]) {
                    if (grid.hasConnection(col, row, n.fromPort, n.col, n.row, n.toPort)) {
                        var subPaths = this._dfs(grid, n.col, n.row, n.toPort, targetCol, targetRow, newVisited, path);
                        results = results.concat(subPaths);
                    }
                }
            }
        }

        delete visited[key];
        return results;
    },

    _validatePath: function (grid, path) {
        var result = { isValid: true, isShortCircuit: false, isOverloaded: false };

        var hasLoad = false;
        for (var i = 0; i < path.length; i++) {
            var cell = grid.cells[path[i].row][path[i].col];
            if (cell.component) {
                var type = cell.component.type;
                if (type === 'resistor' || type === 'lightbulb' || type === 'motor') {
                    hasLoad = true;
                }
                if (type === 'diode') {
                    if (!cell.component.canFlow(path[i].entryPort, this._getExitPort(cell.component, path[i].entryPort))) {
                        result.isValid = false;
                        return result;
                    }
                }
                if (type === 'switch') {
                    if (!cell.component.isOn) {
                        result.isValid = false;
                        return result;
                    }
                }
            }
        }

        if (!hasLoad) {
            result.isShortCircuit = true;
            result.isValid = false;
        }

        return result;
    },

    _getExitPort: function (component, entryPort) {
        var ports = component.getActivePorts();
        for (var i = 0; i < ports.length; i++) {
            if (ports[i] !== entryPort) return ports[i];
        }
        return -1;
    },

    _calculatePathResistance: function (grid, path) {
        var totalR = 0;
        for (var i = 0; i < path.length; i++) {
            var cell = grid.cells[path[i].row][path[i].col];
            if (cell.component) {
                totalR += cell.component.getResistance();
            }
        }
        return Math.max(totalR, 0.1);
    },

    _evaluateComponents: function (grid, validPaths, totalCurrent) {
        var states = {};
        var minCurrent = CircuitGame.Constants.MIN_CURRENT_FOR_BULB;

        for (var r = 0; r < grid.rows; r++) {
            for (var c = 0; c < grid.cols; c++) {
                var cell = grid.cells[r][c];
                if (cell.component) {
                    var key = c + ',' + r;
                    var powered = false;
                    for (var p = 0; p < validPaths.length; p++) {
                        for (var s = 0; s < validPaths[p].length; s++) {
                            if (validPaths[p][s].col === c && validPaths[p][s].row === r) {
                                powered = true;
                                break;
                            }
                        }
                        if (powered) break;
                    }
                    states[key] = {
                        powered: powered,
                        current: powered ? totalCurrent : 0,
                        functioning: powered && totalCurrent >= minCurrent,
                        type: cell.component.type
                    };
                }
            }
        }
        return states;
    },

    checkWinCondition: function (grid, levelObjectives) {
        var simResult = this.simulate(grid);
        if (!simResult.isValid) return { won: false, reason: simResult.errors.join('; ') };

        for (var i = 0; i < levelObjectives.length; i++) {
            var obj = levelObjectives[i];
            if (obj.type === 'lightAllBulbs') {
                var bulbs = this._findComponents(grid, 'lightbulb');
                for (var b = 0; b < bulbs.length; b++) {
                    var bkey = bulbs[b].col + ',' + bulbs[b].row;
                    if (!simResult.componentStates[bkey] || !simResult.componentStates[bkey].functioning) {
                        return { won: false, reason: '有灯泡未点亮' };
                    }
                }
            } else if (obj.type === 'powerAllMotors') {
                var motors = this._findComponents(grid, 'motor');
                for (var m = 0; m < motors.length; m++) {
                    var mkey = motors[m].col + ',' + motors[m].row;
                    if (!simResult.componentStates[mkey] || !simResult.componentStates[mkey].functioning) {
                        return { won: false, reason: '有电机未启动' };
                    }
                }
            }
        }
        return { won: true, simResult: simResult };
    }
};

function colKey(c, r) { return c + ',' + r; }
