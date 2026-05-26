class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.LEVEL_SELECT });
    }
    
    create() {
        try {
            AudioManager.playMusic('menu');
        } catch (e) {
            console.warn('播放音乐失败:', e);
        }
        
        const { width, height } = this.scale;
        
        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a1a);
        
        this.createStars(width, height);
        
        const title = this.add.text(width / 2, 60, '选择关卡', {
            fontFamily: 'Arial',
            fontSize: '36px',
            color: '#ffd700',
            stroke: '#4ecdc4',
            strokeThickness: 3
        });
        title.setOrigin(0.5);
        
        this.createThemeSections(width, height);
        
        const backBtn = this.add.text(50, 50, '← 返回', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#4ecdc4'
        });
        backBtn.setInteractive({ useHandCursor: true });
        backBtn.on('pointerdown', () => {
            AudioManager.playSound('menu_click');
            this.scene.start(GameConfig.SCENES.MENU);
        });
        
        backBtn.on('pointerover', () => {
            backBtn.setColor('#ffffff');
        });
        
        backBtn.on('pointerout', () => {
            backBtn.setColor('#4ecdc4');
        });
    }
    
    createStars(width, height) {
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 2);
            const alpha = Phaser.Math.FloatBetween(0.3, 0.8);
            
            const star = this.add.circle(x, y, size, 0xffffff, alpha);
            
            this.tweens.add({
                targets: star,
                alpha: { from: alpha, to: alpha * 0.3 },
                duration: Phaser.Math.Between(1000, 2500),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 1500)
            });
        }
    }
    
    createThemeSections(width, height) {
        const themes = [
            { key: 'FOREST', name: '🌲 森林关卡', color: '#4a9b3f', bgColor: '#1a3a1a' },
            { key: 'DESERT', name: '🏜️ 沙漠关卡', color: '#d2a679', bgColor: '#8b7355' },
            { key: 'CASTLE', name: '🏰 城堡关卡', color: '#9370db', bgColor: '#2a2a3a' }
        ];
        
        const sectionY = 140;
        const sectionSpacing = 170;
        
        themes.forEach((theme, index) => {
            const y = sectionY + index * sectionSpacing;
            
            this.add.rectangle(width / 2, y, width - 60, 150, 0x1a1a2e, 0.8)
                .setStrokeStyle(2, Phaser.Display.Color.HexStringToColor(theme.color).color);
            
            const themeTitle = this.add.text(60, y - 55, theme.name, {
                fontFamily: 'Arial',
                fontSize: '22px',
                color: theme.color
            });
            
            this.createLevelButtons(width, y, theme.key, theme.color);
        });
    }
    
    createLevelButtons(width, centerY, theme, color) {
        const levels = LevelData.getThemeLevels(theme);
        const unlocked = LevelData.getUnlockedLevels();
        
        const buttonWidth = 80;
        const buttonHeight = 80;
        const spacing = 20;
        const totalWidth = levels.length * (buttonWidth + spacing) - spacing;
        const startX = width / 2 - totalWidth / 2 + buttonWidth / 2;
        
        levels.forEach((level, index) => {
            const x = startX + index * (buttonWidth + spacing);
            const isUnlocked = level.id <= unlocked;
            const isCompleted = level.id < unlocked;
            
            const container = this.add.container(x, centerY + 10);
            
            const bg = this.add.circle(0, 0, buttonWidth / 2, 
                isUnlocked ? Phaser.Display.Color.HexStringToColor(color).color : 0x333333);
            
            if (!isUnlocked) {
                bg.setAlpha(0.5);
            }
            
            const levelNum = this.add.text(0, -5, level.id.toString(), {
                fontFamily: 'Arial',
                fontSize: '28px',
                color: '#ffffff',
                fontStyle: 'bold'
            });
            levelNum.setOrigin(0.5);
            
            const levelName = this.add.text(0, 20, level.name.split(' ')[1] || '', {
                fontFamily: 'Arial',
                fontSize: '10px',
                color: '#ffffff'
            });
            levelName.setOrigin(0.5);
            
            if (isCompleted) {
                const star = this.add.text(0, -buttonWidth / 2 - 10, '⭐', {
                    fontFamily: 'Arial',
                    fontSize: '16px'
                });
                star.setOrigin(0.5);
                container.add(star);
            }
            
            if (!isUnlocked) {
                const lock = this.add.text(0, 0, '🔒', {
                    fontFamily: 'Arial',
                    fontSize: '24px'
                });
                lock.setOrigin(0.5);
                container.add(lock);
            }
            
            container.add([bg, levelNum, levelName]);
            
            if (isUnlocked) {
                bg.setInteractive({ useHandCursor: true });
                
                bg.on('pointerover', () => {
                    this.tweens.add({
                        targets: container,
                        scale: 1.1,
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
                    AudioManager.playSound('menu_click');
                    this.startLevel(level.id);
                });
            }
        });
    }
    
    startLevel(levelId) {
        try {
            AudioManager.stopMusic();
        } catch (e) {
            console.warn('停止音乐失败:', e);
        }
        console.log('Starting level:', levelId);
        this.scene.start(GameConfig.SCENES.GAME, { levelId: levelId });
    }
}