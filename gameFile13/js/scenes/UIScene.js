class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create() {
        this.createScoreboard();
        this.createStaminaBars();
        this.createPowerMeter();
        this.createControlsHint();
        this.createServeHint();
        
        this.tryGetGameScene();
    }

    tryGetGameScene() {
        try {
            this.gameScene = this.scene.get('GameScene');
        } catch(e) {
            this.time.delayedCall(200, () => this.tryGetGameScene());
        }
    }

    createScoreboard() {
        const scoreboard = this.add.container(GameConfig.width / 2, 60);
        
        const bg = this.add.rectangle(0, 0, 320, 90, 0x000000, 0.7);
        bg.setStrokeStyle(2, 0x00ff88);
        scoreboard.add(bg);

        this.player1ScoreText = this.add.text(-100, 0, '0', {
            fontSize: '36px',
            fill: '#00ff88',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        scoreboard.add(this.player1ScoreText);

        const separator = this.add.text(0, 0, ':', {
            fontSize: '28px',
            fill: '#888888'
        }).setOrigin(0.5);
        scoreboard.add(separator);

        this.player2ScoreText = this.add.text(100, 0, '0', {
            fontSize: '36px',
            fill: '#ff6644',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        scoreboard.add(this.player2ScoreText);

        this.player1GamesText = this.add.text(-100, 35, '0局', {
            fontSize: '16px',
            fill: '#aaaaaa'
        }).setOrigin(0.5);
        scoreboard.add(this.player1GamesText);

        this.player2GamesText = this.add.text(100, 35, '0局', {
            fontSize: '16px',
            fill: '#aaaaaa'
        }).setOrigin(0.5);
        scoreboard.add(this.player2GamesText);

        const p1Label = this.add.text(-100, -30, '玩家', {
            fontSize: '14px',
            fill: '#00ff88'
        }).setOrigin(0.5);
        scoreboard.add(p1Label);

        const p2Label = this.add.text(100, -30, 'AI对手', {
            fontSize: '14px',
            fill: '#ff6644'
        }).setOrigin(0.5);
        scoreboard.add(p2Label);

        this.scoreboard = scoreboard;
    }

    createStaminaBars() {
        this.staminaBars = this.add.container(0, GameConfig.height - 80);

        const p1BarBg = this.add.rectangle(120, 0, 200, 20, 0x000000, 0.7);
        p1BarBg.setStrokeStyle(2, 0x00ff88);
        this.staminaBars.add(p1BarBg);

        this.player1Stamina = this.add.rectangle(22, 0, 180, 16, 0x00ff88, 1);
        this.player1Stamina.setOrigin(0, 0.5);
        this.staminaBars.add(this.player1Stamina);

        const p1Label = this.add.text(120, -25, '体力', {
            fontSize: '12px',
            fill: '#00ff88'
        }).setOrigin(0.5);
        this.staminaBars.add(p1Label);

        const p2BarBg = this.add.rectangle(GameConfig.width - 120, 0, 200, 20, 0x000000, 0.7);
        p2BarBg.setStrokeStyle(2, 0xff6644);
        this.staminaBars.add(p2BarBg);

        this.player2Stamina = this.add.rectangle(GameConfig.width - 218, 0, 180, 16, 0xff6644, 1);
        this.player2Stamina.setOrigin(0, 0.5);
        this.staminaBars.add(this.player2Stamina);

        const p2Label = this.add.text(GameConfig.width - 120, -25, '体力', {
            fontSize: '12px',
            fill: '#ff6644'
        }).setOrigin(0.5);
        this.staminaBars.add(p2Label);
    }

    createPowerMeter() {
        this.powerMeter = this.add.container(GameConfig.width / 2, GameConfig.height - 130);

        const bg = this.add.rectangle(0, 0, 300, 25, 0x000000, 0.7);
        bg.setStrokeStyle(2, 0xff6600);
        this.powerMeter.add(bg);

        this.powerFill = this.add.rectangle(-148, 0, 0, 21, 0x00ff00, 1);
        this.powerFill.setOrigin(0, 0.5);
        this.powerMeter.add(this.powerFill);

        const label = this.add.text(0, 0, '蓄力', {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        this.powerMeter.add(label);

        this.powerMeter.setVisible(false);
    }

    createControlsHint() {
        const hint = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height - 20, 
            '方向键/WASD: 移动 | 空格: 击球 | Q: 上旋 | E: 下旋 | ESC: 暂停', 
            {
                fontSize: '13px',
                fill: '#666666'
            }
        ).setOrigin(0.5);
    }

    createServeHint() {
        this.serveHint = this.add.container(GameConfig.width / 2, 250);
        
        const bg = this.add.rectangle(0, 0, 250, 60, 0x000000, 0.8);
        bg.setStrokeStyle(2, 0x00ff88);
        this.serveHint.add(bg);
        
        const text = this.add.text(0, 0, '按 空格键 发球', {
            fontSize: '24px',
            fill: '#00ff88',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.serveHint.add(text);
        
        const subText = this.add.text(0, 25, '看准时机击球，获得完美判定！', {
            fontSize: '14px',
            fill: '#aaaaaa'
        }).setOrigin(0.5);
        this.serveHint.add(subText);
        
        this.serveHint.setVisible(false);
    }

    updateScore(scoreSystem) {
        this.player1ScoreText.setText(scoreSystem.getDisplayScore(1));
        this.player2ScoreText.setText(scoreSystem.getDisplayScore(2));
        this.player1GamesText.setText(`${scoreSystem.getGames(1)}局`);
        this.player2GamesText.setText(`${scoreSystem.getGames(2)}局`);
    }

    updateStamina(player, percentage) {
        const maxWidth = 180;
        const width = Math.max(0, (percentage / 100) * maxWidth);
        
        if (player === 1) {
            this.player1Stamina.width = width;
        } else {
            this.player2Stamina.width = width;
        }
    }

    updatePowerMeter(percentage) {
        const maxWidth = 296;
        const width = (percentage / 100) * maxWidth;
        this.powerFill.width = width;
        
        if (percentage < 33) {
            this.powerFill.fillColor = 0x00ff00;
        } else if (percentage < 66) {
            this.powerFill.fillColor = 0xffff00;
        } else {
            this.powerFill.fillColor = 0xff0000;
        }
    }

    showPowerMeter(show) {
        this.powerMeter.setVisible(show);
    }

    showServeHint(show) {
        this.serveHint.setVisible(show);
        
        if (show) {
            this.tweens.add({
                targets: this.serveHint,
                alpha: { from: 0, to: 1 },
                scale: { from: 0.8, to: 1 },
                duration: 400,
                ease: 'Back.out'
            });
        }
    }

    showHitTiming(timing) {
        let color, text;
        switch (timing) {
            case 'perfect':
                color = '#00ff88';
                text = '完美!';
                break;
            case 'good':
                color = '#ffff00';
                text = '好球!';
                break;
            default:
                color = '#ff4444';
                text = '失误';
        }

        const timingText = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height / 2 - 50, 
            text, 
            {
                fontSize: '56px',
                fill: color,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: timingText,
            alpha: 1,
            y: GameConfig.height / 2 - 80,
            scale: 1.2,
            duration: 250,
            ease: 'Power2',
            onComplete: () => {
                this.tweens.add({
                    targets: timingText,
                    alpha: 0,
                    scale: 0.8,
                    duration: 500,
                    delay: 500,
                    onComplete: () => {
                        timingText.destroy();
                    }
                });
            }
        });
    }

    showPointMessage(player) {
        const text = player === 1 ? '你得分!' : 'AI得分!';
        const color = player === 1 ? '#00ff88' : '#ff6644';

        const msg = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height / 2, 
            text, 
            {
                fontSize: '72px',
                fill: color,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: msg,
            alpha: 1,
            scale: 1.3,
            duration: 350,
            ease: 'Back.out',
            onComplete: () => {
                this.tweens.add({
                    targets: msg,
                    alpha: 0,
                    scale: 0.8,
                    duration: 400,
                    delay: 1600,
                    onComplete: () => {
                        msg.destroy();
                    }
                });
            }
        });
    }

    showGameOver(winner) {
        const text = winner === 1 ? '你赢了!' : 'AI获胜!';
        const color = winner === 1 ? '#00ff88' : '#ff6644';

        const overlay = this.add.rectangle(
            GameConfig.width / 2, 
            GameConfig.height / 2,
            GameConfig.width, 
            GameConfig.height,
            0x000000, 
            0.85
        );

        const msg = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height / 2 - 60, 
            text, 
            {
                fontSize: '80px',
                fill: color,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5);

        const subText = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height / 2,
            winner === 1 ? '恭喜你赢得比赛!' : '再接再厉!',
            {
                fontSize: '28px',
                fill: '#ffffff'
            }
        ).setOrigin(0.5);

        const restartBtn = this.add.text(
            GameConfig.width / 2, 
            GameConfig.height / 2 + 70, 
            '返回菜单', 
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#00ff88',
                padding: { x: 50, y: 15 }
            }
        ).setOrigin(0.5).setInteractive();

        restartBtn.on('pointerover', () => restartBtn.setFill('#1a1a2e'));
        restartBtn.on('pointerout', () => restartBtn.setFill('#ffffff'));
        restartBtn.on('pointerdown', () => {
            this.scene.stop('GameScene');
            this.scene.start('MenuScene');
        });
    }

    showPauseMenu(show) {
        if (show) {
            this.pauseOverlay = this.add.rectangle(
                GameConfig.width / 2, 
                GameConfig.height / 2,
                GameConfig.width, 
                GameConfig.height,
                0x000000, 
                0.85
            );

            const pauseText = this.add.text(
                GameConfig.width / 2, 
                GameConfig.height / 2 - 80, 
                '游戏暂停', 
                {
                    fontSize: '64px',
                    fill: '#00ff88',
                    fontStyle: 'bold'
                }
            ).setOrigin(0.5);

            const resumeBtn = this.add.text(
                GameConfig.width / 2, 
                GameConfig.height / 2 + 10, 
                '继续游戏', 
                {
                    fontSize: '28px',
                    fill: '#ffffff',
                    backgroundColor: '#00ff88',
                    padding: { x: 50, y: 15 }
                }
            ).setOrigin(0.5).setInteractive();

            const menuBtn = this.add.text(
                GameConfig.width / 2, 
                GameConfig.height / 2 + 80, 
                '返回菜单', 
                {
                    fontSize: '24px',
                    fill: '#ffffff',
                    backgroundColor: '#444466',
                    padding: { x: 50, y: 12 }
                }
            ).setOrigin(0.5).setInteractive();

            resumeBtn.on('pointerover', () => resumeBtn.setFill('#1a1a2e'));
            resumeBtn.on('pointerout', () => resumeBtn.setFill('#ffffff'));
            resumeBtn.on('pointerdown', () => {
                this.showPauseMenu(false);
                try {
                    if (this.gameScene) {
                        this.gameScene.togglePause();
                    }
                } catch(e) {}
            });

            menuBtn.on('pointerover', () => menuBtn.setFill('#00ff88'));
            menuBtn.on('pointerout', () => menuBtn.setFill('#ffffff'));
            menuBtn.on('pointerdown', () => {
                this.scene.stop('GameScene');
                this.scene.start('MenuScene');
            });

            this.pauseContainer = this.add.container(0, 0, [
                this.pauseOverlay, 
                pauseText, 
                resumeBtn, 
                menuBtn
            ]);
        } else if (this.pauseContainer) {
            this.pauseContainer.destroy();
        }
    }
}
