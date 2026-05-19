import { Character } from '../entities/Character.js';
import { Arrow } from '../entities/Arrow.js';
import { AIController } from '../systems/AIController.js';
import { gameState } from '../utils/gameState.js';
import { uiManager } from '../utils/uiManager.js';
import { audioManager } from '../utils/audioManager.js';
import { LEVELS, DIFFICULTY, GAME_CONFIG } from '../config/gameConfig.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        this.arrows = [];
        this.obstacles = [];
        this.traps = [];
        this.gameOver = false;
        this.matchStats = {
            damageDealt: 0,
            hits: 0
        };
        
        this.setupLevel();
        this.setupCharacters();
        this.setupControls();
        this.setupUI();
        
        audioManager.init();
    }

    setupLevel() {
        const levelId = gameState.selectedLevelId;
        this.level = LEVELS.find(l => l.id === levelId) || LEVELS[0];
        
        const graphics = this.add.graphics();
        graphics.fillStyle(this.level.background, 1);
        graphics.fillRect(0, 0, this.game.config.width, this.game.config.height);
        
        this.level.obstacles.forEach(obs => {
            const obstacle = this.add.rectangle(obs.x, obs.y, obs.width, obs.height, 0x666666);
            obstacle.setStrokeStyle(2, 0x444444);
            this.obstacles.push({
                sprite: obstacle,
                x: obs.x,
                y: obs.y,
                width: obs.width,
                height: obs.height
            });
        });
        
        this.level.traps.forEach(trap => {
            const trapSprite = this.add.circle(trap.x, trap.y, trap.radius, 0xff4444, 0.3);
            trapSprite.setStrokeStyle(2, 0xff0000);
            this.traps.push({
                sprite: trapSprite,
                x: trap.x,
                y: trap.y,
                radius: trap.radius,
                damage: trap.damage
            });
        });
    }

    setupCharacters() {
        const playerCharConfig = gameState.getSelectedCharacter();
        const enemyCharConfig = gameState.getEnemyCharacter();
        
        this.player = new Character(
            this,
            150,
            this.game.config.height / 2,
            playerCharConfig,
            true
        );
        
        this.enemy = new Character(
            this,
            this.game.config.width - 150,
            this.game.config.height / 2,
            enemyCharConfig,
            false
        );
        
        const difficulty = DIFFICULTY[gameState.selectedDifficulty] || DIFFICULTY.normal;
        this.aiController = new AIController(this.enemy, this.player, difficulty, this);
    }

    setupControls() {
        this.cursors = this.input.keyboard.addKeys({
            w: Phaser.Input.Keyboard.KeyCodes.W,
            a: Phaser.Input.Keyboard.KeyCodes.A,
            s: Phaser.Input.Keyboard.KeyCodes.S,
            d: Phaser.Input.Keyboard.KeyCodes.D,
            q: Phaser.Input.Keyboard.KeyCodes.Q
        });
        
        this.input.on('pointermove', (pointer) => {
            if (this.gameOver) return;
            
            const angle = Phaser.Math.Angle.Between(
                this.player.getPosition().x,
                this.player.getPosition().y,
                pointer.x,
                pointer.y
            );
            this.player.setAimAngle(angle);
        });
        
        this.input.on('pointerdown', (pointer) => {
            if (this.gameOver) return;
            this.shootArrow(pointer.x, pointer.y);
        });
        
        this.input.keyboard.on('keydown-Q', () => {
            if (this.gameOver) return;
            this.usePlayerSkill();
        });
    }

    setupUI() {
        uiManager.renderItemBar();
        this.updateUI();
    }

    update(time, delta) {
        if (this.gameOver) return;
        
        this.updatePlayerMovement(delta);
        this.player.update(time, delta);
        this.enemy.update(time, delta);
        this.aiController.update(time, delta);
        
        this.arrows.forEach(arrow => {
            if (arrow.active) {
                arrow.update(delta);
                this.checkArrowCollisions(arrow);
            }
        });
        this.arrows = this.arrows.filter(a => a.active);
        
        this.checkTrapCollisions();
        
        this.updateUI();
        
        if (this.player.isDead || this.enemy.isDead) {
            this.endGame();
        }
    }

    updatePlayerMovement(delta) {
        let dx = 0;
        let dy = 0;
        
        if (this.cursors.w.isDown) dy -= 1;
        if (this.cursors.s.isDown) dy += 1;
        if (this.cursors.a.isDown) dx -= 1;
        if (this.cursors.d.isDown) dx += 1;
        
        if (dx !== 0 || dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
            
            const currentPos = this.player.getPosition();
            const newX = currentPos.x + dx * this.player.moveSpeed * delta / 1000;
            const newY = currentPos.y + dy * this.player.moveSpeed * delta / 1000;
            
            let canMoveX = true;
            let canMoveY = true;
            
            for (const obs of this.obstacles) {
                if (this.checkCircleRectCollision(newX, currentPos.y, 28, obs)) {
                    canMoveX = false;
                }
                if (this.checkCircleRectCollision(currentPos.x, newY, 28, obs)) {
                    canMoveY = false;
                }
            }
            
            const finalX = canMoveX ? newX : currentPos.x;
            const finalY = canMoveY ? newY : currentPos.y;
            
            this.player.setPosition(finalX, finalY);
        }
    }

    shootArrow(targetX, targetY, isSkill = false) {
        const currentTime = Date.now();
        const attackResult = this.player.attack(targetX, targetY, isSkill, currentTime);
        if (!attackResult) return;
        
        const pos = this.player.getPosition();
        const angle = Phaser.Math.Angle.Between(pos.x, pos.y, targetX, targetY);
        
        const startX = pos.x + Math.cos(angle) * 30;
        const startY = pos.y + Math.sin(angle) * 30;
        
        const arrow = new Arrow(
            this,
            startX,
            startY,
            angle,
            attackResult.damage,
            true,
            isSkill,
            GAME_CONFIG.arrowSpeed
        );
        
        this.arrows.push(arrow);
        audioManager.playShoot();
    }

    createArrow(character, targetX, targetY, isSkill = false, gameTime = null) {
        const currentTime = gameTime || Date.now();
        const attackResult = character.attack(targetX, targetY, isSkill, currentTime);
        if (!attackResult) return;
        
        const pos = character.getPosition();
        const angle = Phaser.Math.Angle.Between(pos.x, pos.y, targetX, targetY);
        
        const startX = pos.x + Math.cos(angle) * 30;
        const startY = pos.y + Math.sin(angle) * 30;
        
        const arrow = new Arrow(
            this,
            startX,
            startY,
            angle,
            attackResult.damage,
            character.isPlayer,
            isSkill,
            GAME_CONFIG.arrowSpeed
        );
        
        this.arrows.push(arrow);
        
        if (character.isPlayer) {
            audioManager.playShoot();
        }
    }

    usePlayerSkill() {
        const skillResult = this.player.useSkill();
        if (!skillResult) return;
        
        const skill = skillResult.skill;
        
        if (skill.aoeRadius) {
            this.createArrowRain(this.enemy.getPosition().x, this.enemy.getPosition().y, true);
            this.createSkillEffect(this.player.getPosition().x, this.player.getPosition().y, 0x4444ff);
        } else if (skill.speedBoost) {
            this.player.addBuff({
                type: 'speed',
                amount: skill.speedBoost,
                duration: skill.duration
            });
            this.createSkillEffect(this.player.getPosition().x, this.player.getPosition().y, 0x44ff44);
        } else if (skill.damageMultiplier) {
            const enemyPos = this.enemy.getPosition();
            this.shootArrow(enemyPos.x, enemyPos.y, true);
            this.createSkillEffect(this.player.getPosition().x, this.player.getPosition().y, 0xff4444);
        }
        
        audioManager.playSkill();
    }

    createSkillEffect(x, y, color) {
        const emitter = this.add.particles(x, y, {
            speed: { min: 100, max: 200 },
            scale: { start: 0.8, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 500,
            quantity: 15,
            tint: color,
            gravityY: 0
        });
        
        setTimeout(() => emitter.destroy(), 600);
        
        const ring = this.add.circle(x, y, 30, color, 0.5);
        ring.setStrokeStyle(3, color);
        
        this.tweens.add({
            targets: ring,
            radius: 80,
            alpha: 0,
            duration: 400,
            onComplete: () => ring.destroy()
        });
    }

    createArrowRain(centerX, centerY, isPlayer) {
        const radius = 80;
        const count = 6;
        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const x = centerX + Math.cos(angle) * radius;
            
            setTimeout(() => {
                if (this.gameOver) return;
                
                const arrow = new Arrow(
                    this,
                    x,
                    centerY - 150,
                    Math.PI / 2,
                    15,
                    isPlayer,
                    false,
                    250
                );
                this.arrows.push(arrow);
            }, i * 150);
        }
        
        this.createExplosionEffect(centerX, centerY, isPlayer);
    }

    createExplosionEffect(x, y, isPlayer) {
        const particles = this.add.particles(x, y, {
            color: [isPlayer ? 0x00ff00 : 0xff0000, 0xffff00, 0xff8800],
            size: { min: 5, max: 15 },
            speed: { min: 100, max: 250 },
            lifespan: 500,
            quantity: 20,
            gravityY: 50
        });
        
        setTimeout(() => particles.destroy(), 600);
        audioManager.playExplosion();
    }

    checkArrowCollisions(arrow) {
        const arrowPos = arrow.getPosition();
        
        const target = arrow.isPlayer ? this.enemy : this.player;
        const targetPos = target.getPosition();
        const distance = Phaser.Math.Distance.Between(
            arrowPos.x, arrowPos.y,
            targetPos.x, targetPos.y
        );
        
        if (distance < 30) {
            const damage = target.takeDamage(arrow.damage);
            if (arrow.isPlayer) {
                this.matchStats.damageDealt += damage;
                this.matchStats.hits++;
            }
            arrow.hit();
            audioManager.playHit();
            return;
        }
        
        for (const obs of this.obstacles) {
            if (this.checkCircleRectCollision(arrowPos.x, arrowPos.y, 5, obs)) {
                arrow.hit();
                return;
            }
        }
    }

    checkTrapCollisions() {
        const playerPos = this.player.getPosition();
        const enemyPos = this.enemy.getPosition();
        
        for (const trap of this.traps) {
            const playerDist = Phaser.Math.Distance.Between(
                playerPos.x, playerPos.y,
                trap.x, trap.y
            );
            
            const enemyDist = Phaser.Math.Distance.Between(
                enemyPos.x, enemyPos.y,
                trap.x, trap.y
            );
            
            if (playerDist < trap.radius) {
                this.player.takeDamage(trap.damage * 0.1);
            }
            
            if (enemyDist < trap.radius) {
                this.enemy.takeDamage(trap.damage * 0.1);
            }
        }
    }

    checkCircleRectCollision(cx, cy, radius, rect) {
        const closestX = Math.max(rect.x - rect.width / 2, Math.min(cx, rect.x + rect.width / 2));
        const closestY = Math.max(rect.y - rect.height / 2, Math.min(cy, rect.y + rect.height / 2));
        
        const distanceX = cx - closestX;
        const distanceY = cy - closestY;
        
        return (distanceX * distanceX + distanceY * distanceY) < (radius * radius);
    }

    checkPointRectCollision(px, py, rect) {
        return px > rect.x - rect.width / 2 &&
               px < rect.x + rect.width / 2 &&
               py > rect.y - rect.height / 2 &&
               py < rect.y + rect.height / 2;
    }

    useItem(itemId) {
        const item = gameState.useItem(itemId);
        if (!item) return;
        
        const effect = item.effect;
        
        if (effect.healAmount) {
            this.player.heal(effect.healAmount);
        } else if (effect.speedBoost) {
            this.player.addBuff({
                type: 'speed',
                amount: effect.speedBoost,
                duration: effect.duration
            });
        } else if (effect.shieldAmount) {
            this.player.addBuff({
                type: 'defense',
                amount: effect.shieldAmount / 100,
                duration: effect.duration
            });
        }
        
        uiManager.renderItemBar();
        audioManager.playItem();
    }

    updateUI() {
        uiManager.updateHealthBars(
            this.player.health,
            this.player.maxHealth,
            this.enemy.health,
            this.enemy.maxHealth
        );
        
        uiManager.updateEnergyBar(this.player.energy, this.player.maxEnergy);
        uiManager.updateSkillCooldown(this.player.skillCooldown, this.player.skill.cooldown);
    }

    endGame() {
        this.gameOver = true;
        
        const victory = !this.player.isDead;
        const rewardMultiplier = DIFFICULTY[gameState.selectedDifficulty]?.rewardMultiplier || 1;
        const coins = Math.floor(GAME_CONFIG.baseReward * rewardMultiplier * (victory ? 1 : 0.5));
        
        gameState.addCoins(coins);
        gameState.recordMatchResult(victory, this.matchStats.damageDealt, this.matchStats.hits);
        
        setTimeout(() => {
            uiManager.showResult(victory, this.matchStats.damageDealt, this.matchStats.hits, coins);
        }, 1000);
    }

    destroy() {
        this.player?.destroy();
        this.enemy?.destroy();
        this.arrows.forEach(a => a.destroy());
    }
}
