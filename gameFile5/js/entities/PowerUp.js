class PowerUp extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type) {
        super(scene, x, y, '');
        
        this.scene = scene;
        this.type = type;
        this.isPowerUp = true;
        this.letterText = null;
        
        try {
            this.createTexture();
            
            this.scene.add.existing(this);
            this.scene.physics.world.enable(this);
            this.setCollideWorldBounds(true);
            this.setBounceY(0.3);
            this.setVelocityY(-100);
            
            this.createText();
            
            this.scene.tweens.add({
                targets: this,
                y: this.y + 5,
                duration: 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            console.log('PowerUp 初始化完成');
        } catch (error) {
            console.error('PowerUp 初始化错误:', error);
        }
    }
    
    createTexture() {
        const textureKey = 'powerUp_' + this.type;
        const existingTexture = this.scene.textures.get(textureKey);
        
        if (!existingTexture || existingTexture.key === '__MISSING') {
            const graphics = this.scene.add.graphics();
            let color;
            
            switch (this.type) {
                case GameConfig.POWERUPS.P:
                    color = 0xff6666;
                    break;
                case GameConfig.POWERUPS.L:
                    color = 0x66ff66;
                    break;
                case GameConfig.POWERUPS.B:
                    color = 0x6666ff;
                    break;
                case GameConfig.POWERUPS.F:
                    color = 0xff6600;
                    break;
                default:
                    color = 0xffffff;
            }
            
            graphics.fillStyle(color, 1);
            graphics.fillRoundedRect(0, 0, 30, 30, 5);
            graphics.generateTexture(textureKey, 30, 30);
            graphics.destroy();
        }
        
        this.setTexture(textureKey);
    }
    
    createText() {
        let letter;
        
        switch (this.type) {
            case GameConfig.POWERUPS.P:
                letter = 'P';
                break;
            case GameConfig.POWERUPS.L:
                letter = 'L';
                break;
            case GameConfig.POWERUPS.B:
                letter = 'B';
                break;
            case GameConfig.POWERUPS.F:
                letter = 'F';
                break;
            default:
                letter = '?';
        }
        
        this.letterText = this.scene.add.text(0, 0, letter, {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
    }
    
    update() {
        if (this.letterText) {
            this.letterText.setPosition(this.x, this.y);
        }
    }
    
    apply(player) {
        switch (this.type) {
            case GameConfig.POWERUPS.P:
                player.weaponManager.levelUpCurrentWeapon();
                break;
            case GameConfig.POWERUPS.L:
                player.health = Math.min(player.health + 1, player.maxHealth);
                player.updateHealthUI();
                break;
            case GameConfig.POWERUPS.B:
                player.bombs++;
                break;
            case GameConfig.POWERUPS.F:
                player.weaponManager.activateFlamethrower();
                break;
        }
        
        if (this.scene.audioManager) {
            this.scene.audioManager.play('pickup');
        }
        
        if (this.letterText) {
            this.letterText.destroy();
        }
        this.destroy();
    }
    
    destroy() {
        if (this.letterText && this.letterText.active) {
            this.letterText.destroy();
        }
        super.destroy();
    }
}

class PowerUpSpawner {
    constructor(scene) {
        this.scene = scene;
        this.powerUps = this.scene.physics.add.group({
            runChildUpdate: true
        });
    }
    
    spawn(x, y, type = null) {
        try {
            if (!type) {
                const rand = Math.random();
                const spawnRate = getPowerUpSpawnRate();
                
                if (rand < 0.35 * spawnRate) {
                    type = GameConfig.POWERUPS.P;
                } else if (rand < 0.55 * spawnRate) {
                    type = GameConfig.POWERUPS.L;
                } else if (rand < 0.70 * spawnRate) {
                    type = GameConfig.POWERUPS.B;
                } else if (rand < 0.80 * spawnRate) {
                    type = GameConfig.POWERUPS.F;
                } else {
                    return null;
                }
            }
            
            const powerUp = new PowerUp(this.scene, x, y, type);
            this.powerUps.add(powerUp);
            return powerUp;
        } catch (error) {
            console.error('创建道具失败:', error);
            return null;
        }
    }
    
    getGroup() {
        return this.powerUps;
    }
    
    clearAll() {
        this.powerUps.getChildren().forEach(powerUp => {
            if (powerUp.letterText) {
                powerUp.letterText.destroy();
            }
            powerUp.destroy();
        });
    }
}
