class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.lives = GameConfig.player.maxLives;
        this.score = 0;
        this.coins = 0;
        this.isNewPlayer = true;
        
        this.upgrades = {
            grabPower: 0,
            swingSpeed: 0,
            durability: 0
        };
        
        this.createGraphics();
    }

    createGraphics() {
        this.container = this.scene.add.container(this.x, this.y);
        
        this.body = this.scene.add.rectangle(0, 0, 40, 50, 0x8B4513);
        this.body.setStrokeStyle(2, 0x5D3A1A);
        
        this.head = this.scene.add.circle(0, -35, 20, 0xFFDAB9);
        this.head.setStrokeStyle(2, 0xDEB887);
        
        this.hat = this.scene.add.triangle(0, -50, -25, 0, 0, -15, 25, 0, 0xDAA520);
        this.hatBrim = this.scene.add.ellipse(0, -40, 35, 8, 0xDAA520);
        
        this.eyes = this.scene.add.container(0, -35);
        this.leftEye = this.scene.add.circle(-8, 0, 3, 0x000);
        this.rightEye = this.scene.add.circle(8, 0, 3, 0x000);
        this.eyes.add([this.leftEye, this.rightEye]);
        
        this.smile = this.scene.add.arc(0, -28, 8, 0, Math.PI, false, 0x000);
        this.smile.setStrokeStyle(2, 0x000);
        
        this.arms = this.scene.add.container(0, 0);
        this.leftArm = this.scene.add.rectangle(-30, 0, 15, 40, 0x8B4513);
        this.rightArm = this.scene.add.rectangle(30, 0, 15, 40, 0x8B4513);
        this.arms.add([this.leftArm, this.rightArm]);
        
        this.container.add([this.body, this.head, this.hat, this.hatBrim, this.eyes, this.smile, this.arms]);
        
        this.createIdleAnimation();
    }

    createIdleAnimation() {
        this.scene.tweens.add({
            targets: this.container,
            y: this.container.y + 3,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }

    addScore(points) {
        this.score += points;
        this.scene.events.emit('scoreUpdated', this.score);
    }

    loseLife() {
        this.lives--;
        this.scene.events.emit('livesUpdated', this.lives);
        return this.lives <= 0;
    }

    addCoins(amount) {
        this.coins += amount;
    }

    getGrabPower() {
        return Helpers.getUpgradeValue('grabPower', this.upgrades.grabPower);
    }

    getSwingSpeed() {
        return Helpers.getUpgradeValue('swingSpeed', this.upgrades.swingSpeed);
    }

    getDurability() {
        return Helpers.getUpgradeValue('durability', this.upgrades.durability);
    }

    upgrade(type) {
        if (this.upgrades[type] < GameConfig.upgrades[type].maxLevel) {
            const cost = Helpers.getUpgradeCost(type, this.upgrades[type]);
            if (this.coins >= cost) {
                this.coins -= cost;
                this.upgrades[type]++;
                return true;
            }
        }
        return false;
    }

    reset() {
        this.score = 0;
        this.lives = GameConfig.player.maxLives;
    }

    save() {
        return {
            coins: this.coins,
            upgrades: this.upgrades,
            isNewPlayer: false
        };
    }

    load(data) {
        this.coins = data.coins || 0;
        this.upgrades = data.upgrades || { grabPower: 0, swingSpeed: 0, durability: 0 };
        this.isNewPlayer = data.isNewPlayer !== false;
    }
}