class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.VICTORY });
    }
    
    init(data) {
        this.levelId = data.levelId;
        this.score = data.score || 0;
        this.bonus = data.bonus || 0;
    }
    
    create() {
        const { width, height } = this.scale;
        
        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a1a);
        
        const levelData = LevelData.getLevelById(this.levelId);
        const theme = GameConfig.THEMES[levelData.theme];
        
        this.cameras.main.setBackgroundColor(theme.bgColor);
        
        this.createFireworks(width, height);
        this.createStars(width, height);
        
        const title = this.add.text(width / 2, 120, '🎉 关卡完成！', {
            fontFamily: 'Arial',
            fontSize: '48px',
            color: '#ffd700',
            stroke: '#ff6b6b',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scale: { from: 0.5, to: 1 },
            duration: 500,
            ease: 'Back.easeOut'
        });
        
        this.tweens.add({
            targets: title,
            y: 110,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        const subtitle = this.add.text(width / 2, 180, levelData.name, {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: theme.accentColor
        });
        subtitle.setOrigin(0.5);
        
        this.createHappyPacman(width, height, theme);
        
        const scoreText = this.add.text(width / 2, 280, `得分: ${this.score - this.bonus}`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffffff'
        });
        scoreText.setOrigin(0.5);
        
        const bonusText = this.add.text(width / 2, 320, `通关奖励: +${this.bonus}`, {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#4ecdc4'
        });
        bonusText.setOrigin(0.5);
        
        this.tweens.add({
            targets: bonusText,
            scale: { from: 1, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });
        
        const totalText = this.add.text(width / 2, 360, `总分: ${this.score}`, {
            fontFamily: 'Arial',
            fontSize: '32px',
            color: '#ffd700'
        });
        totalText.setOrigin(0.5);
        
        const highScore = LevelData.getHighScore(this.levelId);
        const highScoreText = this.add.text(width / 2, 400, `最高分: ${highScore}`, {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#4ecdc4'
        });
        highScoreText.setOrigin(0.5);
        
        if (this.score >= highScore) {
            const newRecord = this.add.text(width / 2, 440, '🏆 新纪录！', {
                fontFamily: 'Arial',
                fontSize: '24px',
                color: '#ff6b6b'
            });
            newRecord.setOrigin(0.5);
            
            this.tweens.add({
                targets: newRecord,
                angle: { from: -10, to: 10 },
                duration: 200,
                yoyo: true,
                repeat: -1
            });
        }
        
        this.createButtons(width, height);
        
        if (this.levelId < LevelData.getTotalLevels()) {
            const nextLevelData = LevelData.getLevelById(this.levelId + 1);
            const nextHint = this.add.text(width / 2, height - 80, 
                `下一关: ${nextLevelData.name}`, {
                fontFamily: 'Arial',
                fontSize: '18px',
                color: '#888888'
            });
            nextHint.setOrigin(0.5);
        } else {
            const congrats = this.add.text(width / 2, height - 80, 
                '🎊 恭喜你完成了所有关卡！', {
                fontFamily: 'Arial',
                fontSize: '20px',
                color: '#ffd700'
            });
            congrats.setOrigin(0.5);
        }
    }
    
    createFireworks(width, height) {
        const colors = [0xff0000, 0xffd700, 0x4ecdc4, 0xff6b6b, 0x9370db, 0x00ff00];
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const x = Phaser.Math.Between(100, width - 100);
                const y = Phaser.Math.Between(100, height / 2);
                const color = Phaser.Utils.Array.GetRandom(colors);
                
                this.createFirework(x, y, color);
            }, i * 300);
        }
        
        this.time.addEvent({
            delay: 1500,
            callback: () => {
                const x = Phaser.Math.Between(100, width - 100);
                const y = Phaser.Math.Between(100, height / 2);
                const color = Phaser.Utils.Array.GetRandom(colors);
                this.createFirework(x, y, color);
            },
            loop: true
        });
    }
    
    createFirework(x, y, color) {
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const distance = Phaser.Math.Between(30, 80);
            
            const particle = this.add.circle(x, y, 4, color);
            
            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                alpha: 0,
                scale: 0.3,
                duration: 800,
                ease: 'Cubic.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    createStars(width, height) {
        for (let i = 0; i < 40; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.5, 1);
            
            const star = this.add.circle(x, y, size, 0xffffff, alpha);
            
            this.tweens.add({
                targets: star,
                alpha: { from: alpha, to: alpha * 0.3 },
                duration: Phaser.Math.Between(500, 1500),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 1000)
            });
        }
    }
    
    createHappyPacman(width, height, theme) {
        const container = this.add.container(width / 2, 230);
        
        const body = this.add.arc(0, 0, 25, 30, 330, false, 0x4ecdc4);
        
        const eye = this.add.circle(8, -8, 4, 0xffffff);
        const pupil = this.add.circle(10, -8, 2, 0x000000);
        
        const smile = this.add.arc(0, 5, 12, 0, Math.PI, false, 0x0a0a1a);
        
        container.add([body, eye, pupil, smile]);
        
        this.tweens.add({
            targets: container,
            scale: { from: 0.8, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        const colors = [0xffd700, 0xff6b6b, 0x4ecdc4];
        colors.forEach((color, index) => {
            const dot = this.add.circle(width / 2 - 60 + index * 30, 230, 6, color);
            
            this.tweens.add({
                targets: dot,
                y: 230 - 30,
                alpha: 0,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                delay: index * 200
            });
        });
    }
    
    createButtons(width, height) {
        const buttonY = 500;
        const buttonSpacing = 70;
        
        const nextLevelId = this.levelId + 1;
        const hasNextLevel = nextLevelId <= LevelData.getTotalLevels();
        
        if (hasNextLevel) {
            const nextBtn = this.createButton(
                width / 2,
                buttonY,
                '下一关 →',
                0x4ecdc4,
                () => {
                    AudioManager.playSound('menu_click');
                    this.scene.start(GameConfig.SCENES.GAME, { levelId: nextLevelId });
                }
            );
        }
        
        const retryBtn = this.createButton(
            width / 2,
            buttonY + (hasNextLevel ? buttonSpacing : 0),
            '再玩一次',
            0x9370db,
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.GAME, { levelId: this.levelId });
            }
        );
        
        const levelSelectBtn = this.createButton(
            width / 2,
            buttonY + (hasNextLevel ? buttonSpacing * 2 : buttonSpacing),
            '选择关卡',
            0xffa500,
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.LEVEL_SELECT);
            }
        );
        
        const menuBtn = this.createButton(
            width / 2,
            buttonY + (hasNextLevel ? buttonSpacing * 3 : buttonSpacing * 2),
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
}