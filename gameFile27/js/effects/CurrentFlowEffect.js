window.CircuitGame = window.CircuitGame || {};

CircuitGame.CurrentFlowEffect = function (scene) {
    this.scene = scene;
    this.particles = [];
    this.active = false;
    this.timer = 0;
};

CircuitGame.CurrentFlowEffect.prototype.start = function (simResult, grid) {
    this.stop();
    this.active = true;
    this.particles = [];

    if (!simResult || !simResult.activePaths) return;

    var paths = simResult.activePaths;
    this.grid = grid;

    for (var pi = 0; pi < paths.length; pi++) {
        var path = paths[pi];
        var points = [];
        for (var si = 0; si < path.length; si++) {
            var center = grid.getCellCenter(path[si].col, path[si].row);
            points.push({ x: center.x, y: center.y, col: path[si].col, row: path[si].row });
        }
        this._createFlowParticles(points, simResult.totalCurrent);
    }
};

CircuitGame.CurrentFlowEffect.prototype._createFlowParticles = function (points, current) {
    var speed = CircuitGame.Constants.ANIMATION.CURRENT_SPEED;
    var particleCount = Math.min(8, Math.max(3, Math.floor(current * 2)));

    for (var p = 0; p < particleCount; p++) {
        var startIdx = Math.floor(Math.random() * points.length);
        var particle = this.scene.add.graphics();
        var pt = points[startIdx];
        particle.x = pt.x;
        particle.y = pt.y;
        particle.fillStyle(0x00d4ff, 0.9);
        particle.fillCircle(0, 0, 4);
        particle.setDepth(10);

        this.particles.push({
            graphic: particle,
            pathIdx: startIdx,
            pathPoints: points,
            t: Math.random(),
            speed: speed * (0.7 + Math.random() * 0.6),
            size: 2 + Math.random() * 3
        });
    }
};

CircuitGame.CurrentFlowEffect.prototype.update = function (delta) {
    if (!this.active) return;
    this.timer += delta;

    for (var i = this.particles.length - 1; i >= 0; i--) {
        var p = this.particles[i];
        if (!p || !p.graphic || !p.graphic.active) {
            this.particles.splice(i, 1);
            continue;
        }

        p.t += (delta / 1000) * (p.speed / 60);

        var idx = Math.floor(p.t) % p.pathPoints.length;
        var frac = p.t - Math.floor(p.t);

        if (idx >= p.pathPoints.length - 1) {
            p.t = 0;
            idx = 0;
        }

        var cur = p.pathPoints[idx];
        var next = p.pathPoints[Math.min(idx + 1, p.pathPoints.length - 1)];
        if (cur && next) {
            var nx = cur.x + (next.x - cur.x) * frac;
            var ny = cur.y + (next.y - cur.y) * frac;
            p.graphic.x = nx;
            p.graphic.y = ny;

            var scale = 0.5 + 0.5 * Math.sin(this.timer / 200 + i);
            p.graphic.clear();
            p.graphic.fillStyle(0x00d4ff, 0.7 + 0.3 * Math.sin(this.timer / 150));
            p.graphic.fillCircle(0, 0, p.size * (0.8 + 0.4 * Math.sin(this.timer / 200)));
        }
    }
};

CircuitGame.CurrentFlowEffect.prototype.stop = function () {
    this.active = false;
    for (var i = 0; i < this.particles.length; i++) {
        if (this.particles[i] && this.particles[i].graphic) {
            this.particles[i].graphic.destroy();
        }
    }
    this.particles = [];
};
