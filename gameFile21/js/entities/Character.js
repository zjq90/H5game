export class Character {
    constructor(scene, x, y, config, isPlayer = false) {
        this.scene = scene;
        this.isPlayer = isPlayer;
        this.config = config;
        
        this.maxHealth = config.stats.maxHealth;
        this.health = config.stats.maxHealth;
        this.attack = config.stats.attack;
        this.attackSpeed = config.stats.attackSpeed;
        this.moveSpeed = config.stats.moveSpeed;
        this.range = config.stats.range;
        this.skill = config.skill;
        
        this.energy = 100;
        this.maxEnergy = 100;
        this.skillCooldown = 0;
        this.lastAttackTime = 0;
        
        this.buffs = [];
        this.isDead = false;
        this.aimAngle = 0;
        
        this.createSprite(x, y);
    }

    createSprite(x, y) {
        this.container = this.scene.add.container(x, y);
        
        this.bodySprite = this.scene.add.circle(0, 0, 28, this.config.color);
        this.bodySprite.setStrokeStyle(4, 0xffffff);
        
        this.face = this.scene.add.circle(0, -5, 18, 0xffe4c4);
        this.face.setStrokeStyle(2, 0x8b4513);
        
        this.eyes = this.scene.add.group();
        const leftEye = this.scene.add.circle(-6, -8, 3, 0x000000);
        const rightEye = this.scene.add.circle(6, -8, 3, 0x000000);
        this.eyes.add(leftEye);
        this.eyes.add(rightEye);
        
        this.mouth = this.scene.add.arc(0, 0, 5, 0, Math.PI, false, 0x8b4513);
        
        this.hair = this.scene.add.triangle(-10, -18, 0, -25, 20, -25, 10, -15, 0x4a2511);
        
        this.bowSprite = this.scene.add.line(20, 0, 0, -20, 0, 20, 0x8b4513);
        this.bowSprite.setLineWidth(4);
        
        this.string = this.scene.add.line(20, 0, 0, -18, 0, 18, 0xdeb887);
        this.string.setLineWidth(1);
        
        this.container.add([this.bodySprite, this.face, this.hair, leftEye, rightEye, this.mouth, this.bowSprite, this.string]);
        
        this.aimLine = this.scene.add.line(0, 0, x, y, x + 60, y, 0xffffff);
        this.aimLine.setLineWidth(3);
        this.aimLine.setOrigin(0);
        this.aimLine.setAlpha(0.7);
        
        this.nameText = this.scene.add.text(x, y - 55, this.config.name, {
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#00000099',
            padding: { x: 8, y: 4 },
            fontFamily: 'Arial'
        });
        this.nameText.setOrigin(0.5);
        
        this.healthBarBg = this.scene.add.rectangle(x, y + 40, 60, 8, 0x333333);
        this.healthBarBg.setStrokeStyle(2, 0x000000);
        this.healthBar = this.scene.add.rectangle(x, y + 40, 60, 8, 0x00ff00);
    }

    update(time, delta) {
        if (this.isDead) return;
        
        if (this.energy < this.maxEnergy) {
            this.energy = Math.min(this.maxEnergy, this.energy + delta * 0.01);
        }
        
        if (this.skillCooldown > 0) {
            this.skillCooldown -= delta;
        }
        
        this.updateBuffs(delta);
        this.updatePosition();
        this.updateHealthBar();
    }

    updatePosition() {
        const x = this.container.x;
        const y = this.container.y;
        
        this.nameText.setPosition(x, y - 55);
        this.healthBarBg.setPosition(x, y + 40);
        this.healthBar.setPosition(x - (60 - this.healthBar.width) / 2, y + 40);
        
        this.aimLine.setTo(x, y, x + Math.cos(this.aimAngle) * 60, y + Math.sin(this.aimAngle) * 60);
    }

    updateHealthBar() {
        const healthPercent = this.health / this.maxHealth;
        this.healthBar.width = 50 * healthPercent;
        
        if (healthPercent > 0.6) {
            this.healthBar.fillColor = 0x00ff00;
        } else if (healthPercent > 0.3) {
            this.healthBar.fillColor = 0xffff00;
        } else {
            this.healthBar.fillColor = 0xff0000;
        }
    }

    updateBuffs(delta) {
        this.buffs = this.buffs.filter(buff => {
            buff.duration -= delta;
            return buff.duration > 0;
        });
    }

    addBuff(buff) {
        this.buffs.push({ ...buff });
    }

    hasBuff(buffType) {
        return this.buffs.some(b => b.type === buffType);
    }

    setAimAngle(angle) {
        this.aimAngle = angle;
        this.container.rotation = angle;
    }

    move(dx, dy, delta) {
        const speed = this.moveSpeed * (this.hasBuff('speed') ? this.hasBuff('speed').amount : 1);
        const newX = this.container.x + dx * speed * delta / 1000;
        const newY = this.container.y + dy * speed * delta / 1000;
        
        let finalX = newX;
        let finalY = newY;
        
        if (this.scene.obstacles && this.scene.obstacles.length > 0) {
            let canMoveX = true;
            let canMoveY = true;
            
            for (const obs of this.scene.obstacles) {
                if (this.scene.checkCircleRectCollision(newX, this.container.y, 28, obs)) {
                    canMoveX = false;
                }
                if (this.scene.checkCircleRectCollision(this.container.x, newY, 28, obs)) {
                    canMoveY = false;
                }
            }
            
            finalX = canMoveX ? newX : this.container.x;
            finalY = canMoveY ? newY : this.container.y;
        }
        
        const clampedX = Phaser.Math.Clamp(finalX, 50, this.scene.game.config.width - 50);
        const clampedY = Phaser.Math.Clamp(finalY, 50, this.scene.game.config.height - 50);
        
        this.container.setPosition(clampedX, clampedY);
    }

    setPosition(x, y) {
        this.container.setPosition(x, y);
    }

    canAttack(currentTime) {
        const attackInterval = 1000 / this.attackSpeed;
        return currentTime - this.lastAttackTime >= attackInterval;
    }

    attack(targetX, targetY, isSkill = false, gameTime = null) {
        if (this.isDead) return null;
        
        const now = gameTime || Date.now();
        if (!isSkill && !this.canAttack(now)) return null;
        
        this.lastAttackTime = now;
        
        const angle = Phaser.Math.Angle.Between(
            this.container.x, this.container.y,
            targetX, targetY
        );
        
        const damage = isSkill && this.skill.damageMultiplier 
            ? this.attack * this.skill.damageMultiplier 
            : this.attack;
        
        return {
            x: this.container.x,
            y: this.container.y,
            angle: angle,
            damage: damage,
            isSkill: isSkill,
            isPlayer: this.isPlayer
        };
    }

    useSkill() {
        if (this.skillCooldown > 0 || this.energy < this.skill.energyCost) {
            return null;
        }
        
        this.skillCooldown = this.skill.cooldown;
        this.energy -= this.skill.energyCost;
        
        return {
            type: this.isPlayer ? 'playerSkill' : 'enemySkill',
            skill: this.skill
        };
    }

    takeDamage(damage) {
        if (this.isDead) return;
        
        const defense = this.hasBuff('defense') ? this.hasBuff('defense').amount : 0;
        const actualDamage = Math.max(1, damage * (1 - defense));
        
        this.health -= actualDamage;
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return actualDamage;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    die() {
        this.isDead = true;
        this.container.setAlpha(0.3);
        this.aimLine.setAlpha(0);
    }

    getPosition() {
        return { x: this.container.x, y: this.container.y };
    }

    destroy() {
        this.container.destroy();
        this.aimLine.destroy();
        this.nameText.destroy();
        this.healthBarBg.destroy();
        this.healthBar.destroy();
    }
}
