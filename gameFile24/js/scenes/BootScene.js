export class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        const progress = this.add.graphics();
        const progressText = this.add.text(
            this.game.config.width / 2,
            this.game.config.height / 2 - 30,
            '加载中...',
            { fontSize: '24px', color: '#ffffff', fontFamily: 'Microsoft YaHei' }
        ).setOrigin(0.5);

        const percentText = this.add.text(
            this.game.config.width / 2,
            this.game.config.height / 2 + 10,
            '0%',
            { fontSize: '18px', color: '#4ecdc4', fontFamily: 'Microsoft YaHei' }
        ).setOrigin(0.5);

        this.load.on('progress', (value) => {
            progress.clear();
            progress.fillStyle(0x0f3460, 1);
            progress.fillRect(this.game.config.width / 2 - 150, this.game.config.height / 2 + 40, 300, 20);
            progress.fillStyle(0x4ecdc4, 1);
            progress.fillRect(this.game.config.width / 2 - 150, this.game.config.height / 2 + 40, 300 * value, 20);
            percentText.setText(`${Math.floor(value * 100)}%`);
        });

        this.load.on('complete', () => {
            progress.destroy();
            progressText.destroy();
            percentText.destroy();
        });

        this.createTextures();
    }

    createTextures() {
        const g = this.add.graphics();

        g.fillStyle(0xe74c3c, 1);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xffaaaa, 1);
        g.fillRect(10, 5, 20, 25);
        g.lineStyle(2, 0x333333, 1);
        g.strokeRect(0, 0, 40, 60);
        g.generateTexture('warrior_body', 40, 60);
        g.clear();

        g.fillStyle(0x9b59b6, 1);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xcc99ff, 1);
        g.fillRect(10, 5, 20, 25);
        g.lineStyle(2, 0x333333, 1);
        g.strokeRect(0, 0, 40, 60);
        g.generateTexture('qi_master_body', 40, 60);
        g.clear();

        g.fillStyle(0x2ecc71, 1);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xaaffaa, 1);
        g.fillRect(10, 5, 20, 25);
        g.lineStyle(2, 0x333333, 1);
        g.strokeRect(0, 0, 40, 60);
        g.generateTexture('healer_body', 40, 60);
        g.clear();

        g.fillStyle(0x5d3a1a, 1);
        g.fillRect(0, 0, 8, 50);
        g.fillStyle(0xc0c0c0, 1);
        g.fillRect(8, 2, 4, 20);
        g.generateTexture('sword_weapon', 12, 50);
        g.clear();

        g.fillStyle(0x8b4513, 1);
        g.fillRect(2, 0, 8, 60);
        g.fillStyle(0xffd700, 1);
        g.fillCircle(6, 5, 6);
        g.generateTexture('staff_weapon', 16, 60);
        g.clear();

        g.fillStyle(0x8b4513, 1);
        g.fillRect(0, 0, 40, 4);
        g.fillStyle(0x8b4513, 1);
        g.fillRect(0, 30, 40, 4);
        g.fillStyle(0x8b4513, 1);
        g.fillRect(18, 0, 4, 34);
        g.lineStyle(1, 0x666666, 1);
        g.lineBetween(0, 2, 40, 32);
        g.generateTexture('bow_weapon', 40, 34);
        g.clear();

        g.fillStyle(0x333333, 0.8);
        g.fillRect(0, 0, 1280, 100);
        g.generateTexture('ui_bottom_bar', 1280, 100);
        g.clear();

        g.fillStyle(0x16213e, 0.95);
        g.fillRect(0, 0, 300, 400);
        g.lineStyle(2, 0x0f3460, 1);
        g.strokeRect(0, 0, 300, 400);
        g.generateTexture('ui_panel', 300, 400);
        g.clear();

        g.fillStyle(0x4ecdc4, 1);
        g.fillRect(0, 0, 120, 40);
        g.lineStyle(2, 0x3da39a, 1);
        g.strokeRect(0, 0, 120, 40);
        g.generateTexture('btn_primary', 120, 40);
        g.clear();

        g.fillStyle(0x0f3460, 1);
        g.fillRect(0, 0, 120, 40);
        g.lineStyle(2, 0x16213e, 1);
        g.strokeRect(0, 0, 120, 40);
        g.generateTexture('btn_secondary', 120, 40);
        g.clear();

        g.fillStyle(0xffd700, 1);
        g.fillRect(0, 0, 10, 10);
        g.generateTexture('star', 10, 10);
        g.clear();

        g.destroy();
    }

    create() {
        this.scene.start('MenuScene');
    }
}

export default BootScene;
