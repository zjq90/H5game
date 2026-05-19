export class AIController {
    constructor(character, player, difficulty, scene) {
        this.character = character;
        this.player = player;
        this.difficulty = difficulty;
        this.scene = scene;
        
        this.accuracy = difficulty.aiAccuracy || 0.6;
        this.attackSpeedMod = difficulty.aiAttackSpeed || 1;
        this.moveSpeedMod = difficulty.aiMoveSpeed || 1;
        
        this.state = 'idle';
        this.stateTimer = 0;
        this.targetPosition = null;
        this.nextAttackTime = 0;
    }

    update(time, delta) {
        if (this.character.isDead || this.player.isDead) return;
        
        this.stateTimer -= delta;
        
        const playerPos = this.player.getPosition();
        const enemyPos = this.character.getPosition();
        const distance = Phaser.Math.Distance.Between(
            enemyPos.x, enemyPos.y,
            playerPos.x, playerPos.y
        );
        
        const angle = Phaser.Math.Angle.Between(
            enemyPos.x, enemyPos.y,
            playerPos.x, playerPos.y
        );
        this.character.setAimAngle(angle);
        
        this.updateState(distance, playerPos);
        
        switch (this.state) {
            case 'approach':
                this.moveTowards(playerPos, delta);
                break;
            case 'retreat':
                this.moveAway(playerPos, delta);
                break;
            case 'strafe':
                this.strafe(playerPos, delta);
                break;
            case 'idle':
                break;
        }
        
        if (time > this.nextAttackTime && distance < this.character.range) {
            if (Math.random() < this.accuracy) {
                this.attackWithPrediction(playerPos, time);
            } else {
                this.attackWithInaccuracy(playerPos, time);
            }
            const attackInterval = (1000 / this.character.attackSpeed) / this.attackSpeedMod;
            this.nextAttackTime = time + attackInterval + Math.random() * 500;
        }
        
        if (Math.random() < 0.001 && this.character.skillCooldown <= 0) {
            const skillResult = this.character.useSkill();
            if (skillResult) {
                this.useSkill(skillResult.skill, playerPos);
            }
        }
    }

    updateState(distance, playerPos) {
        if (this.stateTimer > 0) return;
        
        const rand = Math.random();
        
        if (distance < 150) {
            this.state = 'retreat';
            this.stateTimer = 1000 + Math.random() * 1000;
        } else if (distance > 400) {
            this.state = 'approach';
            this.stateTimer = 1500 + Math.random() * 1000;
        } else if (rand < 0.4) {
            this.state = 'strafe';
            this.stateTimer = 800 + Math.random() * 800;
            this.strafeDirection = Math.random() > 0.5 ? 1 : -1;
        } else {
            this.state = 'idle';
            this.stateTimer = 300 + Math.random() * 500;
        }
    }

    moveTowards(targetPos, delta) {
        const currentPos = this.character.getPosition();
        const angle = Phaser.Math.Angle.Between(
            currentPos.x, currentPos.y,
            targetPos.x, targetPos.y
        );
        
        const dx = Math.cos(angle) * 0.8;
        const dy = Math.sin(angle) * 0.8;
        
        this.character.move(dx, dy, delta * this.moveSpeedMod);
    }

    moveAway(targetPos, delta) {
        const currentPos = this.character.getPosition();
        const angle = Phaser.Math.Angle.Between(
            currentPos.x, currentPos.y,
            targetPos.x, targetPos.y
        );
        
        const dx = -Math.cos(angle) * 0.8;
        const dy = -Math.sin(angle) * 0.8;
        
        this.character.move(dx, dy, delta * this.moveSpeedMod);
    }

    strafe(targetPos, delta) {
        const currentPos = this.character.getPosition();
        const angle = Phaser.Math.Angle.Between(
            currentPos.x, currentPos.y,
            targetPos.x, targetPos.y
        );
        
        const dx = Math.cos(angle + Math.PI / 2 * this.strafeDirection) * 0.6;
        const dy = Math.sin(angle + Math.PI / 2 * this.strafeDirection) * 0.6;
        
        this.character.move(dx, dy, delta * this.moveSpeedMod);
    }

    attackWithPrediction(playerPos, time) {
        const predictedPos = {
            x: playerPos.x + (Math.random() - 0.5) * 50,
            y: playerPos.y + (Math.random() - 0.5) * 50
        };
        
        this.scene.createArrow(
            this.character,
            predictedPos.x,
            predictedPos.y,
            false,
            time
        );
    }

    attackWithInaccuracy(playerPos, time) {
        const inaccuracy = (Math.random() - 0.5) * 100;
        const angle = Phaser.Math.Angle.Between(
            this.character.getPosition().x,
            this.character.getPosition().y,
            playerPos.x,
            playerPos.y
        );
        
        const inaccurateAngle = angle + inaccuracy * Math.PI / 180;
        const distance = Phaser.Math.Distance.Between(
            this.character.getPosition().x,
            this.character.getPosition().y,
            playerPos.x,
            playerPos.y
        );
        
        const targetX = this.character.getPosition().x + Math.cos(inaccurateAngle) * distance;
        const targetY = this.character.getPosition().y + Math.sin(inaccurateAngle) * distance;
        
        this.scene.createArrow(
            this.character,
            targetX,
            targetY,
            false,
            time
        );
    }

    useSkill(skill, playerPos) {
        if (skill.name === '箭雨') {
            this.scene.createArrowRain(playerPos.x, playerPos.y, false);
        } else if (skill.damageMultiplier) {
            this.scene.createArrow(
                this.character,
                playerPos.x,
                playerPos.y,
                true
            );
        } else if (skill.speedBoost) {
            this.character.addBuff({
                type: 'speed',
                amount: skill.speedBoost,
                duration: skill.duration
            });
        }
    }
}
