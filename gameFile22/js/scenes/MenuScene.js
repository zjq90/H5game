class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.MENU });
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
        
        this.createAnimatedBackground(width, height);
        
        const title = this.add.text(width / 2, 120, '吃豆豆大冒险', {
            fontFamily: 'Arial',
            fontSize: '48px',
            color: '#ffd700',
            stroke: '#ff6b6b',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        title.setShadow(4, 4, '#4ecdc4', 0, true, true);
        
        this.tweens.add({
            targets: title,
            y: 110,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        const subtitle = this.add.text(width / 2, 180, 'PAC-MAN ADVENTURE', {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#4ecdc4'
        });
        subtitle.setOrigin(0.5);
        
        this.createMenuButtons(width, height);
        
        this.createPlayerPreview(width, height);
        
        this.createInfoText(width, height);
    }
    
    createStars(width, height) {
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.3, 1);
            
            const star = this.add.circle(x, y, size, 0xffffff, alpha);
            
            this.tweens.add({
                targets: star,
                alpha: { from: alpha, to: alpha * 0.3 },
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000)
            });
        }
    }
    
    createAnimatedBackground(width, height) {
        const pacman = this.add.circle(0, height * 0.6, 20, 0x4ecdc4);
        pacman.setOrigin(0.5);
        
        const mouth = this.add.triangle(
            pacman.x, pacman.y,
            0, 0,
            20, -8,
            20, 8,
            0x0a0a1a
        );
        mouth.setOrigin(0, 0.5);
        
        this.tweens.add({
            targets: pacman,
            x: width + 50,
            duration: 4000,
            repeat: -1,
            onUpdate: () => {
                mouth.x = pacman.x;
                mouth.y = pacman.y;
            }
        });
        
        this.tweens.add({
            targets: mouth,
            scaleX: { from: 1, to: 0.2 },
            duration: 200,
            yoyo: true,
            repeat: -1
        });
        
        const dotColors = [0xffd700, 0xff6b6b, 0x4ecdc4];
        dotColors.forEach((color, index) => {
            const dot = this.add.circle(0, height * 0.6 + 50 + index * 30, 8, color);
            this.tweens.add({
                targets: dot,
                x: width + 20,
                duration: 3500,
                repeat: -1,
                delay: 500 + index * 300
            });
        });
    }
    
    createMenuButtons(width, height) {
        const buttonY = height * 0.5;
        const buttonSpacing = 70;
        
        const startBtn = this.createButton(
            width / 2, 
            buttonY, 
            '开始游戏', 
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.LEVEL_SELECT);
            },
            0x4ecdc4
        );
        
        const levelSelectBtn = this.createButton(
            width / 2, 
            buttonY + buttonSpacing, 
            '选择关卡', 
            () => {
                AudioManager.playSound('menu_click');
                this.scene.start(GameConfig.SCENES.LEVEL_SELECT);
            },
            0x9370db
        );
        
        const howToPlayBtn = this.createButton(
            width / 2, 
            buttonY + buttonSpacing * 2, 
            '游戏说明', 
            () => {
                AudioManager.playSound('menu_click');
                this.showHowToPlay();
            },
            0xffa500
        );
        
        const settingsBtn = this.createButton(
            width / 2, 
            buttonY + buttonSpacing * 3, 
            '音乐设置', 
            () => {
                AudioManager.playSound('menu_click');
                this.showSettings();
            },
            0xff6b6b
        );
    }
    
    createButton(x, y, text, callback, color) {
        const buttonWidth = 200;
        const buttonHeight = 50;
        const radius = 10;
        
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, buttonWidth, buttonHeight, color);
        bg.setStrokeStyle(3, 0xffffff);
        bg.setInteractive({ useHandCursor: true });
        
        const shadow = this.add.rectangle(3, 3, buttonWidth, buttonHeight, 0x000000, 0.3);
        
        const textObj = this.add.text(0, 0, text, {
            fontFamily: 'Arial',
            fontSize: '20px',
            color: '#ffffff'
        });
        textObj.setOrigin(0.5);
        
        container.add([shadow, bg, textObj]);
        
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
    
    createPlayerPreview(width, height) {
        const previewY = height * 0.35;
        
        const blinky = this.add.circle(width / 2 - 80, previewY, 15, 0xff0000);
        const pinky = this.add.circle(width / 2 - 30, previewY, 15, 0xffb8ff);
        const inky = this.add.circle(width / 2 + 30, previewY, 15, 0x00ffff);
        const clyde = this.add.circle(width / 2 + 80, previewY, 15, 0xffb852);
        
        [blinky, pinky, inky, clyde].forEach((enemy, index) => {
            this.tweens.add({
                targets: enemy,
                y: previewY - 10,
                duration: 500,
                yoyo: true,
                repeat: -1,
                delay: index * 100
            });
        });
    }
    
    createInfoText(width, height) {
        const info = this.add.text(width / 2, height - 50, '使用方向键或WASD移动 | ESC暂停游戏', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#888888'
        });
        info.setOrigin(0.5);
    }
    
    showHowToPlay() {
        const { width, height } = this.scale;
        
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        overlay.setInteractive();
        
        const panel = this.add.rectangle(width / 2, height / 2, 500, 400, 0x1a1a2e);
        panel.setStrokeStyle(3, 0xffd700);
        
        const title = this.add.text(width / 2, height / 2 - 160, '游戏说明', {
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffd700'
        });
        title.setOrigin(0.5);
        
        const instructions = [
            '🎮 移动控制',
            '• 方向键 或 WASD 控制移动',
            '',
            '🎯 游戏目标',
            '• 收集所有豆子完成关卡',
            '• 躲避敌人的追捕',
            '',
            '✨ 道具效果',
            '• 🟢 加速鞋：提升移动速度',
            '• 🟣 隐形披风：短暂隐形',
            '• 🔵 冰冻魔法：冻结敌人',
            '• 🟠 双倍得分：积分翻倍',
            '',
            '⭐ 大豆子可以让敌人害怕！'
        ];
        
        let yOffset = height / 2 - 110;
        instructions.forEach((text, index) => {
            const color = text.includes('🎮') || text.includes('🎯') || text.includes('✨') 
                ? '#4ecdc4' : '#ffffff';
            const fontSize = text.includes('🎮') || text.includes('🎯') || text.includes('✨') 
                ? '18px' : '14px';
            
            const textObj = this.add.text(width / 2, yOffset, text, {
                fontFamily: 'Arial',
                fontSize: fontSize,
                color: color
            });
            textObj.setOrigin(0.5);
            yOffset += 25;
        });
        
        const closeBtn = this.add.text(width / 2, height / 2 + 150, '点击关闭', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ff6b6b'
        });
        closeBtn.setOrigin(0.5);
        closeBtn.setInteractive({ useHandCursor: true });
        
        const closeHandler = () => {
            overlay.destroy();
            panel.destroy();
            title.destroy();
            instructions.forEach(() => {});
            closeBtn.destroy();
        };
        
        overlay.on('pointerdown', closeHandler);
        closeBtn.on('pointerdown', closeHandler);
    }
    
    showSettings() {
        const { width, height } = this.scale;
        
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        overlay.setInteractive();
        
        const panel = this.add.rectangle(width / 2, height / 2, 400, 300, 0x1a1a2e);
        panel.setStrokeStyle(3, 0xffd700);
        
        const title = this.add.text(width / 2, height / 2 - 100, '音乐设置', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffd700'
        });
        title.setOrigin(0.5);
        
        const musicText = this.add.text(width / 2 - 80, height / 2 - 30, '背景音乐', {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff'
        });
        
        const musicToggle = this.add.text(width / 2 + 80, height / 2 - 30, 
            AudioManager.isMuted ? '🔇' : '🔊', {
            fontFamily: 'Arial',
            fontSize: '24px'
        });
        musicToggle.setOrigin(0.5);
        musicToggle.setInteractive({ useHandCursor: true });
        
        musicToggle.on('pointerdown', () => {
            const muted = AudioManager.toggleMute();
            musicToggle.setText(muted ? '🔇' : '🔊');
        });
        
        const volumeText = this.add.text(width / 2, height / 2 + 20, '音量调节', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#888888'
        });
        volumeText.setOrigin(0.5);
        
        const volumeBar = this.add.rectangle(width / 2, height / 2 + 60, 200, 20, 0x333333);
        volumeBar.setStrokeStyle(2, 0x666666);
        
        const volumeFill = this.add.rectangle(
            width / 2 - 100 + AudioManager.musicVolume * 100, 
            height / 2 + 60, 
            AudioManager.musicVolume * 200, 
            16, 
            0x4ecdc4
        );
        
        const closeBtn = this.add.text(width / 2, height / 2 + 110, '点击关闭', {
            fontFamily: 'Arial',
            fontSize: '16px',
            color: '#ff6b6b'
        });
        closeBtn.setOrigin(0.5);
        closeBtn.setInteractive({ useHandCursor: true });
        
        const closeHandler = () => {
            overlay.destroy();
            panel.destroy();
            title.destroy();
            musicText.destroy();
            musicToggle.destroy();
            volumeText.destroy();
            volumeBar.destroy();
            volumeFill.destroy();
            closeBtn.destroy();
        };
        
        overlay.on('pointerdown', closeHandler);
        closeBtn.on('pointerdown', closeHandler);
    }
}