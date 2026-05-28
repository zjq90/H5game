window.CircuitGame = window.CircuitGame || {};

CircuitGame.RightPanel = function (scene) {
    this.scene = scene;
    this.container = null;
    this.objectivesText = null;
    this.starsContainers = [];
    this.scoreText = null;
    this.infoText = null;
};

CircuitGame.RightPanel.prototype.create = function () {
    var width = 260;
    var height = 520;
    var x = CircuitGame.Constants.GAME_WIDTH - width - 20;
    var y = 80;
    var COLORS = CircuitGame.Constants.COLORS;

    this.container = this.scene.add.container(x, y);
    this.container.setDepth(100);

    var bg = this.scene.add.graphics();
    bg.fillStyle(COLORS.PANEL_BG, 0.95);
    bg.fillRoundedRect(0, 0, width, height, 12);
    bg.lineStyle(2, COLORS.PANEL_BORDER, 1);
    bg.strokeRoundedRect(0, 0, width, height, 12);
    this.container.add(bg);

    var title = this.scene.add.text(width / 2, 20, '关卡目标', {
        fontSize: '20px',
        fill: '#eeeeff',
        fontWeight: 'bold'
    }).setOrigin(0.5);
    this.container.add(title);

    var divider = this.scene.add.graphics();
    divider.lineStyle(1, COLORS.PANEL_BORDER, 1);
    divider.moveTo(20, 50);
    divider.lineTo(width - 20, 50);
    this.container.add(divider);

    this.objectivesText = this.scene.add.text(30, 70, '', {
        fontSize: '15px',
        fill: '#8899bb',
        wordWrap: { width: width - 60 }
    });
    this.container.add(this.objectivesText);

    var starsTitle = this.scene.add.text(width / 2, 160, '评价星级', {
        fontSize: '18px',
        fill: '#eeeeff',
        fontWeight: 'bold'
    }).setOrigin(0.5);
    this.container.add(starsTitle);

    this._createStarsDisplay(width / 2, 200);

    var thresholdsTitle = this.scene.add.text(30, 260, '星级标准:', {
        fontSize: '14px',
        fill: '#8899bb'
    });
    this.container.add(thresholdsTitle);

    this.thresholdsText = this.scene.add.text(30, 285, '', {
        fontSize: '13px',
        fill: '#8899bb',
        lineSpacing: 5
    });
    this.container.add(this.thresholdsText);

    var infoTitle = this.scene.add.text(30, 360, '电路信息', {
        fontSize: '16px',
        fill: '#eeeeff',
        fontWeight: 'bold'
    });
    this.container.add(infoTitle);

    this.infoText = this.scene.add.text(30, 390, '', {
        fontSize: '13px',
        fill: '#8899bb',
        lineSpacing: 8
    });
    this.container.add(this.infoText);

    return this.container;
};

CircuitGame.RightPanel.prototype._createStarsDisplay = function (centerX, y) {
    for (var i = 0; i < 3; i++) {
        var starX = centerX - 50 + i * 50;
        var star = this.scene.add.container(starX, y);

        var bg = this.scene.add.graphics();
        this._drawStar(bg, 0, 0, 20, CircuitGame.Constants.COLORS.STAR_EMPTY, 0.5);
        star.add(bg);

        var glow = this.scene.add.graphics();
        glow.alpha = 0;
        this._drawStar(glow, 0, 0, 22, CircuitGame.Constants.COLORS.STAR_GOLD, 0.3);
        star.add(glow);

        this.starsContainers.push({ star: star, bg: bg, glow: glow });
        this.container.add(star);
    }
};

CircuitGame.RightPanel.prototype._drawStar = function (g, cx, cy, r, color, alpha) {
    g.fillStyle(color, alpha);
    g.beginPath();
    for (var i = 0; i < 5; i++) {
        var angle = -Math.PI / 2 + i * (Math.PI * 2 / 5);
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);

        var innerAngle = angle + Math.PI / 5;
        var ix = cx + Math.cos(innerAngle) * (r * 0.4);
        var iy = cy + Math.sin(innerAngle) * (r * 0.4);
        g.lineTo(ix, iy);
    }
    g.closePath();
    g.fill();
};

