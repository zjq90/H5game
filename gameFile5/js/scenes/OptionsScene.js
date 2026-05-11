class OptionsScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.OPTIONS });
    }
    
    create() {
        this.audioManager = new AudioManager(this);
        this.audioManager.loadSounds();
        
        this.createBackground();
        this.createTitle();
        this.createOptions();
        this.createBackButton();
    }
    
    createBackground() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0x1a1a2e, 1);
        graphics.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);
        
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * GameConfig.WIDTH;
            const y = Math.random() * GameConfig.HEIGHT;
            const size = Math.random() * 2 + 1;
            graphics.fillStyle(0xffffff, Math.random() * 0.5 + 0.3);
            graphics.fillCircle(x, y, size);
        }
    }
    
    createTitle() {
        this.add.text(
            GameConfig.WIDTH / 2,
            100,
            '音效设置',
            {
                fontSize: '48px',
                fill: '#ffffff',
                fontStyle: 'bold'
            }
        ).setOrigin(0.5);
    }
    
    createOptions() {
        const centerY = GameConfig.HEIGHT / 2 - 50;
        
        this.musicLabel = this.add.text(
            GameConfig.WIDTH / 2 - 100,
            centerY,
            '背景音乐',
            {
                fontSize: '28px',
                fill: '#ffffff'
            }
        ).setOrigin(0, 0.5);
        
        this.musicButton = this.add.text(
            GameConfig.WIDTH / 2 + 50,
            centerY,
            GlobalState.musicEnabled ? '开启' : '关闭',
            {
                fontSize: '28px',
                fill: GlobalState.musicEnabled ? '#44ff44' : '#ff4444',
                backgroundColor: '#444444',
                padding: { x: 20, y: 5 }
            }
        ).setOrigin(0, 0.5).setInteractive();
        
        this.soundLabel = this.add.text(
            GameConfig.WIDTH / 2 - 100,
            centerY + 80,
            '音效',
            {
                fontSize: '28px',
                fill: '#ffffff'
            }
        ).setOrigin(0, 0.5);
        
        this.soundButton = this.add.text(
            GameConfig.WIDTH / 2 + 50,
            centerY + 80,
            GlobalState.soundEnabled ? '开启' : '关闭',
            {
                fontSize: '28px',
                fill: GlobalState.soundEnabled ? '#44ff44' : '#ff4444',
                backgroundColor: '#444444',
                padding: { x: 20, y: 5 }
            }
        ).setOrigin(0, 0.5).setInteractive();
        
        this.setupEvents();
    }
    
    setupEvents() {
        this.musicButton.on('pointerdown', () => {
            const enabled = this.audioManager.toggleMusic();
            this.musicButton.setText(enabled ? '开启' : '关闭');
            this.musicButton.setStyle({ fill: enabled ? '#44ff44' : '#ff4444' });
        });
        
        this.soundButton.on('pointerdown', () => {
            const enabled = this.audioManager.toggleSound();
            this.soundButton.setText(enabled ? '开启' : '关闭');
            this.soundButton.setStyle({ fill: enabled ? '#44ff44' : '#ff4444' });
            
            if (enabled) {
                this.audioManager.play('pickup');
            }
        });
        
        [this.musicButton, this.soundButton].forEach(btn => {
            btn.on('pointerover', () => {
                btn.setStyle({ backgroundColor: '#666666' });
            });
            btn.on('pointerout', () => {
                btn.setStyle({ backgroundColor: '#444444' });
            });
        });
    }
    
    createBackButton() {
        const backButton = this.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT - 100,
            '返回主菜单',
            {
                fontSize: '28px',
                fill: '#ffffff',
                backgroundColor: '#444444',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setInteractive();
        
        backButton.on('pointerdown', () => {
            this.scene.start(GameConfig.SCENES.MENU);
        });
        
        backButton.on('pointerover', () => {
            backButton.setStyle({ fill: '#ffff00' });
        });
        
        backButton.on('pointerout', () => {
            backButton.setStyle({ fill: '#ffffff' });
        });
    }
}
