class HUD {
    constructor(scene) {
        this.scene = scene;
        this.elements = [];
        this.createHUD();
    }

    createHUD() {
        this.createPlayerHealthBar();
        this.createEnemyHealthBar();
        this.createEnergyBars();
        this.createTimer();
        this.createComboCounter();
        this.createMoveList();
    }

    createPlayerHealthBar() {
        const barWidth = 300;
        const barHeight = 25;
        const x = 50;
        const y = 30;

        this.playerHealthBg = this.scene.add.rectangle(
            x + barWidth / 2, y + barHeight / 2, barWidth, barHeight, 0x333333
        );
        this.playerHealthBg.setStrokeStyle(2, 0xffffff);

        this.playerHealthBar = this.scene.add.rectangle(
            x, y + barHeight / 2, barWidth, barHeight, 0xe74c3c
        );
        this.playerHealthBar.setOrigin(0, 0.5);

        this.playerName = this.scene.add.text(x, y - 25, 'PLAYER 1', {
            fontFamily: 'Arial',
            fontSize: '18px',
            fill: '#ffffff',
            fontWeight: 'bold'
        });

        this.elements.push(this.playerHealthBg, this.playerHealthBar, this.playerName);
    }

    createEnemyHealthBar() {
        const barWidth = 300;
        const barHeight = 25;
        const x = GAME_CONFIG.WIDTH - 50 - barWidth;
        const y = 30;

        this.enemyHealthBg = this.scene.add.rectangle(
            x + barWidth / 2, y + barHeight / 2, barWidth, barHeight, 0x333333
        );
        this.enemyHealthBg.setStrokeStyle(2, 0xffffff);

        this.enemyHealthBar = this.scene.add.rectangle(
            x + barWidth, y + barHeight / 2, barWidth, barHeight, 0x9b59b6
        );
        this.enemyHealthBar.setOrigin(1, 0.5);

        this.enemyName = this.scene.add.text(x + barWidth, y - 25, 'CPU', {
            fontFamily: 'Arial',
            fontSize: '18px',
            fill: '#ffffff',
            fontWeight: 'bold'
        });
        this.enemyName.setOrigin(1, 0);

        this.elements.push(this.enemyHealthBg, this.enemyHealthBar, this.enemyName);
    }

    createEnergyBars() {
        const barWidth = 300;
        const barHeight = 15;

        const playerX = 50;
        const playerY = 65;

        this.playerEnergyBg = this.scene.add.rectangle(
            playerX + barWidth / 2, playerY + barHeight / 2, barWidth, barHeight, 0x222222
        );
        this.playerEnergyBar = this.scene.add.rectangle(
            playerX, playerY + barHeight / 2, 0, barHeight, 0x00ffff
        );
        this.playerEnergyBar.setOrigin(0, 0.5);

        const enemyX = GAME_CONFIG.WIDTH - 50 - barWidth;
        const enemyY = 65;

        this.enemyEnergyBg = this.scene.add.rectangle(
            enemyX + barWidth / 2, enemyY + barHeight / 2, barWidth, barHeight, 0x222222
        );
        this.enemyEnergyBar = this.scene.add.rectangle(
            enemyX + barWidth, enemyY + barHeight / 2, 0, barHeight, 0x00ffff
        );
        this.enemyEnergyBar.setOrigin(1, 0.5);

        this.elements.push(
            this.playerEnergyBg, this.playerEnergyBar,
            this.enemyEnergyBg, this.enemyEnergyBar
        );
    }

    createTimer() {
        this.timerText = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, 50, '99', {
                fontFamily: 'Arial',
                fontSize: '36px',
                fill: '#ffffff',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        this.timerText.setOrigin(0.5);
        this.elements.push(this.timerText);
    }

    createComboCounter() {
        this.comboText = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, 120, '', {
                fontFamily: 'Arial',
                fontSize: '48px',
                fill: '#ffd700',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        this.comboText.setOrigin(0.5);
        this.comboText.setAlpha(0);
        this.elements.push(this.comboText);
    }

    createMoveList() {
        const moves = [
            '↑ ↓ ← → : Move',
            'J : Light Punch',
            'K : Medium Punch',
            'L : Heavy Punch',
            'U : Light Kick',
            'I : Medium Kick',
            'O : Heavy Kick',
            'SHIFT : Block',
            'A : Dodge Left',
            'D : Dodge Right',
            '↓ → J : Hadouken (25 Energy)',
            '↓ ↑ K : Shoryuken (25 Energy)'
        ];

        this.moveListText = this.scene.add.text(
            20, GAME_CONFIG.HEIGHT - 180,
            'CONTROLS:\n' + moves.join('\n'), {
                fontFamily: 'Arial',
                fontSize: '14px',
                fill: '#aaaaaa'
            }
        );
        this.elements.push(this.moveListText);
    }

    updateHealthBars() {
        if (!this.scene.player || !this.scene.enemy) return;

        const playerHealthPercent = this.scene.player.health / this.scene.player.maxHealth;
        const enemyHealthPercent = this.scene.enemy.health / this.scene.enemy.maxHealth;

        this.scene.tweens.add({
            targets: this.playerHealthBar,
            width: 300 * playerHealthPercent,
            duration: 200,
            ease: 'Power2'
        });

        this.scene.tweens.add({
            targets: this.enemyHealthBar,
            width: 300 * enemyHealthPercent,
            duration: 200,
            ease: 'Power2'
        });

        const playerEnergyPercent = this.scene.player.energy / this.scene.player.maxEnergy;
        const enemyEnergyPercent = this.scene.enemy.energy / this.scene.enemy.maxEnergy;

        this.playerEnergyBar.width = 300 * playerEnergyPercent;
        this.enemyEnergyBar.width = 300 * enemyEnergyPercent;
    }

    updateTimer(time) {
        this.timerText.setText(Math.ceil(time).toString());
    }

    updateCombo(count) {
        if (count >= 2) {
            this.comboText.setText(`${count} HITS!`);
            this.comboText.setAlpha(1);
            this.comboText.setScale(1.2);
            
            this.scene.tweens.add({
                targets: this.comboText,
                scale: 1,
                duration: 200,
                ease: 'Bounce'
            });
        } else {
            this.scene.tweens.add({
                targets: this.comboText,
                alpha: 0,
                duration: 300
            });
        }
    }

    updateEnemyName(name) {
        this.enemyName.setText(name);
    }

    showRoundMessage(text, duration = 2000) {
        const message = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 - 100, text, {
                fontFamily: 'Arial',
                fontSize: '72px',
                fill: '#ffffff',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        message.setOrigin(0.5);
        message.setAlpha(0);

        this.scene.tweens.add({
            targets: message,
            alpha: 1,
            scale: 1.2,
            duration: 300,
            ease: 'Back.out'
        });

        this.scene.time.delayedCall(duration, () => {
            this.scene.tweens.add({
                targets: message,
                alpha: 0,
                scale: 0.8,
                duration: 300,
                onComplete: () => message.destroy()
            });
        });
    }

    showWinMessage(winner) {
        const message = this.scene.add.text(
            GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2,
            `${winner} WINS!`, {
                fontFamily: 'Arial',
                fontSize: '72px',
                fill: '#ffd700',
                fontWeight: 'bold',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        message.setOrigin(0.5);
        message.setAlpha(0);

        this.scene.tweens.add({
            targets: message,
            alpha: 1,
            scale: 1.2,
            duration: 500,
            ease: 'Back.out'
        });
    }

    destroy() {
        this.elements.forEach(el => el.destroy());
    }
}
