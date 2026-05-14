class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        this.createPlayerGraphics();
        this.createEnemyGraphics();
        this.createBulletGraphics();
        this.createPowerUpGraphics();
        this.createExplosionGraphics();
        this.createStarfield();
    }

    createPlayerGraphics() {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(0x2266ff, 1);
        graphics.beginPath();
        graphics.moveTo(0, -25);
        graphics.lineTo(-8, -10);
        graphics.lineTo(-12, 5);
        graphics.lineTo(-20, 20);
        graphics.lineTo(-10, 15);
        graphics.lineTo(0, 18);
        graphics.lineTo(10, 15);
        graphics.lineTo(20, 20);
        graphics.lineTo(12, 5);
        graphics.lineTo(8, -10);
        graphics.closePath();
        graphics.fillPath();
        
        graphics.fillStyle(0x44aaff, 1);
        graphics.beginPath();
        graphics.moveTo(0, -20);
        graphics.lineTo(-5, -5);
        graphics.lineTo(0, 0);
        graphics.lineTo(5, -5);
        graphics.closePath();
        graphics.fillPath();
        
        graphics.fillStyle(0x88ffff, 1);
        graphics.fillRect(-2, -12, 4, 8);
        
        graphics.fillStyle(0xff6600, 1);
        graphics.fillRect(-4, 18, 3, 6);
        graphics.fillRect(1, 18, 3, 6);
        
        graphics.fillStyle(0xffcc00, 1);
        graphics.fillRect(-3, 20, 2, 4);
        graphics.fillRect(1, 20, 2, 4);
        
        graphics.generateTexture('player', 50, 55);
    }

    createEnemyGraphics() {
        this.createEnemyType('normal', 0x00ff00);
        this.createEnemyType('fast', 0xffff00);
        this.createEnemyType('shield', 0x0088ff);
        this.createBossEnemy();
    }

    createEnemyType(type, color) {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(color, 1);
        graphics.beginPath();
        graphics.ellipse(0, 0, 12, 10, 0, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0x333333, 1);
        graphics.fillRect(-2, -8, 4, 16);
        
        graphics.fillStyle(0xffffff, 1);
        graphics.beginPath();
        graphics.ellipse(-6, -6, 5, 6, 0, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.ellipse(6, -6, 5, 6, 0, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0x000000, 1);
        graphics.beginPath();
        graphics.arc(-6, -5, 2, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.arc(6, -5, 2, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(color, 0.6);
        graphics.beginPath();
        graphics.ellipse(-12, 0, 6, 4, -0.3, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.ellipse(12, 0, 6, 4, 0.3, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0x333333, 1);
        graphics.fillRect(-10, 8, 3, 5);
        graphics.fillRect(-3, 8, 3, 5);
        graphics.fillRect(4, 8, 3, 5);
        graphics.fillRect(-7, 8, 3, 5);
        graphics.fillRect(0, 8, 3, 5);
        graphics.fillRect(7, 8, 3, 5);
        
        graphics.fillStyle(0x333333, 1);
        graphics.fillRect(-4, -15, 2, 5);
        graphics.fillRect(2, -15, 2, 5);
        graphics.fillRect(-5, -18, 4, 3);
        graphics.fillRect(1, -18, 4, 3);
        
        graphics.generateTexture('enemy_' + type, 40, 40);
    }

    createBossEnemy() {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(0xcc0000, 1);
        graphics.beginPath();
        graphics.ellipse(0, 0, 35, 25, 0, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0x660000, 1);
        graphics.fillRect(-5, -25, 10, 50);
        
        graphics.fillStyle(0xff4444, 0.5);
        graphics.beginPath();
        graphics.ellipse(-32, 0, 12, 8, -0.3, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.ellipse(32, 0, 12, 8, 0.3, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0xffff00, 1);
        graphics.beginPath();
        graphics.ellipse(-12, -8, 8, 10, 0, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.ellipse(12, -8, 8, 10, 0, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0xff0000, 1);
        graphics.beginPath();
        graphics.arc(-12, -6, 4, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.beginPath();
        graphics.arc(12, -6, 4, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0x660000, 1);
        for (let i = -3; i <= 3; i++) {
            graphics.fillRect(i * 8 - 2, 15, 4, 10);
        }
        
        graphics.fillStyle(0x660000, 1);
        graphics.fillRect(-12, -28, 4, 8);
        graphics.fillRect(8, -28, 4, 8);
        graphics.fillRect(-14, -32, 8, 4);
        graphics.fillRect(6, -32, 8, 4);
        
        graphics.generateTexture('enemy_boss', 80, 60);
    }

    createBulletGraphics() {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(0x00ffff, 1);
        graphics.fillRect(-2, -8, 4, 16);
        
        graphics.fillStyle(0xffffff, 1);
        graphics.fillRect(-1, -6, 2, 12);
        
        graphics.generateTexture('bullet', 8, 20);
    }

    createPowerUpGraphics() {
        const graphics = this.make.graphics({ add: false });
        
        graphics.fillStyle(0xff00ff, 1);
        graphics.beginPath();
        graphics.arc(0, 0, 15, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0xffff00, 1);
        graphics.beginPath();
        graphics.arc(0, 0, 10, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.fillStyle(0xffffff, 1);
        graphics.beginPath();
        graphics.arc(0, 0, 5, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.generateTexture('powerup', 30, 30);
    }

    createExplosionGraphics() {
        const graphics = this.make.graphics({ add: false });
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const radius = 20;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            const color = Phaser.Display.Color.GetColor(
                255,
                150 + Math.random() * 100,
                0
            );
            graphics.fillStyle(color, 1);
            graphics.beginPath();
            graphics.arc(x, y, 8, 0, Math.PI * 2);
            graphics.fillPath();
        }
        
        graphics.fillStyle(0xffffff, 1);
        graphics.beginPath();
        graphics.arc(0, 0, 12, 0, Math.PI * 2);
        graphics.fillPath();
        
        graphics.generateTexture('explosion', 50, 50);
    }

    createStarfield() {
        const graphics = this.make.graphics({ add: false });
        
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 600;
            const size = Math.random() * 2 + 1;
            const alpha = Math.random() * 0.5 + 0.5;
            
            graphics.fillStyle(0xffffff, alpha);
            graphics.fillRect(x, y, size, size);
        }
        
        graphics.generateTexture('starfield', 800, 600);
    }

    create() {
        audioManager.init();
    }
}