export default class Enemy {
    constructor(scene, type, x, y) {
        this.scene = scene;
        this.type = type;
        
        const textures = [
            'enemy_gold', 'enemy_wood', 'enemy_water',
            'enemy_fire', 'enemy_earth', 'enemy_sun', 'enemy_moon'
        ];
        
        const healthValues = [2, 3, 4, 5, 6, 4, 3];
        const scoreValues = [100, 150, 200, 250, 300, 200, 180];
        
        this.sprite = scene.physics.add.sprite(x, y, textures[type]);
        this.maxHealth = healthValues[type];
        this.health = this.maxHealth;
        this.scoreValue = scoreValues[type];
        
        this.sprite.setData('enemy', this);
        
        this.moveTimer = 0;
        this.shootTimer = 0;
        this.movePattern = type;
    }
    
    update(time, playerPos) {
        this.moveTimer += 0.02;
        
        switch(this.movePattern) {
            case 0:
                this.sprite.y += 1.5;
                this.sprite.x += Math.sin(this.moveTimer * 2) * 1.5;
                break;
            case 1:
                this.sprite.y += 1.2;
                if (playerPos.x > this.sprite.x) this.sprite.x += 0.5;
                else this.sprite.x -= 0.5;
                break;
            case 2:
                this.sprite.y += 1;
                this.sprite.x += Math.sin(this.moveTimer) * 2;
                break;
            case 3:
                this.sprite.y += 2;
                this.sprite.x += Math.cos(this.moveTimer * 3) * 1;
                break;
            case 4:
                this.sprite.y += 0.8;
                break;
            case 5:
                this.sprite.y += 1.5;
                const angle = Math.atan2(playerPos.y - this.sprite.y, playerPos.x - this.sprite.x);
                this.sprite.x += Math.cos(angle) * 0.5;
                break;
            case 6:
                this.sprite.y += 1;
                this.sprite.setAlpha(0.5 + Math.sin(this.moveTimer * 5) * 0.3);
                break;
        }
        
        this.shootTimer += 1;
        if (this.shootTimer > 120 && Math.random() < 0.02) {
            this.shoot(playerPos);
            this.shootTimer = 0;
        }
        
        if (this.sprite.y > 700) {
            this.sprite.destroy();
            return false;
        }
        return true;
    }
    
    shoot(playerPos) {
        const angle = Phaser.Math.Angle.Between(
            this.sprite.x, this.sprite.y,
            playerPos.x, playerPos.y
        );
        
        const bullet = this.scene.enemyBullets.create(this.sprite.x, this.sprite.y + 10, 'enemy_bullet');
        this.scene.physics.velocityFromRotation(angle, 200, bullet.body.velocity);
    }
    
    takeDamage(damage) {
        this.health -= damage;
        
        if (this.health <= 0) {
            this.die();
            return true;
        }
        return false;
    }
    
    die() {
        window.playerState.score += this.scoreValue;
        window.audioManager.playExplosion();
        
        const particles = this.scene.add.circle(this.sprite.x, this.sprite.y, 5, 0xff6600);
        this.scene.tweens.add({
            targets: particles,
            radius: 30,
            alpha: 0,
            duration: 300,
            onComplete: () => particles.destroy()
        });
        
        if (Math.random() < 0.35) {
            this.scene.spawnPowerup(this.sprite.x, this.sprite.y);
        }
        
        this.sprite.destroy();
    }
}