class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.GAME_OVER });
    }
    
    init(data) {
        this.levelId = data.levelId;
        this.score = data.score || 0;
    }
    
    create() {
        const { width, height } = this.scale;
        
        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a1a);
        
        this.cameras.main.setBackgroundColor('#1a0000');
        
        this.createSadEffect(width, height);
        
        const title = this.add.text(width / 2, 150, '游戏结束', {
            fontFamily: 'Arial',
            fontSize: '48px',
            color: '#ff0000',
            stroke: '#660000',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            alpha: { from: 0, to: 1 },
            scale: { from: 0.5, to: 1 },
            duration: 500
        });
        
        const subtitle = this.add.text(width / 2, 210, 'GAME OVER', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ff6b6b'
        });
        subtitle.setOrigin(0.5);
        
        this.createSadPacman(width, height);
        
        const scoreText = this.add.text(width / 2, 300, `最终得分: ${this.score}`, {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffd700'
        });
        scoreText.setOrigin(0.5);
        
        const highScore = LevelData.getHighScore(this.levelId);
        const highScoreText = this.add.text(width / 2, 340, `最高分: ${highScore}`, {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#4ecdc4'
        });
        highScoreText.setOrigin(0.5);
        
        if (this.score >= highScore) {
            const newRecord = this.add.text(width / 2, 370, '🎉 新纪录！', {
                fontFamily: 'Arial',
                fontSize: '20px',
                color: '#ff6b6b'
            });
            newRecord.setOrigin(0.5);
            
            this.tweens.add({
                targets: newRecord,
                scale: { from: 1, to: 1.2 },
                duration: 300,
                yoyo: true,
                repeat: -1
            });
        }
        
        this.createButtons(width, height);
        
        this.createTips(width, height);
    }
    
    createSadEffect(width, height) {
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            
            const tear = this.add.circle(x, y, 3, 0x00ffff, 0.5);
            
            this.tweens.add({
                targets: tear,
                y: y + 100,
                alpha: 0,
                duration: Phaser.Math.Between(1000, 2000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 1000)
            });
        }
    }
    
    createSadPacman(width, height) {
        const pacman = this.add.container(width / 2, 250);
        
        const body = this.add.arc(0, 0, 30, 180, 360, false, 0x4ecdc4);
        const eye = this.add.circle(10, -10, 5, 0xffffff);
        const pupil = this.add.circle(10, -10, 2, 0x000000);
        
        const mouth = this.add.triangle(
            0, 10,
            -15, 0,
            15, 0,
            0, 20,
            0x0a0a1a
        );
        
        pacman.add([body, mouth, eye, pupil]);
        
        this.tweens.add({
            targets: pacman,
            angle: { from: -10, to: 10 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }
    
    createButtons(width, height) {
        const buttonY = 450;
        const buttonSpacing = 80;
        
        const retryBtn = this.createButton(
            width / 2,
            buttonY,
            '重新挑战',
            0x4ecdc4,
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.GAME, { levelId: this.levelId });
            }
        );
        
        const levelSelectBtn = this.createButton(
            width / 2,
            buttonY + buttonSpacing,
            '选择关卡',
            0x9370db,
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.LEVEL_SELECT);
            }
        );
        
        const menuBtn = this.createButton(
            width / 2,
            buttonY + buttonSpacing * 2,
            '返回主菜单',
            0x666666,
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.MENU);
            }
        );
    }
    
    createButton(x, y, text, color, callback) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 200, 50, color);
        bg.setStrokeStyle(3, 0xffffff);
        bg.setInteractive({ useHandCursor: true });
        
        const textObj = this.add.text(0, 0, text, {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff'
        });
        textObj.setOrigin(0.5);
        
        container.add([bg, textObj]);
        
        bg.on('pointerover', () => {
            this.tweens.add({
                targets: container,
                scale: 1.05,
                duration: 100
            });
        });
        
        bg.on('pointerout', () => {
            this.tweens.add({
                targets: container,
                scale: 1,
                duration: 100
            });
        });
        
        bg.on('pointerdown', () => {
            this.tweens.add({
                targets: container,
                scale: 0.95,
                duration: 50,
                yoyo: true
            });
            callback();
        });
        
        return container;
    }
    
    createTips(width, height) {
        const tips = [
            '提示：吃掉大豆子可以让敌人害怕！',
            '提示：使用道具可以帮助你度过难关！',
            '提示：注意敌人的移动模式！',
            '提示：收集所有豆子即可过关！'
        ];
        
        const tip = Phaser.Utils.Array.GetRandom(tips);
        
        const tipText = this.add.text(width / 2, height - 50, tip, {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#888888'
        });
        tipText.setOrigin(0.5);
        
        this.tweens.add({
            targets: tipText,
            alpha: { from: 0.5, to: 1 },
            duration: 1500,
            yoyo: true,
            repeat: -1
        });
    }
}