CircuitGame.RightPanel.prototype.setLevelInfo = function (level) {
    if (!level) return;

    var objectives = '';
    for (var i = 0; i < level.objectives.length; i++) {
        var obj = level.objectives[i];
        if (obj.type === 'lightAllBulbs') {
            objectives += '★ 点亮所有灯泡 (' + obj.count + '个)\n';
        } else if (obj.type === 'powerAllMotors') {
            objectives += '★ 启动所有电机 (' + obj.count + '个)\n';
        }
    }
    if (level.stepLimit && level.stepLimit > 0) {
        objectives += '★ 步数限制: ' + level.stepLimit + ' 步\n';
    }
    if (level.timeLimit && level.timeLimit > 0) {
        objectives += '★ 时间限制: ' + level.timeLimit + ' 秒\n';
    }
    if (objectives === '') objectives = '完成电路连接';
    this.objectivesText.setText(objectives);

    var s = level.starThresholds;
    this.thresholdsText.setText(
        '★  ' + s[0] + ' 步以内\n' +
        '★★  ' + s[1] + ' 步以内\n' +
        '★★★  ' + s[2] + ' 步以内'
    );
};

CircuitGame.RightPanel.prototype.updateStars = function (stars) {
    for (var i = 0; i < 3; i++) {
        var sc = this.starsContainers[i];
        sc.bg.clear();
        if (i < stars) {
            this._drawStar(sc.bg, 0, 0, 20, CircuitGame.Constants.COLORS.STAR_GOLD, 1);
            if (sc.glow) {
                sc.glow.alpha = 1;
            }
            if (i === stars - 1) {
                this._animateStar(sc);
            }
        } else {
            this._drawStar(sc.bg, 0, 0, 20, CircuitGame.Constants.COLORS.STAR_EMPTY, 0.5);
            if (sc.glow) {
                sc.glow.alpha = 0;
            }
        }
    }
};

CircuitGame.RightPanel.prototype._animateStar = function (starContainer) {
    var star = starContainer.star;
    var scene = this.scene;
    var startTime = Date.now();
    var duration = 800;

    function anim() {
        var elapsed = Date.now() - startTime;
        if (elapsed < duration && star && star.active) {
            var t = elapsed / duration;
            var scale = 1 + 0.3 * Math.sin(t * Math.PI);
            star.setScale(scale);
            if (scene) {
                scene.time.delayedCall(16, anim);
            }
        } else if (star) {
            star.setScale(1);
        }
    }
    anim();
};

CircuitGame.RightPanel.prototype.updateCircuitInfo = function (simResult) {
    if (!simResult) {
        this.infoText.setText('等待连接...');
        return;
    }

    var info = '';
    if (simResult.isValid) {
        info += '状态: 正常 ✓\n';
        info += '电流: ' + simResult.totalCurrent.toFixed(2) + ' A\n';
        info += '电阻: ' + simResult.totalResistance.toFixed(2) + ' Ω\n';
        info += '电压: ' + simResult.voltage.toFixed(1) + ' V\n';
        info += '有效路径: ' + simResult.activePaths.length;
    } else {
        info += '状态: 未就绪\n';
        if (simResult.errors && simResult.errors.length > 0) {
            for (var i = 0; i < Math.min(2, simResult.errors.length); i++) {
                info += '原因: ' + simResult.errors[i] + '\n';
            }
        }
        if (simResult.isShortCircuit) {
            info = '⚠ 短路！\n' + info;
        }
    }
    this.infoText.setText(info);
};

CircuitGame.RightPanel.prototype.showHint = function (hint) {
    if (!hint) return;

    var hintText = '';
    if (hint.type === 'highlight') {
        hintText = '提示: 注意 (' + hint.col + ',' + hint.row + ') 位置的连接点';
    } else if (hint.type === 'click') {
        hintText = '提示: ' + hint.action;
    } else {
        hintText = '提示: 请检查电路连接';
    }

    var hintBg = this.scene.add.graphics();
    hintBg.fillStyle(0xffdd44, 0.2);
    hintBg.fillRoundedRect(0, 430, 260, 60, 8);
    hintBg.lineStyle(2, 0xffdd44, 1);
    hintBg.strokeRoundedRect(0, 430, 260, 60, 8);
    this.container.add(hintBg);

    var hintDisplay = this.scene.add.text(130, 460, hintText, {
        fontSize: '13px',
        fill: '#ffdd44',
        align: 'center',
        wordWrap: { width: 240 }
    }).setOrigin(0.5);
    this.container.add(hintDisplay);

    var self = this;
    setTimeout(function () {
        if (hintBg) hintBg.destroy();
        if (hintDisplay) hintDisplay.destroy();
    }, 4000);
};

CircuitGame.RightPanel.prototype.destroy = function () {
    if (this.container) this.container.destroy();
};
