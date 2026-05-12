export default class SettingsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SettingsScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2a');
        
        this.add.text(240, 50, '设置', {
            fontSize: '32px',
            fill: '#00ffff'
        }).setOrigin(0.5);
        
        let y = 150;
        
        this.add.text(100, y, '音效:', { fontSize: '18px', fill: '#ffffff' });
        const soundBtn = this.add.text(300, y, 
            window.gameData.settings.soundEnabled ? '开启' : '关闭', {
            fontSize: '18px',
            fill: window.gameData.settings.soundEnabled ? '#00ff00' : '#ff0000'
        }).setInteractive()
            .on('pointerdown', () => {
                window.gameData.settings.soundEnabled = !window.gameData.settings.soundEnabled;
                soundBtn.setText(window.gameData.settings.soundEnabled ? '开启' : '关闭');
                soundBtn.setFill(window.gameData.settings.soundEnabled ? '#00ff00' : '#ff0000');
            });
        
        y += 50;
        this.add.text(100, y, '音乐:', { fontSize: '18px', fill: '#ffffff' });
        const musicBtn = this.add.text(300, y, 
            window.gameData.settings.musicEnabled ? '开启' : '关闭', {
            fontSize: '18px',
            fill: window.gameData.settings.musicEnabled ? '#00ff00' : '#ff0000'
        }).setInteractive()
            .on('pointerdown', () => {
                window.gameData.settings.musicEnabled = !window.gameData.settings.musicEnabled;
                musicBtn.setText(window.gameData.settings.musicEnabled ? '开启' : '关闭');
                musicBtn.setFill(window.gameData.settings.musicEnabled ? '#00ff00' : '#ff0000');
            });
        
        y += 50;
        this.add.text(100, y, '操作模式:', { fontSize: '18px', fill: '#ffffff' });
        this.add.text(300, y, '键盘 (WASD)', { fontSize: '18px', fill: '#00ffff' });
        
        y += 100;
        this.add.text(240, y, '按键说明:', { fontSize: '16px', fill: '#888888' }).setOrigin(0.5);
        this.add.text(240, y + 30, 'WASD - 移动', { fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(240, y + 55, 'J - 射击 / 切换武器', { fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(240, y + 80, 'K - 必杀技', { fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(240, y + 105, 'L - 切换速度', { fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(240, y + 130, 'ESC - 暂停', { fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5);
        
        const backBtn = this.add.text(60, 610, '返回', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => backBtn.setFill('#00ffff'))
            .on('pointerout', () => backBtn.setFill('#ffffff'));
    }
}