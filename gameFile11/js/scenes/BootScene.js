export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    init() {
        const progressBar = document.querySelector('.loading-progress');
        if (progressBar) {
            progressBar.style.width = '100%';
        }
    }

    preload() {
        this.createGraphics();
    }

    createGraphics() {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(0x00ffff, 1);
        graphics.fillTriangle(16, 0, 0, 32, 32, 32);
        graphics.fillStyle(0x0088ff, 1);
        graphics.fillRect(12, 10, 8, 16);
        graphics.fillStyle(0xff6600, 1);
        graphics.fillRect(14, 26, 4, 8);
        graphics.generateTexture('player', 32, 40);
        
        graphics.clear();
        graphics.fillStyle(0xffff00, 1);
        graphics.fillRect(0, 0, 8, 16);
        graphics.generateTexture('bullet_scatter', 8, 16);
        
        graphics.clear();
        graphics.fillStyle(0x00ff00, 1);
        graphics.fillRect(0, 0, 4, 20);
        graphics.generateTexture('bullet_pierce', 4, 20);
        
        graphics.clear();
        graphics.fillStyle(0xff00ff, 1);
        graphics.fillCircle(6, 6, 6);
        graphics.generateTexture('bullet_track', 12, 12);
        
        graphics.clear();
        graphics.fillStyle(0xff6600, 1);
        graphics.fillRect(0, 0, 16, 4);
        graphics.generateTexture('bullet_fire', 16, 4);
        
        graphics.clear();
        graphics.fillStyle(0xff0000, 1);
        graphics.fillRect(0, 0, 6, 50);
        graphics.generateTexture('bullet_laser', 6, 50);
        
        graphics.clear();
        graphics.fillStyle(0xff0000, 1);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('enemy_bullet', 8, 8);
        
        graphics.clear();
        graphics.fillStyle(0xffff00, 1);
        graphics.fillCircle(6, 6, 6);
        graphics.generateTexture('boss_bullet', 12, 12);
        
        graphics.clear();
        graphics.fillStyle(0xffd700, 1);
        graphics.fillTriangle(8, 16, 0, 0, 16, 0);
        graphics.fillStyle(0xffaa00, 1);
        graphics.fillRect(6, 4, 4, 8);
        graphics.generateTexture('enemy_gold', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0x228b22, 1);
        graphics.fillCircle(10, 10, 10);
        graphics.fillStyle(0x90ee90, 1);
        graphics.fillCircle(6, 6, 3);
        graphics.fillCircle(14, 6, 3);
        graphics.generateTexture('enemy_wood', 20, 20);
        
        graphics.clear();
        graphics.fillStyle(0x00bfff, 1);
        graphics.fillEllipse(12, 12, 12, 10);
        graphics.fillStyle(0x87ceeb, 1);
        graphics.fillCircle(8, 10, 2);
        graphics.fillCircle(16, 10, 2);
        graphics.generateTexture('enemy_water', 24, 24);
        
        graphics.clear();
        graphics.fillStyle(0xff4500, 1);
        graphics.fillEllipse(9, 10, 9, 7);
        graphics.fillStyle(0xff6347, 1);
        graphics.fillRect(3, 14, 4, 6);
        graphics.fillRect(11, 14, 4, 6);
        graphics.generateTexture('enemy_fire', 18, 20);
        
        graphics.clear();
        graphics.fillStyle(0x808080, 1);
        graphics.fillCircle(12, 12, 12);
        graphics.fillStyle(0x696969, 1);
        graphics.fillCircle(8, 8, 3);
        graphics.fillCircle(16, 10, 2);
        graphics.generateTexture('enemy_earth', 24, 24);
        
        graphics.clear();
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(7, 7, 7);
        graphics.fillStyle(0xffff00, 1);
        graphics.fillCircle(7, 7, 4);
        graphics.generateTexture('enemy_sun', 14, 14);
        
        graphics.clear();
        graphics.fillStyle(0x696969, 1);
        graphics.fillEllipse(10, 10, 10, 8);
        graphics.fillStyle(0x333333, 1);
        graphics.fillCircle(13, 8, 4);
        graphics.generateTexture('enemy_moon', 20, 20);
        
        graphics.clear();
        graphics.fillStyle(0xffd700, 1);
        graphics.fillRect(0, 0, 64, 64);
        graphics.generateTexture('boss_gold', 64, 64);
        
        graphics.clear();
        graphics.fillStyle(0x228b22, 1);
        graphics.fillRect(0, 0, 70, 70);
        graphics.generateTexture('boss_wood', 70, 70);
        
        graphics.clear();
        graphics.fillStyle(0x00bfff, 1);
        graphics.fillRect(0, 0, 80, 50);
        graphics.generateTexture('boss_water', 80, 50);
        
        graphics.clear();
        graphics.fillStyle(0xff4500, 1);
        graphics.fillRect(0, 0, 75, 60);
        graphics.generateTexture('boss_fire', 75, 60);
        
        graphics.clear();
        graphics.fillStyle(0x808080, 1);
        graphics.fillRect(0, 0, 80, 80);
        graphics.generateTexture('boss_earth', 80, 80);
        
        graphics.clear();
        graphics.fillStyle(0xffff00, 1);
        graphics.fillCircle(45, 45, 45);
        graphics.generateTexture('boss_sun', 90, 90);
        
        graphics.clear();
        graphics.fillStyle(0x696969, 1);
        graphics.fillEllipse(40, 50, 40, 50);
        graphics.generateTexture('boss_moon', 80, 100);
        
        graphics.clear();
        graphics.fillStyle(0x00ffff, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_scatter', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0x00ff00, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_pierce', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0xff00ff, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_track', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0xff6600, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_fire', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0xff0000, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_laser', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0xffd700, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_bomb', 16, 16);
        
        graphics.clear();
        graphics.fillStyle(0x0000ff, 1);
        graphics.fillCircle(8, 8, 8);
        graphics.generateTexture('powerup_shield', 16, 16);
        
        graphics.destroy();
    }

    create() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('hidden');
        }
        this.scene.start('MainMenuScene');
    }
}