class PenaltyGame {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.phase = 'aim';
        this.power = 0;
        this.powerDirection = 1;
        this.aimX = 0;
        this.aimY = 0;
        this.score = { player: 0, ai: 0 };
        this.round = 0;
    }
    
    start() {
        this.active = true;
        this.phase = 'aim';
        this.power = 0;
        this.aimX = 0;
        this.aimY = 0;
        this.setupScene();
    }
    
    setupScene() {
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        const background = this.scene.add.rectangle(centerX, centerY, 800, 600, 0x2E8B57);
        
        this.ball = this.scene.add.container(centerX, centerY + 100);
        const ballSprite = this.scene.add.circle(0, 0, 12, 0xffffff);
        ballSprite.setStrokeStyle(2, 0x333333);
        const ballPattern = this.scene.add.graphics();
        ballPattern.fillStyle(0x333333, 0.8);
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            ballPattern.fillCircle(Math.cos(angle) * 5, Math.sin(angle) * 5, 2);
        }
        this.ball.add([ballSprite, ballPattern]);
        
        this.goalkeeper = this.scene.add.container(centerX, centerY - 150);
        const gkBody = this.scene.add.circle(0, 0, 18, 0xff4444);
        const gkHead = this.scene.add.circle(0, -10, 10, 0xffdbac);
        const gkGloves = this.scene.add.graphics();
        gkGloves.fillStyle(0xffff00, 1);
        gkGloves.fillCircle(-15, 0, 6);
        gkGloves.fillCircle(15, 0, 6);
        this.goalkeeper.add([gkBody, gkHead, gkGloves]);
        
        const goalNet = this.scene.add.graphics();
        goalNet.lineStyle(1, 0xcccccc, 0.5);
        for (let i = -100; i <= 100; i += 15) {
            goalNet.lineBetween(centerX + i, centerY - 225, centerX + i * 0.8, centerY - 70);
        }
        for (let j = -80; j <= 0; j += 15) {
            goalNet.lineBetween(centerX - 120 + 20, centerY - 150 + j, centerX + 120 - 20, centerY - 150 + j);
        }
        
        this.goalLeft = this.scene.add.rectangle(centerX - 125, centerY - 150, 12, 170, 0xffffff);
        this.goalRight = this.scene.add.rectangle(centerX + 125, centerY - 150, 12, 170, 0xffffff);
        this.goalCrossbar = this.scene.add.rectangle(centerX, centerY - 235, 262, 12, 0xffffff);
        
        this.goalLeft.setStrokeStyle(3, 0xcccccc);
        this.goalRight.setStrokeStyle(3, 0xcccccc);
        this.goalCrossbar.setStrokeStyle(3, 0xcccccc);
        
        this.aimIndicator = this.scene.add.circle(centerX, centerY - 150, 8, 0x00ff88);
        this.aimIndicator.setAlpha(0.6);
        this.aimIndicator.setStrokeStyle(2, 0xffffff);
        
        const powerBarBg = this.scene.add.rectangle(centerX, centerY + 200, 220, 25, 0x222222);
        powerBarBg.setStrokeStyle(2, 0x444444);
        this.powerFill = this.scene.add.rectangle(centerX - 105, centerY + 200, 0, 18, 0x00ff88);
        this.powerFill.setOrigin(0, 0.5);
        
        this.scoreText = this.scene.add.text(
            centerX, 50,
            `⚽ 玩家: ${this.score.player} - AI: ${this.score.ai} ⚽`,
            { fontSize: '28px', fill: '#fff', fontWeight: 'bold', stroke: '#000', strokeThickness: 4 }
        );
        this.scoreText.setOrigin(0.5);
        
        this.instructionText = this.scene.add.text(
            centerX, 100,
            '方向键瞄准，按住S键蓄力，松开发射！',
            { fontSize: '18px', fill: '#ffffff', fontWeight: 'bold', stroke: '#000', strokeThickness: 2 }
        );
        this.instructionText.setOrigin(0.5);
    }
    
    update(time, delta) {
        if (!this.active) return;
        
        const cursors = this.scene.cursors;
        const keyS = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        
        if (this.phase === 'aim') {
            if (cursors.left.isDown) this.aimX = Math.max(-1, this.aimX - 0.05);
            if (cursors.right.isDown) this.aimX = Math.min(1, this.aimX + 0.05);
            if (cursors.up.isDown) this.aimY = Math.max(-1, this.aimY - 0.05);
            if (cursors.down.isDown) this.aimY = Math.min(1, this.aimY + 0.05);
            
            const centerX = GameConfig.WIDTH / 2;
            const centerY = GameConfig.HEIGHT / 2;
            this.aimIndicator.x = centerX + this.aimX * 100;
            this.aimIndicator.y = centerY - 150 + this.aimY * 60;
            
            if (keyS.isDown) {
                this.phase = 'power';
            }
        } else if (this.phase === 'power') {
            this.power += this.powerDirection * delta * 0.003;
            if (this.power >= 1) {
                this.power = 1;
                this.powerDirection = -1;
            } else if (this.power <= 0) {
                this.power = 0;
                this.powerDirection = 1;
            }
            
            this.powerFill.width = this.power * 190;
            
            if (keyS.isUp) {
                this.shoot();
            }
        }
    }
    
    shoot() {
        this.phase = 'shooting';
        
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        const targetX = centerX + this.aimX * 100;
        const targetY = centerY - 150 + this.aimY * 60;
        
        const shootSpeed = 3 + this.power * 5;
        
        this.scene.tweens.add({
            targets: this.ball,
            x: targetX,
            y: targetY,
            duration: 500 / shootSpeed * 1000,
            ease: 'Quad.out',
            onComplete: () => {
                this.checkGoal(targetX, targetY);
            }
        });
        
        const diveDirection = Math.random() < 0.5 ? -1 : 1;
        const diveAmount = 80 * Math.random();
        this.scene.tweens.add({
            targets: this.goalkeeper,
            x: centerX + diveDirection * diveAmount,
            duration: 400,
            ease: 'Quad.out'
        });
    }
    
    checkGoal(ballX, ballY) {
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        const inGoal = 
            ballX > centerX - 110 && 
            ballX < centerX + 110 && 
            ballY > centerY - 220;
        
        const saved = Phaser.Math.Distance.Between(
            ballX, ballY,
            this.goalkeeper.x, this.goalkeeper.y
        ) < 30;
        
        if (inGoal && !saved) {
            this.score.player++;
            this.showResult('进球!');
        } else {
            this.showResult(saved ? '扑救!' : '偏出!');
        }
        
        this.scoreText.setText(
            `玩家: ${this.score.player} - AI: ${this.score.ai}`
        );
        
        this.scene.time.delayedCall(2000, () => {
            this.aiTurn();
        });
    }
    
    aiTurn() {
        this.instructionText.setText('AI正在射门...');
        
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        this.ball.setPosition(centerX, centerY + 100);
        this.goalkeeper.setPosition(centerX, centerY - 150);
        
        const aiAimX = (Math.random() - 0.5) * 1.5;
        const aiAimY = (Math.random() - 0.5) * 1.2;
        
        const targetX = centerX + aiAimX * 100;
        const targetY = centerY - 150 + aiAimY * 60;
        
        this.scene.time.delayedCall(1000, () => {
            this.scene.tweens.add({
                targets: this.ball,
                x: targetX,
                y: targetY,
                duration: 600,
                ease: 'Quad.out',
                onComplete: () => {
                    this.checkAIGoal(targetX, targetY);
                }
            });
            
            const playerDive = Math.random() < 0.5 ? -1 : 1;
            const playerDiveAmount = 70 * Math.random();
            this.scene.tweens.add({
                targets: this.goalkeeper,
                x: centerX + playerDive * playerDiveAmount,
                duration: 450,
                ease: 'Quad.out'
            });
        });
    }
    
    checkAIGoal(ballX, ballY) {
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        const inGoal = 
            ballX > centerX - 110 && 
            ballX < centerX + 110 && 
            ballY > centerY - 220;
        
        const saved = Phaser.Math.Distance.Between(
            ballX, ballY,
            this.goalkeeper.x, this.goalkeeper.y
        ) < 30;
        
        if (inGoal && !saved) {
            this.score.ai++;
            this.showResult('AI进球!');
        } else {
            this.showResult(saved ? '你扑救成功!' : 'AI射偏!');
        }
        
        this.scoreText.setText(
            `玩家: ${this.score.player} - AI: ${this.score.ai}`
        );
        
        this.round++;
        
        this.scene.time.delayedCall(2000, () => {
            if (this.round >= 5) {
                this.endGame();
            } else {
                this.resetForNext();
            }
        });
    }
    
    showResult(text) {
        const resultText = this.scene.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2 - 50,
            text,
            { fontSize: '48px', fill: '#00ff88', fontWeight: 'bold' }
        );
        resultText.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: resultText,
            alpha: 0,
            scale: 1.5,
            duration: 1500,
            onComplete: () => resultText.destroy()
        });
    }
    
    resetForNext() {
        const centerX = GameConfig.WIDTH / 2;
        const centerY = GameConfig.HEIGHT / 2;
        
        this.ball.setPosition(centerX, centerY + 100);
        this.goalkeeper.setPosition(centerX, centerY - 150);
        this.aimIndicator.setPosition(centerX, centerY - 150);
        this.power = 0;
        this.powerFill.width = 0;
        this.aimX = 0;
        this.aimY = 0;
        this.phase = 'aim';
        this.instructionText.setText('方向键瞄准，按住S键蓄力，松开发射！');
    }
    
    endGame() {
        this.active = false;
        
        let result = '';
        if (this.score.player > this.score.ai) {
            result = '你赢了!';
        } else if (this.score.player < this.score.ai) {
            result = '你输了!';
        } else {
            result = '平局!';
        }
        
        const endText = this.scene.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2,
            result,
            { fontSize: '64px', fill: '#00ff88', fontWeight: 'bold' }
        );
        endText.setOrigin(0.5);
        
        this.scene.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2 + 80,
            '点击任意键返回菜单',
            { fontSize: '20px', fill: '#aaa' }
        ).setOrigin(0.5);
        
        this.scene.input.keyboard.once('keydown', () => {
            this.destroy();
            GameState.currentScene = 'menu';
            document.getElementById('game-menu').classList.remove('hidden');
            document.getElementById('game-hud').classList.add('hidden');
        });
    }
    
    destroy() {
        if (this.ball) this.ball.destroy();
        if (this.goalkeeper) this.goalkeeper.destroy();
        if (this.goalLeft) this.goalLeft.destroy();
        if (this.goalRight) this.goalRight.destroy();
        if (this.goalCrossbar) this.goalCrossbar.destroy();
        if (this.aimIndicator) this.aimIndicator.destroy();
        if (this.powerBar) this.powerBar.destroy();
        if (this.powerFill) this.powerFill.destroy();
        if (this.scoreText) this.scoreText.destroy();
        if (this.instructionText) this.instructionText.destroy();
    }
}