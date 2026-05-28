window.CircuitGame = window.CircuitGame || {};

CircuitGame.Components = {
    createBattery: function (col, row, orientation) {
        return new CircuitGame.Battery(col, row, orientation);
    },
    createLightbulb: function (col, row) {
        return new CircuitGame.Lightbulb(col, row);
    },
    createResistor: function (col, row, resistance) {
        return new CircuitGame.Resistor(col, row, resistance);
    },
    createSwitch: function (col, row) {
        return new CircuitGame.Switch(col, row);
    },
    createDiode: function (col, row, orientation) {
        return new CircuitGame.Diode(col, row, orientation);
    },
    createMotor: function (col, row) {
        return new CircuitGame.Motor(col, row);
    },
    createBridge: function (col, row) {
        return new CircuitGame.Bridge(col, row);
    },
    createRotatingResistor: function (col, row) {
        return new CircuitGame.RotatingResistor(col, row);
    },
    createMagneticShield: function (col, row) {
        return new CircuitGame.MagneticShield(col, row);
    },
    createCoolingSystem: function (col, row) {
        return new CircuitGame.CoolingSystem(col, row);
    }
};

CircuitGame.BaseComponent = function (type, col, row) {
    this.type = type;
    this.col = col;
    this.row = row;
    this.activePorts = [];
    this.resistance = 0;
};

CircuitGame.BaseComponent.prototype.getActivePorts = function () {
    return this.activePorts.slice();
};

CircuitGame.BaseComponent.prototype.canFlow = function (fromPort, toPort) {
    var fromIdx = this.activePorts.indexOf(fromPort);
    var toIdx = this.activePorts.indexOf(toPort);
    return fromIdx !== -1 && toIdx !== -1;
};

CircuitGame.BaseComponent.prototype.getResistance = function () {
    return this.resistance;
};

CircuitGame.BaseComponent.prototype.serialize = function () {
    return {
        type: this.type,
        col: this.col,
        row: this.row,
        activePorts: this.activePorts
    };
};

CircuitGame.Battery = function (col, row, orientation) {
    CircuitGame.BaseComponent.call(this, 'battery', col, row);
    this.orientation = orientation || 'vertical';
    this.voltage = CircuitGame.Constants.BATTERY_VOLTAGE;
    this.resistance = 0.1;
    if (this.orientation === 'vertical') {
        this.activePorts = [0, 2];
        this.positivePort = 0;
        this.negativePort = 2;
    } else {
        this.activePorts = [1, 3];
        this.positivePort = 3;
        this.negativePort = 1;
    }
};
CircuitGame.Battery.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Battery.prototype.constructor = CircuitGame.Battery;

CircuitGame.Battery.prototype.isPositivePort = function (port) {
    return port === this.positivePort;
};
CircuitGame.Battery.prototype.isNegativePort = function (port) {
    return port === this.negativePort;
};
CircuitGame.Battery.prototype.canFlow = function () { return true; };
CircuitGame.Battery.prototype.serialize = function () {
    var s = CircuitGame.BaseComponent.prototype.serialize.call(this);
    s.orientation = this.orientation;
    s.voltage = this.voltage;
    return s;
};

CircuitGame.Lightbulb = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'lightbulb', col, row);
    this.activePorts = [0, 2];
    this.resistance = 3;
    this.powered = false;
    this.intensity = 0;
};
CircuitGame.Lightbulb.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Lightbulb.prototype.constructor = CircuitGame.Lightbulb;

CircuitGame.Resistor = function (col, row, resistance) {
    CircuitGame.BaseComponent.call(this, 'resistor', col, row);
    this.activePorts = [1, 3];
    this.baseResistance = resistance || 2;
    this.resistance = this.baseResistance;
    this.temperature = 25;
};
CircuitGame.Resistor.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Resistor.prototype.constructor = CircuitGame.Resistor;

CircuitGame.Resistor.prototype.setTemperature = function (temp) {
    this.temperature = temp;
    this.resistance = this.baseResistance * (1 + (temp - 25) * 0.0039);
};
CircuitGame.Resistor.prototype.serialize = function () {
    var s = CircuitGame.BaseComponent.prototype.serialize.call(this);
    s.baseResistance = this.baseResistance;
    return s;
};

CircuitGame.Switch = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'switch', col, row);
    this.activePorts = [1, 3];
    this.isOn = false;
    this.resistance = 0.1;
};
CircuitGame.Switch.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Switch.prototype.constructor = CircuitGame.Switch;

CircuitGame.Switch.prototype.toggle = function () {
    this.isOn = !this.isOn;
    return this.isOn;
};
CircuitGame.Switch.prototype.canFlow = function (fromPort, toPort) {
    if (!this.isOn) return false;
    return CircuitGame.BaseComponent.prototype.canFlow.call(this, fromPort, toPort);
};
CircuitGame.Switch.prototype.serialize = function () {
    var s = CircuitGame.BaseComponent.prototype.serialize.call(this);
    s.isOn = this.isOn;
    return s;
};

CircuitGame.Diode = function (col, row, orientation) {
    CircuitGame.BaseComponent.call(this, 'diode', col, row);
    this.orientation = orientation || 'right';
    this.resistance = 0.2;
    if (this.orientation === 'right') {
        this.activePorts = [1, 3];
        this.forwardPort = 3;
        this.backwardPort = 1;
    } else if (this.orientation === 'left') {
        this.activePorts = [1, 3];
        this.forwardPort = 1;
        this.backwardPort = 3;
    } else if (this.orientation === 'up') {
        this.activePorts = [0, 2];
        this.forwardPort = 2;
        this.backwardPort = 0;
    } else {
        this.activePorts = [0, 2];
        this.forwardPort = 0;
        this.backwardPort = 2;
    }
};
CircuitGame.Diode.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Diode.prototype.constructor = CircuitGame.Diode;

