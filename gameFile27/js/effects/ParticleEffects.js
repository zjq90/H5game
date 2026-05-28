window.CircuitGame = window.CircuitGame || {};

CircuitGame.ParticleEffects = {
    scene: null,

    init: function (scene) {
        this.scene = scene;
    },

    createSparks: function (x, y, count) {
        if (!this.scene) return;
        count = count || 8;

        var sparks = [];
        for (var i = 0; i < count; i++) {
            var angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            var speed = 50 + Math.random() * 100;
            var g = this.scene.add.graphics();
            g.x = x;
            g.y = y;
            g.fillStyle(0xffaa00, 1);
            g.fillCircle(0, 0, 3 + Math.random() * 2);
            g.setDepth(50);

            sparks.push({
                graphic: g,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 600 + Math.random() * 400,
                maxLife: 600
            });
        }

        this._animateSparks(sparks);
        CircuitGame.AudioManager.playShortCircuit();
    },

    _animateSparks: function (sparks) {
        if (!this.scene) return;

        var startTime = Date.now();
        var scene = this.scene;

        function updateSparks() {
            var elapsed = Date.now() - startTime;
            var allDead = true;

            for (var i = 0; i < sparks.length; i++) {
                var s = sparks[i];
                if (!s.graphic || !s.graphic.active) continue;

                if (elapsed < s.life) {
                    allDead = false;
                    var t = elapsed / s.life;
                    s.graphic.x += s.vx * (1 / 60);
                    s.graphic.y += s.vy * (1 / 60);
                    s.vy += 150 * (1 / 60);
                    s.graphic.alpha = 1 - t;

                    var scale = 1 - t * 0.5;
                    s.graphic.clear();
                    s.graphic.fillStyle(t < 0.3 ? 0xffff66 : (t < 0.6 ? 0xffaa00 : 0xff4400), 1 - t);
                    s.graphic.fillCircle(0, 0, (3 + Math.random() * 2) * scale);
                } else if (s.graphic) {
                    s.graphic.destroy();
                    s.graphic = null;
                }
            }

            if (!allDead && scene && scene.time) {
                scene.time.delayedCall(16, updateSparks);
            }
        }

        updateSparks();
    },

    createSmoke: function (x, y, count) {
        if (!this.scene) return;
        count = count || 5;

        for (var i = 0; i < count; i++) {
            var delay = i * 150;
            (function (idx) {
                setTimeout(function () {
                    if (!CircuitGame.ParticleEffects.scene) return;
                    var g = CircuitGame.ParticleEffects.scene.add.graphics();
                    g.x = x + (Math.random() - 0.5) * 20;
                    g.y = y;
                    g.fillStyle(0x555555, 0.5);
                    g.fillCircle(0, 0, 8);
                    g.setDepth(45);

                    var startTime = Date.now();
                    var duration = 1000 + Math.random() * 500;
                    var vx = (Math.random() - 0.5) * 20;
                    var vy = -30 - Math.random() * 20;
                    var startSize = 8 + Math.random() * 6;

                    function updateSmoke() {
                        var elapsed = Date.now() - startTime;
                        if (elapsed < duration && g && g.active) {
                            var t = elapsed / duration;
                            g.x += vx * (1 / 60);
                            g.y += vy * (1 / 60);
                            g.alpha = 0.5 * (1 - t);
                            var size = startSize * (1 + t * 1.5);
                            g.clear();
                            g.fillStyle(0x666666, 0.5 * (1 - t));
                            g.fillCircle(0, 0, size);
                            if (CircuitGame.ParticleEffects.scene) {
                                CircuitGame.ParticleEffects.scene.time.delayedCall(16, updateSmoke);
                            }
                        } else if (g) {
                            g.destroy();
                        }
                    }
                    updateSmoke();
                }, delay);
            })(i);
        }
        CircuitGame.AudioManager.playOverload();
    },

    createGlow: function (x, y, color, size) {
        if (!this.scene) return null;
        color = color || 0xffff00;
        size = size || 40;

        var g = this.scene.add.graphics();
        g.x = x;
        g.y = y;
        g.setDepth(5);

        function updateGlow() {
            if (!g || !g.active) return;
            var t = Date.now() / 500;
            var scale = 1 + 0.1 * Math.sin(t);
            var alpha = 0.4 + 0.2 * Math.sin(t * 1.5);
            g.clear();
            g.fillStyle(color, alpha * 0.3);
            g.fillCircle(0, 0, size * scale * 1.5);
            g.fillStyle(color, alpha);
            g.fillCircle(0, 0, size * scale * 0.8);
            if (CircuitGame.ParticleEffects.scene) {
                CircuitGame.ParticleEffects.scene.time.delayedCall(30, updateGlow);
            }
        }
        updateGlow();

        return g;
    },

    createSuccessBurst: function (x, y) {
        if (!this.scene) return;

        var colors = [0x44ff88, 0x00d4ff, 0xffdd44, 0xff8833];
        for (var ring = 0; ring < 3; ring++) {
            (function (rIdx) {
                var delay = rIdx * 100;
                setTimeout(function () {
                    if (!CircuitGame.ParticleEffects.scene) return;
                    for (var i = 0; i < 12; i++) {
                        var angle = (Math.PI * 2 * i) / 12;
                        var g = CircuitGame.ParticleEffects.scene.add.graphics();
                        g.x = x;
                        g.y = y;
                        g.fillStyle(colors[i % colors.length], 1);
                        g.fillCircle(0, 0, 4);
                        g.setDepth(60);

                        var startTime = Date.now();
                        var duration = 500;
                        var dist = 40 + rIdx * 25;

                        function updateBurst() {
                            var elapsed = Date.now() - startTime;
                            if (elapsed < duration && g && g.active) {
                                var t = elapsed / duration;
                                var px = x + Math.cos(angle) * dist * t;
                                var py = y + Math.sin(angle) * dist * t;
                                g.x = px;
                                g.y = py;
                                g.alpha = 1 - t;
                                if (CircuitGame.ParticleEffects.scene) {
                                    CircuitGame.ParticleEffects.scene.time.delayedCall(16, updateBurst);
                                }
                            } else if (g) {
                                g.destroy();
                            }
                        }
                        updateBurst();
                    }
                }, delay);
            })(ring);
        }

        this.createGlow(x, y, 0x44ff88, 50);
        CircuitGame.AudioManager.playSuccess();
    },

    createComponentActivation: function (x, y, type) {
        if (!this.scene) return;

        var color = type === 'lightbulb' ? 0xffdd44 : 0x00d4ff;
        var g = this.scene.add.graphics();
        g.x = x;
        g.y = y;
        g.setDepth(8);

        var startTime = Date.now();
        var duration = 400;

        function updateActivation() {
            var elapsed = Date.now() - startTime;
            if (elapsed < duration && g && g.active) {
                var t = elapsed / duration;
                g.clear();
                g.lineStyle(3, color, 1 - t);
                g.strokeCircle(0, 0, 20 + t * 30);
                if (CircuitGame.ParticleEffects.scene) {
                    CircuitGame.ParticleEffects.scene.time.delayedCall(16, updateActivation);
                }
            } else if (g) {
                g.destroy();
            }
        }
        updateActivation();
    },

    createWirePlacement: function (x, y) {
        if (!this.scene) return;
        var g = this.scene.add.graphics();
        g.x = x;
        g.y = y;
        g.setDepth(20);

        var startTime = Date.now();
        var duration = 300;

        function updatePlacement() {
            var elapsed = Date.now() - startTime;
            if (elapsed < duration && g && g.active) {
                var t = elapsed / duration;
                g.clear();
                g.lineStyle(2, 0x00d4ff, 1 - t);
                g.strokeCircle(0, 0, 10 + t * 20);
                if (CircuitGame.ParticleEffects.scene) {
                    CircuitGame.ParticleEffects.scene.time.delayedCall(16, updatePlacement);
                }
            } else if (g) {
                g.destroy();
            }
        }
        updatePlacement();
    }
};
