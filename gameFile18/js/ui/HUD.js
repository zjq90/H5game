class HUD {
    constructor(scene) {
        this.scene = scene;
        this.score = 0;
        this.targetScore = 0;
        this.timeRemaining = 60;
        this.lives = 3;
        this.level = 1;
        this.magnetActive = false;
        this.magnetTimer = 0;
        
        this.createHUD();
    }

    createHUD() {
        this.container = this.scene.add.container(0, 0);
        this.container.setScrollFactor(0);
        this.container.depth = 100;
        
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x000000, 0.7);
        bg.fillRect(0, 0, GameConfig.width, 70);
        this.container.add(bg);
        
        this.createScoreDisplay();
        this.createTimeDisplay();
        this.createLivesDisplay();
        this.createLevelDisplay();
        this.createPauseButton();
        this.createMagnetIndicator();
    }

    createScoreDisplay() {
        const scoreIcon = this.scene.add.text(20, 18, '💰', { fontSize: '28px' });
        this.container.add(scoreIcon);
        
        this.scoreText = this.scene.add.text(60, 20, '0', {
            fontFamily: 'Arial',
            fontSize: '24px',
            fontWeight: 'bold',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.container.add(this.scoreText);
        
        this.targetScoreText = this.scene.add.text(60, 42, '目标: 500', {
            fontFamily: 'Arial',
            fontSize: '14px',
            fill: '#AAAAAA',
            stroke: '#000000',
            strokeThickness: 1
        });
        this.container.add(this.targetScoreText);
    }

    createTimeDisplay() {
        const timeIcon = this.scene.add.text(GameConfig.width / 2 - 70, 18, '⏱️', { fontSize: '28px' });
        this.container.add(timeIcon);
        
        this.timeText = this.scene.add.text(GameConfig.width / 2 - 30, 20, '60', {
            fontFamily: 'Arial',
            fontSize: '28px',
            fontWeight: 'bold',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.container.add(this.timeText);
    }

    createLivesDisplay() {
        this.livesContainer = this.scene.add.container(GameConfig.width - 180, 25);
        this.container.add(this.livesContainer);
        this.updateLivesDisplay();
    }

    updateLivesDisplay() {
        this.livesContainer.list.forEach(child => child.destroy());
        
        for (let i = 0; i < 3; i++) {
            const heart = this.scene.add.text(i * 30, 0, i < this.lives ? '❤️' : '🖤', {
                fontSize: '24px'
            });
            this.livesContainer.add(heart);
        }
    }

    createLevelDisplay() {
        this.levelText = this.scene.add.text(GameConfig.width - 80, 25, '第 1 关', {
            fontFamily: 'Arial',
            fontSize: '18px',
            fontWeight: 'bold',
            fill: '#00FF00',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.container.add(this.levelText);
    }

    createPauseButton() {
        const pauseBtn = this.scene.add.text(GameConfig.width - 40, 22, '⏸️', {
            fontSize: '28px',
            backgroundColor: '#333333',
            padding: { x: 5, y: 5 }
        });
        pauseBtn.setInteractive({ useHandCursor: true });
        pauseBtn.on('pointerdown', () => {
            this.scene.pauseGame();
        });
        this.container.add(pauseBtn);
    }

    createMagnetIndicator() {
        this.magnetIndicator = this.scene.add.container(GameConfig.width / 2, 80);
        this.magnetIndicator.visible = false;
        
        const magnetBg = this.scene.add.graphics();
        magnetBg.fillStyle(0x0000FF, 0.8);
        magnetBg.fillRoundedRect(-60, -15, 120, 30, 10);
        this.magnetIndicator.add(magnetBg);
        
        const magnetText = this.scene.add.text(0, 0, '🧲 磁铁: 5s', {
            fontFamily: 'Arial',
            fontSize: '16px',
            fontWeight: 'bold',
            fill: '#FFFFFF'
        });
        magnetText.setOrigin(0.5);
        this.magnetIndicator.add(magnetText);
        
        this.magnetTimerText = magnetText;
        this.container.add(this.magnetIndicator);
    }

    updateScore(score) {
        this.score = score;
        this.scoreText.setText(Helpers.formatNumber(score));
        
        const progress = Math.min(score / this.targetScore, 1);
        const r = Math.floor(255 * (1 - progress));
        const g = Math.floor(215 * progress);
        const b = 0;
        this.scoreText.setFill(`rgb(${r}, ${g}, ${b})`);
    }

    updateTargetScore(target) {
        this.targetScore = target;
        this.targetScoreText.setText(`目标: ${Helpers.formatNumber(target)}`);
    }

    updateTime(time) {
        this.timeRemaining = time;
        this.timeText.setText(Math.ceil(time).toString());
        
        if (time <= 10) {
            this.timeText.setFill('#FF0000');
            this.timeText.setFontSize(32 + Math.sin(time * 5) * 4);
        } else {
            this.timeText.setFill('#FFFFFF');
            this.timeText.setFontSize(28);
        }
    }

    updateLives(lives) {
        this.lives = lives;
        this.updateLivesDisplay();
    }

    updateLevel(level) {
        this.level = level;
        this.levelText.setText(`第 ${level} 关`);
    }

    showMagnetTimer(remaining) {
        this.magnetIndicator.visible = true;
        this.magnetTimerText.setText(`🧲 磁铁: ${Math.ceil(remaining)}s`);
    }

    hideMagnetTimer() {
        this.magnetIndicator.visible = false;
    }

    showGuide() {
        this.guideText = this.scene.add.text(
            GameConfig.width / 2,
            GameConfig.height - 50,
            '按 空格键 或 点击 发射抓钩！',
            {
                fontFamily: 'Arial',
                fontSize: '20px',
                fill: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 3,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                padding: { x: 20, y: 10 }
            }
        );
        this.guideText.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: this.guideText,
            alpha: 0.7,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    hideGuide() {
        if (this.guideText) {
            this.guideText.destroy();
            this.guideText = null;
        }
    }

    destroy() {
        this.container.destroy();
    }
}