CircuitGame.Diode.prototype.canFlow = function (fromPort, toPort) {
    return fromPort === this.forwardPort && toPort === this.backwardPort;
};
CircuitGame.Diode.prototype.serialize = function () {
    var s = CircuitGame.BaseComponent.prototype.serialize.call(this);
    s.orientation = this.orientation;
    return s;
};

CircuitGame.Motor = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'motor', col, row);
    this.activePorts = [0, 2];
    this.resistance = 2.5;
    this.running = false;
    this.speed = 0;
};
CircuitGame.Motor.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Motor.prototype.constructor = CircuitGame.Motor;

CircuitGame.Bridge = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'bridge', col, row);
    this.activePorts = [0, 1, 2, 3];
    this.resistance = 0.05;
    this.verticalActive = true;
    this.horizontalActive = true;
};
CircuitGame.Bridge.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.Bridge.prototype.constructor = CircuitGame.Bridge;

CircuitGame.Bridge.prototype.canFlow = function (fromPort, toPort) {
    var isVertical = (fromPort === 0 || fromPort === 2) && (toPort === 0 || toPort === 2);
    var isHorizontal = (fromPort === 1 || fromPort === 3) && (toPort === 1 || toPort === 3);
    return isVertical || isHorizontal;
};

CircuitGame.RotatingResistor = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'rotating_resistor', col, row);
    this.rotation = 0;
    this.resistances = [1, 3, 5, 10];
    this.resistance = this.resistances[0];
    this.activePorts = [1, 3];
};
CircuitGame.RotatingResistor.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.RotatingResistor.prototype.constructor = CircuitGame.RotatingResistor;

CircuitGame.RotatingResistor.prototype.rotate = function () {
    this.rotation = (this.rotation + 1) % 4;
    this.resistance = this.resistances[this.rotation];
    return this.resistance;
};
CircuitGame.RotatingResistor.prototype.serialize = function () {
    var s = CircuitGame.BaseComponent.prototype.serialize.call(this);
    s.rotation = this.rotation;
    return s;
};

CircuitGame.MagneticShield = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'magnetic_shield', col, row);
    this.activePorts = [0, 2];
    this.resistance = 0.5;
    this.shieldRadius = 2;
};
CircuitGame.MagneticShield.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.MagneticShield.prototype.constructor = CircuitGame.MagneticShield;

CircuitGame.MagneticShield.prototype.isProtected = function (col, row) {
    var dx = Math.abs(col - this.col);
    var dy = Math.abs(row - this.row);
    return Math.max(dx, dy) <= this.shieldRadius;
};

CircuitGame.CoolingSystem = function (col, row) {
    CircuitGame.BaseComponent.call(this, 'cooling_system', col, row);
    this.activePorts = [0, 2];
    this.resistance = 1;
    this.coolingRadius = 2;
    this.temperatureDrop = 15;
};
CircuitGame.CoolingSystem.prototype = Object.create(CircuitGame.BaseComponent.prototype);
CircuitGame.CoolingSystem.prototype.constructor = CircuitGame.CoolingSystem;

CircuitGame.CoolingSystem.prototype.getCellTemperature = function (col, row, baseTemp) {
    var dx = Math.abs(col - this.col);
    var dy = Math.abs(row - this.row);
    var dist = Math.max(dx, dy);
    if (dist <= this.coolingRadius) {
        var factor = 1 - dist / this.coolingRadius;
        return Math.max(20, baseTemp - this.temperatureDrop * factor);
    }
    return baseTemp;
};

CircuitGame.deserializeComponent = function (data) {
    var comp;
    switch (data.type) {
        case 'battery':
            comp = CircuitGame.Components.createBattery(data.col, data.row, data.orientation);
            break;
        case 'lightbulb':
            comp = CircuitGame.Components.createLightbulb(data.col, data.row);
            break;
        case 'resistor':
            comp = CircuitGame.Components.createResistor(data.col, data.row, data.baseResistance);
            break;
        case 'switch':
            comp = CircuitGame.Components.createSwitch(data.col, data.row);
            if (data.isOn !== undefined) comp.isOn = data.isOn;
            break;
        case 'diode':
            comp = CircuitGame.Components.createDiode(data.col, data.row, data.orientation);
            break;
        case 'motor':
            comp = CircuitGame.Components.createMotor(data.col, data.row);
            break;
        case 'bridge':
            comp = CircuitGame.Components.createBridge(data.col, data.row);
            break;
        case 'rotating_resistor':
            comp = CircuitGame.Components.createRotatingResistor(data.col, data.row);
            if (data.rotation !== undefined) {
                comp.rotation = data.rotation;
                comp.resistance = comp.resistances[comp.rotation];
            }
            break;
        case 'magnetic_shield':
            comp = CircuitGame.Components.createMagneticShield(data.col, data.row);
            break;
        case 'cooling_system':
            comp = CircuitGame.Components.createCoolingSystem(data.col, data.row);
            break;
        default:
            comp = new CircuitGame.BaseComponent(data.type, data.col, data.row);
    }
    return comp;
};
